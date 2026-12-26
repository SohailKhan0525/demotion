import { readFileSync } from "node:fs";

// Read only the three quoted values written by Save project. Never execute
// scripts from a project supplied to the renderer.
export function readProject(path = new URL("player.html", import.meta.url)) {
  const html = readFileSync(path, "utf8");
  const code = html.match(/<script id="project">([\s\S]*?)<\/script>/)?.[1];
  const block = code?.match(/const project = \{\s*brand: (.+),\s*title: (.+),\s*accent: (.+)\s*\};/);
  if (!block) throw new Error("Expected an HTML file saved by demotion launch");
  const [brand, title, accent] = block.slice(1).map(value => JSON.parse(value));
  for (const [value, max] of [[brand, 14], [title, 32]]) {
    if (typeof value !== "string" || !value.trim() || value.length > max || /[\r\n]/.test(value)) {
      throw new Error("Expected a brand of 1–14 characters and a title of 1–32 characters");
    }
  }
  if (!["Orange", "Blue", "Lime"].includes(accent)) throw new Error("Unknown accent");
  return { brand: brand.trim(), title: title.trim(), accent };
}
