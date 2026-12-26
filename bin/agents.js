import { lstatSync, readFileSync, writeFileSync } from "node:fs";

const usage = `Usage: npx @demotion/cli agents [--brief | --install]
  agents            print the video creation guide
  agents --brief    print an editable video brief
  agents --install  add AGENTS.md and VIDEO-BRIEF.md in the current directory
If AGENTS.md is occupied, use DEMOTION.md. Existing files are preserved.`;

const readTemplate = name => readFileSync(new URL("../template/" + name, import.meta.url), "utf8");

// Only reuse matching regular files. Never follow an existing link or overwrite
// a creator's project instructions, even on a later install with a changed guide.
function install(name, content) {
  try {
    writeFileSync(name, content, { flag: "wx" });
    console.log("Created " + name);
    return true;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const file = lstatSync(name);
    if (name === "VIDEO-BRIEF.md" && !file.isFile()) {
      throw new Error("VIDEO-BRIEF.md is not a regular file. Run demotion agents --brief to print the brief.");
    }
    const matches = file.isFile() && file.size === Buffer.byteLength(content)
      && readFileSync(name, "utf8") === content;
    console.log("Kept " + name);
    return matches;
  }
}

export function agents(args) {
  if (args.length > 1) throw new Error(usage);
  if (["--help", "-h"].includes(args[0])) return console.log(usage);
  if (!args.length) return process.stdout.write(readTemplate("AGENTS.md"));
  if (args[0] === "--brief") return process.stdout.write(readTemplate("VIDEO-BRIEF.md"));
  if (args[0] !== "--install") throw new Error(usage);

  const guide = readTemplate("AGENTS.md");
  const name = install("AGENTS.md", guide) ? "AGENTS.md" : "DEMOTION.md";
  if (name === "DEMOTION.md" && !install(name, guide)) {
    throw new Error("Both guide paths are occupied. Run demotion agents to print the current guide and merge it manually.");
  }
  install("VIDEO-BRIEF.md", readTemplate("VIDEO-BRIEF.md"));
  console.log(`Fill in VIDEO-BRIEF.md. Ask your agent to read ${name} and VIDEO-BRIEF.md before creating the video.`);
}
