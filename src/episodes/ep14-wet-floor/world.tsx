import React from "react";
import { ease } from "../../lib/kf";
import { FLAT_INK } from "../../rig2d/Flat";
import {
  CASE,
  CONES,
  DOOR_R,
  DOOR_X,
  doorAngle,
  ESC_DN,
  ESC_UP,
  FOUNTAIN,
  GRAVE_X,
  GY,
  HIT_T,
  MANHOLE,
  MANNEQUINS,
  RAIL_H,
  SOAK,
  SPLASH,
  STAND_X,
  STREET_X0,
  UPPER,
  UPPER_Y,
  WET1,
  WET2,
} from "./timeline";

// Ep 14's world, drawn flat like the reference short: muted pastel fills, thin dark outlines, no
// gradients on the characters. World px, y down, ground at GY. Left to right: the mall's ground floor
// (mopped stretch, bridal display, escalator up, upper landing, escalator down, fountain, second
// mopped stretch, FREE SAMPLE stand), the revolving door, the street with its road works; the grave
// for the epilogue sits far off at GRAVE_X.

const INK = FLAT_INK;
const L = 4;
const FONT = "'Arial Black', 'Arial', sans-serif";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const MALL_X0 = -900;
const MALL_X1 = DOOR_X + 40;

// ─── the mall shell: back wall, shopfronts on two levels, skylight, floor ──
const SHOPS = [
  { name: "SHOE BOX", c: "#e07a5f" },
  { name: "PHONE+", c: "#3d8fb7" },
  { name: "BRIDAL", c: "#d77fa1" },
  { name: "TOYS", c: "#f2b134" },
  { name: "CAFÉ", c: "#7a9e5a" },
  { name: "BOOKS", c: "#8b6bb1" },
  { name: "SPORT", c: "#e05a5a" },
  { name: "GIFTS", c: "#4aa39a" },
];
const Shopfront: React.FC<{ x: number; y: number; w: number; i: number }> = ({ x, y, w, i }) => {
  const s = SHOPS[i % SHOPS.length];
  const h = 400;
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      <rect x={x} y={y - h} width={w} height={h} fill="#efe3cc" />
      <rect x={x + 30} y={y - h + 30} width={w - 60} height={70} rx={10} fill={s.c} />
      <text x={x + w / 2} y={y - h + 82} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fffaf0" stroke="none">
        {s.name}
      </text>
      <rect x={x + 30} y={y - h + 120} width={w - 60} height={h - 120} fill="#bfe0e8" />
      {/* a window display: three soft blobs on shelves */}
      <path d={`M ${x + 30} ${y - 130} L ${x + w - 30} ${y - 130}`} />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={x + 70 + k * ((w - 160) / 3)} y={y - 200} width={60} height={70} rx={12} fill={k === 1 ? s.c : "#f7f0e2"} />
      ))}
      <path d={`M ${x + 50} ${y - h + 140} L ${x + 120} ${y - h + 210}`} stroke="#ffffff" strokeWidth={10} opacity={0.6} />
      {/* awning stripes */}
      <path d={`M ${x + 20} ${y - h + 104} L ${x + w - 20} ${y - h + 104} L ${x + w - 40} ${y - h + 128} L ${x + 40} ${y - h + 128} Z`} fill={s.c} />
    </g>
  );
};

/** shiny tiled floor (a band below the ground line) with wet patches drawn on top */
const Floor: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => (
  <g>
    <rect x={x0} y={GY} width={x1 - x0} height={1200} fill="#e3dccb" stroke="none" />
    {[...Array(Math.ceil((x1 - x0) / 160))].map((_, i) => (
      <path key={i} d={`M ${x0 + i * 160} ${GY} L ${x0 + i * 160 - 120} ${GY + 900}`} stroke="#cfc6b2" strokeWidth={3} />
    ))}
    {[40, 120, 240, 420].map((dy) => (
      <path key={dy} d={`M ${x0} ${GY + dy} L ${x1} ${GY + dy}`} stroke="#cfc6b2" strokeWidth={3} />
    ))}
    <path d={`M ${x0} ${GY} L ${x1} ${GY}`} stroke={INK} strokeWidth={L} />
  </g>
);

