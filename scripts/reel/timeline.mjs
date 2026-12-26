import { createBeatClock } from "../../src/core/clock.ts";

export const clock = createBeatClock({ bpm: 120, fps: 60 });
export const beats = 24;
