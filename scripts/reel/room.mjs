import { clamp01, lerp } from "../../src/core/math.ts";
import { ink, chalk, accent, spark, move, TAU, tint } from "./design.mjs";

// A 1D colour response through shadow, reflected light, saturated silk and highlights.
function spectrum(hot) {
  const hue = hot === spark ? tint(hot, accent, 0.072) : hot;
  const colors = [ink, ink, tint(ink, hue, .09), tint(ink, hue, .37), tint(ink, hue, .74),
    hue, tint(hue, chalk, .33), tint(hue, chalk, .76), chalk, chalk];
  const lut = new Uint32Array(1024);
  for (let i = 0; i < lut.length; i++) {
    const k = i / lut.length * (colors.length - 1);
    const hex = tint(colors[Math.floor(k)], colors[Math.ceil(k)], k % 1);
    const rgb = parseInt(hex.slice(1), 16);
    lut[i] = 0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >> 16;
  }
  return lut;
}

// The ridges are integrated along scanlines. Refraction changes with y, which
// lets each fold bend continuously all the way through the scene transition.
export function lightField(makeCanvas, width, hot) {
  const height = width * 9 / 16;
  const canvas = makeCanvas(width, height), ctx = canvas.getContext("2d");
  const data = ctx.createImageData(width, height);
  const pixels = new Uint32Array(data.data.buffer);
  const palette = spectrum(hot);
  const ridges = Float32Array.from({ length: 1024 }, (_, i) => {
    const u = i / 1024;
    return .22 * Math.sin(TAU * (u - .24)) + .9 * (u - .5) - .9 * Math.pow(u, 22);
  });
  return (target, beat) => {
    const open = move(beat, .01, 1.21);
    const wrap = move(beat, 2.32, 1.48);
    const pulse = move(beat, 5.94, 1.8);
    const dark = move(beat, 7.25, 2.25);
    const fall = move(beat, 11.2, 1.9);
    const closing = beat >= 19;
    const flare = closing ? .82 + .09 * Math.cos((beat - 20.45) * 1.34) : .79;
    const cx = closing ? .1 * Math.cos(beat) : -.7 + .25 * Math.sin(beat * 1.48);
    const waves = closing ? 0 : 1 - open + wrap;
    const pitch = 8.6 - 3.2 * wrap + 6.9 * pulse - 4 * fall;
    const spread = lerp(.96, 1.47, open) - wrap * .9;
    const drift = -.25 * Math.cos(beat * 1.44) - .8 * pulse;
    let index = 0;
    for (let row = 0; row < height; row++) {
      const y = row / height * 2 - 1;
      const bend = .142 * Math.sin(y * 2.2 + beat * .67) + .05 * y * y + .1 * Math.sin(.93 * beat);
      const edge = (y + .36) * (y + .36) * .11;
      const wall = (1 - open) * (.36 - .2 * y) + wrap * (.2 + .18 * Math.sin(y * 2.4 + beat * .7));
      const highlight = .69 - .44 * dark + .3 * fall;
      for (let col = 0; col < width; col++) {
        const x = col / width * 2 - 1;
        const dx = x - cx;
        const bloom = flare - .54 * dx * dx - (closing ? 1.26 : .66) * (1 - y) * (1 - y);
        let intensity = bloom;
        if (waves > 0) {
          const r = Math.abs(x + bend - drift * wrap);
          const fold = ridges[(r * pitch * 1024 + 300 * Math.sin(beat) + 4096) & 1023];
          const silk = (r - spread) * .85 + wall + .65 + fold * .34;
          const pool = highlight + .32 * Math.sin((x + bend) * 3.25 - beat * .64) +
            .16 * Math.cos(beat * .85 - 3 * y) - edge + fold * .35;
          const panel = lerp(Math.min(silk, 1.04), pool, wrap);
          intensity = lerp(Math.max(0, bloom), panel, waves);
          // A sheet of light overtakes the editor as the project becomes print.
          if (beat > 6 && beat < 8) {
            const gap = x + bend - 1.52 + 3.2 * pulse;
            intensity += .63 / (1 + 16 * gap * gap);
          }
        }
        pixels[index++] = palette[(clamp01(intensity) * 1023) | 0];
      }
    }
    ctx.putImageData(data, 0, 0);
    target.drawImage(canvas, 0, 0, 1920, 1080);
  };
}

// A repeating seeded texture replaces media files. Soft light leaves the deepest
// shadows and brightest highlights cleaner than the midtones.
export function emulsion(makeCanvas) {
  const tile = makeCanvas(384, 384), c = tile.getContext("2d");
  const data = c.createImageData(384, 384);
  let seed = 14021;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 127 + (random() + random() - 1) * 126;
    data.data.set([v, v, v, 255], i);
  }
  c.putImageData(data, 0, 0);
  return (ctx, frame, strength) => {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = strength;
    ctx.translate(-(frame * 179 % 384), -(frame * 101 % 384));
    ctx.fillStyle = ctx.createPattern(tile, "repeat");
    ctx.fillRect(0, 0, 2304, 1464);
    ctx.restore();
  };
}
