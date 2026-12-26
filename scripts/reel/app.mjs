import { box, chalk, circle, field, grey, ink, mono, move, pop, ramp, shadow, TAU, tint, type } from "./design.mjs";

const center = { align: "center" };
const line = (c, x, y, dx, dy, color, width) => {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + dx, y + dy);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
};

// The four angled bars are also the session mark on the device.
function mark(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size / 48, size / 48);
  c.transform(1, 0, -.24, 1, 6, 0);
  [25, 43, 36, 20].forEach((h, i) => box(c, i * 12, 24 - h / 2, 8.8, h, 4.4, color));
  c.restore();
}

// Mill the rim at twice the launch size. The paint on the display is live,
// so the highlights, finger ripple, clock and labels can move independently.
export function buildPhone(makeCanvas) {
  const rim = makeCanvas(1200, 2360);
  const c = rim.getContext("2d");
  c.scale(2, 2);
  c.translate(300, 590);
  const steel = ramp(c.createLinearGradient(-255, -538, 265, 538),
    [.18, .98, .28, .35, .91, .3, .66, .11, .18, .89, .38, .92, .24].map(grey));
  const side = ramp(c.createLinearGradient(0, -561, 0, 561),
    [.13, .84, .22, .16, .49, .21, .11, .52, .18].map(grey));
  for (const [x, y, h] of [[-284, -329, 59], [-284, -215, 99], [-284, -80, 99], [263, -180, 150]]) {
    box(c, x, y, 18, h, 7, steel);
  }
  box(c, -278, -558, 548, 1123, 97, side);
  for (const y of [-421, 428]) box(c, -278, y, 18, 8, 1, grey(.18));
  box(c, -269, -562, 547, 1122, 99, steel);
  box(c, -265, -558, 539, 1114, 96, grey(.08));
  box(c, -263, -556, 535, 1110, 94, grey(.24));
  box(c, -261, -554, 531, 1106, 92, ink);
  return rim;
}

function status(c, fg) {
  type(c, "9:41", -173, -481, 20, fg, { ...center, weight: 680, spacing: -.022 });
  box(c, -68, -516, 136, 45, 23, ink);
  circle(c, 41, -494, 10, grey(.09));
  circle(c, 41, -494, 6, tint(ink, field, .22));
  circle(c, 39, -496, 2, grey(.35));
  for (let i = 0; i < 4; i++) box(c, 117 + 6 * i, -483 - 4 * i, 4, 5 + 4 * i, 1.7, fg);
  c.beginPath();
  for (const r of [6, 11, 16]) {
    c.moveTo(159 - .7071 * r, -477 - .7071 * r);
    c.arc(159, -477, r, 5 * TAU / 8, 7 * TAU / 8);
  }
  c.strokeStyle = fg; c.lineWidth = 3; c.stroke();
  box(c, 181, -493, 27, 15, 4, fg);
  box(c, 209, -489, 2, 7, 1, fg);
}

function dial(c, b, hot, fg, bg) {
  const enter = move(b, 7.12, 2.36);
  const active = move(b, 13, .72);
  const seconds = b >= 15 ? "24:59" : "25:00";
  c.save();
  c.translate(0, -35);
  const color = hot === field ? tint(hot, chalk, .32 * active) : tint(hot, ink, .14 * (1 - active));
  for (let i = 0; i < 120; i++) {
    const a = (i / 120 - .25) * TAU;
    const dx = Math.cos(a), dy = Math.sin(a);
    const filled = i < 99 * enter + 21 * active;
    const kick = Math.max(0, Math.cos((a - b * 4) * 3)) ** 8 * active;
    const h = 27 + (i % 5 === 0 ? 15 : 0) + 9 * kick;
    line(c, dx * 208, dy * 208, -h * dx, -h * dy,
      filled ? color : tint(bg, fg, .18), 5.7);
  }
  type(c, seconds, 0, 27, 101, fg, { ...center, weight: 560, spacing: -.06 });
  type(c, active < .4 ? "FOCUS" : "IN SESSION", 0, 78, 19, tint(fg, bg, .24), { ...mono, ...center, spacing: .08 });
  c.restore();
}

