// The repository contains source and notices only. Stage the exact Latin
// subsets from the locked Fontsource packages for Studio and the npm starter.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const dest = new URL("../public/fonts/", import.meta.url);
mkdirSync(dest, { recursive: true });
const fonts = [
  ["@fontsource-variable/archivo", "standard", "ArchivoVariable"],
  ["@fontsource-variable/jetbrains-mono", "wght", "JetBrainsMonoVariable"],
  ["@fontsource/abril-fatface", "400", "AbrilFatface"],
  ...[500, 600, 700].map(weight => ["@fontsource/barlow-semi-condensed", weight, "BarlowSemiCondensed-" + weight]),
];
for (const [pkg, axes, target] of fonts) {
  const file = pkg.split("/")[1] + "-latin-" + axes + "-normal.woff2";
  copyFileSync(require.resolve(pkg + "/files/" + file), new URL(target + ".woff2", dest));
}
