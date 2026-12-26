import { accent, box, chalk, circle, field, grey, ink, mono, move, pop, ramp, spark, TAU, tint, type } from "./design.mjs";

const center = { align: "center" };
const maxTitle = 628;

function masthead(c, project, color) {
  c.save();
  c.translate(49, 43);
  c.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const h = [19, 35, 43, 29, 16][i];
    box(c, i * 9, 22 - h / 2, 6, h, 3, color);
  }
  type(c, project.brand, 55, 38, 49, color, { max: 375, weight: 650 });
  type(c, "F–01", 618, 34, 24, color, { ...mono, align: "right" });
  c.restore();
}

function waves(c, beat, hot, volume, close) {
  const strength = volume * (1 - .2 * Math.cos(beat * 5));
  for (let i = -42; i < 43; i++) {
    const phase = i / 7 + beat * 2.2;
    const h = 2 + (24 + 98 * Math.sin(phase) ** 2) * strength;
    const x = 360 + i * 11;
    box(c, x, 432 - h, 5, h * 2, 2.5, tint(chalk, hot, .36 + .56 * close));
  }
}

// All cards share the same fictional product. Their layouts are composed at
// the destination scale, so zooming to the dial never magnifies a poster bitmap.
function cover(c, project, hot, speaker, beat, zoom) {
  const wall = ramp(c.createLinearGradient(50, 6, 630, 870),
    [chalk, grey(.99), tint(chalk, hot, .08), tint(chalk, hot, .3)]);
  c.fillStyle = wall;
  c.fillRect(0, 0, 720, 880);
  masthead(c, project, ink);
  type(c, project.title, 42, 227, 108, ink, { max: maxTitle, weight: 560, spacing: -.048 });
  const turn = pop(beat, 12.96, 1.6, .62);
  const volume = .21 + .63 * turn;
  waves(c, beat, hot, volume, zoom);
  const table = c.createLinearGradient(0, 466, 0, 881);
  ramp(table, [chalk + "00", tint(chalk, hot, .07), tint(chalk, hot, .16)]);
  c.fillStyle = table;
  c.fillRect(0, 466, 720, 415);
  speaker(c, 360, 486 + Math.sin(beat * 1.1) * 3, 626 - zoom * 42, volume);
  type(c, "Wireless speaker", 49, 814, 33, ink, { weight: 550 });
  circle(c, 645, 802, 31, ink);
  c.save();
  c.translate(645, 802);
  c.rotate(-Math.PI / 4);
  c.beginPath();
  c.moveTo(-13, 0); c.lineTo(13, 0);
  c.moveTo(2, -11); c.lineTo(13, 0); c.lineTo(2, 11);
  c.strokeStyle = chalk;
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}

function soundPrint(c, project, beat, hot) {
  c.fillStyle = hot;
  c.fillRect(0, 0, 720, 880);
  const text = hot === field ? chalk : ink;
  masthead(c, project, text);
  for (let i = 0; i < 28; i++) {
    c.save();
    c.translate(360 + 7 * (i - 14), 425 + 4 * (i - 14));
    c.rotate((i - 14) * .057 + Math.cos(beat * .98) * .54);
    c.beginPath();
    c.ellipse(0, 0, 91, 286, 0, 0, TAU);
    c.lineWidth = 5;
    c.strokeStyle = text;
    c.stroke();
    c.restore();
  }
  type(c, "Sound in motion.", 43, 821, 83, text, { max: maxTitle, weight: 540 });
}

function record(c, project, beat) {
  c.fillStyle = field;
  c.fillRect(0, 0, 720, 880);
  masthead(c, project, chalk);
  type(c, "Side A", 40, 288, 181, chalk, { family: "Abril Fatface", weight: 400, spacing: -.029 });
  c.save();
  c.translate(380, 805);
  c.rotate(Math.sin(beat * .8));
  const vinyl = ramp(c.createConicGradient(.17, 0, 0), [ink, grey(.25), ink, grey(.05), grey(.34), ink, ink]);
  circle(c, 0, 0, 451, vinyl);
  for (let r = 168; r < 449; r += 5) {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.strokeStyle = chalk + "38";
    c.lineWidth = 1.45;
    c.stroke();
  }
  circle(c, 0, 0, 157, accent);
  type(c, project.brand, 0, -66, 54, ink, { ...center, weight: 700, max: 209 });
  circle(c, 0, 0, 17, ink);
  c.restore();
}

function tilePrint(c, project, beat) {
  c.fillStyle = accent;
  c.fillRect(0, 0, 720, 880);
  masthead(c, project, ink);
  for (let i = 0; i < 16; i++) {
    const x = 125 + i % 4 * 156, y = 216 + Math.floor(i / 4) * 156;
    const bg = [ink, field, chalk, spark][(i * 3 + Math.floor(i / 4)) % 4];
    box(c, x - 78, y - 78, 156, 156, 18, bg);
    c.save();
    c.translate(x, y);
    c.rotate(i * 1.4 + Math.sin(beat * 1.3) * 1.6);
    for (let j = -2; j < 3; j++) {
      box(c, -53, j * 24 - 9, 106, 18, 9, bg === ink ? accent : ink);
    }
    c.restore();
  }
}

export function parade(c, project, speaker, hot, beat) {
  // Begin in the distance, whip through three covers and land at the product.
  const settle = pop(beat, 7.73, 2.6, .27);
  const offset = -3.67 * (1 - settle);
  const approach = move(beat, 7.8, 2.93);
  const dive = move(beat, 11.27, 2.14);
  const zoom = .78 + .092 * approach + 1.91 * dive;
  const yaw = .059 * (1 - approach) - .019 * Math.sin(beat * 1.3) * (1 - dive);
  c.save();
  c.translate(960, 540 - 12 * dive);
  c.rotate(yaw);
  c.scale(zoom, zoom);
  c.translate(0, -42 * dive);
  for (let i = -6; i <= 2; i++) {
    const dist = i - offset;
    const depth = Math.min(1.5, Math.abs(dist));
    const scale = 1 - depth * .076;
    const x = dist * 746;
    if (Math.abs(x) > 960 / zoom + 390) continue;
    c.save();
    c.translate(x, depth ** 2 * 22 + Math.sin(beat + i * 1.7) * 11 * (1 - dive));
    c.rotate(dist * .035);
    c.scale(scale * (1 - depth * .058), scale);
    c.translate(-360, -440);
    // A short umbra and a broad, translucent penumbra against the light table.
    for (const pad of [9, 22, 45]) {
      box(c, -pad, 16 - pad * .38, 720 + pad * 2, 880 + pad * 1.3, 22 + pad, ink + "0e");
    }
    box(c, 0, 0, 720, 880, 24);
    c.clip();
    switch ((i + 8) % 4) {
      case 0: cover(c, project, hot, speaker, beat, dive); break;
      case 1: record(c, project, beat); break;
      case 2: tilePrint(c, project, beat); break;
      case 3: soundPrint(c, project, beat, hot); break;
    }
    c.restore();
  }
  c.restore();
}
