import { ease, type Ease } from "../../lib/kf";
import { dashAt } from "./cast";
import {
  CASE,
  DOOR_IN,
  DOOR_OUT,
  DOOR_X,
  DROP,
  EPI,
  ESC_DN,
  ESC_ON,
  ESC_TOP,
  FOUNTAIN,
  GHOST,
  GOWN,
  GRAVE_X,
  GY,
  HIT_T,
  HOOK,
  JUMP_LAND,
  LAND1,
  LAND2,
  MANHOLE,
  OUT_X,
  PASS,
  RAIL0,
  RAIL1,
  READ,
  RUN2,
  SIGN1_X,
  SIGN2,
  SIGN2_X,
  SLIP2,
  SOAK,
  SPLASH,
  SPLASH_FAR,
  SPLASH_X,
  STAND_X,
  STOP1,
  STOP1_X,
  TOP,
  TOP_X,
  UPPER_Y,
  DASH_X0,
  DURATION,
} from "./timeline";

// Pacing (user: "keep them stuck"): a new shot every ~2 s, each incident held in ONE readable shot
// (the cause and the result in the same frame), slow push-ins inside shots, snap zooms and shake only
// on real impacts. Shots follow Dash's physics, so retiming a beat retimes its shots.

export type Cam2 = { x: number; y: number; zoom: number; rot: number };
const mix = (a: number, b: number, u: number, e: Ease = "io") => a + (b - a) * ease(e, u);
const glide = (a: Omit<Cam2, "rot"> & { rot?: number }, b: Omit<Cam2, "rot"> & { rot?: number }, e: Ease = "io") => (u: number): Cam2 => ({
  x: mix(a.x, b.x, u, e),
  y: mix(a.y, b.y, u, e),
  zoom: mix(a.zoom, b.zoom, u, e),
  rot: mix(a.rot ?? 0, b.rot ?? 0, u, e),
});
const hip = (t: number) => {
  const c = dashAt(t).c;
  return { x: c.x, y: GY - c.lift };
};
/** follow Dash with a lead in the direction he's going */
const follow = (lead: number, dy: number, z0: number, z1: number) => (u: number, t: number): Cam2 => {
  const h = hip(t);
  return { x: h.x + lead, y: h.y + dy, zoom: mix(z0, z1, u, "lin"), rot: 0 };
};

