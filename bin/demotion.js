#!/usr/bin/env node
// demotion CLI — create a project, render a film or synthesize a soundtrack.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));

const HELP = `demotion ${pkg.version}
Motion graphics, written in code.

Usage:
  npx ${pkg.name} init <folder>    create a new video project in <folder>
  npx ${pkg.name} agents [--brief | --install]
                                print the video guide or brief, or install both
  npx ${pkg.name} review <video.mp4> [sheet.jpg]
                                sample a local render for visual review
  npx ${pkg.name} launch [file.html] [options]
                                create an offline film (see launch --help)
  npx ${pkg.name} render <launch.html> [output.mp4]
                                export a launch project with stereo audio
  npx ${pkg.name} demo [file.html] copy the editable, offline Canvas launch demo
  npx ${pkg.name} showcase         print links to the toolkit film, guide and tagged source
  npx ${pkg.name} --help           show this help
  npx ${pkg.name} audio <cues.json> [out.wav]
                                render a beat-synced soundtrack (music + sound effects)
  npx ${pkg.name} license          print the Demotion license
  npx ${pkg.name} --version        print the version

Demotion uses the MIT License. Remotion and the bundled fonts have their own terms.
`;

const copyDir = (from, to, vars) => {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    // Rendering the starter in a checkout can create template/node_modules/.cache.
    if (entry.isDirectory() && entry.name === "node_modules") continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name.replace(/^_dot_/, "."));
    if (entry.isDirectory()) copyDir(src, dst, vars);
    else {
      let text = fs.readFileSync(src);
      if (/\.(json|ts|tsx|md|gitignore)$/.test(entry.name) || entry.name.startsWith("_dot_")) {
        let s = text.toString("utf8");
        for (const [k, v] of Object.entries(vars)) s = s.split(k).join(v);
        text = Buffer.from(s);
      }
      fs.writeFileSync(dst, text);
    }
  }
};

const [cmd, ...args] = process.argv.slice(2);

