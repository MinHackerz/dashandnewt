import { G, PX_PER_M } from "../ep03-the-shortcut/physics";

// Ep 14 — Wet Floor. A dark-comedy chain reaction: every incident is caused by the one before it.
// One principle drives it: a wet (or silky) surface has almost no friction, so whatever is moving keeps
// moving. Every slide below is a constant deceleration a = μ·g from the speed the last incident left
// him with; the handrail is a slope (a = g(sinθ − μcosθ)); the flights are true parabolas with the one G.
// World px, y down, ground at GY. Nothing here is hand-timed that physics can derive.
export { G, PX_PER_M };
export const GY = 1380;
const m = (px: number) => px / PX_PER_M;
const px = (metres: number) => metres * PX_PER_M;

/** time to cover `d` px from speed `v` px/s while slowing at `a` px/s² (Infinity if it stops first) */
export const slideTime = (d: number, v: number, a: number) => {
  const disc = v * v - 2 * a * d;
  return disc < 0 ? Infinity : (v - Math.sqrt(disc)) / a;
};
/** position and speed `tau` s into a slide from x0 at v0, slowing at a (stops, never reverses) */
export const slideAt = (tau: number, x0: number, v0: number, a: number) => {
  const T = Math.min(Math.max(0, tau), v0 / a);
  return { x: x0 + v0 * T - 0.5 * a * T * T, v: v0 - a * T };
};

// ─── Friction (μ) ─────────────────────────────────────────────────────────
export const MU_WET = 0.06; // shoes / cotton on a freshly mopped floor
export const MU_DRY = 0.45; // a gown on dry tiles
export const MU_RAIL = 0.05; // a satin gown on a polished handrail
export const MU_STREET = 0.12; // a soaked back on smooth wet paving

// ─── The mall (left → right) and the street ───────────────────────────────
export const DASH_X0 = 170;
export const SIGN1_X = 760; // the first WET FLOOR sign
export const WET1 = { x0: 520, x1: 2340 }; // the mopped stretch (shiny)
export const JAN1_X = 930;
export const CASE = { x0: 2350, x1: 3010 }; // the bridal display case (glass at both ends)
export const MANNEQUINS = [2470, 2620, 2770, 2920];
export const ESC_UP = { x0: 3500, x1: 4400 }; // rides up 520 px at 30°
export const UPPER_Y = GY - 520;
export const UPPER = { x0: 4400, x1: 4820 };
export const ESC_DN = { x0: 4820, x1: 5720 }; // the down escalator; Dash takes its handrail
export const RAIL_H = 216; // handrail 0.9 m above the steps
export const FOUNTAIN = { x0: 6230, x1: 6780, rim: 70, water: 52 }; // rim height, water depth (px)
export const JAN2_X = 7330;
export const SIGN2_X = 7240;
export const WET2 = { x0: 7000, x1: 9050 };
export const STAND_X = 8420; // FREE SAMPLE — LAST ONE
export const DOOR_X = 9200; // revolving door (centre); the street starts past it
export const DOOR_R = 160;
export const STREET_X0 = 9390;
export const MANHOLE = { x: 10450, w: 150 };
export const CONES = [10250, 10340, 10600];