type Shot = { at: number; cam: (u: number, t: number) => Cam2 };
const FX = (FOUNTAIN.x0 + FOUNTAIN.x1) / 2;
const SHOTS: Shot[] = [
  // hook: the sign goes down (the mop squeak loops from the end), the prize, the greedy face
  { at: 0, cam: glide({ x: SIGN1_X + 60, y: GY - 200, zoom: 2.6 }, { x: SIGN1_X + 40, y: GY - 210, zoom: 2.9 }, "lin") },
  { at: HOOK.stand, cam: glide({ x: STAND_X + 120, y: GY - 360, zoom: 2.0 }, { x: STAND_X + 100, y: GY - 330, zoom: 2.4 }, "lin") },
  { at: HOOK.greed, cam: glide({ x: DASH_X0 + 70, y: GY - 420, zoom: 2.5 }, { x: DASH_X0 + 90, y: GY - 400, zoom: 2.2 }, "out") },
  // #1 the run and the slip, wide enough to see the sign, the wet floor and the case ahead
  { at: HOOK.run, cam: (u, t) => ({ x: Math.max(hip(t).x + 260, DASH_X0 + 420), y: GY - 330, zoom: mix(1.3, 1.2, u), rot: 0 }) },
  { at: LAND1 + 0.3, cam: follow(330, -80, 1.45, 1.35) },
  // #2 the display case: one wide shot holds the whole crash and the dominoes
  { at: HIT_T[0] - 0.2, cam: glide({ x: (CASE.x0 + CASE.x1) / 2 + 60, y: GY - 300, zoom: 1.2 }, { x: (CASE.x0 + CASE.x1) / 2 + 120, y: GY - 280, zoom: 1.32 }, "lin") },
  { at: STOP1 + 0.3, cam: glide({ x: STOP1_X + 40, y: GY - 200, zoom: 2.2 }, { x: STOP1_X + 60, y: GY - 300, zoom: 1.9 }, "io") },
  { at: GOWN.stagger, cam: follow(200, -170, 1.4, 1.3) },
  // #3 the escalator: the whole climb in one wide shot
  { at: ESC_ON - 0.2, cam: glide({ x: 3950, y: GY - 420, zoom: 0.95 }, { x: 4050, y: GY - 520, zoom: 1.05 }, "lin") },
  { at: ESC_TOP + 0.2, cam: glide({ x: TOP_X + 40, y: UPPER_Y - 260, zoom: 1.9 }, { x: TOP_X + 40, y: UPPER_Y - 270, zoom: 2.1 }, "lin") },
  // what he sees: rail → fountain → stand, the whole route of the next incidents
  { at: TOP.pov, cam: glide({ x: 6500, y: GY - 420, zoom: 0.62 }, { x: 7100, y: GY - 380, zoom: 0.72 }, "lin") },
  { at: TOP.smug - 0.1, cam: glide({ x: TOP_X + 10, y: UPPER_Y - 330, zoom: 2.7 }, { x: TOP_X + 10, y: UPPER_Y - 320, zoom: 2.9 }, "lin") },
  // #4 the handrail and the fountain
  { at: TOP.hop, cam: glide({ x: ESC_DN.x0 + 120, y: UPPER_Y - 160, zoom: 1.35 }, { x: ESC_DN.x0 + 240, y: UPPER_Y - 80, zoom: 1.3 }, "lin") },
  { at: RAIL0 + 0.55, cam: (u, t) => ({ x: Math.min(hip(t).x + 380, FX - 150), y: Math.min(hip(t).y - 60, GY - 330), zoom: mix(1.3, 1.4, u), rot: 0 }) },
  { at: SPLASH - 0.12, cam: glide({ x: SPLASH_X + 20, y: GY - 260, zoom: 1.7 }, { x: SPLASH_X + 30, y: GY - 240, zoom: 1.9 }, "out") },
  { at: SPLASH + 0.75, cam: glide({ x: SPLASH_X + 40, y: GY - 230, zoom: 2.1 }, { x: SPLASH_X + 60, y: GY - 250, zoom: 2.3 }, "lin") },
  { at: SOAK.climb, cam: glide({ x: OUT_X + 120, y: GY - 300, zoom: 1.4 }, { x: OUT_X + 260, y: GY - 300, zoom: 1.3 }, "lin") },
  // #5 the second sign, the hurdle, the slide under the stand
  { at: SIGN2 - 0.5, cam: glide({ x: (OUT_X + SIGN2_X) / 2 + 60, y: GY - 300, zoom: 1.45 }, { x: (OUT_X + SIGN2_X) / 2 + 80, y: GY - 300, zoom: 1.55 }, "lin") },
  { at: RUN2 + 0.1, cam: (u, t) => ({ x: Math.max(hip(t).x + 250, SIGN2_X), y: GY - 300, zoom: mix(1.2, 1.25, u), rot: 0 }) },
  { at: LAND2 + 0.15, cam: (u, t) => ({ x: Math.min(hip(t).x + 230, STAND_X + 120), y: GY - 260, zoom: mix(1.5, 1.6, u), rot: 0 }) },
  { at: PASS + 0.35, cam: follow(260, -150, 1.5, 1.4) },
  // #6 the revolving door
  { at: DOOR_IN - 0.1, cam: glide({ x: DOOR_X, y: GY - 320, zoom: 1.6 }, { x: DOOR_X, y: GY - 300, zoom: 1.85 }, "lin") },
  // #7 the street: the sign, the cones, the hole, all ahead of him
  { at: DOOR_OUT, cam: (u, t) => ({ x: Math.min(hip(t).x + 380, MANHOLE.x - 120), y: GY - 300, zoom: mix(1.1, 1.2, u), rot: 0 }) },
  { at: READ - 0.2, cam: (u, t) => ({ x: Math.min(hip(t).x + 120, MANHOLE.x - 160), y: GY - 280, zoom: mix(1.7, 1.8, u), rot: 0 }) },
  { at: DROP - 0.25, cam: glide({ x: MANHOLE.x, y: GY - 160, zoom: 2.0 }, { x: MANHOLE.x, y: GY - 200, zoom: 2.15 }, "lin") },
  { at: SPLASH_FAR + 0.4, cam: (u, t) => ({ x: MANHOLE.x, y: Math.min(GY - 250, hip(t).y - 120), zoom: mix(1.7, 1.45, u), rot: 0 }) },
  // the epilogue
  { at: EPI.at, cam: glide({ x: GRAVE_X + 120, y: GY - 360, zoom: 1.35 }, { x: GRAVE_X + 110, y: GY - 330, zoom: 1.6 }, "lin") },
];
export const CUTS = SHOTS.map((s) => s.at).slice(1);

/** camera shake impulses [time, px] on real impacts only */
export const KICKS: [number, number][] = [
  [LAND1, 16],
  ...HIT_T.map((h) => [h, 18] as [number, number]),
  [SPLASH, 26],
  [JUMP_LAND + 0.05, 6],
  [SLIP2 + 0.35, 14],
  [DOOR_IN, 20],
  [DOOR_OUT, 16],
  [SPLASH_FAR, 6],
];

export const camAt = (t: number): Cam2 => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
  const s = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DURATION;
  const v = s.cam(Math.max(0, Math.min(1, (t - s.at) / (end - s.at))), t);
  let sx = 0;
  let sy = 0;
  let rot = v.rot;
  for (const [at0, amp] of KICKS) {
    const d = t - at0;
    if (d < 0 || d > 0.5) continue;
    const k = amp * Math.exp(-d * 9);
    sx += Math.sin(d * 90) * k;
    sy += Math.cos(d * 74) * k;
    rot += Math.sin(d * 42) * k * 0.05;
  }
  return { x: v.x + sx / v.zoom, y: v.y + sy / v.zoom, zoom: v.zoom, rot };
};

export { GHOST, UPPER_Y, ESC_TOP, RAIL1, DROP, DOOR_IN, DOOR_OUT, SIGN2, RUN2 };
