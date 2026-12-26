import { join } from "node:path";
import { readProject } from "./project.mjs";
import { renderMovie, renderStills } from "../../dist/render.js";

const args = process.argv.slice(2);
const stills = args[0] === "--stills";
if (stills) args.shift();
if (args.length && (args.length !== 2 || args[0] !== "--project")) {
  throw new Error("Usage: node scripts/reel/render.mjs [--stills] [--project launch.html]");
}
const project = readProject(args[1]);
const out = args.length ? "out/custom" : "out/showcase", name = "demotion-showcase.mp4";
if (stills) {
  renderStills(project, join(out, "stills"));
} else {
  await renderMovie(project, join(out, name), { release: true });
  console.log("Saved " + join(out, name));
}
