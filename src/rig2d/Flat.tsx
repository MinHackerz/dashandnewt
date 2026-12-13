import React from "react";
import { along, GROUND, pivotOf, solve, type Joints } from "../rig/Stickman";
import type { CharState, Expr, Hand } from "../rig/types";
import { anatomical } from "./ik";

// The flat vector cartoon look of the dark-comedy shorts (from ep14), matched to the user's own short
// "Up a Tree" (youtube.com/shorts/OhW_oHg8OZs). Colours are sampled from that short's frames.
// Dash: a big jowly head with heavy-lidded grumpy eyes, thick brows, a long drooping pink nose, a big
// messy brown mop with three stray hairs on top, a pear belly in a blue tee with a yellow bolt and DASH,
// baggy mustard shorts, thin legs, white socks and chunky white high-tops.
// Reads the same CharState as every other rig, so poses, faces, gaits and Scripts are shared.
// Only characters the user has supplied a design for live here (plus plain unnamed extras).

export type FlatWho = "dash" | "janitor";
type P = { x: number; y: number };

export const FLAT_INK = "#2a1a14";
const LW = 4.5; // outline width

type Look = {
  skin: string;
  skinDark: string;
  nose: string;
  blush: string;
  shirt: string;
  shirtDark: string;
  pants: string;
  pantsDark: string;
  overalls: boolean; // janitor: bib overalls over the shirt
  sock: string;
  shoe: string;
  sole: string;
  hair: string;
  hairDark: string;
  brow: string;
};
const LOOKS: Record<FlatWho, Look> = {
  dash: {
    skin: "#f7b3a3",
    skinDark: "#e29a8b",
    nose: "#f98a82",
    blush: "#fb9c93",
    shirt: "#1584ba",
    shirtDark: "#0f6a98",
    pants: "#e99f0a",
    pantsDark: "#c98307",
    overalls: false,
    sock: "#fef6e9",
    shoe: "#fbf7ee",
    sole: "#b8a6a4",
    hair: "#a44a1c",
    hairDark: "#7a3518",
    brow: "#4a2414",
  },
  // an unnamed groundskeeper: green overalls, cap, grey moustache
  janitor: {
    skin: "#efb196",
    skinDark: "#d89a80",
    nose: "#e48b78",
    blush: "#f0a08c",
    shirt: "#e9e2cf",
    shirtDark: "#cfc7b1",
    pants: "#4f7f5a",
    pantsDark: "#3c6446",
    overalls: true,
    sock: "#4a3a30",
    shoe: "#5a4636",
    sole: "#3a2c22",
    hair: "#9a9a9a",
    hairDark: "#777777",
    brow: "#6e6e6e",
  },
};
const GHOST = "#f2f6ff";

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, u: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join("")}`;
};
const lerpP = (a: P, b: P, u: number): P => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

const Stroke: React.FC<{ pts: P[]; w: number; color: string; ink: string; lw?: number }> = ({ pts, w, color, ink, lw = LW }) => {
  const d = pts.map((q) => `${q.x},${q.y}`).join(" ");
  return (
    <g>
      <polyline points={d} fill="none" stroke={ink} strokeWidth={w + 2 * lw} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ─── sneakers, hands ──────────────────────────────────────────────────────
const Shoe: React.FC<{ at: P; shin: number; look: Look; c: (s: string) => string; ink: string; chunky: boolean }> = ({ at, shin, look, c, ink, chunky }) => {
  const ang = shin + 90 + (at.y > -4 ? -shin * 0.8 : 0);
  const toe = along(at, ang, 20);
  const rot = (Math.atan2(toe.y - at.y, toe.x - at.x) * 180) / Math.PI;
  const k = chunky ? 1.18 : 0.95;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot}) scale(${k})`} stroke={ink} strokeWidth={LW / k} strokeLinejoin="round">
      {/* a chunky high-top: big rounded toe box, thick grey sole, tongue, laces */}
      <path d="M -20 6 L 44 6 Q 58 6 56 -6 Q 52 -20 32 -22 L 16 -32 L 12 -44 L -14 -44 Q -22 -24 -20 6 Z" fill={c(look.shoe)} />
      <path d="M -20 8 L 46 8 Q 58 8 57 -1 L -20 -1 Z" fill={c(look.sole)} />
      <path d="M 0 -34 l 12 6 M 4 -26 l 12 5 M 10 -19 l 10 4" fill="none" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M 30 -14 q 10 2 16 -2" fill="none" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
};