function screen(c, project, b, hot) {
  const active = move(b, 13.01, .69);
  const bg = tint(chalk, grey(.032), active);
  const fg = active < .5 ? ink : chalk;
  const sub = tint(bg, fg, .63);
  box(c, -246, -538, 499, 1072, 81, bg);
  c.save();
  c.clip();
  status(c, fg);
  mark(c, -201, -405, 35, fg);
  type(c, project.brand, -153, -374, 42, fg, { weight: 640, max: 284 });
  for (const x of [162, 177, 192]) circle(c, x, -387, 4, fg);
  line(c, -201, -335, 401, 0, tint(bg, fg, .14), 1.6);
  dial(c, b, hot, fg, bg);
  type(c, "Deep work", 0, 258, 39, fg, { ...center, weight: 560 });
  type(c, "Session 1 of 4", 0, 299, 25, sub, { ...center, spacing: -.012 });
  const press = Math.sin(Math.PI * move(b, 12.73, .6));
  c.save();
  c.translate(0, 407);
  c.scale(1 - .055 * press, 1 - .055 * press);
  box(c, -204, -54, 408, 108, 54, hot);
  const buttonInk = hot === field ? chalk : ink;
  if (active < .4) {
    c.beginPath(); c.moveTo(-107, -15); c.lineTo(-107, 15); c.lineTo(-83, 0); c.closePath();
    c.fillStyle = buttonInk; c.fill();
    type(c, "Start focus", 17, 12, 35, buttonInk, { ...center, weight: 620, spacing: -.022 });
  } else {
    for (const x of [-67, -54]) box(c, x, -12, 8, 25, 2, buttonInk);
    type(c, "Pause", 16, 12, 35, buttonInk, { ...center, weight: 620 });
  }
  const touch = move(b, 12.86, .94);
  if (touch > 0 && touch < 1) {
    c.globalAlpha = .57 * (1 - touch);
    circle(c, 87, -4, 14 + 138 * touch, chalk + "89");
    c.lineWidth = 3; c.strokeStyle = chalk; c.stroke();
  }
  c.restore();
  box(c, -89, 502, 178, 7, 3.5, fg);
  const glint = -980 + 2200 * move(b, 7.28, 4.36);
  c.fillStyle = ramp(c.createLinearGradient(glint - 160, -300, glint + 158, -145),
    [chalk + "00", chalk + "25", chalk + "0c", chalk + "00"]);
  c.fillRect(-250, -540, 510, 1080);
  c.restore();
}

// Wrap on a word when possible, reserving the same 2-line block for every edit.
function headline(c, title, lift) {
  c.font = '580 162px "Archivo"';
  c.letterSpacing = "-9px";
  const m = s => c.measureText(s).width;
  const words = title.split(/\s+/);
  let lines = [title], score = Infinity;
  if (m(title) > 810) {
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const cost = Math.max(...pair.map(m));
      if (cost < score) { score = cost; lines = pair; }
    }
  }
  const size = Math.min(162, 162 * 846 / Math.max(...lines.map(m), 1));
  lines.forEach((s, i) => {
    const p = pop(lift, 8.08 + .15 * i, 1.37, .63);
    c.save();
    c.globalAlpha *= move(lift, 8.08 + .15 * i, .64);
    type(c, s, 0, 629 + (i - (lines.length - 1) / 2) * size * .94 + (1 - p) * 125, Math.max(83, size),
      chalk, { max: 850, weight: 580, spacing: -.061 });
    c.restore();
  });
}

