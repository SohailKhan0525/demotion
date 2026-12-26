import React from "react";
import { Freeze } from "remotion";
import { demotionTheme as T } from "../engine/theme";
import { FONT_FAMILY, archivo } from "../font";
import { showcaseClock } from "./timeline";

// Keep each composition in its native coordinate space. Only the paper moves
// on the showcase timeline, so seeking cannot advance the artwork inside it.
export function Print({ width, children }: {
  width: number;
  children: React.ReactNode;
}) {
  return <div style={{ width, height: width * 9 / 16, overflow: "hidden" }}>
    <div style={{ position: "relative", width: 1920, height: 1080, transformOrigin: "top left", transform: `scale(${width / 1920})` }}>
      <Freeze frame={showcaseClock.frame(4)}>{children}</Freeze>
    </div>
  </div>;
}

// A small vector interpretation of the Canvas editor's folded paper ring.
// The inner and outer edges of adjacent facets share the same crease.
function crease(i: number, outer: boolean) {
  const angle = i * Math.PI / 18;
  const ridge = i % 2 ? -1 : 1;
  const r = outer ? (320 + 34 * ridge) * (1 + .12 * Math.sin(2 * angle + .7)) : 102 + 10 * ridge;
  const a = angle + (outer ? .22 : 0);
  return `${r * Math.cos(a)},${r * Math.sin(a) + (outer ? 24 : 8) * ridge}`;
}

export function CanvasPrint() {
  return <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ fontFamily: FONT_FAMILY }}>
    <rect width="1920" height="1080" fill={T.ink} />
    <g transform="translate(1440 442) rotate(5) skewX(-12) scale(1 .92)">
      {Array.from({ length: 36 }, (_, i) => {
        const points = [crease(i, false), crease(i, true), crease(i + 1, true), crease(i + 1, false)].join(" ");
        return <g key={i}>
          <polygon points={points} fill={i >= 3 && i < 9 ? T.accent : T.field} />
          <polygon points={points} fill={i % 2 ? T.ink : T.chalk} opacity={.42 + .24 * Math.cos(i * Math.PI / 18 - 1)} />
        </g>;
      })}
    </g>
    <text x="86" y="108" fontSize="55" fontWeight="760" fill={T.chalk}>demotion</text>
    <g style={{ fontVariationSettings: archivo(100, 850) }} fontSize="228">
      <text x="76" y="451" fill={T.chalk}>Type in</text>
      <text x="66" y="669" fill={T.accent}>motion.</text>
    </g>
    <path d="M88 818H1826" stroke={T.chalk} strokeOpacity=".33" strokeWidth="3" />
    <text x="86" y="937" fontSize="64" fill={T.chalk}>The Canvas title editor</text>
  </svg>;
}
