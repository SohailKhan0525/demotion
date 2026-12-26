import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

const content = name => readFileSync(name, "utf8");
const guide = content("template/AGENTS.md");
const brief = content("template/VIDEO-BRIEF.md");

function setup(t) {
  const cwd = mkdtempSync(join(tmpdir(), "demotion-guide-"));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const cli = (...args) => spawnSync(process.execPath, [resolve("bin/demotion.js"), ...args], { cwd, encoding: "utf8" });
  return { cwd, cli, read: name => content(join(cwd, name)) };
}

test("printable creator resources work outside a project and never write by default", t => {
  const { cwd, cli } = setup(t);
  assert.match(cli("--help").stdout, /agents \[--brief \| --install\]/);
  assert.match(cli("agents", "--help").stdout, /--install/);
  assert.match(cli("review", "-h").stdout, /ffprobe/);
  assert.equal(cli("agents").stdout, guide);
  assert.equal(cli("agents", "--brief").stdout, brief);
  assert.doesNotMatch(guide, /NPM_SECRET|semantic-release|Conventional Commits/);
  for (const args of [["--install", "subfolder"], ["--install", "--brief"], ["--force"]]) {
    assert.equal(cli("agents", ...args).status, 1);
  }
  assert.deepEqual(readdirSync(cwd), []);
});

test("new projects and npm ship the same guide, brief and assistant pointers", t => {
  const { cli, read } = setup(t);
  const init = cli("init", "My film");
  assert.equal(init.status, 0, init.stderr);
  assert.match(init.stdout, /VIDEO-BRIEF.md/);
  assert.equal(read("My film/AGENTS.md"), guide);
  assert.equal(read("My film/VIDEO-BRIEF.md"), brief);
  assert.match(read("My film/CLAUDE.md"), /^@AGENTS\.md/m);
  assert.match(read("My film/.github/copilot-instructions.md"), /AGENTS\.md.*VIDEO-BRIEF\.md/);
  const pkg = JSON.parse(content("package.json"));
  for (const file of ["AGENTS.md", "VIDEO-BRIEF.md", "CLAUDE.md", "_dot_github/copilot-instructions.md"]) {
    assert.ok(pkg.files.includes("template/" + file));
  }
  const command = "npx --yes " + pkg.name + "@" + pkg.config.showcaseTag.slice(1) + " agents";
  assert.ok(content("README.md").includes(command + " --install"));
  assert.ok(content("dist/launch.html").includes(command));
  assert.ok(content("dist/launch.html").includes(JSON.stringify(brief).replaceAll("<", "\\u003c")));
});

test("an existing project gets only the guide and brief and reinstallation keeps edits", t => {
  const { cwd, cli, read } = setup(t);
  const install = () => cli("agents", "--install");
  assert.equal(install().status, 0);
  assert.equal(read("AGENTS.md"), guide);
  assert.equal(read("VIDEO-BRIEF.md"), brief);
  writeFileSync(join(cwd, "VIDEO-BRIEF.md"), "A film about a real bus route");
  assert.equal(install().status, 0);
  assert.deepEqual(readdirSync(cwd).sort(), ["AGENTS.md", "VIDEO-BRIEF.md"]);
  writeFileSync(join(cwd, "AGENTS.md"), "Project instructions");
  assert.match(install().stdout, /read DEMOTION\.md/);
  assert.equal(read("DEMOTION.md"), guide);
  assert.equal(install().status, 0);
  writeFileSync(join(cwd, "DEMOTION.md"), "Existing creative direction");
  assert.equal(install().status, 1);
  assert.equal(read("DEMOTION.md"), "Existing creative direction");
  assert.equal(read("AGENTS.md"), "Project instructions");
  assert.equal(read("VIDEO-BRIEF.md"), "A film about a real bus route");
});

test("installation preserves symbolic links, including dangling ones", { skip: process.platform === "win32" }, t => {
  const { cwd, cli, read } = setup(t);
  writeFileSync(join(cwd, "original"), "local instructions");
  symlinkSync("original", join(cwd, "AGENTS.md"));
  symlinkSync("missing", join(cwd, "VIDEO-BRIEF.md"));
  assert.match(cli("agents", "--install").stderr, /regular file/);
  assert.equal(read("original"), "local instructions");
  assert.equal(read("DEMOTION.md"), guide);
  assert.ok(!readdirSync(cwd).includes("missing"));
});