const Wet: React.FC<{ x0: number; x1: number; t: number }> = ({ x0, x1, t }) => (
  <g>
    <path d={`M ${x0} ${GY + 6} Q ${x0 + 40} ${GY + 70} ${x0 + 160} ${GY + 80} L ${x1 - 120} ${GY + 90} Q ${x1} ${GY + 70} ${x1} ${GY + 8} Z`} fill="#9fd3ea" opacity={0.6} />
    {[...Array(Math.floor((x1 - x0) / 260))].map((_, i) => {
      const x = x0 + 120 + i * 260;
      const a = 0.4 + 0.4 * Math.abs(Math.sin(t * 1.5 + i));
      return <path key={i} d={`M ${x} ${GY + 30} l 60 0 M ${x + 20} ${GY + 52} l 90 0`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={a} />;
    })}
  </g>
);

export const MallBack: React.FC<{ t: number }> = ({ t }) => {
  const w = 600;
  const n = Math.ceil((MALL_X1 - MALL_X0) / w);
  return (
    <g>
      {/* the wall and the skylight band */}
      <rect x={MALL_X0} y={-1400} width={MALL_X1 - MALL_X0} height={GY + 1400} fill="#f6ecd8" />
      <rect x={MALL_X0} y={-1400} width={MALL_X1 - MALL_X0} height={520} fill="#cfe6ee" />
      {[...Array(n * 2)].map((_, i) => (
        <path key={i} d={`M ${MALL_X0 + i * 300} -1400 L ${MALL_X0 + i * 300} -880`} stroke="#a9c7d1" strokeWidth={8} />
      ))}
      <path d={`M ${MALL_X0} -880 L ${MALL_X1} -880`} stroke={INK} strokeWidth={L} />
      {/* upper level: shopfronts and the balcony slab */}
      {[...Array(n)].map((_, i) => (
        <Shopfront key={`u${i}`} x={MALL_X0 + i * w + 20} y={UPPER_Y - 20} w={w - 40} i={i + 3} />
      ))}
      <rect x={MALL_X0} y={UPPER_Y - 20} width={MALL_X1 - MALL_X0} height={80} fill="#e7dbc3" stroke={INK} strokeWidth={L} />
      {/* ground level shopfronts (the bridal shop sits behind the display case) */}
      {[...Array(n)].map((_, i) => (
        <Shopfront key={`g${i}`} x={MALL_X0 + i * w + 20} y={GY} w={w - 40} i={i} />
      ))}
      {/* hanging banners */}
      {[1200, 4100, 7300].map((x, i) => (
        <g key={i} stroke={INK} strokeWidth={L}>
          <path d={`M ${x} -880 L ${x} -700 M ${x + 160} -880 L ${x + 160} -700`} />
          <rect x={x - 20} y={-700} width={200} height={260} rx={8} fill={["#e07a5f", "#3d8fb7", "#f2b134"][i]} />
          <text x={x + 80} y={-560} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#fff" stroke="none">
            SALE
          </text>
        </g>
      ))}
      <Floor x0={MALL_X0} x1={MALL_X1} />
      <Wet x0={WET1.x0} x1={WET1.x1} t={t} />
      <Wet x0={WET2.x0} x1={WET2.x1} t={t} />
    </g>
  );
};

// ─── the WET FLOOR sign (yellow A-frame) ──────────────────────────────────
export const WetSign: React.FC<{ x: number; up?: number; s?: number }> = ({ x, up = 0, s = 1 }) => (
  <g transform={`translate(${x} ${GY - up}) scale(${s})`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
    <path d="M -58 0 L -30 -190 L 30 -190 L 58 0 Z" fill="#f4c430" />
    <path d="M -50 0 L -54 0 M 50 0 L 54 0" />
    <path d="M 0 -164 L 18 -132 L -18 -132 Z" fill="#ffffff" />
    <text x={0} y={-137} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK} stroke="none">!</text>
    {/* a slipping stick figure, like the real sign */}
    <g transform="translate(0 -96)" strokeWidth={5} fill="none" strokeLinecap="round">
      <circle cx={8} cy={-14} r={7} fill={INK} />
      <path d="M 4 -6 L -8 14 M -8 14 L 14 22 M -8 14 L -22 30 M 2 0 L 20 -6 M 0 0 L -16 -10" />
    </g>
    <text x={0} y={-40} textAnchor="middle" fontFamily={FONT} fontSize={21} fill={INK} stroke="none">WET</text>
    <text x={0} y={-16} textAnchor="middle" fontFamily={FONT} fontSize={21} fill={INK} stroke="none">FLOOR</text>
  </g>
);

// ─── the bridal display case: glass box, four mannequins that fall like dominoes ──
const MANNEQUIN_SKIN = "#f1e7dc";
const mannequinAngle = (t: number, i: number) => {
  const hit = HIT_T[i + 1];
  if (t < hit) return 0;
  // a rigid body tipping about its base: it starts slow and speeds up (falls in ~0.45 s)
  return 82 * ease("in", prog(t, hit, hit + 0.45));
};
export const Mannequin: React.FC<{ x: number; ang: number; bride: boolean; t: number }> = ({ x, ang, bride, t }) => (
  <g transform={`translate(${x} ${GY - 30}) rotate(${ang})`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
    <rect x={-40} y={0} width={80} height={24} rx={6} fill="#c9b79e" />
    <path d="M 0 0 L 0 -120" strokeWidth={8} />
    <path d="M -26 -120 C -34 -200 -30 -280 -22 -300 L 22 -300 C 30 -280 34 -200 26 -120 Z" fill={MANNEQUIN_SKIN} />
    <ellipse cx={0} cy={-338} rx={28} ry={34} fill={MANNEQUIN_SKIN} />
    {bride && t < HIT_T[1] ? (
      <g>
        <path d="M -24 -290 C -8 -300 12 -300 26 -290 L 34 -200 C 60 -140 70 -80 74 -10 C 30 4 -30 4 -74 -10 C -66 -80 -56 -140 -34 -200 Z" fill="#ffffff" />
        <path d="M -30 -360 C -70 -330 -80 -240 -66 -170 C -40 -200 -30 -280 -20 -330 Z" fill="#ffffff" opacity={0.85} />
        <path d="M -26 -368 C -10 -380 14 -380 28 -366" fill="none" stroke="#e8c9d6" strokeWidth={9} strokeLinecap="round" />
      </g>
    ) : (
      <path d="M -26 -290 L 26 -290 L 30 -160 L -30 -160 Z" fill={["#d77fa1", "#9fc2e0", "#e9c46a"][Math.round(x) % 3]} />
    )}
  </g>
);

export const DisplayCase: React.FC<{ t: number; front: boolean }> = ({ t, front }) => {
  const top = GY - 470;
  const broken0 = t >= HIT_T[0];
  const broken1 = t >= HIT_T[5];
  if (!front)
    return (
      <g stroke={INK} strokeWidth={L}>
        <rect x={CASE.x0} y={GY - 40} width={CASE.x1 - CASE.x0} height={40} fill="#d9c9ae" />
        <text x={(CASE.x0 + CASE.x1) / 2} y={top - 24} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#d77fa1" stroke={INK} strokeWidth={2}>
          BRIDAL COLLECTION
        </text>
        {MANNEQUINS.map((x, i) => (
          <Mannequin key={i} x={x} ang={mannequinAngle(t, i)} bride={i === 0} t={t} />
        ))}
      </g>
    );
  // glass: a pale tint with highlights; the end panes vanish when he smashes through
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      <rect x={CASE.x0} y={top} width={CASE.x1 - CASE.x0} height={430} fill="#cfeaf5" opacity={0.22} />
      <path d={`M ${CASE.x0} ${top} L ${CASE.x1} ${top}`} />
      {!broken0 ? <path d={`M ${CASE.x0} ${top} L ${CASE.x0} ${GY - 40}`} /> : <path d={`M ${CASE.x0} ${top} l 30 40 l -20 30 M ${CASE.x0} ${GY - 40} l 24 -30`} />}
      {!broken1 ? <path d={`M ${CASE.x1} ${top} L ${CASE.x1} ${GY - 40}`} /> : <path d={`M ${CASE.x1} ${top} l -30 40 l 20 30 M ${CASE.x1} ${GY - 40} l -24 -30`} />}
      <path d={`M ${CASE.x0 + 60} ${top + 30} L ${CASE.x0 + 150} ${top + 150} M ${CASE.x1 - 200} ${top + 40} L ${CASE.x1 - 120} ${top + 140}`} stroke="#ffffff" strokeWidth={12} opacity={0.7} />
    </g>
  );
};

// ─── escalators ───────────────────────────────────────────────────────────
/** one escalator from (x0, y0) to (x1, y1): truss, steps, glass side, black handrail */
const Escalator: React.FC<{ x0: number; y0: number; x1: number; y1: number; t: number; dir: 1 | -1 }> = ({ x0, y0, x1, y1, t, dir }) => {
  const n = 18;
  const steps = [...Array(n)].map((_, i) => {
    const u = (((i / n + dir * t * 0.12) % 1) + 1) % 1;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    return <path key={i} d={`M ${x - 24} ${y} L ${x + 24} ${y}`} stroke="#8c8c8c" strokeWidth={4} />;
  });
  const hr = (k: number) => `M ${x0 - 60} ${y0 - RAIL_H + k} L ${x0} ${y0 - RAIL_H + k} L ${x1} ${y1 - RAIL_H + k} L ${x1 + 60} ${y1 - RAIL_H + k - (y1 > y0 ? 8 : -8)}`;
  return (
    <g strokeLinejoin="round">
      {/* truss underneath */}
      <path d={`M ${x0 - 40} ${y0} L ${x1 + 40} ${y1} L ${x1 + 40} ${y1 + 90} L ${x0 - 40} ${Math.max(y0, y1) + 10} Z`} fill="#b9bcc2" stroke={INK} strokeWidth={L} />
      {/* step band */}
      <path d={`M ${x0 - 40} ${y0} L ${x1 + 40} ${y1} L ${x1 + 40} ${y1 + 18} L ${x0 - 40} ${y0 + 18} Z`} fill="#6f737a" stroke={INK} strokeWidth={L} />
      {steps}
      {/* glass balustrade */}
      <path d={`M ${x0} ${y0} L ${x1} ${y1} L ${x1} ${y1 - RAIL_H} L ${x0} ${y0 - RAIL_H} Z`} fill="#cfeaf5" opacity={0.35} stroke={INK} strokeWidth={3} />
      {/* the handrail */}
      <path d={hr(0)} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={hr(0)} fill="none" stroke="#333842" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

export const Escalators: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* the upper landing Dash stands on */}
    <rect x={UPPER.x0 - 40} y={UPPER_Y} width={UPPER.x1 - UPPER.x0 + 80} height={60} fill="#e7dbc3" stroke={INK} strokeWidth={L} />
    <path d={`M ${UPPER.x0} ${UPPER_Y - 150} L ${UPPER.x1 - 40} ${UPPER_Y - 150}`} stroke={INK} strokeWidth={8} />
    <path d={`M ${UPPER.x0} ${UPPER_Y - 150} L ${UPPER.x1 - 40} ${UPPER_Y - 150} L ${UPPER.x1 - 40} ${UPPER_Y} L ${UPPER.x0} ${UPPER_Y} Z`} fill="#cfeaf5" opacity={0.3} />
    <Escalator x0={ESC_UP.x0} y0={GY} x1={ESC_UP.x1} y1={UPPER_Y} t={t} dir={1} />
    <Escalator x0={ESC_DN.x0} y0={UPPER_Y} x1={ESC_DN.x1} y1={GY} t={t} dir={1} />
    {/* a little sign at the foot of the down escalator */}
    <g transform={`translate(${ESC_DN.x1 + 120} ${GY})`} stroke={INK} strokeWidth={L}>
      <path d="M 0 0 L 0 -160" strokeWidth={8} />
      <rect x={-80} y={-250} width={160} height={90} rx={10} fill="#ffffff" />
      <text x={0} y={-218} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK} stroke="none">NO SLIDING</text>
      <text x={0} y={-186} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK} stroke="none">ON RAIL</text>
    </g>
  </g>
);

