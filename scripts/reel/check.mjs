import fs from "node:fs";
import path from "node:path";
import { reviewFilm } from "../review-film.mjs";

const film = path.resolve(process.argv[2] || "out/showcase/demotion-showcase.mp4");
const marks = JSON.parse(fs.readFileSync(path.join(path.dirname(film), "chapters.json"), "utf8"));
reviewFilm(film, { fps: 60, seconds: 12, marks });
