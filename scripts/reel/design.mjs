import { demotionTheme } from "../../src/engine/theme.ts";
import { clamp01, lerp, minimumJerk, outBack, prog } from "../../src/core/math.ts";

export const { ink, chalk, field, spark, accent } = demotionTheme;
export const TAU = Math.PI * 2;
export const tint = (a, b, ratio) => {
  const channel = i => parseInt(a.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map(i =>
    Math.round(lerp(channel(i), parseInt(b.slice(i, i + 2), 16), clamp01(ratio))).toString(16).padStart(2, "0")
  ).join("");
};
export const grey = t => tint(ink, chalk, t);
export const metal = [0.65, 0.92, 0.73, 0.4, 0.88, 1, 0.84, 0.6, 0.72].map(grey);
export const paint = name => ({ Orange: spark, Blue: field, Lime: accent })[name] ?? spark;

// A minimum-jerk travel curve. Position, speed and acceleration join the hold smoothly.
export function move(beat, start, duration) {
  return minimumJerk(prog(beat, start, duration));
}
export const pop = (beat, start, duration, amount = 1.12) => outBack(amount)(prog(beat, start, duration));

export function ramp(gradient, colors) {
  for (let i = 0; i < colors.length; i++) gradient.addColorStop(i / (colors.length - 1), colors[i]);
  return gradient;
}

export function box(ctx, x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

export function type(ctx, text, x, y, size, color, options = {}) {
  const { family = "Archivo", weight = 500, align = "left", max = 1920, spacing = -0.053 } = options;
  ctx.font = weight + " " + size + 'px "' + family + '"';
  ctx.letterSpacing = size * spacing + "px";
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, max);
}
export const mono = { family: "JetBrains Mono", spacing: -0.025 };

// A horizontal plane with a feathered contact shadow.
export function shadow(ctx, x, y, rx, ry, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.globalAlpha *= opacity;
  circle(ctx, 0, 0, 1, ramp(ctx.createRadialGradient(0, 0, 0, 0, 0, 1),
    [ink, ink + "bc", ink + "40", ink + "00"]));
  ctx.restore();
}
