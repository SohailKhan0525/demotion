import { createCanvas } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { checkPromoMedia } from "../promo-media.mjs";
import { clock, beats, createFilm, renderScore } from "./load.mjs";
import { readProject } from "./project.mjs";
import { encodeWav } from "../../dist/audio.js";

const args = process.argv.slice(2);
const stills = args[0] === "--stills";
if (stills) args.shift();
if (args.length && (args.length !== 2 || args[0] !== "--project")) {
  throw new Error("Usage: node scripts/reel/render.mjs [--stills] [--project launch.html]");
}
const project = readProject(args[1]);
const out = args.length ? "out/custom" : "out/showcase", name = "demotion-showcase.mp4";
const frames = clock.duration(beats), poster = 310;
const draw = createFilm(createCanvas);
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext("2d");
const edit = [
  ["opening", "Start with code", 0], ["editor", "Edit launch.html", 3],
  ["posters", "In full color", 7], ["speaker", "Turn it up", 12],
  ["film", "Get a launch film", 16], ["demotion", "Demotion CLI", 20],
];
const marks = edit.map(([id, title, start], i) => {
  const end = edit[i + 1]?.[2] ?? beats;
  return { id, title, startFrame: clock.frame(start), endFrame: clock.frame(end),
    startSeconds: clock.seconds(start), endSeconds: clock.seconds(end) };
});
mkdirSync(out, { recursive: true });
if (stills) {
  const dest = join(out, "stills");
  mkdirSync(dest, { recursive: true });
  for (const frame of [0, 46, 164, 229, 249, poster, 414, 475, 552, 659, frames - 1]) {
    draw(ctx, frame, project, true);
    writeFileSync(join(dest, String(frame).padStart(4, "0") + ".png"), canvas.toBuffer("image/png"));
  }
  console.log("Stills saved to " + dest);
} else {
  const temp = mkdtempSync(join(out, ".reel-"));
  try {
    const track = join(temp, "score.wav"), meta = join(temp, "edit.ffmeta");
    const video = join(temp, name);
    writeFileSync(track, encodeWav(renderScore(project)));
    writeFileSync(meta, [";FFMETADATA1", "title=Demotion | Start with code",
      ...marks.flatMap(m => ["[CHAPTER]", "TIMEBASE=1/" + clock.fps,
        "START=" + m.startFrame, "END=" + m.endFrame, "title=" + m.title]),
    ].join("\n") + "\n");
    const encoder = spawn("ffmpeg", [
      "-v", "error", "-nostdin", "-y", "-f", "rawvideo", "-pixel_format", "rgba",
      "-video_size", "1920x1080", "-framerate", String(clock.fps), "-i", "pipe:0",
      "-i", track, "-f", "ffmetadata", "-i", meta,
      "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "2", "-map_chapters", "2",
      "-c:v", "libx264", "-threads", "4", "-preset", "fast", "-crf", "16", "-maxrate", "32M", "-bufsize", "32M",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
      "-c:a", "aac", "-b:a", "224k", "-ar", "48000", "-ac", "2", "-af", "volume=-1dB", "-movflags", "+faststart", video,
    ], { stdio: ["pipe", "ignore", "inherit"] });
    const done = new Promise((resolve, reject) => {
      encoder.on("error", reject);
      encoder.on("close", code => code === 0 ? resolve() : reject(new Error("FFmpeg exited with " + code)));
    });
    function* pixels() {
      for (let f = 0; f < frames; f++) {
        draw(ctx, f, project, true);
        if (f === poster) writeFileSync(join(temp, "poster.png"), canvas.toBuffer("image/png"));
        if (f % clock.fps === 0) console.log("Frame " + f + " / " + frames);
        // Snapshot the buffer before drawing again, even if the pipe is backed up.
        yield Buffer.from(canvas.data());
      }
    }
    try {
      await Promise.all([pipeline(Readable.from(pixels(), { objectMode: false, highWaterMark: 1 }), encoder.stdin), done]);
    } finally {
      if (encoder.exitCode === null && encoder.signalCode === null) encoder.kill();
      await Promise.allSettled([done]);
    }
    checkPromoMedia(video, { seconds: clock.seconds(beats), frames, fps: clock.fps });
    writeFileSync(join(temp, "chapters.json"), JSON.stringify(marks, null, 2) + "\n");
    for (const file of ["chapters.json", "poster.png", name]) renameSync(join(temp, file), join(out, file));
    console.log("Saved " + join(out, name));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