// ─── the fountain: stone basin, water, a fish statue that spits ───────────
const FX = (FOUNTAIN.x0 + FOUNTAIN.x1) / 2;
export const FountainBack: React.FC<{ t: number }> = ({ t }) => {
  const spit = (k: number) => {
    // the fish's arc of water (a parabola); at SOAK.spout it is pointed into Dash's face
    const aim = t > SOAK.spout - 0.2 && t < SOAK.spout + 0.9 ? 1 : 0;
    const x0 = FX + 20;
    const y0 = GY - 330;
    const x1 = aim ? FOUNTAIN.x0 + 260 : FOUNTAIN.x1 - 60;
    const y1 = aim ? GY - 250 : GY - FOUNTAIN.water;
    const cx = (x0 + x1) / 2;
    return `M ${x0} ${y0} Q ${cx} ${y0 - 140 + k * 10} ${x1} ${y1}`;
  };
  return (
    <g strokeLinejoin="round">
      <rect x={FOUNTAIN.x0 + 20} y={GY - FOUNTAIN.rim - 30} width={FOUNTAIN.x1 - FOUNTAIN.x0 - 40} height={30} fill="#5fb7d6" />
      {/* column + fish statue */}
      <rect x={FX - 30} y={GY - 300} width={60} height={240} fill="#c9c2b3" stroke={INK} strokeWidth={L} />
      <g transform={`translate(${FX} ${GY - 330})`} stroke={INK} strokeWidth={L}>
        <path d="M -60 0 C -40 -50 30 -50 50 -6 C 30 30 -40 34 -60 0 Z" fill="#e8a05a" />
        <path d="M -60 0 L -96 -30 L -92 30 Z" fill="#e8a05a" />
        <circle cx={22} cy={-12} r={6} fill="#fff" />
        <circle cx={24} cy={-12} r={3} fill={INK} stroke="none" />
      </g>
      <path d={spit(0)} fill="none" stroke="#7fd0ee" strokeWidth={16} strokeLinecap="round" opacity={0.9} />
      <path d={spit(1)} fill="none" stroke="#e8f8ff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
    </g>
  );
};
/** the front lip of the basin, drawn over Dash when he sits in it */
export const FountainFront: React.FC<{ t: number }> = ({ t }) => {
  const sp = t > SPLASH ? Math.max(0, 1 - (t - SPLASH) / 1.4) : 0;
  return (
    <g strokeLinejoin="round">
      <path d={`M ${FOUNTAIN.x0} ${GY - FOUNTAIN.water} Q ${FX} ${GY - FOUNTAIN.water - 8 - sp * 20 * Math.sin(t * 20)} ${FOUNTAIN.x1} ${GY - FOUNTAIN.water}`} fill="none" stroke="#bfe9f7" strokeWidth={8} />
      <rect x={FOUNTAIN.x0} y={GY - FOUNTAIN.water + 4} width={FOUNTAIN.x1 - FOUNTAIN.x0} height={FOUNTAIN.water - 4} fill="#5fb7d6" opacity={0.85} />
      <rect x={FOUNTAIN.x0 - 20} y={GY - FOUNTAIN.rim} width={FOUNTAIN.x1 - FOUNTAIN.x0 + 40} height={FOUNTAIN.rim} rx={12} fill="#d8d1c2" stroke={INK} strokeWidth={L} opacity={1} />
      <path d={`M ${FOUNTAIN.x0} ${GY - FOUNTAIN.rim + 30} L ${FOUNTAIN.x1} ${GY - FOUNTAIN.rim + 30}`} stroke="#bdb4a2" strokeWidth={4} />
    </g>
  );
};

