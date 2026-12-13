import React from "react";
import { FLAT_INK } from "../../rig2d/Flat";
import { CART_X, DROP_H, GRAVE_X, groundY, GY, MAN_SIGN_X, MANHOLE, POND, SIGN1_X, SIGN2_X, SLOPE0, SLOPE1, SLOPE_DEG } from "./timeline";

// Ep 14's park, drawn like the user's "Up a Tree" short (colours sampled from its frames): a pale
// mint sky, cream clouds, sage and mustard rolling hills with soft stripes, little round trees, a
// brown wooden fence, green grass with tufts, and big layered trees. Background shapes have no ink
// outline (or a darker same-colour one); props and characters have the thin dark outline.
// World px, y down; the path's surface is groundY(x).

const INK = FLAT_INK;
const L = 4;
const FONT = "'Arial Black', 'Arial', sans-serif";
export const X0 = -1400;
export const X1 = 7800;

export const PAL = {
  skyTop: "#c4e4d9",
  skyLow: "#e6ecd2",
  cloud: "#fef7e5",
  cloudEdge: "#f1dcb9",
  hillFar: "#aac49f",
  hillFar2: "#b9cfa7",
  field: "#dfc04b",
  fieldStripe: "#d1ae3c",
  fieldGreen: "#cfc061",
  tree: "#7e9c44",
  treeDark: "#6a8738",
  treeLight: "#91aa59",
  treeEdge: "#5e763a",
  trunk: "#6b3f22",
  fence: "#9a6a46",
  fenceEdge: "#6e4429",
  grassBack: "#bbd189",
  grass: "#a6c05b",
  tuft: "#86a548",
  path: "#e4dcc6",
  pathEdge: "#c8bda1",
  wet: "#a9dcef",
  water: "#6fbfd8",
  waterDeep: "#4f9fbf",
  dirt: "#9a6a46",
};

// ─── sky (screen space, behind everything) ────────────────────────────────
export const Sky: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={PAL.skyTop} />
        <stop offset="1" stopColor={PAL.skyLow} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
  </g>
);

/** a puffy cream cloud with a warm edge, like the reference */
const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 40 C -170 0 -120 -30 -90 -14 C -80 -60 -10 -70 10 -30 C 30 -70 110 -60 110 -10 C 150 -10 170 30 140 46 Z" fill={PAL.cloudEdge} transform="translate(8 10)" />
    <path d="M -150 40 C -170 0 -120 -30 -90 -14 C -80 -60 -10 -70 10 -30 C 30 -70 110 -60 110 -10 C 150 -10 170 30 140 46 Z" fill={PAL.cloud} />
  </g>
);

const SmallTree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-70} width={12} height={74} fill={PAL.trunk} />
    <path d="M -56 -70 C -70 -110 -40 -140 -10 -130 C 10 -160 60 -140 56 -104 C 76 -90 64 -60 40 -62 C 20 -48 -40 -48 -56 -70 Z" fill={PAL.tree} stroke={PAL.treeEdge} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 10 -64 C 34 -58 50 -70 52 -88" fill="none" stroke={PAL.treeDark} strokeWidth={8} strokeLinecap="round" />
  </g>
);