// Keep the same phone in view as the camera pushes toward the Start button.
// The tap happens after the push so viewers can follow one change at a time.
export function appScene(c, project, phone, hot, b) {
  const enter = pop(b, 7, 2.15, .42);
  const push = move(b, 11.05, 1.91);
  const tap = move(b, 13, 1.15);
  const x = 1432 - 472 * push, y = 540 - 290 * push;
  const mask = ramp(c.createLinearGradient(0, 0, 1870, 0),
    [ink + "fb", ink + "ee", ink + "dc", ink + "66", ink + "15", ink + "23"]);
  c.save();
  c.globalAlpha = move(b, 6.81, 1.01);
  c.fillStyle = mask;
  c.fillRect(0, 0, 1920, 1080);
  const halo = ramp(c.createRadialGradient(x, 550, 75, x, 550, 910),
    [hot, tint(hot, ink, .09) + "f3", hot + "95", hot + "21", hot + "00"]);
  c.fillStyle = halo;
  c.fillRect(0, 0, 1920, 1080);
  c.save();
  c.translate(x, 550);
  c.rotate(-.6 + .13 * Math.sin(b * .9));
  for (let i = 0; i < 23; i++) {
    c.beginPath();
    const r = i * 19 + 210 + 75 * tap;
    c.ellipse(0, 0, r + Math.cos(b * 1.34 + i * .096) * 47, r + 260, i * .024, 0, TAU);
    c.strokeStyle = chalk + "55";
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
  c.save();
  c.translate(141 - 1020 * push + 80 * (1 - enter), -12);
  c.globalAlpha *= move(b, 7.48, .84) * (1 - push);
  mark(c, 6, 235, 51, hot === field ? tint(hot, chalk, .39) : hot);
  type(c, project.brand, 79, 283, 63, chalk, { max: 676, weight: 580, spacing: -.047 });
  headline(c, project.title, b);
  c.globalAlpha *= move(b, 8.86, .9);
  const label = "FOCUS TIMER";
  line(c, 9, 867, 84, 0, hot, 5);
  type(c, label, 121, 878, 30, grey(.88), { ...mono, spacing: .113 });
  c.restore();
  c.save();
  c.translate(x + 840 * (1 - enter), y + 11 * Math.cos(b * 1.83) * (1 - push));
  const scale = .845 * 1.81 ** push;
  c.rotate((.099 + .025 * Math.cos(b * 1.65)) * (1 - push) + .46 * (1 - enter));
  c.scale(scale, scale);
  shadow(c, -49, 461, 506, 279, .76);
  c.drawImage(phone, -300, -590, 600, 1180);
  screen(c, project, b, hot);
  c.restore();
  c.restore();
}

// A macro of the actual engraved dial or focus ring, followed by the full object.
export function teaser(c, project, hot, speaker, b) {
  const reveal = pop(b, 2.52, 1.35, .83);
  const path = move(b, 3.5, 3.18);
  const out = move(b, 5.97, 1.32);
  c.save();
  c.globalAlpha = move(b, 2.5, .84) * (1 - out);
  c.fillStyle = ink;
  c.fillRect(0, 0, 1920, 1080);
  c.translate(965 + 160 * path, 600 + 810 * (1 - reveal) - 210 * out);
  c.rotate(-.28 + .45 * path);
  if (project.template === "App") {
    const scale = 6.8 - 3.98 * path;
    c.scale(scale, scale);
    dial(c, b + 6.2, hot, chalk, ink);
  } else {
    speaker(c, -840 + 328 * path, -45, 3530 - 1240 * path, .1 + .41 * reveal);
  }
  c.restore();
}

export function brandCard(c, project, b, hot) {
  const p = pop(b, 19.74, 1.41, .77);
  c.save();
  c.translate(960, 514 + (1 - p) * 276);
  c.globalAlpha *= move(b, 19.76, .63);
  type(c, project.brand, 0, 31, 200, chalk, { ...center, max: 1550, weight: 590, spacing: -.065 });
  c.globalAlpha *= move(b, 20.42, .94);
  type(c, project.title, 0, 164 + 62 * (1 - pop(b, 20.4, 1.14)), 71, tint(hot, chalk, .76),
    { ...center, max: 1610, weight: 470, spacing: -.036 });
  c.restore();
}
