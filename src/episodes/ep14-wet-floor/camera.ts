import { ease, type Ease } from "../../lib/kf";
import { dashAt } from "./cast";
import {
  BACK1,
  BACK2,
  CART_X,
  DROP,
  EDGE1,
  EPI,
  GHOST,
  GRAVE_X,
  groundY,
  GY,
  HOOK,
  MANHOLE,
  OUT,
  POND,
  POND_T,
  READ,
  SIGN1_X,
  SIGN2_X,
  SLOW,
  SPLASH,
  SPLASH_X,
  STOP0_X,
  STORY_END,
  TAKEOFF,
  BANK_X,
} from "./timeline";

// Pacing for "not understandable at all": every beat gets its own shot and is held long enough to
// read (2–3 s); close shots for faces, medium shots for the action, the cause and the result in the
// same frame. Times are STORY seconds (the slow-motion read stretches its shot in real time).

export type Cam2 = { x: number; y: number; zoom: number; rot: number };
const mix = (a: number, b: number, u: number, e: Ease = "io") => a + (b - a) * ease(e, u);
type C = { x: number; y: number; zoom: number };
const glide = (a: C, b: C, e: Ease = "io") => (u: number): Cam2 => ({ x: mix(a.x, b.x, u, e), y: mix(a.y, b.y, u, e), zoom: mix(a.zoom, b.zoom, u, e), rot: 0 });
const body = (t: number) => {
  const c = dashAt(t).c;
  return { x: c.x, y: GY - c.lift };
};
/** track Dash with a lead in front of him; y follows the path */
const track = (lead: number, dy: number, z0: number, z1: number) => (u: number, t: number): Cam2 => {
  const b = body(t);
  return { x: b.x + lead, y: groundY(b.x + lead) + dy, zoom: mix(z0, z1, u, "lin"), rot: 0 };
};

type Shot = { at: number; cam: (u: number, t: number) => Cam2 };
const SHOTS: Shot[] = [
  // the hook: the groundskeeper puts the sign down on the shiny wet path
  { at: 0, cam: glide({ x: SIGN1_X + 120, y: GY - 360, zoom: 1.55 }, { x: SIGN1_X + 100, y: GY - 330, zoom: 1.8 }, "lin") },
  // Dash walks in, stops: "!"
  { at: HOOK.walk, cam: glide({ x: STOP0_X + 60, y: GY - 400, zoom: 1.75 }, { x: STOP0_X + 60, y: GY - 400, zoom: 1.9 }, "lin") },
  // what he sees: the last ice cream, far down the hill
  { at: HOOK.cart, cam: glide({ x: CART_X + 60, y: groundY(CART_X) - 380, zoom: 1.9 }, { x: CART_X + 120, y: groundY(CART_X) - 380, zoom: 2.25 }, "lin") },
  // close on his face: he wants it
  { at: HOOK.crave, cam: glide({ x: STOP0_X + 60, y: GY - 520, zoom: 2.5 }, { x: STOP0_X + 60, y: GY - 520, zoom: 2.75 }, "lin") },
  // two-shot: Dash and the sign. He reads it. He scoffs.
  { at: HOOK.read, cam: glide({ x: (STOP0_X + SIGN1_X) / 2 + 20, y: GY - 330, zoom: 2.0 }, { x: (STOP0_X + SIGN1_X) / 2 + 20, y: GY - 330, zoom: 2.15 }, "lin") },
  // #1: the run, the hurdle, the flip: one wide-enough shot so the sign and the wet path are both in it
  { at: HOOK.crouch, cam: glide({ x: SIGN1_X + 120, y: GY - 300, zoom: 1.45 }, { x: SIGN1_X + 420, y: GY - 260, zoom: 1.45 }, "io") },
  // the slide, tracked
  { at: BACK1 + 0.35, cam: track(330, -230, 1.55, 1.6) },
  // the pond: the edge, the splash, the duck
  { at: EDGE1 - 0.35, cam: glide({ x: POND.x0 + 160, y: GY - 120, zoom: 1.7 }, { x: SPLASH_X + 20, y: GY - 120, zoom: 1.8 }, "out") },
  // close: soggy stare with a duck on his head
  { at: POND_T.stare - 0.1, cam: glide({ x: SPLASH_X + 40, y: GY - 120, zoom: 2.6 }, { x: SPLASH_X + 40, y: GY - 130, zoom: 2.8 }, "lin") },
  // out on the bank: he sees the ice cream again
  { at: OUT.at, cam: glide({ x: BANK_X + 160, y: GY - 380, zoom: 1.9 }, { x: BANK_X + 160, y: GY - 380, zoom: 2.0 }, "lin") },
  // #2: the careful tiptoe over sign 2 (the groundskeeper watching behind)
  { at: OUT.tip, cam: glide({ x: SIGN2_X - 20, y: GY - 330, zoom: 1.9 }, { x: SIGN2_X + 80, y: GY - 330, zoom: 2.0 }, "lin") },
  // the slip on the slope
  { at: BACK2 - 0.9, cam: glide({ x: SIGN2_X + 150, y: GY - 260, zoom: 1.8 }, { x: SIGN2_X + 250, y: GY - 220, zoom: 1.8 }, "lin") },
  // down the slope, under the cart
  { at: BACK2 + 0.45, cam: track(300, -260, 1.45, 1.5) },
  // slow motion: close on him reading the sign as he slides past it
  { at: SLOW.s0, cam: track(110, -200, 2.2, 2.4) },
  // #3: the hole
  { at: DROP - 0.03, cam: glide({ x: MANHOLE.x + 20, y: groundY(MANHOLE.x) - 260, zoom: 2.0 }, { x: MANHOLE.x + 40, y: groundY(MANHOLE.x) - 280, zoom: 1.8 }, "lin") },
  // the ghost
  { at: GHOST.rise - 0.2, cam: (u, t) => {
    const b = body(t);
    return { x: MANHOLE.x + 80, y: Math.min(groundY(MANHOLE.x) - 330, b.y - 170), zoom: mix(1.7, 1.55, u), rot: 0 };
  } },
  // the grave
  { at: EPI.at, cam: glide({ x: GRAVE_X + 20, y: GY - 400, zoom: 1.5 }, { x: GRAVE_X + 20, y: GY - 380, zoom: 1.75 }, "lin") },
];
export const CUTS = SHOTS.map((s) => s.at).slice(1);

/** camera shake impulses [story time, px] on real impacts only */
export const KICKS: [number, number][] = [
  [BACK1, 18],
  [SPLASH, 22],
  [BACK2, 14],
  [DROP + 1.5, 6],
];

export const camAt = (t: number): Cam2 => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
  const s = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : STORY_END;
  const v = s.cam(Math.max(0, Math.min(1, (t - s.at) / (end - s.at))), t);
  let sx = 0;
  let sy = 0;
  for (const [at0, amp] of KICKS) {
    const d = t - at0;
    if (d < 0 || d > 0.5) continue;
    const k = amp * Math.exp(-d * 9);
    sx += Math.sin(d * 90) * k;
    sy += Math.cos(d * 74) * k;
  }
  return { x: v.x + sx / v.zoom, y: v.y + sy / v.zoom, zoom: v.zoom, rot: 0 };
};

export { TAKEOFF, READ, SIGN2_X };