/** rolling hills and fields; drawn with parallax (f = how fast they move with the camera, 0..1) */
export const Backdrop: React.FC<{ cam: { x: number; y: number } }> = ({ cam }) => {
  const shift = (f: number) => `translate(${cam.x * (1 - f)} ${(cam.y - (GY - 330)) * (1 - f)})`;
  const hill = (x0: number, w: number, top: number, base: number) => `M ${x0} ${base} C ${x0 + w * 0.25} ${top} ${x0 + w * 0.75} ${top} ${x0 + w} ${base} Z`;
  const span = [...Array(14)].map((_, i) => i);
  return (
    <g>
      {/* clouds, very far */}
      <g transform={shift(0.12)}>
        {span.map((i) => (
          <Cloud key={i} x={-1600 + i * 820 + (i % 2) * 160} y={GY - 1150 + ((i * 137) % 260)} s={0.9 + ((i * 53) % 40) / 100} />
        ))}
      </g>
      {/* far sage hills */}
      <g transform={shift(0.22)}>
        <rect x={-3000} y={GY - 420} width={16000} height={900} fill={PAL.hillFar} />
        {span.map((i) => (
          <path key={i} d={hill(-3000 + i * 1100, 1500, GY - 700 - ((i * 71) % 120), GY - 380)} fill={i % 2 ? PAL.hillFar : PAL.hillFar2} />
        ))}
      </g>
      {/* mustard fields with soft stripes, a few round trees */}
      <g transform={shift(0.42)}>
        <rect x={-3000} y={GY - 330} width={16000} height={900} fill={PAL.field} />
        {span.map((i) => (
          <g key={i}>
            <path d={hill(-3000 + i * 1300, 1900, GY - 560 - ((i * 53) % 90), GY - 300)} fill={i % 3 === 0 ? PAL.fieldGreen : PAL.field} />
            <path d={`M ${-2900 + i * 1300} ${GY - 300} Q ${-2000 + i * 1300} ${GY - 360} ${-1100 + i * 1300} ${GY - 300}`} fill="none" stroke={PAL.fieldStripe} strokeWidth={10} opacity={0.6} />
          </g>
        ))}
        {[-900, -300, 900, 1700, 2900, 3500, 4700, 5600, 6800, 7600, 8800, 9600].map((x, i) => (
          <SmallTree key={i} x={x} y={GY - 330 - (i % 3) * 40} s={0.9 + (i % 2) * 0.25} />
        ))}
        {[-200, 1200, 2600, 4000, 5400, 6800, 8200].map((x, i) => (
          <path key={i} d={`M ${x} ${GY - 220} Q ${x + 500} ${GY - 250} ${x + 1000} ${GY - 220}`} fill="none" stroke={PAL.fieldStripe} strokeWidth={8} opacity={0.5} />
        ))}
      </g>
    </g>
  );
};

