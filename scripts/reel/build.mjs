import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const file = path => new URL(path, import.meta.url);
const source = path => readFileSync(file(path), "utf8");
const fonts = [
  ["Archivo", "ArchivoVariable", "100 900", "archivo"],
  ["JetBrains Mono", "JetBrainsMonoVariable", "100 800", "jetbrains-mono"],
  ["Abril Fatface", "AbrilFatface", "400", "abril-fatface"],
];

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(file("film.mjs"))],
  bundle: true,
  platform: "browser",
  target: "es2020",
  format: "iife",
  globalName: "Demotion",
  write: false,
});

// Keep the editable project above the bundled code and font data in the HTML.
const faces = fonts.map(([family, filename, weight]) => {
  const data = readFileSync(file(`../../public/fonts/${filename}.woff2`)).toString("base64");
  return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
});
const licenses = [source("../../LICENSE"), ...fonts.map(([, , , slug]) =>
  source(`../../public/fonts/licenses/OFL-${slug}.txt`))];
const html = source("player.html")
  .replace("/* renderer */", () => outputFiles[0].text)
  .replace("/* typefaces */", () => faces.join("\n"))
  .replace('/* brief */""', () => JSON.stringify(source("../../template/VIDEO-BRIEF.md")).replaceAll("<", "\\u003c"))
  .replace("<!-- licenses -->", () => `<!--\n${licenses.join("\n")}\n-->`);

mkdirSync(file("../../dist/"), { recursive: true });
writeFileSync(file("../../dist/launch.html"), html);

// Bundle the same film and parsing code used by source renders for npm users.
// Keep the native Canvas binding external so npm selects the correct platform.
await build({
  entryPoints: { project: fileURLToPath(file("project.mjs")), render: fileURLToPath(file("encode.mjs")) },
  outdir: fileURLToPath(file("../../dist/")), bundle: true, format: "esm", platform: "node",
  target: "node22", external: ["@napi-rs/canvas"],
});
