import { box, circle, grey, ink, chalk, tint, metal, mono, ramp, shadow, TAU, type } from "./design.mjs";

// Product coordinates. The grille and metal cabinet are baked once per finish,
// at twice their nominal size, while the volume indicator is lit and rotated live.
const dialX = 589, dialY = 209;
const gradient = (c, x, y, w, h, colors) => ramp(c.createLinearGradient(x, y, x + w, y + h), colors);

function cabinet(c, hot, brand) {
  // Two rubber isolators under a bent aluminium housing.
  for (const x of [62, 548]) {
    box(c, x, 373, 92, 21, 8, gradient(c, x, 0, 92, 0, [ink, grey(.27), ink]));
  }
  for (let i = 100; i >= 0; i -= 2) {
    const depth = i / 100;
    const x = 89 * depth, y = -64 * depth;
    const edge = gradient(c, x + 657, y - 8, 63, 84, [.76, .85, .96, .66, .52, .42, .39].map(grey));
    box(c, x, y, 712, 382, 58, edge);
  }
  box(c, -1, -1, 713, 384, 58, gradient(c, 0, 0, 80, 384, metal));
  box(c, 2, 2, 706, 378, 56, grey(.53));
  box(c, 3, 3, 704, 376, 55, gradient(c, 0, 0, 720, 90, [.86, .99, .87, .71, .8].map(grey)));
  box(c, 4, 6, 702, 371, 55, gradient(c, 0, 0, 619, 248, [.91, .86, .78, .74, .79].map(grey)));
  // Fine, low-contrast brush marks on the control strip.
  for (let i = 0; i < 527; i++) {
    c.fillStyle = i % 5 === 0 ? ink + "09" : chalk + "15";
    c.fillRect(466 + (i * 37.619 % 197), 14, .4, 352);
  }
  box(c, 12, 12, 463, 358, 48, grey(.95));
  box(c, 12, 10, 463, 358, 48, grey(.24));
  box(c, 15, 13, 458, 354, 46, ink);
  const face = gradient(c, 32, 12, 411, 369, [
    tint(hot, chalk, .4), hot, tint(hot, ink, .1), tint(hot, ink, .32),
  ]);
  box(c, 17, 15, 454, 350, 44, face);
  c.save();
  box(c, 21, 19, 446, 342, 41);
  c.clip();
  const cone = c.createRadialGradient(239, 193, 34, 239, 193, 151);
  ramp(cone, [ink + "05", ink + "16", ink + "18", ink + "01", ink + "25", ink + "00"]);
  c.fillStyle = cone;
  c.fillRect(0, 0, 480, 382);
  for (let row = 0; row < 61; row++) {
    for (let col = 0; col < 66; col++) {
      const x = 21 + col * 7 + (row % 2) * 3.5, y = 21 + row * 5.92;
      circle(c, x, y + .82, 2.51, chalk + "54");
      circle(c, x, y, 2.49, tint(hot, ink, .68));
      circle(c, x, y - .35, 2.16, ink + "c2");
    }
  }
  c.restore();
  type(c, brand, 588, 74, 36, grey(.14), { align: "center", max: 175, weight: 700 });
  // Engraved dial scale with a shorter tick between each major stop.
  for (let i = 0; i <= 40; i++) {
    c.save();
    c.translate(dialX, dialY);
    c.rotate((i / 40 - .5) * 4.8);
    c.fillStyle = grey(i % 5 === 0 ? .09 : .4);
    c.fillRect(-1, -97, i % 5 ? 1.5 : 2.7, i % 5 ? 6 : 11);
    c.restore();
  }
  shadow(c, 584, 235, 103, 90, .57);
  circle(c, dialX, dialY, 79, grey(.93));
  circle(c, dialX, dialY - 1, 78, grey(.27));
  circle(c, dialX, dialY, 76, ink);
  const rim = gradient(c, 510, 200, 147, 0, metal);
  for (let i = 0; i < 13; i++) circle(c, dialX - i, dialY + i * .55, 72, rim);
  const x = dialX - 13, y = dialY + 7;
  circle(c, x, y, 72, grey(.96));
  circle(c, x, y, 71, gradient(c, x - 62, y - 62, 123, 123, metal));
  circle(c, x, y, 68, ramp(c.createConicGradient(-.43, x, y),
    [.64, .88, 1, .78, .62, .94, .75, .56, .79, 1, .7, .64].map(grey)));
  for (let i = 0; i < 68; i++) {
    c.beginPath();
    c.arc(x, y, i + .34, 0, TAU);
    c.lineWidth = .4;
    c.strokeStyle = i % 3 ? ink + "17" : chalk + "42";
    c.stroke();
  }
  // Tactile power key, transport and pairing controls.
  for (const x of [536, 589, 642]) {
    circle(c, x, 329, 19.5, grey(.92));
    circle(c, x, 328, 19.4, grey(.28));
    circle(c, x - 1, 328, 17.6, gradient(c, x, 310, 5, 29, [grey(.93), grey(.67)]));
  }
  c.strokeStyle = ink;
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(535, 328, 7, -.99, Math.PI + .99);
  c.stroke();
  c.fillStyle = ink;
  c.fillRect(534, 319, 2.2, 8.1);
  c.beginPath();
  c.moveTo(583, 321);
  c.lineTo(595, 328);
  c.lineTo(583, 335);
  c.fill();
  for (const x of [636, 641, 646]) circle(c, x, 328, 1.45, ink);
  type(c, "–", 505, 288, 18, ink, mono);
  type(c, "+", 661, 288, 18, ink, mono);
}

export function buildSpeaker(makeCanvas, hot, brand) {
  const layer = makeCanvas(1660, 960);
  const c = layer.getContext("2d");
  c.scale(2, 2);
  c.translate(10, 74);
  cabinet(c, hot, brand);
  return (ctx, x, y, width, volume = .63) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / 810, width / 810);
    ctx.translate(-398, -160);
    shadow(ctx, 425, 379, 543, 71, .31);
    shadow(ctx, 362, 389, 403, 26, .55);
    ctx.transform(1, .031, 0, 1, 0, -11);
    ctx.drawImage(layer, -10, -74, 830, 480);
    ctx.translate(dialX - 13, dialY + 7);
    ctx.rotate((volume - .5) * 4.8);
    box(ctx, -2.8, -63, 5.6, 22, 2.8, ink);
    box(ctx, -2, -62, 4, 20, 2, hot);
    ctx.restore();
  };
}