/** the big layered tree from the reference (trunk + branches + blob canopy with light spots) */
export const BigTree: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`} strokeLinejoin="round">
    <path d="M -50 0 C -40 -300 -40 -700 -34 -1000 L 34 -1000 C 40 -700 44 -300 60 0 Z" fill="#7a4a2a" stroke={INK} strokeWidth={L} />
    <path d="M -10 -200 Q -6 -260 -14 -320" fill="none" stroke={INK} strokeWidth={3} />
    <ellipse cx={-6} cy={-420} rx={10} ry={16} fill="#5e3a20" />
    <path d="M 20 -560 L 300 -610 L 304 -596 L 26 -530 Z" fill="#7a4a2a" stroke={INK} strokeWidth={L} />
    <path d="M 20 -820 L 240 -870 L 244 -856 L 26 -790 Z" fill="#7a4a2a" stroke={INK} strokeWidth={L} />
    <path d="M -200 -900 C -300 -960 -280 -1120 -180 -1140 C -180 -1300 0 -1360 80 -1260 C 180 -1340 340 -1260 320 -1120 C 420 -1080 420 -940 320 -900 C 300 -800 160 -760 80 -820 C 0 -760 -160 -790 -200 -900 Z" fill={PAL.tree} stroke={PAL.treeEdge} strokeWidth={6} />
    <path d="M -120 -840 C -40 -800 60 -810 100 -860 C 160 -800 260 -820 300 -900" fill="none" stroke={PAL.treeDark} strokeWidth={22} strokeLinecap="round" opacity={0.7} />
    <circle cx={-60} cy={-1120} r={56} fill={PAL.treeLight} />
    <circle cx={160} cy={-1020} r={56} fill={PAL.treeLight} />
  </g>
);

// ─── the park itself: back grass, fence, path (with the pond and the slope), front grass ──
const pathPts = (x0: number, x1: number, off: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 20) pts.push(`${x} ${groundY(x) + off}`);
  return pts;
};

export const Park: React.FC<{ t: number; wet: [number, number][] }> = ({ t, wet }) => {
  const back = pathPts(X0, X1, -40);
  const front = pathPts(X0, X1, 50);
  // the pond: a cut in the path and the ground (a cross-section, so you can see Dash stand in it)
  const pond = `M ${POND.x0} ${GY + 50} L ${POND.x0 + 40} ${POND.bed + 40} L ${POND.x1 - 40} ${POND.bed + 40} L ${POND.x1} ${GY + 50} Z`;
  return (
    <g strokeLinejoin="round">
      {/* back grass up to the horizon */}
      <path d={`M ${X0} ${GY - 330} L ${X1} ${GY - 330} L ${X1} ${groundY(X1)} L ${X0} ${GY} Z`} fill={PAL.grassBack} />
      {/* fence along the back of the path (follows the ground) */}
      {[...Array(Math.ceil((X1 - X0) / 110))].map((_, i) => {
        const x = X0 + i * 110;
        if (x > POND.x0 - 20 && x < POND.x1 + 20) return null;
        const y = groundY(x) - 64;
        return <rect key={i} x={x - 12} y={y - 150} width={24} height={156} rx={4} fill={PAL.fence} stroke={PAL.fenceEdge} strokeWidth={4} />;
      })}
      {[-118, -64].map((dy) => (
        <polyline key={dy} points={pathPts(X0, X1, dy - 64).join(" ")} fill="none" stroke={PAL.fenceEdge} strokeWidth={26} />
      ))}
      {[-118, -64].map((dy) => (
        <polyline key={`i${dy}`} points={pathPts(X0, X1, dy - 64).join(" ")} fill="none" stroke={PAL.fence} strokeWidth={18} />
      ))}
      {/* front grass */}
      <path d={`M ${X0} ${GY + 40} ${front.map((p) => `L ${p}`).join(" ")} L ${X1} ${GY + 1600} L ${X0} ${GY + 1600} Z`} fill={PAL.grass} />
      {[...Array(90)].map((_, i) => {
        const x = X0 + 60 + i * 103 + ((i * 37) % 50);
        if (x > POND.x0 - 30 && x < POND.x1 + 30) return null;
        const y = groundY(x) + 120 + ((i * 71) % 220);
        return <path key={i} d={`M ${x} ${y} l -6 -18 M ${x + 6} ${y} l 2 -22 M ${x + 12} ${y} l 8 -16`} stroke={PAL.tuft} strokeWidth={4} strokeLinecap="round" />;
      })}
      {/* the paved path */}
      <path d={`M ${back[0]} ${back.map((p) => `L ${p}`).join(" ")} ${[...front].reverse().map((p) => `L ${p}`).join(" ")} Z`} fill={PAL.path} stroke={PAL.pathEdge} strokeWidth={5} />
      {/* paving joints */}
      {[...Array(Math.ceil((X1 - X0) / 140))].map((_, i) => {
        const x = X0 + i * 140;
        return <path key={i} d={`M ${x} ${groundY(x) - 38} L ${x - 24} ${groundY(x - 24) + 48}`} stroke={PAL.pathEdge} strokeWidth={3} />;
      })}
      {/* the mopped (and run-off) stretches: a shiny wet sheen with moving glints */}
      {wet.map(([a, b], k) => (
        <g key={k}>
          <path d={`M ${a} ${groundY(a) - 30} ${pathPts(a, b, -30).map((p) => `L ${p}`).join(" ")} ${pathPts(a, b, 40).reverse().map((p) => `L ${p}`).join(" ")} Z`} fill={PAL.wet} opacity={0.55} />
          {[...Array(Math.floor((b - a) / 170))].map((_, i) => {
            const x = a + 60 + i * 170 + ((i * 53) % 40);
            const o = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.7 + i * 1.3));
            return <path key={i} d={`M ${x} ${groundY(x) - 6} l 46 ${46 * Math.tan((SLOPE_DEG * Math.PI) / 180) * (x > SLOPE0 && x < SLOPE1 ? 1 : 0)} M ${x + 18} ${groundY(x) + 14} l 70 0`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={o} />;
          })}
        </g>
      ))}
      {/* run-off water trickling down the slope (why the bottom is wet too) */}
      {[...Array(10)].map((_, i) => {
        const u = (((t * 0.35 + i / 10) % 1) + 1) % 1;
        const x = SLOPE0 + u * (SLOPE1 - SLOPE0 + 900);
        return <ellipse key={i} cx={x} cy={groundY(x) + 4} rx={30} ry={6} fill={PAL.water} opacity={0.6} transform={`rotate(${x < SLOPE1 ? SLOPE_DEG : 0} ${x} ${groundY(x)})`} />;
      })}
      {/* the pond (back half: water and the far bank) */}
      <path d={pond} fill={PAL.dirt} stroke={INK} strokeWidth={L} />
      <rect x={POND.x0 + 20} y={POND.surf} width={POND.x1 - POND.x0 - 40} height={POND.bed + 30 - POND.surf} fill={PAL.waterDeep} />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M ${POND.x0 + 120 + k * 150} ${POND.surf - 40} q -6 -70 4 -120`} stroke="#6a8f3c" strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