// ─── FREE SAMPLE — LAST ONE! ──────────────────────────────────────────────
export const Stand: React.FC = () => (
  <g transform={`translate(${STAND_X} ${GY})`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
    {/* the table is tall enough to slide under (the tray is at shoulder height, ~0.9 m) */}
    <path d="M -110 -196 L 110 -196 L 96 0 M -110 -196 L -96 0" fill="none" strokeWidth={8} />
    <path d="M -130 -200 L 130 -200 L 120 -140 Q 0 -120 -120 -140 Z" fill="#f06a6a" />
    <path d="M -100 -138 q 20 10 40 0 q 20 10 40 0 q 20 10 40 0 q 20 10 40 0 q 20 10 40 0" fill="none" stroke="#ffffff" strokeWidth={5} />
    <ellipse cx={10} cy={-200} rx={70} ry={12} fill="#d9d9d9" />
    {/* the sign on a pole */}
    <path d="M 140 0 L 140 -460" strokeWidth={8} />
    <rect x={60} y={-640} width={300} height={190} rx={14} fill="#fff7e0" />
    <text x={210} y={-590} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#e05a5a" stroke="none">FREE</text>
    <text x={210} y={-548} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#e05a5a" stroke="none">SAMPLE</text>
    <text x={210} y={-492} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK} stroke="none">LAST ONE!</text>
  </g>
);
export const Cupcake: React.FC<{ x: number; y: number; rot?: number; bitten?: number; glow?: number }> = ({ x, y, rot = 0, bitten = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
    {glow > 0 ? <circle r={70} fill="#fff6b0" opacity={0.5 * glow} stroke="none" /> : null}
    <path d="M -26 -6 L 26 -6 L 18 26 L -18 26 Z" fill="#f2a1b8" />
    <path d="M -14 -6 L -10 26 M 0 -6 L 0 26 M 14 -6 L 10 26" strokeWidth={2} />
    {bitten < 2 ? (
      <path d={bitten === 1 ? "M -30 -6 C -34 -30 -10 -44 4 -40 L 8 -28 L 18 -30 L 20 -18 L 32 -16 C 32 -10 30 -6 26 -6 Z" : "M -30 -6 C -34 -30 -10 -48 6 -44 C 30 -46 38 -20 30 -6 Z"} fill="#fff3d6" />
    ) : null}
    {bitten === 0 ? <circle cx={4} cy={-46} r={8} fill="#e63946" /> : null}
  </g>
);

// ─── the revolving door ───────────────────────────────────────────────────
/** behind: the drum's back glass and the wings that are behind the pivot; front: the near glass, canopy */
export const RevolvingDoor: React.FC<{ t: number; layer: "back" | "front" }> = ({ t, layer }) => {
  const a = doorAngle(t);
  const top = GY - 520;
  const wings = [0, 1, 2, 3].map((k) => a + (k * Math.PI) / 2);
  const wing = (th: number, i: number) => {
    const x = DOOR_X + Math.sin(th) * DOOR_R;
    const depth = Math.cos(th);
    if ((layer === "back") !== depth < 0) return null;
    return (
      <g key={i}>
        <path d={`M ${DOOR_X} ${top + 20} L ${x} ${top + 20} L ${x} ${GY - 8} L ${DOOR_X} ${GY - 8} Z`} fill="#cfeaf5" opacity={0.25 + 0.15 * depth} stroke={INK} strokeWidth={3} />
        <path d={`M ${x} ${top + 20} L ${x} ${GY - 8}`} stroke="#8a8f99" strokeWidth={10} />
      </g>
    );
  };
  if (layer === "back")
    return (
      <g strokeLinejoin="round">
        {/* the mall's end wall with the door opening; the street beyond shows through */}
        <rect x={DOOR_X - DOOR_R - 10} y={top} width={2 * DOOR_R + 20} height={GY - top} fill="#cfeaf5" opacity={0.5} />
        {wings.map(wing)}
        <path d={`M ${DOOR_X} ${top + 20} L ${DOOR_X} ${GY - 8}`} stroke="#8a8f99" strokeWidth={14} />
      </g>
    );
  return (
    <g strokeLinejoin="round">
      {wings.map(wing)}
      <rect x={DOOR_X - DOOR_R - 10} y={top} width={2 * DOOR_R + 20} height={GY - top} fill="#e8f6fb" opacity={0.18} stroke={INK} strokeWidth={L} />
      <path d={`M ${DOOR_X - DOOR_R - 40} ${top} L ${DOOR_X + DOOR_R + 40} ${top} L ${DOOR_X + DOOR_R + 40} ${top - 60} L ${DOOR_X - DOOR_R - 40} ${top - 60} Z`} fill="#3d8fb7" stroke={INK} strokeWidth={L} />
      <text x={DOOR_X} y={top - 16} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff" stroke="none">EXIT</text>
      {/* the wall either side */}
      <rect x={DOOR_X - DOOR_R - 260} y={-1400} width={250} height={GY + 1400} fill="#f6ecd8" stroke={INK} strokeWidth={L} />
      <rect x={DOOR_X + DOOR_R + 10} y={-1400} width={70} height={GY + 1400} fill="#e7dbc3" stroke={INK} strokeWidth={L} />
      <rect x={DOOR_X - DOOR_R - 10} y={-1400} width={2 * DOOR_R + 20} height={1400 + top - 60} fill="#f6ecd8" stroke={INK} strokeWidth={L} />
    </g>
  );
};

// ─── the street: sky, buildings, sidewalk, road works ─────────────────────
export const Street: React.FC = () => {
  const x0 = DOOR_X;
  const x1 = STREET_X0 + 3600;
  return (
    <g strokeLinejoin="round">
      <rect x={x0} y={-1400} width={x1 - x0} height={GY + 1400} fill="#c8e4ea" />
      {/* soft clouds like the reference */}
      {[[x0 + 700, 120], [x0 + 1900, -200], [x0 + 2900, 260]].map(([cx, cy], i) => (
        <path key={i} d={`M ${cx - 160} ${cy} q 10 -70 80 -60 q 30 -60 110 -30 q 70 -20 80 50 q 50 10 30 40 Z`} fill="#fbf3e2" stroke="#ecd9b8" strokeWidth={6} />
      ))}
      {/* buildings */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const bx = x0 + 300 + i * 560;
        const h = 700 + ((i * 173) % 300);
        const col = ["#e9b99a", "#c9d6a3", "#f0d7a1", "#b9cfe0", "#e8a8a0", "#d6c3e6"][i];
        return (
          <g key={i} stroke={INK} strokeWidth={L}>
            <rect x={bx} y={GY - 120 - h} width={480} height={h} fill={col} />
            {[...Array(3)].map((_, r) =>
              [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={bx + 50 + c * 140} y={GY - 120 - h + 60 + r * 170} width={90} height={110} fill="#f8f4ea" />),
            )}
          </g>
        );
      })}
      {/* road (behind) and sidewalk (the ground he slides on) */}
      <rect x={x0} y={GY - 120} width={x1 - x0} height={120} fill="#7d7f86" stroke={INK} strokeWidth={L} />
      {[...Array(14)].map((_, i) => (
        <rect key={i} x={x0 + 100 + i * 260} y={GY - 66} width={130} height={12} fill="#f4d03f" stroke="none" />
      ))}
      <rect x={x0} y={GY} width={x1 - x0} height={1200} fill="#cfcac0" />
      <path d={`M ${x0} ${GY} L ${x1} ${GY}`} stroke={INK} strokeWidth={L} />
      {[...Array(24)].map((_, i) => (
        <path key={i} d={`M ${x0 + i * 180} ${GY} L ${x0 + i * 180 - 140} ${GY + 900}`} stroke="#b9b3a7" strokeWidth={3} />
      ))}
      {/* puddles: the street is wet too */}
      {[x0 + 500, x0 + 1100].map((px, i) => (
        <ellipse key={i} cx={px} cy={GY + 40} rx={140} ry={18} fill="#9fd3ea" opacity={0.6} />
      ))}
    </g>
  );
};