const HandShape: React.FC<{ at: P; fore: number; kind: Hand; skin: string; ink: string }> = ({ at, fore, kind, skin, ink }) => {
  if (kind === "none") return null;
  const tip = (len: number, off = 0) => along(at, fore + off, len);
  const finger = (to: P, w: number) => <Stroke pts={[at, to]} w={w} color={skin} ink={ink} lw={3.5} />;
  const palm = <ellipse cx={at.x} cy={at.y} rx={14} ry={13} fill={skin} stroke={ink} strokeWidth={LW} />;
  if (kind === "fist") {
    // a mitten fist with knuckle bumps, like the reference
    const k = tip(10);
    return (
      <g>
        {palm}
        {[-1, 0, 1].map((i) => (
          <path key={i} d={`M ${k.x + i * 6 - 3} ${k.y - 2} q 3 -5 6 0`} fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
        ))}
      </g>
    );
  }
  if (kind === "point")
    return (
      <g>
        {finger(tip(26), 8)}
        {palm}
      </g>
    );
  if (kind === "open")
    return (
      <g>
        {[-40, -14, 12, 38].map((o) => (
          <g key={o}>{finger(tip(20, o), 7.5)}</g>
        ))}
        {palm}
      </g>
    );
  return (
    <g>
      {palm}
      <Stroke pts={[{ x: at.x, y: at.y - 6 }, { x: at.x, y: at.y - 28 }]} w={9} color={skin} ink={ink} lw={3.5} />
    </g>
  );
};

// ─── face ─────────────────────────────────────────────────────────────────
// Drawn in head space (facing +x). A 3/4 view: both eyes on the front half, the long nose
// pointing forward and drooping, like the reference. By default the upper lids sit low: the grump.
const Eye: React.FC<{ x: number; y: number; e: Expr; blink: number; lookY: number; s: number; ink: string; skin: string }> = ({ x, y, e, blink, lookY, s, ink, skin }) => {
  const kind = blink > 0.5 && e.eyes !== "x" && e.eyes !== "spiral" ? "closed" : e.eyes;
  const w = 9.5 * s;
  const h = 11.5 * s;
  const py = lookY * 3;
  if (kind === "closed") return <path d={`M ${x - w} ${y + 1} Q ${x} ${y + 7} ${x + w} ${y + 1}`} fill="none" stroke={ink} strokeWidth={3.8} strokeLinecap="round" />;
  if (kind === "happy") return <path d={`M ${x - w} ${y + 3} Q ${x} ${y - 9} ${x + w} ${y + 3}`} fill="none" stroke={ink} strokeWidth={3.8} strokeLinecap="round" />;
  if (kind === "squeeze")
    return <path d={`M ${x - w} ${y - 7} L ${x + w * 0.6} ${y} L ${x - w} ${y + 7}`} fill="none" stroke={ink} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />;
  if (kind === "x") return <path d={`M ${x - 8} ${y - 8} L ${x + 8} ${y + 8} M ${x + 8} ${y - 8} L ${x - 8} ${y + 8}`} stroke={ink} strokeWidth={4.2} strokeLinecap="round" />;
  if (kind === "spiral") return <path d={`M ${x} ${y} m -1 0 a 2 2 0 1 1 3 1 a 5 5 0 1 1 -7 -3 a 9 9 0 1 1 12 6`} fill="none" stroke={ink} strokeWidth={2.8} />;
  const wide = kind === "wide";
  const big = wide ? 1.3 : 1;
  const pr = 3.4 * s * (wide ? e.pupil ?? 1 : 1);
  // how far the heavy upper lid comes down: 0 = wide open
  const lid = wide ? 0 : kind === "half" ? 0.62 : 0.38;
  const top = y - h * big;
  const lidY = top + 2 * h * big * lid;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w * big} ry={h * big} fill="#ffffff" stroke={ink} strokeWidth={3} />
      <circle cx={x + 2.5} cy={y + py + 2} r={pr} fill={ink} />
      {lid > 0 ? (
        <g>
          <clipPath id={`lid${Math.round(x)}${Math.round(y)}`}>
            <ellipse cx={x} cy={y} rx={w * big} ry={h * big} />
          </clipPath>
          <rect x={x - w * big - 2} y={top - 4} width={2 * w * big + 4} height={lidY - top + 4} fill={skin} clipPath={`url(#lid${Math.round(x)}${Math.round(y)})`} />
          <path d={`M ${x - w * big} ${lidY + 1} Q ${x} ${lidY - 2} ${x + w * big} ${lidY + 1}`} fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      ) : null}
      <ellipse cx={x} cy={y} rx={w * big} ry={h * big} fill="none" stroke={ink} strokeWidth={3} />
    </g>
  );
};