/** the pond's water over whatever is in it (drawn in front of Dash) */
export const PondFront: React.FC<{ t: number; splash: number }> = ({ t, splash }) => {
  const sp = t > splash ? Math.max(0, 1 - (t - splash) / 1.2) : 0;
  const wave = (x: number) => POND.surf + Math.sin(x * 0.03 + t * 5) * (3 + sp * 14);
  const pts = [...Array(36)].map((_, i) => {
    const x = POND.x0 + 20 + (i / 35) * (POND.x1 - POND.x0 - 40);
    return `${x} ${wave(x)}`;
  });
  return (
    <g>
      <path d={`M ${pts.join(" L ")} L ${POND.x1 - 40} ${POND.bed + 40} L ${POND.x0 + 40} ${POND.bed + 40} Z`} fill={PAL.water} opacity={0.82} />
      <polyline points={pts.join(" ")} fill="none" stroke="#e8f8ff" strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${POND.x0} ${GY + 50} L ${POND.x0 + 40} ${POND.bed + 40} L ${POND.x1 - 40} ${POND.bed + 40} L ${POND.x1} ${GY + 50}`} fill="none" stroke={INK} strokeWidth={L} />
    </g>
  );
};

// ─── the WET FLOOR sign (yellow A-frame, big enough to read) ──────────────
export const WetSign: React.FC<{ x: number; up?: number; rot?: number }> = ({ x, up = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${groundY(x) + 4 - up}) rotate(${rot}) scale(1.15)`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
    <path d="M -64 0 L -34 -210 L 34 -210 L 64 0 Z" fill="#f6c629" />
    <path d="M -64 0 L -34 -210 L -26 -210 L -54 0 Z" fill="#e0ad16" stroke="none" />
    <path d="M 0 -186 L 22 -148 L -22 -148 Z" fill="#ffffff" />
    <text x={0} y={-154} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={INK} stroke="none">!</text>
    {/* the slipping figure, like the real sign */}
    <g transform="translate(0 -104)" strokeWidth={5.5} fill="none" strokeLinecap="round">
      <circle cx={10} cy={-16} r={8} fill={INK} />
      <path d="M 5 -6 L -9 16 M -9 16 L 16 24 M -9 16 L -25 34 M 3 0 L 23 -7 M 0 0 L -18 -11" />
    </g>
    <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={INK} stroke="none">WET</text>
    <text x={0} y={-18} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={INK} stroke="none">FLOOR</text>
  </g>
);

// ─── the ice cream ────────────────────────────────────────────────────────
export const Cone: React.FC<{ x: number; y: number; rot?: number; bites?: number; glow?: number; s?: number }> = ({ x, y, rot = 0, bites = 0, glow = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
    {glow > 0 ? <circle cy={-30} r={70} fill="#fff6b0" opacity={0.55 * glow} stroke="none" /> : null}
    <path d="M -22 -10 L 22 -10 L 0 54 Z" fill="#e9b56a" />
    <path d="M -14 4 L 10 26 M -6 -10 L 14 10 M 8 -10 L -12 30 M 18 0 L -4 44" stroke="#c48a3c" strokeWidth={2.5} />
    {bites < 3 ? (
      <path
        d={bites === 0 ? "M -28 -8 C -36 -40 -12 -62 2 -56 C 30 -62 40 -32 28 -8 Z" : bites === 1 ? "M -28 -8 C -36 -40 -12 -62 2 -56 L 6 -44 L 18 -48 L 20 -36 L 32 -32 C 34 -20 32 -12 28 -8 Z" : "M -28 -8 C -34 -26 -24 -36 -10 -30 L -2 -20 L 10 -26 L 16 -14 L 28 -14 L 28 -8 Z"}
        fill="#f5a3bd"
      />
    ) : null}
    {bites === 0 ? <circle cx={4} cy={-62} r={8} fill="#e63946" /> : null}
  </g>
);

/** the ice cream cart on the slope: wheels, striped box, umbrella, LAST ONE! board, a cone holder */
export const Cart: React.FC<{ hasCone: boolean; t: number }> = ({ hasCone, t }) => {
  const y = groundY(CART_X);
  const glow = hasCone ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
  return (
    <g transform={`translate(${CART_X} ${y}) rotate(${SLOPE_DEG})`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
      {/* legs + wheels: tall enough that a body lying on the path slides underneath */}
      <path d="M -150 -6 L -140 -200 M 150 -6 L 140 -200" strokeWidth={10} />
      <circle cx={-150} cy={-30} r={30} fill="#5b5d63" />
      <circle cx={150} cy={-30} r={30} fill="#5b5d63" />
      <circle cx={-150} cy={-30} r={9} fill="#c9c9c9" />
      <circle cx={150} cy={-30} r={9} fill="#c9c9c9" />
      {/* the box */}
      <rect x={-170} y={-380} width={340} height={180} rx={14} fill="#fbf7ee" />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={-150 + k * 86} y={-380} width={40} height={180} fill="#f4a6b8" stroke="none" />
      ))}
      <rect x={-170} y={-380} width={340} height={180} rx={14} fill="none" />
      <rect x={-190} y={-404} width={380} height={30} rx={8} fill="#e86f8f" />
      {/* umbrella */}
      <path d="M 0 -404 L 0 -600" strokeWidth={8} />
      <path d="M -220 -580 Q 0 -720 220 -580 Z" fill="#fbf7ee" />
      <path d="M -220 -580 Q -150 -660 -73 -690 L -73 -580 Z M 0 -700 Q 73 -690 147 -650 L 73 -580 L 0 -580 Z" fill="#e86f8f" />
      {/* the LAST ONE! board (unrotated so it reads) */}
      <g transform={`rotate(${-SLOPE_DEG}) translate(-10 -470)`}>
        <rect x={-120} y={-40} width={170} height={64} rx={8} fill="#3a3a3a" />
        <text x={-35} y={0} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#ffffff" stroke="none">
          LAST ONE!
        </text>
      </g>
      {/* the cone holder at the front edge, at reach height for someone lying on the path */}
      <path d="M 170 -230 L 230 -230 L 222 -206 L 178 -206 Z" fill="#c9c9c9" />
      {hasCone ? (
        <g transform={`rotate(${-SLOPE_DEG} 200 -230)`}>
          <Cone x={200} y={-262} glow={glow} />
        </g>
      ) : null}
    </g>
  );
};