if (!cmd || cmd === "--help" || cmd === "-h") {
  console.log(HELP);
} else if (cmd === "--version" || cmd === "-v") {
  console.log(pkg.version);
} else if (cmd === "agents" || cmd === "review") {
  try {
    if (cmd === "agents") {
      const { agents } = await import("./agents.js");
      agents(args);
    } else {
      const { review } = await import("./review.js");
      await review(args);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
} else if (cmd === "showcase") {
  const usage = `Usage: npx ${pkg.name} showcase`;
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
    console.log(usage);
  } else if (args.length) {
    console.error(usage);
    process.exitCode = 1;
  } else {
    const tag = pkg.config.showcaseTag;
    const repo = pkg.homepage.split("#")[0];
    console.log(`Demotion showcase (${tag})
Watch the film
${repo}/releases/download/${tag}/demotion-showcase.mp4

Chapter timings
${repo}/releases/download/${tag}/chapters.json

Read the guide
${repo}/blob/${tag}/docs/showcase/README.md

Download the editable source
${repo}/archive/refs/tags/${tag}.zip`);
  }
} else if (cmd === "launch" || cmd === "render") {
  const launch = cmd === "launch";
  const usage = launch ? `Usage: npx ${pkg.name} launch [file.html] [options]
Creates an editable, offline film in launch.html by default.
  --brand <name>       1–14 characters
  --title <text>       1–32 characters
  --accent <color>     orange, blue or lime
  --template <scene>   app or speaker
  --ending <cut>       brand for a product-only film, demotion for the CLI demo

  npx ${pkg.name} launch --brand Orbit --title "Press play." --template speaker --ending brand orbit.html`
    : `Usage: npx ${pkg.name} render <launch.html> [output.mp4]
Renders the settings saved in your HTML project to launch.mp4 by default.
Install FFmpeg with ffmpeg and ffprobe on PATH. Existing files are preserved.`;
  let target;
  try {
    const { parseArgs } = await import("node:util");
    const options = { help: { type: "boolean", short: "h" } };
    if (launch) {
      for (const key of ["brand", "title", "accent", "template", "ending"]) options[key] = { type: "string" };
    }
    const { values: { help, ...settings }, positionals: files } = parseArgs({ args, options, allowPositionals: true });
    if (help) {
      console.log(usage);
      process.exit(0);
    }
    if (files.some(file => !file.trim()) || (launch ? files.length > 1 : files.length < 1 || files.length > 2)) {
      throw new Error(usage);
    }
    target = launch ? files[0] ?? "launch.html" : files[1] ?? "launch.mp4";
    if (fs.lstatSync(target, { throwIfNoEntry: false })) throw new Error(`${target} already exists. Choose a new filename.`);
    const { launchHTML, readProject } = await import("../dist/project.js");
    if (launch) {
      fs.writeFileSync(target, launchHTML(settings), { flag: "wx" });
      console.log(`Created ${target}. Open it in a browser to edit, play or save a frame.`);
    } else {
      const [source] = files;
      if (!fs.statSync(source, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`Expected a saved HTML project at ${source}. Run demotion launch to create one.`);
      }
      if (!/\.mp4$/i.test(target)) throw new Error("Use an .mp4 filename for the rendered film.");
      const project = readProject(source);
      const { spawnSync } = await import("node:child_process");
      for (const tool of ["ffmpeg", "ffprobe"]) {
        if (spawnSync(tool, ["-version"], { stdio: "ignore" }).status !== 0) {
          throw new Error(`Cannot run ${tool}. Install FFmpeg with ffmpeg and ffprobe on PATH, then try again.`);
        }
      }
      const { renderMovie } = await import("../dist/render.js");
      await renderMovie(project, path.resolve(target));
      console.log(`Created ${target}.`);
    }
  } catch (error) {
    console.error(error.code === "EEXIST" ? `${target} already exists. Choose a new filename.` : error.message);
    if (error.code?.startsWith("ERR_PARSE_ARGS")) console.error(usage);
    process.exitCode = 1;
  }
} else if (cmd === "demo") {
  const usage = `Usage: npx ${pkg.name} demo [file.html]
Copies the offline title editor. The default filename is canvas-launch.html.`;
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
    console.log(usage);
    process.exit(0);
  }
  const files = args[0] === "--" ? args.slice(1) : args;
  if (files.length > 1 || files[0] === "" || (args[0] !== "--" && files[0]?.startsWith("-"))) {
    console.error(usage);
    process.exit(1);
  }
  const filename = "canvas-launch.html";
  const target = files[0] ?? filename;
  try {
    fs.copyFileSync(path.join(pkgRoot, "examples", filename), target, fs.constants.COPYFILE_EXCL);
  } catch (error) {
    console.error(error.code === "EEXIST" ? `${target} already exists. Choose a new filename.` : error.message);
    process.exit(1);
  }
  console.log(`Created ${target}. Open it in a browser to edit, play or save a frame.`);
} else if (cmd === "audio") {
  const specPath = args[0];
  const outPath = args[1] || "public/soundtrack.wav";
  if (!specPath || !fs.existsSync(specPath)) {
    console.error(`Usage: npx ${pkg.name} audio <cues.json> [out.wav]`);
    process.exit(1);
  }
  const { renderSoundtrack, encodeWav } = await import("../dist/audio.js");
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const t0 = Date.now();
  const s = renderSoundtrack(spec);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, encodeWav(s));
  console.log(`✔ ${outPath}  ${s.seconds.toFixed(1)}s  ${s.lufs.toFixed(1)} LUFS  peak ${(20 * Math.log10(s.peak)).toFixed(1)} dBFS  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
} else if (cmd === "license") {
  console.log(fs.readFileSync(path.join(pkgRoot, "LICENSE"), "utf8").trimEnd());
  console.log("\nFor bundled font notices and dependency terms, see THIRD_PARTY_NOTICES.md.");
} else if (cmd === "init") {
  const usage = `Usage: npx ${pkg.name} init <folder>
Quote a folder name containing spaces, for example: npx ${pkg.name} init "My Video"`;
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
    console.log(usage);
    process.exit(0);
  }
  const folders = args[0] === "--" ? args.slice(1) : args;
  if (folders.length !== 1 || !folders[0]) {
    console.error(usage);
    process.exit(1);
  }
  const [arg] = folders;
  const target = path.resolve(process.cwd(), arg);
  if (fs.existsSync(target) && (!fs.statSync(target).isDirectory() || fs.readdirSync(target).length > 0)) {
    console.error(`${arg} already exists and is not an empty directory.`);
    process.exit(1);
  }
  // The directory may contain spaces, Unicode or punctuation; npm names cannot.
  const normalizedName = path.basename(target).toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 214);
  const name = !normalizedName || ["node_modules", "favicon.ico"].includes(normalizedName)
    ? "my-video"
    : normalizedName;
  copyDir(path.join(pkgRoot, "template"), target, {
    __NAME__: name,
    __DEMOTION_VERSION__: pkg.version,
    __REMOTION_VERSION__: pkg.config.remotionVersion,
  });
  fs.cpSync(path.join(pkgRoot, "public", "fonts"), path.join(target, "public", "fonts"), { recursive: true });
  fs.copyFileSync(path.join(pkgRoot, "LICENSE"), path.join(target, "DEMOTION-LICENSE.txt"));
  console.log(`✔ Created ${arg}/`);
  console.log("✔ Copied fonts to public/fonts");
  console.log("Creating with AI? Start with VIDEO-BRIEF.md and AGENTS.md.");
  // Quote paths for the shell instructions, including leading dashes and apostrophes.
  const shellPath = arg.startsWith("-") ? target : arg;
  const cdPath = /^[a-zA-Z0-9_./-]+$/.test(shellPath)
    ? shellPath
    : "'" + shellPath.replaceAll("'", "'\\''") + "'";
  console.log(`Next: cd ${cdPath} && npm install && npm start`);
  console.log("");
  console.log("Starter code: MIT License (DEMOTION-LICENSE.txt).");
} else {
  console.error(`Unknown command: ${cmd}\n`);
  console.log(HELP);
  process.exit(1);
}