const Mouth: React.FC<{ x: number; y: number; kind: Expr["mouth"]; ink: string }> = ({ x, y, kind, ink }) => {
  const st = { fill: "none", stroke: ink, strokeWidth: 3.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const dark = "#6a2020";
  switch (kind) {
    case "smile":
      return <path d={`M ${x - 10} ${y - 2} Q ${x} ${y + 7} ${x + 10} ${y - 3}`} {...st} />;
    case "sadSmile":
      return <path d={`M ${x - 9} ${y + 1} Q ${x} ${y + 4} ${x + 9} ${y - 2}`} {...st} />;
    case "smirk":
      return <path d={`M ${x - 9} ${y + 2} Q ${x + 2} ${y + 4} ${x + 11} ${y - 6}`} {...st} />;
    case "grin":
    case "laugh":
      return <path d={`M ${x - 13} ${y - 4} Q ${x} ${y + (kind === "laugh" ? 18 : 12)} ${x + 13} ${y - 5} Z`} fill={dark} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />;
    case "teeth":
      return (
        <g>
          <rect x={x - 12} y={y - 5} width={24} height={11} rx={4} fill="#ffffff" stroke={ink} strokeWidth={3.5} />
          <path d={`M ${x - 12} ${y + 0.5} L ${x + 12} ${y + 0.5} M ${x - 4} ${y - 5} L ${x - 4} ${y + 6} M ${x + 4} ${y - 5} L ${x + 4} ${y + 6}`} stroke={ink} strokeWidth={2} />
        </g>
      );
    case "o":
      return <ellipse cx={x} cy={y} rx={4.5} ry={5.5} fill={dark} stroke={ink} strokeWidth={3} />;
    case "O":
      return <ellipse cx={x} cy={y + 2} rx={8} ry={11} fill={dark} stroke={ink} strokeWidth={3.5} />;
    case "whistle":
      return <circle cx={x + 3} cy={y} r={4} fill="none" stroke={ink} strokeWidth={3} />;
    case "tiny":
      return <path d={`M ${x - 4} ${y} L ${x + 4} ${y}`} {...st} />;
    case "wavy":
      return <path d={`M ${x - 11} ${y} q 3.7 -5 7.3 0 t 7.3 0 t 7.3 0`} {...st} />;
    case "frown":
      return <path d={`M ${x - 9} ${y + 4} Q ${x} ${y - 4} ${x + 9} ${y + 4}`} {...st} />;
    default:
      // the reference's resting mouth: a small, slightly sour line
      return <path d={`M ${x - 7} ${y + 1} Q ${x} ${y - 2} ${x + 7} ${y + 2}`} {...st} />;
  }
};

/** Dash's head (and the groundskeeper's): jowly skull, ear, hair, eyes, brows, the long nose, mouth */
const Head: React.FC<{ who: FlatWho; c: CharState; look: Look; ink: string; ghost: boolean }> = ({ who, c, look, ink, ghost }) => {
  const e = c.expr;
  const ex = c.extras;
  const g = (v: string) => (ghost ? GHOST : v);
  const browY = -26 - e.brow * 5;
  const brow = (x: number, far: boolean) => {
    // grumpy by default: the inner ends (toward the nose) dip
    const a = ((e.browAng ?? 0) * 7 + (e.eyes === "wide" ? 0 : 3)) * (far ? -1 : 1);
    const y = browY - (far ? e.browAsym ?? 0 : 0) * 5;
    return <path d={`M ${x - 12} ${y - a} Q ${x} ${y - 3 - a * 0.2} ${x + 12} ${y + a}`} fill="none" stroke={g(look.brow)} strokeWidth={7.5} strokeLinecap="round" />;
  };
  const wet = !!ex.drip;
  const wob = ex.wob ?? 0;
  return (
    <g>
      {/* skull + jowly jaw */}
      <path d="M -38 -14 C -40 -46 -8 -60 18 -54 C 42 -48 52 -24 52 2 C 52 28 46 46 28 54 C 12 61 -14 59 -28 47 C -40 35 -40 14 -38 -14 Z" fill={g(look.skin)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
      <path d="M 8 57 Q 26 60 40 48" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      {/* ear on the back of the head */}
      <ellipse cx={-27} cy={8} rx={12} ry={16} fill={g(look.nose)} stroke={ink} strokeWidth={LW} />
      <path d="M -29 0 q 7 8 0 16" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
      {who === "dash" ? (
        wet ? (
          // soaked: the mop hangs flat and drips, the stray hairs droop
          <g>
            <path d="M -44 26 C -52 -10 -40 -60 4 -62 C 34 -64 52 -48 48 -28 L 42 -12 L 36 -26 L 30 -8 L 22 -26 L 14 -6 L 6 -26 L -4 -6 L -12 -24 L -20 -2 L -28 -18 L -34 6 Z" fill={g(look.hair)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
            {[-8, 4, 16].map((x, i) => (
              <g key={i}>
                <path d={`M ${x} -60 q ${8 + i * 2} -6 ${10 + i * 3} 8`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
                <circle cx={x + 10 + i * 3} cy={-52} r={4} fill={ink} />
              </g>
            ))}
          </g>
        ) : (
          <g>
            {/* the big messy mop: clumps over the top and back, bangs falling forward */}
            <path
              d="M -46 26 C -60 8 -60 -18 -52 -32 L -62 -42 L -46 -48 C -42 -62 -26 -70 -12 -68 L -8 -82 L 4 -69 C 16 -78 32 -74 40 -64 L 56 -66 L 48 -50 C 58 -40 56 -24 47 -18 C 43 -28 35 -31 29 -24 C 27 -35 15 -39 8 -30 C 2 -37 -10 -35 -13 -25 C -21 -23 -25 -14 -25 -4 C -31 4 -37 16 -46 26 Z"
              fill={g(look.hair)}
              stroke={ink}
              strokeWidth={LW}
              strokeLinejoin="round"
            />
            <path d="M 20 -64 q 8 8 6 20 M -4 -66 q 7 10 3 22 M -30 -50 q 4 14 -4 26 M -44 -20 q 4 12 -2 22" fill="none" stroke={g(look.hairDark)} strokeWidth={4} strokeLinecap="round" />
            {/* the three stray hairs with ball tips; they swing with his motion */}
            {[-10, 2, 14].map((x, i) => {
              const a = ((wob * (1 + i * 0.25) + (i - 1) * 12) * Math.PI) / 180;
              const len = 26 + (i === 1 ? 4 : 0);
              const tx = x + Math.sin(a) * len;
              const ty = -68 - Math.cos(a) * len;
              return (
                <g key={i}>
                  <path d={`M ${x} -66 Q ${x + Math.sin(a) * len * 0.3 - 3} ${-68 - len * 0.6} ${tx} ${ty}`} fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
                  <circle cx={tx} cy={ty} r={4.4} fill={ink} />
                </g>
              );
            })}
          </g>
        )
      ) : (
        // groundskeeper: a flat cap
        <path d="M -42 -12 C -40 -56 32 -62 40 -24 C 56 -24 66 -18 68 -10 C 42 -12 0 -16 -42 -12 Z" fill={g("#3f5f48")} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
      )}
      {/* rosy cheek */}
      {!ghost ? <ellipse cx={4} cy={22} rx={12} ry={8} fill={look.blush} opacity={0.75} /> : null}
      {/* eyes (3/4 view: both on the front half), brows */}
      <Eye x={14} y={-8} e={e} blink={c.blink} lookY={c.lookY} s={1} ink={ink} skin={g(look.skin)} />
      <Eye x={35} y={-10} e={e} blink={c.blink} lookY={c.lookY} s={0.92} ink={ink} skin={g(look.skin)} />
      {brow(13, true)}
      {brow(36, false)}
      {/* the nose */}
      {who === "dash" ? (
        <g>
          <path d="M 26 -4 C 38 -6 58 10 76 26 C 82 32 78 38 69 36 C 55 33 41 29 32 25 C 21 20 17 2 26 -4 Z" fill={g(look.nose)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M 36 24 q 6 2 10 -2" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <ellipse cx={42} cy={12} rx={14} ry={12} fill={g(look.nose)} stroke={ink} strokeWidth={LW} />
          <path d="M 18 26 Q 32 17 50 26 Q 44 35 33 30 Q 24 37 18 26 Z" fill={g(look.hair)} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      )}
      <Mouth x={who === "dash" ? 34 : 34} y={who === "dash" ? 44 : 38} kind={e.mouth} ink={ink} />
      {e.sweat || wet ? <path d="M -8 -40 q -6 9 0 12 q 6 -3 0 -12 Z" fill="#9fd8ff" stroke={ink} strokeWidth={2.5} /> : null}
      {e.tear ? <path d="M 6 6 q -5 8 0 10 q 5 -2 0 -10 Z" fill="#9fd8ff" stroke={ink} strokeWidth={2.5} /> : null}
      {e.vein ? <path d="M -26 -34 l 6 4 l -6 4 M -18 -38 l 4 6" stroke="#d23c3c" strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

// ─── body parts ───────────────────────────────────────────────────────────
const Arm: React.FC<{ j: Joints; side: "a" | "b"; kind: Hand; look: Look; ink: string; dark: boolean; ghost: boolean }> = ({ j, side, kind, look, ink, dark, ghost }) => {
  const el = side === "a" ? j.aEl : j.bEl;
  const hand = side === "a" ? j.aHand : j.bHand;
  const fore = side === "a" ? j.aForeAng : j.bForeAng;
  const c = (col: string) => (ghost ? GHOST : dark ? mix(col, "#1c1430", 0.15) : col);
  return (
    <g>
      <Stroke pts={[j.shoulder, el, hand]} w={15} color={c(look.skin)} ink={ink} />
      {/* a short, wide tee sleeve */}
      <Stroke pts={[lerpP(j.shoulder, el, -0.08), lerpP(j.shoulder, el, 0.5)]} w={32} color={c(look.shirt)} ink={ink} />
      <HandShape at={hand} fore={fore} kind={kind} skin={c(look.skin)} ink={ink} />
    </g>
  );
};

const Leg: React.FC<{ j: Joints; side: "a" | "b"; look: Look; ink: string; dark: boolean; ghost: boolean }> = ({ j, side, look, ink, dark, ghost }) => {
  const knee = side === "a" ? j.aKnee : j.bKnee;
  const foot = side === "a" ? j.aFoot : j.bFoot;
  const shin = side === "a" ? j.aShin : j.bShin;
  const c = (col: string) => (ghost ? GHOST : dark ? mix(col, "#1c1430", 0.15) : col);
  const ankle = lerpP(knee, foot, 0.86);
  return (
    <g>
      {look.overalls ? (
        <Stroke pts={[j.hip, knee, ankle]} w={30} color={c(look.pants)} ink={ink} />
      ) : (
        <>
          <Stroke pts={[j.hip, knee, ankle]} w={14} color={c(look.skin)} ink={ink} />
          {/* white socks with a cuff */}
          <Stroke pts={[lerpP(knee, foot, 0.55), ankle]} w={19} color={c(look.sock)} ink={ink} />
          {/* baggy shorts down to the knee */}
          <Stroke pts={[lerpP(j.hip, knee, -0.1), lerpP(j.hip, knee, 0.62)]} w={44} color={c(look.pants)} ink={ink} />
        </>
      )}
      <Shoe at={foot} shin={shin} look={look} c={c} ink={ink} chunky={!look.overalls} />
    </g>
  );
};

export const Flat: React.FC<{ c: CharState; who: FlatWho; t?: number }> = ({ c: raw, who }) => {
  const c = anatomical({ ...raw });
  const look = LOOKS[who];
  const j = solve(c.pose, c.aLen ?? 1);
  const ex = c.extras;
  const ghost = !!ex.ghost;
  const ink = ghost ? "#8094b8" : FLAT_INK;
  const col = (v: string) => (ghost ? GHOST : v);
  const piv = pivotOf(c);
  // torso frame: origin at the hips, up the spine, front = +x
  const torso = `translate(${j.hip.x} ${j.hip.y}) rotate(${c.pose.lean})`;
  const headT = `translate(${j.head.x} ${j.head.y}) rotate(${j.headAng}) scale(1.14)`;
  const unflip = `scale(${c.facing} 1)`; // printed text never mirrors
  return (
    <g opacity={ghost ? 0.82 : 1}>
      <g transform={`rotate(${c.rot ?? 0} ${piv.x} ${piv.y})`}>
        <g transform={`translate(${c.x} ${GROUND - c.lift}) scale(${c.facing * c.scale * c.sx} ${c.scale * c.sy})`}>
          <Arm j={j} side="b" kind={c.bHand} look={look} ink={ink} dark ghost={ghost} />
          <Leg j={j} side="b" look={look} ink={ink} dark ghost={ghost} />
          <Leg j={j} side="a" look={look} ink={ink} dark={false} ghost={ghost} />
          {/* torso */}
          <g transform={torso}>
            {who === "dash" ? (
              <g>
                {/* the seat of the shorts joins the two legs */}
                <ellipse cx={8} cy={4} rx={44} ry={22} fill={col(look.pants)} stroke={ink} strokeWidth={LW} />
                {/* the tee: narrow shoulders, a big pear belly that hangs over the shorts */}
                <path d="M -34 18 C -46 -24 -44 -98 -30 -126 C -22 -146 18 -148 30 -132 C 52 -108 80 -66 76 -20 C 74 10 50 24 12 24 C -8 24 -26 22 -34 18 Z" fill={col(look.shirt)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                <path d="M -32 8 C 0 20 44 18 70 -4" fill="none" stroke={col(look.shirtDark)} strokeWidth={6} strokeLinecap="round" />
                <path d="M -26 -120 q 14 10 34 2" fill="none" stroke={col(look.shirtDark)} strokeWidth={4} strokeLinecap="round" />
                {!ghost ? (
                  <g>
                    <path d="M 28 -112 L 10 -82 L 24 -82 L 12 -56 L 42 -92 L 28 -92 L 38 -112 Z" fill="#fdd305" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
                    <g transform={`translate(22 -30) ${unflip} rotate(${-4 * c.facing})`}>
                      <text x={0} y={0} textAnchor="middle" fontFamily="'Arial Black', 'Arial', sans-serif" fontWeight={900} fontSize={27} fill="#fdd305" stroke={ink} strokeWidth={3} paintOrder="stroke">
                        DASH
                      </text>
                    </g>
                  </g>
                ) : null}
              </g>
            ) : (
              <g>
                <path d="M -32 14 C -42 -30 -40 -100 -28 -128 C -18 -146 18 -148 30 -132 C 50 -110 62 -60 58 -20 C 56 8 34 20 4 20 C -14 20 -26 18 -32 14 Z" fill={col(look.shirt)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                {/* bib overalls with two straps and a pocket */}
                <path d="M -34 16 L -30 -74 L 40 -74 C 54 -50 58 -20 52 16 Z" fill={col(look.pants)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                <path d="M -24 -74 L -16 -136 M 34 -74 L 24 -136" stroke={col(look.pants)} strokeWidth={11} />
                <rect x={-2} y={-62} width={26} height={22} rx={3} fill={col(look.pantsDark)} stroke={ink} strokeWidth={3} />
              </g>
            )}
          </g>
          {/* neck */}
          <Stroke pts={[j.neck, lerpP(j.neck, j.head, 0.35)]} w={18} color={col(look.skin)} ink={ink} />
          <g transform={headT}>
            <Head who={who} c={c} look={look} ink={ink} ghost={ghost} />
            {ghost ? <ellipse cx={0} cy={-104} rx={34} ry={9} fill="none" stroke="#ffd23f" strokeWidth={7} /> : null}
          </g>
          {ex.mop ? (
            // a mop held across the body: the near hand grips it, the head on the floor in front
            <g>
              <Stroke pts={[lerpP(j.aHand, j.bHand, -0.6), { x: j.aHand.x + 70, y: 0 }]} w={7} color="#c58f55" ink={ink} />
              <path d={`M ${j.aHand.x + 46} -2 q 24 -26 48 0 q -6 10 -24 10 q -18 0 -24 -10 Z`} fill="#e9e4d4" stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
            </g>
          ) : null}
          <Arm j={j} side="a" kind={c.aHand} look={look} ink={ink} dark={false} ghost={ghost} />
        </g>
      </g>
    </g>
  );
};