export const RoadWorks: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const sx = MANHOLE.x - 520;
  if (layer === "back")
    return (
      <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
        {/* the hole and its lifted cover */}
        <ellipse cx={MANHOLE.x} cy={GY + 10} rx={MANHOLE.w / 2 + 14} ry={24} fill="#1d1d1f" />
        <ellipse cx={MANHOLE.x} cy={GY + 10} rx={MANHOLE.w / 2 + 14} ry={24} fill="none" stroke="#6c6c6c" strokeWidth={8} />
        <g transform={`translate(${MANHOLE.x + 230} ${GY}) rotate(-8)`}>
          <ellipse cx={0} cy={-80} rx={24} ry={84} fill="#5b5d63" />
          <path d="M -10 -140 L -10 -20 M 6 -150 L 6 -10" stroke="#3a3b40" strokeWidth={4} />
        </g>
        {/* the warning sign, in plain view, which he reads upside down on the way past */}
        <g transform={`translate(${sx} ${GY})`}>
          <path d="M -60 0 L -20 -260 L 20 -260 L 60 0" fill="none" strokeWidth={8} />
          <path d="M -110 -420 L 110 -420 L 110 -250 L -110 -250 Z" fill="#ffffff" />
          <path d="M -110 -420 L 110 -420 L 110 -384 L -110 -384 Z" fill="#e05a5a" />
          <text x={0} y={-342} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK} stroke="none">OPEN</text>
          <text x={0} y={-298} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK} stroke="none">MANHOLE</text>
          <text x={0} y={-262} textAnchor="middle" fontFamily={FONT} fontSize={26} fill="#e05a5a" stroke="none">→ → →</text>
        </g>
        {/* barrier tape on posts */}
        <path d={`M ${MANHOLE.x - 260} ${GY - 150} L ${MANHOLE.x + 160} ${GY - 150}`} stroke="#f4c430" strokeWidth={12} strokeDasharray="34 22" />
      </g>
    );
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      {CONES.map((x, i) => (
        <g key={i} transform={`translate(${x} ${GY})`}>
          <path d="M -46 0 L 46 0 L 46 -14 L -46 -14 Z" fill="#e8762c" />
          <path d="M -32 -14 L -10 -150 L 10 -150 L 32 -14 Z" fill="#f08a3c" />
          <path d="M -24 -60 L 24 -60 L 20 -86 L -20 -86 Z" fill="#ffffff" />
        </g>
      ))}
    </g>
  );
};

