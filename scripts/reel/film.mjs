import { clock, beats } from "./timeline.mjs";
import { clamp01, prog } from "../../src/core/math.ts";
import { accent, box, chalk, circle, grey, ink, mono, move, paint, pop, ramp, spark, TAU, tint, type } from "./design.mjs";
import { lightField, emulsion } from "./room.mjs";
import { buildSpeaker } from "./speaker.mjs";
import { appScene, brandCard, buildPhone, teaser } from "./app.mjs";
import { parade } from "./posters.mjs";

export { clock, beats };
export { renderScore } from "./score.mjs";
export const command = "npx @demotion/cli launch";
const middle = { align: "center" };
const W = 1920, H = 1080;

// Measure the entire phrase before revealing it, to hold the baseline and
// the left edge still as the later words snap into focus.
function phrase(c, words, b, start, end, color, size) {
  const out = move(b, end - .55, .6);
  c.save();
  c.translate(960, 580 - 122 * out);
  const scale = 1 + .047 * Math.cos((b - start) * 1.32) + .23 * out;
  c.scale(scale, scale);
  c.font = '530 ' + size + 'px "Archivo"';
  c.letterSpacing = -size * .055 + "px";
  const widths = words.map(w => c.measureText(w).width);
  const gap = size * .205;
  let x = -(widths.reduce((a, v) => a + v, 0) + (words.length - 1) * gap) * .5;
  words.forEach((word, i) => {
    const t = start + .156 * i;
    const entrance = pop(b, t, .79, .89);
    c.globalAlpha = (1 - out) * move(b, t, .42);
    type(c, word, x, 104 * (1 - entrance), size, color, { weight: 530, spacing: -.055 });
    x += widths[i] + gap;
  });
  c.restore();
}

function editor(c, b, project, hot) {
  const enter = pop(b, 2.48, 1.42, .68);
  const leave = move(b, 5.79, 1.65);
  const focus = move(b, 3.67, 1.88);
  const zoom = .84 * 1.26 ** focus * (.68 + .32 * enter) * (1 - .58 * leave);
  c.save();
  c.translate(960 - 18 * focus - 1620 * leave, 540 + 1210 * (1 - enter));
  c.rotate(-.09 * (1 - enter) + .022 * Math.cos(b * 1.78) - .17 * leave);
  c.scale(zoom, zoom);
  c.translate(-705, -364);
  c.shadowColor = ink + "a0";
  c.shadowBlur = 64;
  c.shadowOffsetY = 45;
  box(c, 0, 0, 1410, 728, 42, grey(.035));
  c.shadowColor = "transparent";
  c.lineWidth = 3;
  c.strokeStyle = ramp(c.createLinearGradient(0, 0, 1180, 728), [chalk + "a3", ink + "45", chalk + "5a"]);
  c.stroke();
  c.fillStyle = grey(.14);
  c.fillRect(0, 100, 1410, 2);
  [spark, chalk, accent].forEach((color, i) => circle(c, 53 + 39 * i, 52, 12, tint(color, ink, .11)));
  type(c, "‹ ›", 586, 65, 42, tint(hot, chalk, .42), mono);
  type(c, "launch.html", 672, 65, 36, grey(.85), mono);
  for (let i = 0; i < 3; i++) circle(c, 1315 + i * 19, 51, 4, grey(.53));
  const active = 2;
  const line = i => 185 + i * 81;
  c.fillStyle = grey(.096);
  c.fillRect(0, line(active) - 57, 1410, 78);
  const title = Array.from(JSON.stringify(project.title).slice(1, -1));
  const count = Math.floor(title.length * prog(b, 3.88, 1.49));
  const prop = tint(chalk, hot, .15);
  const value = tint(accent, chalk, .22);
  const sign = grey(.75);
  const key = tint(hot, chalk, .4);
  const lines = [
    [["const ", key], ["project ", prop], ["= {", sign]],
    [["  brand: ", prop], [JSON.stringify(project.brand), value], [",", sign]],
    [["  title: ", prop], ['"' + title.slice(0, count).join(""), value], ['"', value], [",", sign]],
    [["  accent: ", prop], [JSON.stringify(project.accent), value], [",", sign]],
    [["  template: ", prop], [JSON.stringify(project.template ?? "Speaker"), value], [",", sign]],
    [["  ending: ", prop], [JSON.stringify(project.ending ?? "Demotion"), value]],
    [["};", sign]],
  ];
  const widest = Math.max(25, title.length + 12, JSON.stringify(project.brand).length + 10);
  const size = Math.min(57, 1920 / widest);
  lines.forEach((tokens, i) => {
    const t = pop(b, 2.69 + i * .07, 1.02, .68);
    const y = line(i);
    type(c, String(i + 1), 66, y, 38, i === active ? chalk : grey(.39), mono);
    let x = 157 + 75 * (1 - t);
    tokens.forEach(([token, color], j) => {
      type(c, token, x, y, size, color, mono);
      x += c.measureText(token).width;
      if (i === active && j === 1 && (b < 5.52 || b > 5.88)) {
        box(c, x - 1, y - size * .87, 5, size * 1.12, 2, chalk);
      }
    });
  });
  c.restore();
}

