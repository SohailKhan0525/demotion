import path from "node:path";
import { reviewFilm } from "../review-film.mjs";
import { clock, marks, seconds } from "./timeline.mjs";

const film = path.resolve(process.argv[2] || "out/source-reel/demotion-showcase.mp4");
reviewFilm(film, { fps: clock.fps, seconds, marks });