/** the near rim of the manhole, drawn over a body dropping in */
export const ManholeLip: React.FC = () => (
  <g>
    <path d={`M ${MANHOLE.x - MANHOLE.w / 2 - 14} ${GY + 10} A ${MANHOLE.w / 2 + 14} 24 0 0 0 ${MANHOLE.x + MANHOLE.w / 2 + 14} ${GY + 10}`} fill="none" stroke="#6c6c6c" strokeWidth={8} />
  </g>
);

// ─── the epilogue: a grassy cemetery corner, one fresh grave ──────────────
export const Grave: React.FC<{ t: number }> = () => {
  const x0 = GRAVE_X - 1400;
  const x1 = GRAVE_X + 1400;
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      <rect x={x0} y={-1400} width={x1 - x0} height={GY + 1400} fill="#cfe3dc" stroke="none" />
      <path d={`M ${x0} ${GY - 300} Q ${GRAVE_X - 600} ${GY - 520} ${GRAVE_X} ${GY - 360} Q ${GRAVE_X + 600} ${GY - 220} ${x1} ${GY - 380} L ${x1} ${GY} L ${x0} ${GY} Z`} fill="#a9c39a" stroke="none" />
      <path d={`M ${x0} ${GY - 160} Q ${GRAVE_X} ${GY - 260} ${x1} ${GY - 170} L ${x1} ${GY} L ${x0} ${GY} Z`} fill="#d8c27a" stroke="none" />
      {/* a fence, like the reference */}
      {[...Array(30)].map((_, i) => (
        <rect key={i} x={x0 + i * 95} y={GY - 210} width={26} height={170} rx={4} fill="#8a5a3c" />
      ))}
      <rect x={x0} y={GY - 180} width={x1 - x0} height={20} fill="#8a5a3c" />
      <rect x={x0} y={GY - 110} width={x1 - x0} height={20} fill="#8a5a3c" />
      <rect x={x0} y={GY} width={x1 - x0} height={1200} fill="#a8c96f" />
      <path d={`M ${x0} ${GY} L ${x1} ${GY}`} />
      {/* the grave: a mound and a rounded headstone */}
      <path d={`M ${GRAVE_X - 230} ${GY + 6} Q ${GRAVE_X} ${GY - 60} ${GRAVE_X + 170} ${GY + 6} Z`} fill="#8a6a4a" />
      <path d={`M ${GRAVE_X - 130} ${GY} L ${GRAVE_X - 130} ${GY - 300} Q ${GRAVE_X - 130} ${GY - 410} ${GRAVE_X} ${GY - 410} Q ${GRAVE_X + 130} ${GY - 410} ${GRAVE_X + 130} ${GY - 300} L ${GRAVE_X + 130} ${GY} Z`} fill="#b7b9bd" />
      <text x={GRAVE_X} y={GY - 320} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={INK} stroke="none">HERE LIES</text>
      <text x={GRAVE_X} y={GY - 268} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK} stroke="none">DASH</text>
      <text x={GRAVE_X} y={GY - 210} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK} stroke="none">HE SAW</text>
      <text x={GRAVE_X} y={GY - 182} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK} stroke="none">THE SIGN.</text>
      {/* a round tree like the reference */}
      <path d={`M ${GRAVE_X + 520} ${GY} L ${GRAVE_X + 540} ${GY - 360} L ${GRAVE_X + 580} ${GY - 360} L ${GRAVE_X + 600} ${GY} Z`} fill="#7a4a2c" />
      <circle cx={GRAVE_X + 560} cy={GY - 520} r={230} fill="#7fa04a" />
      <circle cx={GRAVE_X + 470} cy={GY - 600} r={60} fill="#93b462" stroke="none" />
    </g>
  );
};