// ─── the open manhole at the bottom ───────────────────────────────────────
export const ManholeBack: React.FC = () => {
  const y = GY + DROP_H;
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      <ellipse cx={MANHOLE.x} cy={y + 8} rx={MANHOLE.w / 2 + 14} ry={26} fill="#1d1d1f" />
      <g transform={`translate(${MANHOLE.x + 240} ${y}) rotate(-8)`}>
        <ellipse cx={0} cy={-86} rx={24} ry={90} fill="#5b5d63" />
        <path d="M -10 -150 L -10 -24 M 6 -160 L 6 -12" stroke="#3a3b40" strokeWidth={4} />
      </g>
      {/* the warning sign he reads too late */}
      <g transform={`translate(${MAN_SIGN_X} ${y})`}>
        <path d="M -60 0 L -20 -250 L 20 -250 L 60 0" fill="none" strokeWidth={8} />
        <rect x={-130} y={-440} width={260} height={190} rx={10} fill="#ffffff" />
        <rect x={-130} y={-440} width={260} height={44} rx={10} fill="#e05a5a" />
        <text x={0} y={-408} textAnchor="middle" fontFamily={FONT} fontSize={28} fill="#ffffff" stroke="none">DANGER</text>
        <text x={0} y={-352} textAnchor="middle" fontFamily={FONT} fontSize={38} fill={INK} stroke="none">OPEN</text>
        <text x={0} y={-306} textAnchor="middle" fontFamily={FONT} fontSize={38} fill={INK} stroke="none">MANHOLE</text>
        <text x={0} y={-266} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#e05a5a" stroke="none">→ → →</text>
      </g>
      <path d={`M ${MANHOLE.x - 260} ${y - 150} L ${MANHOLE.x + 170} ${y - 150}`} stroke="#f4c430" strokeWidth={12} strokeDasharray="34 22" />
    </g>
  );
};
export const ManholeFront: React.FC = () => {
  const y = GY + DROP_H;
  return (
    <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
      <path d={`M ${MANHOLE.x - MANHOLE.w / 2 - 14} ${y + 8} A ${MANHOLE.w / 2 + 14} 26 0 0 0 ${MANHOLE.x + MANHOLE.w / 2 + 14} ${y + 8}`} fill="none" stroke="#6c6c6c" strokeWidth={9} />
      {[MANHOLE.x - 220, MANHOLE.x + 150].map((x, i) => (
        <g key={i} transform={`translate(${x} ${y + 30})`}>
          <path d="M -46 0 L 46 0 L 46 -14 L -46 -14 Z" fill="#e8762c" />
          <path d="M -32 -14 L -10 -150 L 10 -150 L 32 -14 Z" fill="#f08a3c" />
          <path d="M -24 -60 L 24 -60 L 20 -86 L -20 -86 Z" fill="#ffffff" />
        </g>
      ))}
    </g>
  );
};

