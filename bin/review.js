import { spawnSync } from "node:child_process";
import { lstatSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const usage = `Usage: npx @demotion/cli review <video.mp4> [sheet.jpg]
Create a local JPEG contact sheet with up to 12 samples, including the first and last frames.
Frame numbers start at zero. The default output is review.jpg. Existing files are preserved.
Requires ffmpeg and ffprobe on PATH.`;

function run(tool, args, maxBuffer) {
  const { error, status, stdout, stderr } = spawnSync(tool, args, { maxBuffer });
  if (error?.code === "ENOENT") throw new Error(`Cannot run ${tool}. Install FFmpeg with ffmpeg and ffprobe on PATH.`);
  if (error || status !== 0) {
    const detail = error?.message || stderr.toString().trim().split("\n").at(-1);
    throw new Error(`Cannot read this video with ${tool}. ${detail || "Check the local video file."}`);
  }
  return stdout;
}

function ratio(value) {
  const [a, b] = (value || "").split(/[/:]/).map(Number);
  return a > 0 && b > 0 ? a / b : 0;
}

export async function review(args) {
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) return console.log(usage);
  const files = args[0] === "--" ? args.slice(1) : args;
  if (!files[0] || files.length > 2 || (args[0] !== "--" && files.some(s => s.startsWith("-")))) {
    throw new Error(usage);
  }
  const [input, target = "review.jpg"] = files;
  if ([input, target].some(s => /^(?:[a-z][a-z0-9+.-]*:\/\/|[\\/]{2})/i.test(s))) {
    throw new Error("Use local file paths for the video and contact sheet.");
  }
  if (!statSync(input, { throwIfNoEntry: false })?.isFile()) throw new Error(`Expected a local video file at ${input}.`);
  if (!/\.jpe?g$/i.test(target)) throw new Error("Choose a .jpg filename for the contact sheet.");
  if (lstatSync(target, { throwIfNoEntry: false })) throw new Error(`${target} already exists. Choose a new filename.`);

  // Use a fixed set of local container formats. Never follow a playlist or URL.
  const source = ["-v", "error", "-threads", "2", "-protocol_whitelist", "file",
    "-format_whitelist", "mov,mp4,matroska,webm", "-i", resolve(input)];
  const { streams, format } = JSON.parse(run("ffprobe", [...source, "-count_frames", "-of", "json",
    "-show_entries", "stream=index,codec_type,codec_name,width,height,sample_aspect_ratio,avg_frame_rate,duration,nb_read_frames:stream_disposition=attached_pic:stream_side_data=rotation:format=duration",
  ], 1024 * 1024));
  const video = streams.find(s => s.codec_type === "video" && !s.disposition?.attached_pic);
  const count = Number(video?.nb_read_frames);
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("No decodable video frames found.");
  const audio = streams.find(s => s.codec_type === "audio");
  const duration = Number(video.duration || format.duration);
  const fps = ratio(video.avg_frame_rate);
  const details = [
    `${video.width}×${video.height}`, `${count} frame${count === 1 ? "" : "s"}`,
    duration > 0 && `${duration.toFixed(2)} s`,
    fps && `${Number(fps.toFixed(3))} fps avg`,
    audio ? `audio: ${audio.codec_name}` : "no audio track",
  ].filter(Boolean).join("   /   ");

  // Sample decoded indices, even for variable-rate clips. FFmpeg auto-rotates
  // the picture, so size tiles with both pixel aspect and rotation in mind.
  const n = Math.min(12, count);
  const sample = Array.from({ length: n }, (_, i) =>
    n === 1 ? 0 : Math.round(i * (count - 1) / (n - 1)));
  const aspect = video.width / video.height * (ratio(video.sample_aspect_ratio) || 1);
  const angle = video.side_data_list?.find(s => s.rotation !== undefined)?.rotation || 0;
  const shape = Math.abs(angle) % 180 === 90 ? 1 / aspect : aspect;
  const width = Math.max(1, Math.round(Math.min(384, 384 * shape)));
  const height = Math.max(1, Math.round(Math.min(384, 384 / shape)));
  const bytes = width * height * 4;
  const filter = "select='" + sample.map(n => `eq(n,${n})`).join("+") + `',scale=${width}:${height}:flags=lanczos`;
  const frames = run("ffmpeg", ["-nostdin", "-xerror", ...source, "-map", `0:${video.index}`,
    "-vf", filter, "-vsync", "0", "-pix_fmt", "rgba", "-f", "rawvideo", "-"], bytes * (sample.length + 1));
  if (frames.length !== bytes * sample.length) throw new Error("Incomplete frame decode. Check the video and retry.");

  const { createCanvas, GlobalFonts, ImageData } = await import("@napi-rs/canvas");
  const font = file => fileURLToPath(new URL("../public/fonts/" + file + ".woff2", import.meta.url));
  GlobalFonts.registerFromPath(font("ArchivoVariable"), "Archivo");
  GlobalFonts.registerFromPath(font("JetBrainsMonoVariable"), "JetBrains Mono");
  const columns = Math.min(sample.length, shape < .8 ? 6 : 4);
  const cell = Math.max(width, 168), gap = 16, pad = 26;
  const grid = columns * (cell + gap) - gap;
  const sheet = createCanvas(Math.max(760, grid + pad * 2), 96 + Math.ceil(sample.length / columns) * (height + 48));
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#0D0E12";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.fillStyle = "#FF4B1F";
  ctx.fillRect(pad, 23, 6, 24);
  ctx.fillStyle = "#F2F0EA";
  ctx.font = "620 28px Archivo";
  ctx.fillText("Demotion   /   Frame review", pad + 18, 45);
  ctx.font = '15px "JetBrains Mono"';
  ctx.fillText(details, pad, 72, sheet.width - 2 * pad);
  sample.forEach((frame, i) => {
    const x = Math.round((sheet.width - grid + cell - width) / 2) + (i % columns) * (cell + gap);
    const y = 94 + Math.floor(i / columns) * (height + 48);
    const data = new Uint8ClampedArray(frames.buffer, frames.byteOffset + i * bytes, bytes);
    ctx.putImageData(new ImageData(data, width, height), x, y);
    ctx.fillText("Frame " + frame, x - Math.round((cell - width) / 2), y + height + 23);
  });
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, sheet.toBuffer("image/jpeg", 92), { flag: "wx" });
  console.log(`${details}\nSampled frames: ${sample.join(", ")}\nCreated ${target}. Inspect the sheet and play the video to review motion and sound.`);
}
