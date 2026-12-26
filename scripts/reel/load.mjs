import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { GlobalFonts } from "@napi-rs/canvas";
const local = name => fileURLToPath(new URL(name, import.meta.url));
for (const [file, name] of [["ArchivoVariable", "Archivo"], ["JetBrainsMonoVariable", "JetBrains Mono"], ["AbrilFatface", "Abril Fatface"]]) {
  if (!GlobalFonts.registerFromPath(local("../../public/fonts/" + file + ".woff2"), name)) throw new Error("Missing " + name);
}
const result = await build({ entryPoints: [local("film.mjs")], bundle: true, platform: "node", format: "esm", write: false });
export const { clock, beats, createFilm, command, renderScore } = await import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].text).toString("base64"));
