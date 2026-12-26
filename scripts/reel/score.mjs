import { renderSoundtrack } from "../../src/audio/mix.ts";
import { clock, beats } from "./timeline.mjs";

// Original instrumental and foley, synthesized on the same grid as the picture.
// Leave a break for the typewriter and a final downbeat for the mark.
export function renderScore(project) {
  const music = {
    pad: true, level: .94,
    chords: [
      { bass: 35, notes: [54, 61, 62, 69] }, { bass: 35, notes: [54, 57, 61, 64] },
      { bass: 38, notes: [57, 64, 66, 73] }, { bass: 33, notes: [56, 59, 61, 68] },
      { bass: 40, notes: [59, 62, 66, 68] }, { bass: 35, notes: [54, 61, 64, 69] },
    ],
    kick: [[0, 3], [6, 15], [16, 19], [20, 21]],
    bass: [[0, 3], [6, 15.5], [16, 19], [20, 21]],
    arp: [[1, 3], [5.5, 6.5], [8, 12.5], [13.5, 15.5], [17, 19], [20, 21.5]],
    hat: [[7, 15], [16, 19]], clap: [[1, 2], [7, 16], [17, 18]],
  };
  const cues = [
    { at: 0, kind: "hit", gain: .42 }, { at: .53, kind: "pop", gain: .27 },
    { at: 2.9, kind: "whoosh", gain: .28 }, { at: 3.2, kind: "click", gain: .51 },
    project.ending === "Brand" ? { at: 3.93, kind: "swell", dur: 1.51, gain: .32 } :
      { at: 3.93, kind: "typing", dur: 1.51, steps: Array.from(project.title).length, gain: .87 },
    { at: 5.84, kind: "click", gain: .72 }, { at: 6.77, kind: "whoosh", gain: .43, pan: -.42 },
    { at: 7.08, kind: "swoosh", dur: 1.29, gain: .34, pan: .28 },
    { at: 8.1, kind: "tick", dur: 1.41, gain: .3 }, { at: 9.63, kind: "hit", gain: .47 },
    { at: 11.22, kind: "swell", dur: 1.6, gain: .23 }, { at: 12.69, kind: "whoosh", gain: .32 },
    { at: 13.03, kind: project.template === "App" ? "click" : "tick", dur: .69, gain: .56 }, { at: 14, kind: project.template === "App" ? "chime" : "click", gain: .55 },
    { at: 15.64, kind: "whoosh", gain: .4 }, { at: 16.17, kind: "pop", gain: .42 },
    { at: 17.12, kind: "shimmer", dur: 2, gain: .28 }, { at: 19.77, kind: "whoosh", gain: .31 },
    { at: 20, kind: "hit", gain: .54 }, { at: 20.66, kind: "chime", gain: .47 },
  ];
  return renderSoundtrack({
    bpm: clock.bpm, beats, seed: 613, music, cues, tail: 0, targetLUFS: -15.8, fadeOut: 1.34,
  });
}
