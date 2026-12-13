import React from "react";
import { along, GROUND, pivotOf, solve, type Joints } from "../rig/Stickman";
import type { CharState, Expr, Hand } from "../rig/types";
import { anatomical } from "./ik";

// The flat vector cartoon look of the dark-comedy shorts (from ep14), matched to the user's own short
// "Up a Tree" (youtube.com/shorts/OhW_oHg8OZs): thin dark outlines, flat muted fills, no gradients.
// Dash: grumpy, long pink pointed nose, messy brown hair with three stray hairs, round belly, blue tee
// with a yellow lightning bolt and DASH on it, mustard shorts, white socks and chunky white sneakers.
// Reads the same CharState as every other rig, so poses, faces, gaits and Scripts are shared.
// Only characters the user has supplied a design for live here (plus plain unnamed extras).

export type FlatWho = "dash" | "janitor";
type P = { x: number; y: number };

export const FLAT_INK = "#2a1b16";
const LW = 4.5; // outline width

type Look = {
  skin: string;
  nose: string;
  shirt: string;
  shirtDark: string;
  pants: string;
  overalls: boolean; // janitor: bib overalls over the shirt
  sock: string;
  shoe: string;
  hair: string;
};
const LOOKS: Record<FlatWho, Look> = {
  dash: { skin: "#f5b9a3", nose: "#ec8b80", shirt: "#2f79b6", shirtDark: "#245f93", pants: "#e3a21c", overalls: false, sock: "#ffffff", shoe: "#f5f4ef", hair: "#a3532b" },
  // an unnamed background worker: grey-green overalls, cap, grey moustache
  janitor: { skin: "#e8b08e", nose: "#d98d78", shirt: "#d9d3c1", shirtDark: "#bdb6a2", pants: "#5d7c86", overalls: true, sock: "#3b3b3b", shoe: "#3b3b3b", hair: "#8c8c8c" },
};
const GHOST = "#f2f6ff";

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, u: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join("")}`;
};
const lerpP = (a: P, b: P, u: number): P => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

const Stroke: React.FC<{ pts: P[]; w: number; color: string; ink: string }> = ({ pts, w, color, ink }) => {
  const d = pts.map((q) => `${q.x},${q.y}`).join(" ");
  return (
    <g>
      <polyline points={d} fill="none" stroke={ink} strokeWidth={w + 2 * LW} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ─── sneakers, hands ──────────────────────────────────────────────────────
const Shoe: React.FC<{ at: P; shin: number; color: string; ink: string; chunky: boolean }> = ({ at, shin, color, ink, chunky }) => {
  const ang = shin + 90 + (at.y > -4 ? -shin * 0.8 : 0);
  const toe = along(at, ang, 20);
  const rot = (Math.atan2(toe.y - at.y, toe.x - at.x) * 180) / Math.PI;
  const k = chunky ? 1 : 0.85;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot}) scale(${k})`} stroke={ink} strokeWidth={LW} strokeLinejoin="round">
      {/* a chunky high-top: rounded toe box, thick sole, laces */}
      <path d="M -18 6 L 44 6 Q 56 6 54 -6 Q 50 -18 30 -20 L 14 -30 L 10 -40 L -14 -40 Q -20 -22 -18 6 Z" fill={color} />
      <path d="M -18 6 L 44 6 Q 56 6 55 -2 L -18 -2 Z" fill={mix(color, "#9a978d", 0.35)} />
      <path d="M 2 -30 l 10 6 M 6 -22 l 10 5 M 12 -16 l 8 4" fill="none" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

const HandShape: React.FC<{ at: P; fore: number; kind: Hand; skin: string; ink: string }> = ({ at, fore, kind, skin, ink }) => {
  if (kind === "none") return null;
  const tip = (len: number, off = 0) => along(at, fore + off, len);
  const finger = (to: P, w: number) => <Stroke pts={[at, to]} w={w} color={skin} ink={ink} />;
  const palm = <ellipse cx={at.x} cy={at.y} rx={13} ry={12} fill={skin} stroke={ink} strokeWidth={LW} />;
  if (kind === "fist")
    return (
      <g>
        {palm}
        <path d={`M ${at.x - 6} ${at.y - 4} l 7 0 M ${at.x - 6} ${at.y + 2} l 7 0`} stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    );
  if (kind === "point")
    return (
      <g>
        {finger(tip(24), 8)}
        {palm}
      </g>
    );
  if (kind === "open")
    return (
      <g>
        {[-38, -12, 14, 40].map((o) => (
          <g key={o}>{finger(tip(20, o), 7)}</g>
        ))}
        {palm}
      </g>
    );
  return (
    <g>
      {palm}
      <Stroke pts={[{ x: at.x, y: at.y - 6 }, { x: at.x, y: at.y - 26 }]} w={9} color={skin} ink={ink} />
    </g>
  );
};

