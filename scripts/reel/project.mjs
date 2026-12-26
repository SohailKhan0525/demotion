import { readFileSync } from "node:fs";

// The source player and the built, self-contained player use the same format.
const player = new URL(import.meta.url.endsWith(".mjs") ? "player.html" : "launch.html", import.meta.url);
const fields = ["brand", "title", "accent", "template", "ending"];
const literal = String.raw`("(?:[^"\\\r\n]|\\.)*")`;
const field = name => name + String.raw`\s*:\s*` + literal;
const comma = String.raw`\s*,\s*`;
// 0.6 projects contain just the first three fields. Only parse JSON strings,
// even when other scripts or expressions are present in the HTML file.
const declaration = new RegExp(
  String.raw`\bconst\s+project\s*=\s*\{\s*` +
  fields.slice(0, 3).map(field).join(comma) +
  "(?:" + comma + fields.slice(3).map(field).join(comma) + ")?" +
  String.raw`\s*\}\s*;`
);

function choice(name, value, allowed) {
  const result = allowed.find(item => item.toLowerCase() === value.toLowerCase());
  if (!result) throw new Error(`Unknown ${name}. Choose ${allowed.join(" or ").toLowerCase()}.`);
  return result;
}

function validate({ brand, title, accent, template = "Speaker", ending = "Demotion" }) {
  for (const [name, value, max] of [["brand", brand, 14], ["title", title, 32]]) {
    if (!value.trim() || value.length > max || /[\r\n]/.test(value)) {
      throw new Error(`Expected ${name} to be a single line of 1–${max} characters.`);
    }
  }
  return {
    brand: brand.trim(),
    title: title.trim(),
    accent: choice("accent", accent, ["Orange", "Blue", "Lime"]),
    template: choice("template", template, ["App", "Speaker"]),
    ending: choice("ending", ending, ["Brand", "Demotion"]),
  };
}

function parse(html) {
  const script = html.match(/<script id="project">([\s\S]*?)<\/script>/)?.[1];
  const match = script?.match(declaration);
  if (!match) throw new Error("Expected an HTML project saved by demotion launch with double-quoted settings.");
  const project = {};
  for (const [i, key] of fields.entries()) {
    if (match[i + 1] === undefined) continue;
    try {
      project[key] = JSON.parse(match[i + 1]);
    } catch {
      throw new Error(`Invalid string in project field ${key}. Use a double-quoted JSON string.`);
    }
  }
  return { source: match[0], project: validate(project) };
}

export function readProject(path = player) {
  return parse(readFileSync(path, "utf8")).project;
}

export function launchHTML(overrides = {}) {
  const html = readFileSync(player, "utf8");
  if (!Object.keys(overrides).length) return html;
  const { source, project } = parse(html);
  const values = validate({ ...project, ...overrides });
  const lines = fields.map(key => "  " + key + ": " + JSON.stringify(values[key]).replaceAll("<", "\\u003c"));
  // The callback preserves literal replacement sequences such as $& in copy.
  return html.replace(source, () => "const project = {\n" + lines.join(",\n") + "\n};");
}
