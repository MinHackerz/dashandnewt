import { G, PX_PER_M } from "../ep03-the-shortcut/physics";

// Ep 14 — Wet Floor (v2, the "Up a Tree" look). A park path. A groundskeeper has just mopped it.
// Three incidents, each caused by the one before, all one principle: FRICTION.
//   #1 he hurdles the WET FLOOR sign, lands on the wet path (μ 0.06), slides the whole path, into the pond.
//   #2 soaked, he tiptoes VERY carefully over the second sign… then the wet slope takes his feet anyway;
//      sliding down it he grabs the last ice cream from the cart as he passes under it.
//   #3 at the bottom the path is wet from the run-off, so he can't stop: OPEN MANHOLE.
// Then the ghost, the tally, and the grave.
// Units: world px (240 px = 1 m), y down, ground line GY. Times are STORY seconds; the one slow-motion
// stretch (reading the manhole sign) is mapped to real time by storyAt() / realAt() below.

export { G, PX_PER_M };
export const GY = 1380;

// ─── friction ─────────────────────────────────────────────────────────────
export const MU_WET = 0.06; // freshly mopped paving
export const DECEL_WET = MU_WET * G; // ≈ 141 px/s²
export const SLOPE_DEG = 12;
const sl = (SLOPE_DEG * Math.PI) / 180;
/** sliding down the wet slope: gravity's pull along it beats friction, so he speeds UP */
export const ACC_SLOPE = G * (Math.sin(sl) - MU_WET * Math.cos(sl)); // ≈ 351 px/s²

// ─── layout ───────────────────────────────────────────────────────────────
export const DASH_X0 = -150;
export const STOP0_X = 330; // where he stops and sees the cart
export const SIGN1_X = 600;
export const JAN_LANE = 34; // the groundskeeper works on the back edge of the path (a depth lane)
export const JAN1_X = 860;
export const POND = { x0: 3000, x1: 3700, surf: GY + 110, bed: GY + 330 };
export const BANK_X = 3780; // where he climbs out
export const SIGN2_X = 3960;
export const SLOPE0 = 4060;
export const SLOPE1 = 5560;
export const DROP_H = (SLOPE1 - SLOPE0) * Math.tan(sl); // how far the path falls
export const CART_X = 4880;
export const MAN_SIGN_X = 6330;
export const MANHOLE = { x: 6700, w: 170 };
export const GRAVE_X = 9800;

/** the path's surface height (world y) at x: flat, the slope, flat again */
export const groundY = (x: number) => {
  if (x <= SLOPE0) return GY;
  if (x >= SLOPE1) return GY + DROP_H;
  return GY + (x - SLOPE0) * Math.tan(sl);
};
export const slopeAt = (x: number) => (x > SLOPE0 && x < SLOPE1 ? SLOPE_DEG : 0);

// ─── the hook ─────────────────────────────────────────────────────────────
export const HOOK = { sign: 0.6, walk: 2.2, stop: 3.4, see: 3.5, cart: 4.1, crave: 5.3, read: 6.6, scoff: 7.3, crouch: 8.1 };
export const WALK_V = (STOP0_X - DASH_X0) / (HOOK.stop - HOOK.walk); // 400 px/s

// ─── #1 hurdle → slip → slide → pond ──────────────────────────────────────
export const RUN_V = 1080; // 4.5 m/s: a sprint for a free ice cream
export const RUN = HOOK.crouch + 0.25;
export const TAKEOFF_X = SIGN1_X - 90;
export const TAKEOFF = RUN + (TAKEOFF_X - STOP0_X) / RUN_V;
export const HOP_T = 0.42; // the hurdle: up and down in 0.42 s
export const HOP_VY = (G * HOP_T) / 2;
export const LAND1 = TAKEOFF + HOP_T;
export const LAND1_X = TAKEOFF_X + RUN_V * HOP_T;
/** feet shoot forward on the wet paving: he goes up and over onto his back */
export const FLIP_VY = 520;
export const LIE = 36; // hip height lying on his back
export const FLIP_T = (FLIP_VY + Math.sqrt(FLIP_VY * FLIP_VY - 2 * G * LIE)) / G;
export const BACK1 = LAND1 + FLIP_T;
export const BACK1_X = LAND1_X + RUN_V * FLIP_T;
export const V_SLIDE1 = 1000; // keeps most of his speed as his back hits the path
/** time to cover d starting at v0 under constant deceleration a */
const slideTo = (v0: number, a: number, d: number) => (v0 - Math.sqrt(Math.max(0, v0 * v0 - 2 * a * d))) / a;
export const EDGE1 = BACK1 + slideTo(V_SLIDE1, DECEL_WET, POND.x0 - BACK1_X);
export const V_EDGE1 = V_SLIDE1 - DECEL_WET * (EDGE1 - BACK1);
export const slide1 = (t: number) => {
  const tau = Math.min(Math.max(0, t - BACK1), EDGE1 - BACK1);
  return BACK1_X + V_SLIDE1 * tau - 0.5 * DECEL_WET * tau * tau;
};
/** off the edge: a parabola down to the water */
export const FALL1_T = Math.sqrt((2 * (POND.surf - (GY - LIE))) / G);
export const SPLASH = EDGE1 + FALL1_T;
export const SPLASH_X = POND.x0 + V_EDGE1 * FALL1_T;
export const POND_T = { up: SPLASH + 0.45, spit: SPLASH + 1.0, duck: SPLASH + 1.4, duckOn: SPLASH + 1.85, stare: SPLASH + 2.1, out: SPLASH + 3.1 };

