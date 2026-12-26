// The README shows both templates from the actual renderer. Build only for
// release, keeping binary assets out of the source tree and the npm package.
import { mkdirSync, writeFileSync } from "node:fs";
import { createCanvas, GifEncoder } from "@napi-rs/canvas";
import { createFilm } from "./load.mjs";
import { readProject } from "./project.mjs";

const width = 624, height = 351;
const canvas = createCanvas(width, height), ctx = canvas.getContext("2d");
const draw = createFilm(createCanvas);
const gif = new GifEncoder(width, height, { repeat: 0, quality: 10 });
const app = readProject();
const speaker = { ...app, template: "Speaker", title: "Sound in motion.", brand: "Forma", accent: "Blue" };
function shot(project, frame, delay = 100) {
  draw(ctx, frame, project, false, false);
  gif.addFrame(canvas.data(), width, height, { delay });
}
shot(app, 310, 1500);
for (let i = 335; i <= 420; i += 6) shot(app, i);
shot(app, 438, 560);
shot(speaker, 310, 1100);
for (let i = 343; i <= 414; i += 6) shot(speaker, i);
shot(speaker, 440, 600);
mkdirSync("out", { recursive: true });
const bytes = gif.finish();
writeFileSync("out/preview.gif", bytes);
console.log("README preview, " + bytes.length + " bytes");