// ─── face ─────────────────────────────────────────────────────────────────
// Drawn in head space (facing +x, ~44 px radius). The face is a 3/4 view: both eyes on the
// front half, the long nose pointing forward and down, like the reference.
const Eye: React.FC<{ x: number; y: number; e: Expr; blink: number; lookY: number; s: number; ink: string; skin: string }> = ({ x, y, e, blink, lookY, s, ink, skin }) => {
  const kind = blink > 0.5 && e.eyes !== "x" && e.eyes !== "spiral" ? "closed" : e.eyes;
  const w = 8 * s;
  const h = 10 * s;
  const py = lookY * 3;
  if (kind === "closed") return <path d={`M ${x - w} ${y + 1} Q ${x} ${y + 6} ${x + w} ${y + 1}`} fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />;
  if (kind === "happy") return <path d={`M ${x - w} ${y + 3} Q ${x} ${y - 8} ${x + w} ${y + 3}`} fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />;
  if (kind === "squeeze")
    return <path d={`M ${x - w} ${y - 6} L ${x + w * 0.6} ${y} L ${x - w} ${y + 6}`} fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />;
  if (kind === "x")
    return <path d={`M ${x - 7} ${y - 7} L ${x + 7} ${y + 7} M ${x + 7} ${y - 7} L ${x - 7} ${y + 7}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  if (kind === "spiral")
    return <path d={`M ${x} ${y} m -1 0 a 2 2 0 1 1 3 1 a 5 5 0 1 1 -7 -3 a 8 8 0 1 1 11 6`} fill="none" stroke={ink} strokeWidth={2.6} />;
  const big = kind === "wide" ? 1.25 : 1;
  const pr = 3.6 * s * (kind === "wide" ? e.pupil ?? 1 : 1);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w * big} ry={h * big} fill="#ffffff" stroke={ink} strokeWidth={3} />
      <circle cx={x + 2} cy={y + py + 1} r={pr} fill={ink} />
      {kind === "half" ? (
        // a heavy, droopy upper lid: the reference's tired grump
        <path d={`M ${x - w * big - 1} ${y + 1} Q ${x} ${y - 2} ${x + w * big + 1} ${y + 1} L ${x + w * big + 1} ${y - h * big - 2} L ${x - w * big - 1} ${y - h * big - 2} Z`} fill={skin} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      ) : null}
    </g>
  );
};

const Mouth: React.FC<{ x: number; y: number; kind: Expr["mouth"]; ink: string }> = ({ x, y, kind, ink }) => {
  const st = { fill: "none", stroke: ink, strokeWidth: 3.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const dark = "#5a1f1f";
  switch (kind) {
    case "smile":
      return <path d={`M ${x - 10} ${y - 2} Q ${x} ${y + 7} ${x + 10} ${y - 3}`} {...st} />;
    case "sadSmile":
      return <path d={`M ${x - 9} ${y + 1} Q ${x} ${y + 4} ${x + 9} ${y - 2}`} {...st} />;
    case "smirk":
      return <path d={`M ${x - 9} ${y + 2} Q ${x + 2} ${y + 4} ${x + 10} ${y - 5}`} {...st} />;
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
      return <path d={`M ${x - 10} ${y + 4} Q ${x} ${y - 6} ${x + 10} ${y + 4}`} {...st} />;
    default:
      return <path d={`M ${x - 8} ${y} L ${x + 8} ${y - 1}`} {...st} />;
  }
};

/** Dash's head (and the janitor's): skull, ear, hair, eyes, brows, the long nose, mouth */
const Head: React.FC<{ who: FlatWho; c: CharState; look: Look; ink: string; ghost: boolean }> = ({ who, c, look, ink, ghost }) => {
  const e = c.expr;
  const ex = c.extras;
  const skin = ghost ? GHOST : look.skin;
  const hairC = ghost ? GHOST : look.hair;
  const browY = -16 - e.brow * 5;
  const brow = (x: number, far: boolean) => {
    const a = (e.browAng ?? 0) * 7 * (far ? -1 : 1);
    const y = browY - (far ? e.browAsym ?? 0 : 0) * 5;
    return <path d={`M ${x - 11} ${y - a} L ${x + 11} ${y + a}`} stroke={ink} strokeWidth={6} strokeLinecap="round" />;
  };
  const wet = !!ex.drip;
  return (
    <g>
      {/* ear on the back of the head */}
      <ellipse cx={-22} cy={6} rx={10} ry={13} fill={skin} stroke={ink} strokeWidth={LW} />
      <path d="M -24 0 q 5 6 0 12" fill="none" stroke={ink} strokeWidth={2.5} />
      {/* skull + jaw */}
      <path d="M -36 -6 C -40 -42 24 -56 36 -22 C 42 -2 40 26 26 42 C 12 54 -18 52 -30 34 C -38 22 -36 8 -36 -6 Z" fill={skin} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
      {who === "dash" ? (
        wet ? (
          // soaked: the hair hangs flat and drips
          <path d="M -40 -2 C -44 -40 10 -58 38 -30 L 34 -14 L 26 -26 L 20 -10 L 12 -26 L 4 -8 L -4 -26 L -14 -8 L -22 -22 L -30 0 Z" fill={hairC} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
        ) : (
          <g>
            {/* messy brown mop, swept forward */}
            <path d="M -40 -2 C -50 -30 -30 -58 0 -54 C 18 -62 40 -48 40 -30 C 34 -36 26 -34 22 -30 C 18 -40 8 -36 4 -30 C -2 -40 -14 -34 -16 -26 C -22 -32 -30 -24 -30 -14 C -34 -12 -36 -6 -40 -2 Z" fill={hairC} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
            {/* the three stray hairs */}
            {[-14, -4, 6].map((x, i) => (
              <g key={i}>
                <path d={`M ${x} -50 q ${-4 + i * 4} -12 ${-2 + i * 4} -22`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
                <circle cx={x - 2 + i * 4} cy={-73} r={3.6} fill={ink} />
              </g>
            ))}
          </g>
        )
      ) : (
        // janitor: a flat cap
        <path d="M -40 -12 C -38 -52 30 -58 38 -22 C 52 -22 62 -16 64 -10 C 40 -12 0 -16 -40 -12 Z" fill={ghost ? GHOST : "#4e6872"} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
      )}
      {/* eyes (3/4 view: both on the front half), brows */}
      <Eye x={8} y={-4} e={e} blink={c.blink} lookY={c.lookY} s={1} ink={ink} skin={skin} />
      <Eye x={27} y={-6} e={e} blink={c.blink} lookY={c.lookY} s={0.95} ink={ink} skin={skin} />
      {brow(7, true)}
      {brow(28, false)}
      {/* the nose */}
      {who === "dash" ? (
        <path d="M 20 4 C 30 2 62 18 84 30 C 88 33 84 37 78 36 C 60 33 36 26 26 24 C 18 22 14 8 20 4 Z" fill={ghost ? GHOST : look.nose} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
      ) : (
        <g>
          <ellipse cx={38} cy={12} rx={13} ry={11} fill={ghost ? GHOST : look.nose} stroke={ink} strokeWidth={LW} />
          {/* grey moustache */}
          <path d="M 16 24 Q 30 16 46 24 Q 40 32 30 28 Q 22 34 16 24 Z" fill={hairC} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      )}
      <Mouth x={who === "dash" ? 30 : 32} y={who === "dash" ? 40 : 36} kind={e.mouth} ink={ink} />
      {e.sweat || wet ? <path d="M -6 -34 q -6 9 0 12 q 6 -3 0 -12 Z" fill="#9fd8ff" stroke={ink} strokeWidth={2.5} /> : null}
      {e.tear ? <path d="M 4 8 q -5 8 0 10 q 5 -2 0 -10 Z" fill="#9fd8ff" stroke={ink} strokeWidth={2.5} /> : null}
      {e.vein ? <path d="M -26 -30 l 6 4 l -6 4 M -18 -34 l 4 6" stroke="#d23c3c" strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

/** The bridal veil: down over the face (blind) or flipped back over the hair */
const Veil: React.FC<{ mode: 1 | 2; ink: string }> = ({ mode, ink }) =>
  mode === 1 ? (
    <g>
      <path d="M -46 -46 C -20 -66 40 -64 60 -40 C 96 0 96 60 70 92 C 30 104 -40 104 -62 80 C -76 40 -70 -20 -46 -46 Z" fill="#ffffff" opacity={0.86} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -40 -50 C -10 -70 30 -68 52 -50" fill="none" stroke="#e8c9d6" strokeWidth={9} strokeLinecap="round" />
      {[...Array(5)].map((_, i) => (
        <circle key={i} cx={-34 + i * 20} cy={-54 - Math.sin((i / 4) * Math.PI) * 10} r={4} fill="#f3e4ea" stroke={ink} strokeWidth={2} />
      ))}
    </g>
  ) : (
    <g>
      <path d="M -30 -46 C -60 -30 -80 30 -70 80 C -50 70 -30 40 -24 10 Z" fill="#ffffff" opacity={0.86} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -40 -50 C -10 -70 30 -68 44 -54" fill="none" stroke="#e8c9d6" strokeWidth={9} strokeLinecap="round" />
    </g>
  );

// ─── body parts ───────────────────────────────────────────────────────────
const Arm: React.FC<{ j: Joints; side: "a" | "b"; kind: Hand; look: Look; ink: string; dark: boolean; ghost: boolean; dress: boolean }> = ({ j, side, kind, look, ink, dark, ghost, dress }) => {
  const el = side === "a" ? j.aEl : j.bEl;
  const hand = side === "a" ? j.aHand : j.bHand;
  const fore = side === "a" ? j.aForeAng : j.bForeAng;
  const c = (col: string) => (ghost ? GHOST : dark ? mix(col, "#1c1430", 0.18) : col);
  const sleeve = dress ? "#ffffff" : look.overalls ? look.shirt : look.shirt;
  return (
    <g>
      <Stroke pts={[j.shoulder, el, hand]} w={12} color={c(look.skin)} ink={ink} />
      <Stroke pts={[j.shoulder, lerpP(j.shoulder, el, 0.55)]} w={dress ? 30 : 26} color={c(sleeve)} ink={ink} />
      <HandShape at={hand} fore={fore} kind={kind} skin={c(look.skin)} ink={ink} />
    </g>
  );
};

const Leg: React.FC<{ j: Joints; side: "a" | "b"; look: Look; ink: string; dark: boolean; ghost: boolean }> = ({ j, side, look, ink, dark, ghost }) => {
  const knee = side === "a" ? j.aKnee : j.bKnee;
  const foot = side === "a" ? j.aFoot : j.bFoot;
  const shin = side === "a" ? j.aShin : j.bShin;
  const c = (col: string) => (ghost ? GHOST : dark ? mix(col, "#1c1430", 0.18) : col);
  const ankle = lerpP(knee, foot, 0.86);
  return (
    <g>
      {look.overalls ? (
        <Stroke pts={[j.hip, knee, ankle]} w={26} color={c(look.pants)} ink={ink} />
      ) : (
        <>
          <Stroke pts={[j.hip, knee, ankle]} w={13} color={c(look.skin)} ink={ink} />
          <Stroke pts={[lerpP(knee, foot, 0.6), ankle]} w={17} color={c(look.sock)} ink={ink} />
          <Stroke pts={[lerpP(j.hip, knee, -0.05), lerpP(j.hip, knee, 0.62)]} w={34} color={c(look.pants)} ink={ink} />
        </>
      )}
      <Shoe at={foot} shin={shin} color={c(look.shoe)} ink={ink} chunky={!look.overalls} />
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
  const dress = !!ex.dress && !ghost;
  // torso frame: origin at the hips, up the spine, front = +x
  const torso = `translate(${j.hip.x} ${j.hip.y}) rotate(${c.pose.lean})`;
  const headT = `translate(${j.head.x} ${j.head.y}) rotate(${j.headAng}) scale(1.18)`;
  const unflip = `scale(${c.facing} 1)`; // printed text never mirrors
  return (
    <g opacity={ghost ? 0.8 : 1}>
      <g transform={`rotate(${c.rot ?? 0} ${piv.x} ${piv.y})`}>
        <g transform={`translate(${c.x} ${GROUND - c.lift}) scale(${c.facing * c.scale * c.sx} ${c.scale * c.sy})`}>
          <Arm j={j} side="b" kind={c.bHand} look={look} ink={ink} dark ghost={ghost} dress={dress} />
          <Leg j={j} side="b" look={look} ink={ink} dark ghost={ghost} />
          <Leg j={j} side="a" look={look} ink={ink} dark={false} ghost={ghost} />
          {/* torso */}
          <g transform={torso}>
            {who === "dash" ? (
              <g>
                <path d="M -26 8 C -34 -40 -36 -104 -22 -134 C -12 -152 22 -152 30 -134 C 48 -106 64 -56 52 -14 C 44 8 6 16 -26 8 Z" fill={col(look.shirt)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                {/* the tee's hem and a fold under the belly */}
                <path d="M -24 0 C 0 8 30 6 48 -8" fill="none" stroke={col(look.shirtDark)} strokeWidth={6} strokeLinecap="round" />
                {!ghost ? (
                  <g>
                    <path d="M 22 -118 L 6 -92 L 18 -92 L 8 -70 L 34 -100 L 22 -100 L 30 -118 Z" fill="#f4c22b" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
                    <g transform={`translate(16 -44) ${unflip} rotate(${-4 * c.facing})`}>
                      <text x={0} y={0} textAnchor="middle" fontFamily="'Arial Black', 'Arial', sans-serif" fontWeight={900} fontSize={22} fill="#f4c22b" stroke={ink} strokeWidth={2.5} paintOrder="stroke">DASH</text>
                    </g>
                  </g>
                ) : null}
              </g>
            ) : (
              <g>
                <path d="M -26 8 C -32 -40 -32 -110 -20 -136 C -10 -150 20 -150 28 -136 C 40 -110 42 -40 36 8 Z" fill={col(look.shirt)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                {/* bib overalls with two straps and a pocket */}
                <path d="M -28 10 L -24 -70 L 34 -70 L 38 10 Z" fill={col(look.pants)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                <path d="M -20 -70 L -14 -132 M 30 -70 L 22 -132" stroke={col(look.pants)} strokeWidth={10} />
                <rect x={-6} y={-60} width={24} height={20} rx={3} fill={col(mix(look.pants, "#ffffff", 0.15))} stroke={ink} strokeWidth={3} />
              </g>
            )}
            {dress ? (
              // the snagged bridal gown: a white bodice and a big skirt down to the knees
              <g>
                <path d="M -30 -110 C -10 -122 28 -122 40 -110 L 52 -10 C 70 30 80 70 86 96 C 30 112 -40 112 -78 96 C -66 60 -50 20 -36 -10 Z" fill="#ffffff" stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
                <path d="M -36 -10 C 0 -2 30 -2 52 -10" fill="none" stroke="#e8c9d6" strokeWidth={7} />
                <path d="M -40 40 q 8 30 0 56 M 10 30 q 6 36 0 74 M 52 34 q 10 30 10 60" fill="none" stroke="#d9d6e0" strokeWidth={3} />
              </g>
            ) : null}
          </g>
          {/* neck */}
          <Stroke pts={[j.neck, lerpP(j.neck, j.head, 0.35)]} w={16} color={col(look.skin)} ink={ink} />
          <g transform={headT}>
            <Head who={who} c={c} look={look} ink={ink} ghost={ghost} />
            {ex.veil && !ghost ? <Veil mode={ex.veil} ink={ink} /> : null}
            {ghost ? <ellipse cx={0} cy={-90} rx={34} ry={9} fill="none" stroke="#ffd23f" strokeWidth={7} /> : null}
          </g>
          {ex.mop ? (
            // a mop held across the body: the near hand grips it, the head on the floor in front
            <g>
              <Stroke pts={[lerpP(j.aHand, j.bHand, -0.6), { x: j.aHand.x + 70, y: 0 }]} w={7} color="#c58f55" ink={ink} />
              <path d={`M ${j.aHand.x + 46} -2 q 24 -26 48 0 q -6 10 -24 10 q -18 0 -24 -10 Z`} fill="#e9e4d4" stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
            </g>
          ) : null}
          <Arm j={j} side="a" kind={c.aHand} look={look} ink={ink} dark={false} ghost={ghost} dress={dress} />
        </g>
      </g>
    </g>
  );
};
