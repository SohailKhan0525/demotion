import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { review } from "../bin/review.js";

const skip = !["ffmpeg", "ffprobe"].every(tool =>
  spawnSync(tool, ["-version"], { stdio: "ignore" }).status === 0);

function workspace(t) {
  const dir = mkdtempSync(join(tmpdir(), "demotion-review-"));
  const previous = process.cwd();
  process.chdir(dir);
  t.after(() => {
    process.chdir(previous);
    rmSync(dir, { recursive: true, force: true });
  });
  const log = t.mock.method(console, "log", () => {});
  return () => log.mock.calls.map(call => call.arguments[0]).join("\n");
}

function clip(video, ...options) {
  const result = spawnSync("ffmpeg", ["-loglevel", "error", "-nostdin", "-f", "lavfi", "-i", video,
    ...options, "-c:v", "mpeg4", "-threads", "1", "my film.mp4"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
}

test("review explains usage and rejects URLs, bad paths and overwrites before decoding", async t => {
  const output = workspace(t);
  await review(["--help"]);
  assert.match(output(), /review <video.mp4> \[sheet.jpg\]/);
  await assert.rejects(review([]), /Usage/);
  await assert.rejects(review(["https:\/\/example.com\/file.mp4"]), /local file/);
  await assert.rejects(review(["missing.mp4"]), /local video file/);
  writeFileSync("broken.mp4", "invalid video");
  await assert.rejects(review(["broken.mp4", "screen.png"]), /\.jpg/);
  writeFileSync("existing.jpg", "preserve me");
  await assert.rejects(review(["broken.mp4", "existing.jpg"]), /already exists/);
  assert.equal(readFileSync("existing.jpg", "utf8"), "preserve me");
  if (!skip) await assert.rejects(review(["broken.mp4"]), /Cannot read this video/);
  const path = process.env.PATH;
  t.after(() => { process.env.PATH = path; });
  process.env.PATH = process.cwd();
  await assert.rejects(review(["broken.mp4"]), /Install FFmpeg/);
});

test("review labels a portrait video with audio and includes the very last frame", { skip }, async t => {
  const output = workspace(t);
  clip("color=c=red:s=108x192:r=5:d=3,drawbox=w=iw:h=ih:color=blue:t=fill:enable='eq(n,14)'",
    "-f", "lavfi", "-i", "sine=frequency=530:duration=3", "-c:a", "aac");
  await review(["my film.mp4"]);
  assert.match(output(), /108×192.*15 frames.*3\.00 s.*5 fps avg.*audio: aac/);
  assert.match(output(), /Sampled frames: 0, 1, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14\n/);
  const image = await loadImage(readFileSync("review.jpg"));
  assert.deepEqual([image.width, image.height], [1428, 960]);
  const ctx = createCanvas(image.width, image.height).getContext("2d");
  ctx.drawImage(image, 0, 0);
  assert.ok(ctx.getImageData(134, 286, 1, 1).data[0] > 225, "first frame is red");
  assert.ok(ctx.getImageData(1294, 718, 1, 1).data[2] > 225, "last frame is blue");
  const label = ctx.getImageData(26, 482, 100, 24).data;
  assert.ok(label.some((channel, i) => i % 4 === 0 && channel > 150), "visible caption beneath first frame");
});

test("review handles a silent single-frame render with a nested output path", { skip }, async t => {
  const output = workspace(t);
  clip("color=c=green:s=160x90:r=1:d=1");
  await review(["my film.mp4", "shots/one.jpeg"]);
  assert.match(output(), /no audio track\nSampled frames: 0\n/);
  const image = await loadImage(readFileSync("shots/one.jpeg"));
  assert.deepEqual([image.width, image.height], [760, 360]);
});