// ─── Beats (seconds) ──────────────────────────────────────────────────────
export const HOOK = { sign: 0.35, stand: 1.4, greed: 3.0, point: 3.5, run: 4.5 };
const RUN_V = 1080; // 4.5 m/s sprint
export const SLIP1 = HOOK.run + (SIGN1_X + 40 - DASH_X0) / RUN_V; // steps over the sign… onto the wet patch
const AIR1 = 0.42; // feet fly up; he lands flat on his back
export const LAND1 = SLIP1 + AIR1;
export const LAND1_X = SIGN1_X + 40 + RUN_V * AIR1;
const A_WET = MU_WET * G;
/** slide 1: from the landing to the glass of the display case */
export const CRASH = LAND1 + slideTime(CASE.x0 - 150 - LAND1_X, RUN_V, A_WET); // his head leads by ~150 px
export const V_CRASH = RUN_V - A_WET * (CRASH - LAND1);
// through the case: each impact (glass, four mannequins, glass) takes a share of his momentum
// (75 kg man into a 12 kg mannequin: he keeps 75/87 ≈ 86 % of his speed each time)
export const KEEP = 75 / 87;
export const HITS = [CASE.x0, ...MANNEQUINS, CASE.x1];
export const EXIT_V = V_CRASH * Math.pow(KEEP, HITS.length);
/** where his head is during slide 1 and the crash: a piecewise slide, slowing a little at each hit */
export const slide1X = (t: number): number => {
  if (t <= LAND1) return 0;
  let x = LAND1_X;
  let v = RUN_V;
  let t0 = LAND1;
  const a = A_WET;
  // to each hit in turn (body x = head x − 150)
  for (const hx of HITS) {
    const target = hx - 150;
    const dt = slideTime(target - x, v, a);
    if (t < t0 + dt) return slideAt(t - t0, x, v, a).x;
    t0 += dt;
    v = (v - a * dt) * KEEP;
    x = target;
  }
  return slideAt(t - t0, x, v, MU_DRY * G).x; // out the far side onto dry tiles: the gown grips
};
const tHit = (() => {
  const out: number[] = [];
  let x = LAND1_X;
  let v = RUN_V;
  let t0 = LAND1;
  for (const hx of HITS) {
    const dt = slideTime(hx - 150 - x, v, A_WET);
    t0 += dt;
    v = (v - A_WET * dt) * KEEP;
    x = hx - 150;
    out.push(t0);
  }
  return { times: out, v, x, t0 };
})();
export const HIT_T = tHit.times; // glass, m1, m2, m3, m4, glass
export const STOP1 = tHit.t0 + tHit.v / (MU_DRY * G);
export const STOP1_X = tHit.x + (tHit.v * tHit.v) / (2 * MU_DRY * G);

// ─── Incident 2–3: up, blind in a gown, onto the escalator ────────────────
export const GOWN = { up: STOP1 + 0.9, stand: STOP1 + 1.5, stagger: STOP1 + 2.0 };
const STAGGER_V = 300; // 1.25 m/s, arms out, can't see
export const ESC_ON = GOWN.stagger + (ESC_UP.x0 - STOP1_X - 40) / STAGGER_V;
const ESC_LEN = Math.hypot(ESC_UP.x1 - ESC_UP.x0, GY - UPPER_Y);
const CLIMB_V = px(0.5 + 1.0); // the escalator's 0.5 m/s plus his blind 1 m/s stumble
export const ESC_TOP = ESC_ON + ESC_LEN / CLIMB_V;
export const TOP = { off: ESC_TOP + 0.4, rip: ESC_TOP + 1.0, pov: ESC_TOP + 1.6, smug: ESC_TOP + 4.0, hop: ESC_TOP + 5.0 };
export const TOP_X = UPPER.x0 + 170;

// ─── Incident 4: the handrail slide, the flight, the fountain ─────────────
const ANG = Math.atan2(GY - UPPER_Y, ESC_DN.x1 - ESC_DN.x0); // 30°
export const RAIL_ANG = (ANG * 180) / Math.PI;
const RAIL_LEN = Math.hypot(ESC_DN.x1 - ESC_DN.x0, GY - UPPER_Y);
const A_RAIL = G * (Math.sin(ANG) - MU_RAIL * Math.cos(ANG));
export const RAIL0 = TOP.hop + 0.45; // seated on the rail at the top
export const RAIL1 = RAIL0 + Math.sqrt((2 * RAIL_LEN) / A_RAIL);
export const V_RAIL = A_RAIL * (RAIL1 - RAIL0);
/** distance down the rail */
export const railS = (t: number) => {
  const tau = Math.max(0, Math.min(t, RAIL1) - RAIL0);
  return 0.5 * A_RAIL * tau * tau;
};
// the newel at the bottom curls up: he leaves it 15° above horizontal from the rail's end
const KICK = (15 * Math.PI) / 180;
export const LAUNCH = { x: ESC_DN.x1 + 40, y: GY - RAIL_H }; // hip position
export const VX = V_RAIL * Math.cos(KICK);
const VY = -V_RAIL * Math.sin(KICK); // up is negative
const HIP_SIT = 40; // seated, his hips sit this far above the seat
const WATER_Y = GY - FOUNTAIN.water - 4; // he lands sitting in the basin
// solve y(t) = LAUNCH.y + VY t + ½ G t² = WATER_Y − HIP_SIT
const FLY_T = (() => {
  const a = 0.5 * G;
  const b = VY;
  const c = LAUNCH.y - (WATER_Y - HIP_SIT);
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
})();
export const SPLASH = RAIL1 + FLY_T;
export const SPLASH_X = LAUNCH.x + VX * FLY_T;
export const flight = (t: number) => {
  const tau = Math.max(0, Math.min(t, SPLASH) - RAIL1);
  return { x: LAUNCH.x + VX * tau, y: LAUNCH.y + VY * tau + 0.5 * G * tau * tau };
};
export const SOAK = { spout: SPLASH + 1.0, climb: SPLASH + 2.4, out: SPLASH + 3.3, drip: SPLASH + 3.6 };
export const OUT_X = FOUNTAIN.x1 + 90;