// ─── #2 out, tiptoe, the slope, the ice cream ─────────────────────────────
export const OUT = { at: POND_T.out, duckOff: POND_T.out + 0.8, see: POND_T.out + 0.9, tip: POND_T.out + 1.5 };
export const TIP_V = 140;
export const OVER = OUT.tip + (SIGN2_X - 70 - BANK_X) / TIP_V; // reaches the sign
export const OVER_END = OVER + 1.0; // one huge careful step over it
export const PHEW = OVER_END + 0.1;
export const SLIP2 = PHEW + 0.8; // the next step lands on the slope
export const BACK2 = SLIP2 + 0.35;
export const BACK2_X = SLOPE0 + 40;
export const V2_0 = 150;
const along = (v0: number, a: number, d: number) => (Math.sqrt(v0 * v0 + 2 * a * d) - v0) / a;
export const BOTTOM = BACK2 + along(V2_0, ACC_SLOPE, SLOPE1 - BACK2_X);
export const V_BOTTOM = V2_0 + ACC_SLOPE * (BOTTOM - BACK2);
export const PASS = BACK2 + along(V2_0, ACC_SLOPE, CART_X - BACK2_X);

// ─── #3 the flat, wet bottom: he can't stop ───────────────────────────────
export const READ = BOTTOM + slideTo(V_BOTTOM, DECEL_WET, MAN_SIGN_X - 160 - SLOPE1);
export const DROP = BOTTOM + slideTo(V_BOTTOM, DECEL_WET, MANHOLE.x - SLOPE1);
export const V_DROP = V_BOTTOM - DECEL_WET * (DROP - BOTTOM);
/** Dash's x along slide #2 + #3 (down the slope, then the flat) */
export const slide2 = (t: number) => {
  if (t <= BACK2) return BACK2_X;
  if (t <= BOTTOM) {
    const tau = t - BACK2;
    return BACK2_X + V2_0 * tau + 0.5 * ACC_SLOPE * tau * tau;
  }
  const tau = Math.min(t, DROP) - BOTTOM;
  return SLOPE1 + V_BOTTOM * tau - 0.5 * DECEL_WET * tau * tau;
};
export const FAR_SPLASH = DROP + 1.5;
export const GHOST = { rise: DROP + 2.0, reach: DROP + 2.7, through: DROP + 3.0, tick: DROP + 3.5, wave: DROP + 4.0, gone: DROP + 5.2 };
export const EPI = { at: DROP + 5.4, lick: DROP + 6.4, sign: DROP + 8.0, look: DROP + 8.9, end: DROP + 10.6 };
export const STORY_END = EPI.end;

// ─── slow motion: the read ────────────────────────────────────────────────
export const SLOW = { s0: READ - 0.35, s1: DROP - 0.05, k: 0.3 };
const SLOW_REAL = (SLOW.s1 - SLOW.s0) / SLOW.k;
/** real seconds → story seconds */
export const storyAt = (r: number) => {
  if (r < SLOW.s0) return r;
  if (r < SLOW.s0 + SLOW_REAL) return SLOW.s0 + (r - SLOW.s0) * SLOW.k;
  return r - SLOW_REAL + (SLOW.s1 - SLOW.s0);
};
/** story seconds → real seconds (for sound cues) */
export const realAt = (s: number) => {
  if (s < SLOW.s0) return s;
  if (s < SLOW.s1) return SLOW.s0 + (s - SLOW.s0) / SLOW.k;
  return s + SLOW_REAL - (SLOW.s1 - SLOW.s0);
};
export const DURATION = realAt(STORY_END);

export const FACTS = {
  runMs: RUN_V / PX_PER_M,
  slide1M: (POND.x0 - BACK1_X) / PX_PER_M,
  slopeDeg: SLOPE_DEG,
  bottomMs: V_BOTTOM / PX_PER_M,
  dropMs: V_DROP / PX_PER_M,
};
