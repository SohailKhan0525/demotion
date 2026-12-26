import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { readProject } from "../scripts/reel/project.mjs";

function setup(t) {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "demotion-options-")));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const file = name => join(cwd, name);
  const cli = (...args) => spawnSync(process.execPath, [resolve("bin/demotion.js"), ...args], {
    cwd, encoding: "utf8", env: { ...process.env, PATH: cwd },
  });
  return { cwd, file, cli };
}

test("launch writes only the selected settings and escapes HTML, quotes and replacement syntax", t => {
  const { cli, file } = setup(t);
  const brand = 'A "$&" \\ B', title = "</script><script>$' $1";
  const result = cli("launch", "--brand", brand, "--title", title, "--accent", "bLue",
    "--template", "SPEAKER", "--ending", "brand", "--", "-my film.html");
  assert.equal(result.status, 0, result.stderr);
  const saved = file("-my film.html");
  assert.deepEqual(readProject(saved), { brand, title, accent: "Blue", template: "Speaker", ending: "Brand" });
  const html = readFileSync(saved, "utf8");
  assert.ok(!html.includes("</script><script>"));
  assert.ok(html.includes("\\u003c/script>"));
  assert.match(cli("launch", "--title", "Oops", "--", "-my film.html").stderr, /already exists/);
  assert.equal(readFileSync(saved, "utf8"), html);
  const example = cli("launch", "--brand", "Orbit", "--title", "Press play.", "--template", "speaker", "--ending", "brand", "orbit.html");
  assert.equal(example.status, 0, example.stderr);
  assert.deepEqual(readProject(file("orbit.html")), {
    brand: "Orbit", title: "Press play.", accent: "Orange", template: "Speaker", ending: "Brand",
  });
  assert.equal(cli("launch", "--accent=lime").status, 0);
  assert.deepEqual(readProject(file("launch.html")), { ...readProject(), accent: "Lime" });
});

test("launch rejects malformed options before creating output", t => {
  const { cwd, cli } = setup(t);
  assert.match(cli("launch", "-h").stdout, /--template/);
  for (const option of [
    ["--brand", "  "], ["--brand", "123456789012345"], ["--title", "a\nb"],
    ["--title", "z".repeat(33)], ["--accent", "red"], ["--template", "posters"],
    ["--ending", "none"], ["--brand"], ["--unknown"], ["--title", "--accent", "lime"],
  ]) {
    const result = cli("launch", ...option);
    assert.equal(result.status, 1, option.join(" "));
    assert.ok(result.stderr.includes(option[0].slice(2)), result.stderr);
    assert.doesNotMatch(result.stderr, /at file:/);
  }
  assert.deepEqual(readdirSync(cwd), []);
});

test("0.6 projects retain their speaker demo and scripts are never evaluated", t => {
  const { file } = setup(t);
  const legacy = `<script id="project">
throw new Error("must not run");
const project = {
  brand: "Forma",
  title: "In full color.",
  accent: "Orange"
};
</script>`;
  const target = file("legacy.html");
  writeFileSync(target, legacy);
  assert.deepEqual(readProject(target), {
    brand: "Forma", title: "In full color.", accent: "Orange", template: "Speaker", ending: "Demotion",
  });
  for (const invalid of ['String("Forma")', '"foo" + "bar"', '42', '"\\q"']) {
    writeFileSync(target, legacy.replace('"Forma"', invalid));
    assert.throws(() => readProject(target), /project/i);
  }
});

test("render explains prerequisites and rejects invalid or occupied paths before encoding", t => {
  const { cwd, cli, file } = setup(t);
  assert.match(cli("render", "--help").stdout, /ffprobe/);
  assert.match(cli("render").stderr, /Usage/);
  assert.match(cli("render", ".").stderr, /HTML/);
  writeFileSync(file("bad.html"), "<html></html>");
  assert.match(cli("render", "bad.html").stderr, /demotion launch/);
  assert.equal(cli("launch").status, 0);
  assert.match(cli("render", "launch.html", "clip.webm").stderr, /mp4/);
  assert.match(cli("render", "launch.html").stderr, /Install FFmpeg/);
  assert.ok(!readdirSync(cwd).includes("launch.mp4"));
  mkdirSync(file("folder.mp4"));
  writeFileSync(file("launch.mp4"), "keep me");
  for (const target of ["folder.mp4", "launch.mp4"]) {
    const result = cli("render", "launch.html", target);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /already exists/);
  }
  assert.equal(readFileSync(file("launch.mp4"), "utf8"), "keep me");
});

// Run the real command in isolation with a recording stub in place of the expensive encoder.
test("render passes parsed settings and the selected absolute filename to the renderer", { skip: process.platform === "win32" }, t => {
  const { cwd, cli, file } = setup(t);
  assert.equal(cli("launch", "--ending", "brand", "--", "-project.html").status, 0);
  mkdirSync(file("bin"));
  mkdirSync(file("dist"));
  for (const name of ["bin/demotion.js", "dist/project.js", "package.json"]) copyFileSync(name, file(name));
  for (const tool of ["ffmpeg", "ffprobe"]) writeFileSync(file(tool), '#!/bin/sh\n[ "$1" = "-version" ]\n', { mode: 0o755 });
  writeFileSync(file("dist/render.js"), `import { writeFileSync } from "node:fs";
    export async function renderMovie(project, target) {
      writeFileSync(target, JSON.stringify({ project, target }), {flag: "wx"});
    }`);
  const project = readProject(file("-project.html"));
  for (const output of [[], ["-movie one.mp4"]]) {
    const target = file(output[0] ?? "launch.mp4");
    const result = spawnSync(process.execPath, ["bin/demotion.js", "render", "--", "-project.html", ...output],
      { cwd, encoding: "utf8", env: { ...process.env, PATH: cwd } });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(readFileSync(target, "utf8")), { project, target });
  }
});