// ─── Incident 5: the second sign, the hurdle, the slide past the stand ────
export const SPOT = SOAK.drip + 0.6; // he sees the stand again
export const SIGN2 = SPOT + 0.35; // the janitor plants a sign in his path
const RUN2_V = 1080;
export const RUN2 = SIGN2 + 0.6;
const JUMP_FROM = SIGN2_X - 150;
export const JUMP = RUN2 + (JUMP_FROM - OUT_X) / RUN2_V;
const JUMP_T = 0.5;
export const JUMP_LAND = JUMP + JUMP_T; // a 0.3 m hurdle: a 0.5 s hop
export const JUMP_LAND_X = JUMP_FROM + RUN2_V * JUMP_T;
export const SLIP2 = JUMP_LAND + 0.05; // lands on the mopped floor: feet straight out
export const LAND2 = SLIP2 + 0.35;
export const LAND2_X = JUMP_LAND_X + RUN2_V * 0.4;
export const slide2 = (t: number) => slideAt(t - LAND2, LAND2_X, RUN2_V, A_WET);
export const PASS = LAND2 + slideTime(STAND_X - LAND2_X, RUN2_V, A_WET); // under the tray
export const DOOR_IN = LAND2 + slideTime(DOOR_X - DOOR_R - LAND2_X, RUN2_V, A_WET);
export const V_DOOR = slide2(DOOR_IN).v;

// ─── Incident 6: the revolving door ───────────────────────────────────────
// his momentum sets the door spinning; it carries him round three times and lets him go on the street side
export const TURNS = 3.25;
export const SPIN_T = 2.5;
export const DOOR_OUT = DOOR_IN + SPIN_T;
export const OMEGA0 = (TURNS * 2 * Math.PI * 2) / SPIN_T; // decelerating to 0: mean ω = ω0/2
export const doorAngle = (t: number) => {
  const tau = Math.max(0, Math.min(t, DOOR_OUT + 1.2) - DOOR_IN);
  const T = SPIN_T + 1.2; // the empty door keeps turning a moment after he flies out
  const w0 = OMEGA0 * (SPIN_T / T) * 1.05;
  return w0 * tau - (w0 / (2 * T)) * tau * tau;
};
export const V_OUT = DOOR_R * (OMEGA0 / 2) * 0.62; // the wing's rim speed as it lets go

// ─── Incident 7: the street, the manhole ──────────────────────────────────
export const OUT_SLIDE_X = DOOR_X + DOOR_R + 40;
const A_ST = MU_STREET * G;
export const slide3 = (t: number) => slideAt(t - DOOR_OUT, OUT_SLIDE_X, V_OUT, A_ST);
export const READ = DOOR_OUT + slideTime(MANHOLE.x - 520 - OUT_SLIDE_X, V_OUT, A_ST); // passes the OPEN MANHOLE sign
export const DROP = DOOR_OUT + slideTime(MANHOLE.x - OUT_SLIDE_X, V_OUT, A_ST); // his hips over the hole
export const FALL_DEPTH = 6; // m down to the water
export const SPLASH_FAR = DROP + Math.sqrt((2 * FALL_DEPTH) / 9.8) + 0.3;
export const GHOST = { rise: SPLASH_FAR + 0.5, wave: SPLASH_FAR + 1.6, tick: SPLASH_FAR + 1.0, gone: SPLASH_FAR + 3.4 };

// ─── Epilogue: the grave; the janitor ─────────────────────────────────────
export const GRAVE_X = 12000;
export const EPI = { at: GHOST.gone + 0.2, walk: GHOST.gone + 0.6, bite: GHOST.gone + 2.6, mop: GHOST.gone + 3.8, sign: GHOST.gone + 6.0, end: GHOST.gone + 7.4 };
export const DURATION = EPI.end + 0.4;

/** facts for the episode sheet */
export const FACTS = {
  vCrash: m(V_CRASH),
  exitV: m(EXIT_V),
  railV: m(V_RAIL),
  flyT: FLY_T,
  splashX: SPLASH_X,
  vDoor: m(V_DOOR),
  vOut: m(V_OUT),
};