// A halftone screen moving over a wave. The wave also acts as the mask that
// wipes away the product shot, so the last grille dots become the paper screen.
function paper(c, b, hot, words) {
  const rise = move(b, 14.84, 1.5);
  const sweep = move(b, 17.07, 2.7);
  const down = move(b, 19.05, 1.22);
  const edge = x => 1145 - 1365 * rise + 1310 * down +
    Math.sin(x / 191 + b * 3) * 59 + Math.cos(x / 84 - b * 1.84) * 21;
  c.beginPath();
  c.moveTo(-10, 1100);
  for (let x = -10; x < 1950; x += 10) c.lineTo(x, edge(x));
  c.lineTo(1950, 1100);
  c.fillStyle = chalk;
  c.fill();
  if (sweep < 1) {
    const fade = move(b, 17.09, 1.14);
    c.save();
    c.globalAlpha = 1 - fade;
    const radius = 5.9 * (1 - fade);
    if (radius > 0) {
      c.beginPath();
      for (let x = 0; x < 1932; x += 10) {
        const y0 = edge(x) - 33 + 1120 * move(b, 15.93, .84);
        const limit = Math.min(1090, y0 + 430);
        for (let y = Math.floor(y0 / 10) * 10; y < limit; y += 10) {
          const a = (y - y0) / 430;
          const r = radius * Math.sqrt(clamp01(Math.sin(Math.PI * a))) * (.82 + .21 * Math.sin(x * .014 + y * .032 + b * 8));
          if (r < .12) continue;
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, TAU);
        }
      }
      c.fillStyle = hot;
      c.fill();
    }
    c.restore();
  }
  if (sweep > 0) {
    for (let i = -1; i < 26; i++) {
      const x = i * 82, mid = -1200 + 4100 * sweep;
      const t = clamp01(1 - Math.abs(x - mid) / 1510);
      const sun = ramp(c.createLinearGradient(x, 0, x + 83, 0), [
        tint(chalk, hot, t * t * .96), tint(chalk, hot, t * .38),
      ]);
      c.save();
      c.globalAlpha = (1 - down) * move(b, 17.03, .52);
      c.fillStyle = sun;
      c.fillRect(x, 0, 82, 1080);
      c.restore();
    }
  }
  phrase(c, words, b, 16.13, 19.39, ink, 124);
}

