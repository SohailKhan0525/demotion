import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { runInNewContext, Script } from "node:vm";

test("launch writes the offline film and never overwrites edits", t => {
  const cwd = mkdtempSync(join(tmpdir(), "demotion-launch-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const cli = (...args) => spawnSync(process.execPath, [resolve("bin/demotion.js"), ...args], { cwd, encoding: "utf8" });
  assert.match(cli("--help").stdout, /launch \[file\.html\]/);
  assert.match(cli("launch", "--help").stdout, /launch\.html/);
  for (const args of [["--unknown"], ["a", "b"], [""]]) assert.equal(cli("launch", ...args).status, 1);
  assert.deepEqual(readdirSync(cwd), []);
  for (const args of [[], ["My film.html"], ["--", "-file.html"]]) {
    const target = join(cwd, args.at(-1) ?? "launch.html");
    assert.equal(cli("launch", ...args).status, 0);
    assert.deepEqual(readFileSync(target), readFileSync("dist/launch.html"));
    writeFileSync(target, "my edits");
    const retry = cli("launch", ...args);
    assert.equal(retry.status, 1);
    assert.match(retry.stderr, /already exists/);
    assert.equal(readFileSync(target, "utf8"), "my edits");
  }
});

test("the offline launch editor includes its renderer, score, editable project, fonts and notices", () => {
  const html = readFileSync("dist/launch.html", "utf8");
  assert.doesNotMatch(html, /<(?:script|img|video|audio)\b[^>]*\bsrc\s*=/i);
  assert.doesNotMatch(html, /data:(?:audio|video)\//i);
  const scripts = [...html.matchAll(/<script(?: id="(\w+)")?>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 3);
  const code = id => scripts.find(([, name]) => name === id)[2];
  const project = runInNewContext(code("project") + "\nJSON.stringify(project)");
  assert.deepEqual(JSON.parse(project), { brand: "Tempo", title: "Find your focus.", accent: "Orange", template: "App", ending: "Demotion" });
  // Run the exact browser bundle with no DOM, as it runs inside the audio worker.
  const renderer = new Script("(() => {\n" + code("renderer") + "\nreturn Demotion; })()").runInThisContext();
  assert.equal(typeof renderer.createFilm, "function");
  const { left, right, sampleRate, peak } = renderer.renderScore(JSON.parse(project));
  assert.equal(sampleRate, 48000);
  assert.equal(left.length, sampleRate * 12);
  assert.equal(right.length, left.length);
  assert.ok(peak > 0 && peak < 1);
  assert.notDeepEqual(left, right);
  assert.doesNotThrow(() => new Script(code(undefined)));
  for (const font of ["ArchivoVariable", "JetBrainsMonoVariable", "AbrilFatface"]) {
    assert.ok(html.includes(readFileSync(`public/fonts/${font}.woff2`, "base64")));
  }
  for (const license of ["archivo", "jetbrains-mono", "abril-fatface"]) {
    assert.ok(html.includes(readFileSync(`public/fonts/licenses/OFL-${license}.txt`, "utf8")));
  }
  assert.ok(html.includes(readFileSync("LICENSE", "utf8")));
});

test("the README preview, editor instructions and release request agree on one edition", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const tag = pkg.config.showcaseTag;
  const release = JSON.parse(readFileSync(".github/npm-release-request.json", "utf8"));
  if (release.film === "showcase") assert.equal("v" + release.version, tag);
  const readme = readFileSync("README.md", "utf8");
  const html = readFileSync("dist/launch.html", "utf8");
  assert.ok(html.includes("npx --yes " + pkg.name + "@" + tag.slice(1) + " render launch.html film.mp4"));
  for (const file of ["preview.gif", "launch.html", "demotion-showcase.mp4"]) {
    assert.ok(readme.includes("/releases/download/" + tag + "/" + file));
  }
});