// ─── a duck ───────────────────────────────────────────────────────────────
export const Duck: React.FC<{ x: number; y: number; flap: number; facing?: 1 | -1 }> = ({ x, y, flap, facing = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${facing} 1)`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M -34 0 C -40 -26 -10 -34 10 -24 C 24 -40 46 -36 46 -18 C 46 -6 34 0 26 2 C 20 14 -24 16 -34 0 Z" fill="#fbf7ee" />
    <path d="M 44 -22 L 62 -18 L 46 -12 Z" fill="#f29a2e" />
    <circle cx={34} cy={-24} r={3.2} fill={INK} />
    <path d={`M -10 -8 Q -26 ${-30 - flap * 30} -40 ${-14 - flap * 26} Q -24 -4 -10 -8 Z`} fill="#eae4d4" />
    <path d="M -2 14 L -6 24 M 8 14 L 10 24" stroke="#f29a2e" strokeWidth={4} strokeLinecap="round" />
  </g>
);

// ─── thought / reaction bubbles ───────────────────────────────────────────
export const Bang: React.FC<{ x: number; y: number; s: number; text?: string; color?: string }> = ({ x, y, s, text = "!", color = "#f6c629" }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={color} stroke={INK} strokeWidth={7} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
export const Thought: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={4.5}>
      <circle cx={-70} cy={120} r={12} fill="#ffffff" />
      <circle cx={-40} cy={80} r={20} fill="#ffffff" />
      <path d="M -110 0 C -140 -60 -80 -120 -20 -100 C 20 -150 110 -130 110 -60 C 150 -30 130 40 80 40 C 50 70 -60 70 -80 40 C -120 50 -130 20 -110 0 Z" fill="#ffffff" />
      <Cone x={0} y={-10} s={1.1} />
    </g>
  );

// ─── the epilogue: the big tree on the hill and a fresh grave ─────────────
export const GraveYard: React.FC = () => (
  <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
    <g stroke="none">
      <rect x={GRAVE_X - 1600} y={GY - 330} width={3200} height={330} fill={PAL.grassBack} />
      {[...Array(30)].map((_, i) => (
        <rect key={i} x={GRAVE_X - 1600 + i * 110 - 12} y={GY - 214} width={24} height={156} rx={4} fill={PAL.fence} stroke={PAL.fenceEdge} strokeWidth={4} />
      ))}
      <rect x={GRAVE_X - 1600} y={GY - 195} width={3200} height={18} fill={PAL.fence} stroke={PAL.fenceEdge} strokeWidth={4} />
      <rect x={GRAVE_X - 1600} y={GY - 141} width={3200} height={18} fill={PAL.fence} stroke={PAL.fenceEdge} strokeWidth={4} />
      <rect x={GRAVE_X - 1600} y={GY - 4} width={3200} height={1600} fill={PAL.grass} />
      {[...Array(30)].map((_, i) => {
        const x = GRAVE_X - 1500 + i * 103 + ((i * 37) % 50);
        const y = GY + 80 + ((i * 71) % 260);
        return <path key={i} d={`M ${x} ${y} l -6 -18 M ${x + 6} ${y} l 2 -22 M ${x + 12} ${y} l 8 -16`} stroke={PAL.tuft} strokeWidth={4} strokeLinecap="round" />;
      })}
    </g>
    <BigTree x={GRAVE_X + 420} y={GY + 10} flip />
    <path d={`M ${GRAVE_X - 380} ${GY + 6} Q ${GRAVE_X - 150} ${GY - 60} ${GRAVE_X + 60} ${GY + 6} Z`} fill="#8a6a4a" />
    <path d={`M ${GRAVE_X - 280} ${GY} L ${GRAVE_X - 280} ${GY - 290} Q ${GRAVE_X - 280} ${GY - 400} ${GRAVE_X - 150} ${GY - 400} Q ${GRAVE_X - 20} ${GY - 400} ${GRAVE_X - 20} ${GY - 290} L ${GRAVE_X - 20} ${GY} Z`} fill="#b7b9bd" />
    <text x={GRAVE_X - 150} y={GY - 316} textAnchor="middle" fontFamily={FONT} fontSize={28} fill={INK} stroke="none">HERE LIES</text>
    <text x={GRAVE_X - 150} y={GY - 262} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={INK} stroke="none">DASH</text>
    <text x={GRAVE_X - 150} y={GY - 200} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={INK} stroke="none">HE SAW</text>
    <text x={GRAVE_X - 150} y={GY - 168} textAnchor="middle" fontFamily={FONT} fontSize={24} fill={INK} stroke="none">THE SIGN.</text>
    {[-330, -260, 0].map((dx, i) => (
      <g key={i} transform={`translate(${GRAVE_X + dx} ${GY})`}>
        <path d="M 0 0 L 0 -40" stroke="#5e763a" strokeWidth={4} />
        <circle cx={0} cy={-46} r={10} fill={["#f4a6b8", "#fdd305", "#ffffff"][i]} />
      </g>
    ))}
  </g>
);

export { SIGN1_X, SIGN2_X };