function signature(c, b) {
  const arrival = pop(b, 19.73, 1.14, .89);
  c.save();
  c.translate(970, 481 + (1 - arrival) * 315);
  const zoom = .95 + .08 * arrival + .018 * Math.cos(b * 1.76);
  c.scale(zoom, zoom);
  c.globalAlpha = move(b, 19.72, .64);
  c.save();
  c.translate(-452, -106);
  c.scale(5.5, 5.5);
  c.strokeStyle = chalk;
  c.lineWidth = 3;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(3, 27); c.lineTo(3, 3); c.lineTo(13, 3);
  c.arc(13, 15, 12, -Math.PI / 2, Math.PI / 2);
  c.lineTo(9, 27); c.lineTo(9, 9); c.lineTo(13, 9);
  c.arc(13, 15, 6, -Math.PI / 2, Math.PI / 2);
  c.setLineDash([130, 130]);
  c.lineDashOffset = 130 * (1 - move(b, 19.73, 1.38));
  c.stroke();
  c.restore();
  type(c, "demotion", -274, 39, 181, chalk, { weight: 560, spacing: -.072 });
  c.globalAlpha = move(b, 20.49, .79);
  const y = 151 + 49 * (1 - pop(b, 20.49, 1.13));
  type(c, command, 0, y, 44, chalk, { ...mono, ...middle });
  c.restore();
}

export function createFilm(makeCanvas) {
  const grain = emulsion(makeCanvas);
  const exposure = makeCanvas(W, H);
  const sample = exposure.getContext("2d");
  const plate = makeCanvas(W, H);
  let room, roomKey, phone, speaker, modelKey;
  return (ctx, frame, project, quality = false, texture = true) => {
    frame = Math.max(0, Math.min(clock.duration(beats) - 1, frame));
    const b = clock.beats(frame);
    const hot = paint(project.accent);
    const size = quality ? 960 : 480;
    if (roomKey !== hot + size) {
      room = lightField(makeCanvas, size, hot);
      roomKey = hot + size;
    }
    const app = project.template === "App";
    const branded = project.ending === "Brand";
    if (app && b >= 6.8 && b < 16.5) phone ??= buildPhone(makeCanvas);
    if (!app && b >= (branded ? 2.4 : 6.8) && b < 16.5 && modelKey !== hot + project.brand) {
      speaker = buildSpeaker(makeCanvas, hot, project.brand);
      modelKey = hot + project.brand;
    }
    const scene = (c, time) => {
      if (time < 3) phrase(c, branded ? ["Meet", project.brand] : ["Start", "with", "code."], time, .41, 2.88, chalk, branded ? Math.min(132, 1560 / (4 + project.brand.length)) : 122);
      if (time > 2.48 && time < 7.45) {
        if (branded) teaser(c, project, hot, speaker, time);
        else editor(c, time, project, hot);
      }
      if (app && time >= 6.9 && time < 16.4) appScene(c, project, phone, hot, time);
      else if (time >= 6.9 && time < 16.4) {
        c.save();
        const enter = move(time, 6.91, 1.06);
        c.translate(2130 * (1 - enter), 0);
        parade(c, project, speaker, hot, time);
        c.restore();
      }
      if (time > 14.84 && time < 20.27) {
        const words = branded ? (app ? ["One", "tap", "to", "focus."] : ["Sound", "in", "motion."]) : ["Get", "a", "launch", "film."];
        paper(c, time, hot, words);
      }
      if (time > 19.72) {
        if (branded) brandCard(c, project, time, hot);
        else signature(c, time);
      }
    };
    ctx.save();
    ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
    room(ctx, b);
    // Average evenly spaced subframes across a half-frame shutter on fast moves.
    // The light field is stationary during the short exposure.
    const moving = (b > 2.5 && b < 3.55) || (b > 5.9 && b < 9.5) ||
      (b > 11.4 && b < 13.42) || (b > 14.92 && b < 16.3) || (b > 19.1 && b < 20.14);
    if (quality && moving) {
      const n = b > 6.3 && b < 9 ? 9 : 5;
      plate.getContext("2d").drawImage(ctx.canvas, 0, 0, W, H);
      for (let i = 0; i < n; i++) {
        sample.drawImage(plate, 0, 0);
        scene(sample, clock.beats(frame + .55 * ((i + .5) / n - .5)));
        ctx.globalAlpha = 1 / (i + 1);
        ctx.drawImage(exposure, 0, 0);
      }
      ctx.globalAlpha = 1;
    } else scene(ctx, b);
    if (texture) grain(ctx, Math.floor(frame), b > 2.8 && b < 15.9 ? .17 : .31);
    ctx.restore();
  };
}
