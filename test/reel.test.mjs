import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createCanvas } from "@napi-rs/canvas";
import { clock, beats, command, createFilm } from "../scripts/reel/load.mjs";
import { readProject } from "../scripts/reel/project.mjs";
import { minimumJerk } from "../dist/index.js";

const read = path => readFileSync(path, "utf8");
const project = readProject();

test("the project and CLI printed on screen agree with the shipped editor and executable", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(command, "npx " + pkg.name + " launch");
  assert.match(read(pkg.bin.demotion), /launch \[file\.html\]/);
  assert.equal(clock.duration(beats), 720);
  assert.equal(clock.seconds(beats), 12);
  assert.equal(clock.fps, 60);
  assert.deepEqual(readProject("dist/launch.html"), project);
  const canvas = createCanvas(480, 270), ctx = canvas.getContext("2d");
  const draw = createFilm(createCanvas);
  const text = [];
  const original = ctx.fillText.bind(ctx);
  ctx.fillText = (str, ...args) => { text.push(str); original(str, ...args); };
  draw(ctx, clock.frame(5.6), project);
  assert.deepEqual(text.filter(s => /^\d$/.test(s)), ["1", "2", "3", "4", "5"]);
  const lines = text.slice(text.indexOf("1")).join("").split(/[1-5]/).slice(1);
  assert.ok(read("dist/launch.html").includes(lines.join("\n")));
  draw(ctx, clock.frame(23), project);
  assert.equal(text.at(-1), command);
});

test("seeking, changing the palette and reusing the speaker cache are deterministic", () => {
  const draw = createFilm(createCanvas);
  const canvas = createCanvas(480, 270);
  const render = (frame, values = project) => {
    draw(canvas.getContext("2d"), frame, values);
    return createHash("sha256").update(canvas.data()).digest("hex");
  };
  const frames = [0, 50, 155, 235, 310, 420, 478, 540, 630, 719];
  const forward = frames.map(f => render(f));
  assert.equal(new Set(forward).size, frames.length);
  for (const edit of [{ brand: "Beam" }, { title: "Loud." }, { accent: "Lime" }, { accent: "Blue" }]) {
    assert.notEqual(render(310, { ...project, ...edit }), forward[4]);
  }
  assert.deepEqual(frames.toReversed().map(f => render(f)), forward.toReversed());
});

test("the offline render reads escaped project values as data and rejects invalid fields", t => {
  const dir = mkdtempSync(join(tmpdir(), "launch-project-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "saved.html");
  const source = read("dist/launch.html").replace("const project =", 'throw Error("do not run");\nconst project =');
  writeFileSync(file, source.replace('"Forma"', '"A\\u003cB"'));
  assert.equal(readProject(file).brand, "A<B");
  for (const value of ['""', 'String("A")', '42', '"123456789012345"']) {
    writeFileSync(file, source.replace('"Forma"', value));
    assert.throws(() => readProject(file));
  }
  writeFileSync(file, source.replace('"Orange"', '"Yellow"'));
  assert.throws(() => readProject(file), /accent/);
});

test("the public minimumJerk ease is monotone, symmetric and rests at both endpoints", () => {
  assert.equal(minimumJerk(0), 0);
  assert.equal(minimumJerk(1), 1);
  for (let i = 1; i <= 100; i++) {
    const t = i / 100;
    assert.ok(minimumJerk(t) > minimumJerk(t - .01));
    assert.ok(Math.abs(minimumJerk(t) + minimumJerk(1 - t) - 1) < 1e-12);
  }
  assert.ok(minimumJerk(.001) < 1e-8);
  assert.ok(1 - minimumJerk(.999) < 1e-8);
});
