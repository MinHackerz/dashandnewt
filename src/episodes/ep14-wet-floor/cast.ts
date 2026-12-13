import { ease, type Ease } from "../../lib/kf";
import { applyGait, blinkAt, breathe, FACES, mixPose, POSES, type FaceName, type Gait, type PoseName } from "../../rig/library";
import { solve, toWorld } from "../../rig/Stickman";
import type { CharState, Extras, Hand, Pose } from "../../rig/types";
import {
  DOOR_IN,
  DOOR_OUT,
  DOOR_R,
  DOOR_X,
  doorAngle,
  DROP,
  ESC_DN,
  ESC_ON,
  ESC_TOP,
  ESC_UP,
  EPI,
  flight,
  G,
  GHOST,
  GOWN,
  GRAVE_X,
  GY,
  HIT_T,
  HOOK,
  JAN1_X,
  JAN2_X,
  JUMP,
  JUMP_LAND,
  LAND1,
  LAND2,
  MANHOLE,
  OUT_X,
  PASS,
  RAIL0,
  RAIL1,
  RAIL_ANG,
  RAIL_H,
  railS,
  READ,
  RUN2,
  SIGN1_X,
  SIGN2,
  SIGN2_X,
  slide1X,
  slide2,
  slide3,
  SLIP1,
  SLIP2,
  SOAK,
  SPLASH,
  SPLASH_FAR,
  SPLASH_X,
  SPOT,
  STAND_X,
  STOP1,
  STOP1_X,
  TOP,
  TOP_X,
  UPPER,
  UPPER_Y,
  DASH_X0,
  FOUNTAIN,
} from "./timeline";

// Dash plays every incident dead serious and greedy; the janitors are deadpan extras.
// Positions come from timeline.ts physics; this file only adds poses, faces and timing of gestures.

type P = { x: number; y: number };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** the hip lift that lays a body flat on its back (rot ±90) with its back on the floor */
const LIE_H = -solve(POSES.lie).hip.y;
export const LIE = 36 - LIE_H;
/** hip height of a seated pose (legs dangling), for placing hips at a world height */
const sitH = (p: PoseName) => -solve(POSES[p]).hip.y;

type Spec = {
  x: number;
  lift: number;
  facing?: 1 | -1;
  pose: Pose;
  face: FaceName;
  hands?: [Hand, Hand];
  rot?: number;
  extras?: Extras;
  faceX?: number;
  lookY?: number;
  gait?: Gait;
  sy?: number;
  scale?: number;
};
const mk = (t: number, s: Spec, seed = 0): CharState => {
  const gait = s.gait ?? "none";
  const { pose, hop } = applyGait(s.pose, gait, s.x);
  return {
    x: s.x,
    lift: s.lift + hop,
    facing: s.facing ?? 1,
    scale: s.scale ?? 1,
    sx: 1 + (1 - (s.sy ?? 1)) * 0.9,
    sy: s.sy ?? 1,
    pose: gait === "none" ? breathe(pose, t + seed) : pose,
    faceX: s.faceX ?? 0.6,
    lookY: s.lookY ?? 0,
    expr: FACES[s.face],
    blink: blinkAt(t, seed),
    aHand: s.hands?.[0] ?? "fist",
    bHand: s.hands?.[1] ?? "fist",
    extras: s.extras ?? {},
    t,
    speed: 0,
    rot: s.rot ?? 0,
  };
};
/** blend two poses over [a, b] */
const blend = (t: number, a: number, b: number, p: PoseName, q: PoseName, e: Ease = "io") => mixPose(POSES[p], POSES[q], ease(e, prog(t, a, b)));
const P_ = (p: PoseName) => POSES[p];

// ═══════════════════════ Dash ═══════════════════════
export type DashState = {
  c: CharState;
  /** inside the revolving door: 1 = front of the drum, −1 = behind its far wall */
  depth?: number;
  /** clip everything below this world y (into the fountain water / the manhole) */
  clipBelow?: number;
  hidden?: boolean;
};

const RUN_V = 1080;
const gown = (t: number) => t >= HIT_T[1];
const veilAt = (t: number): 0 | 1 | 2 => (t < HIT_T[1] ? 0 : t < TOP.rip + 0.15 ? 1 : 2);
const ex = (t: number, o: Extras = {}): Extras => ({ dress: gown(t), veil: veilAt(t), drip: t > SPLASH && t < DROP + 2, ...o });

export const dashAt = (t: number): DashState => {
  // ── hook: he spots the last free sample ──
  if (t < HOOK.run) {
    const point = t > HOOK.point;
    return { c: mk(t, { x: DASH_X0, lift: 0, pose: point ? blend(t, HOOK.point, HOOK.point + 0.2, "stand", "smugPoint", "back") : P_("stand"), face: t < HOOK.point ? "tempted" : "cocky", hands: point ? ["point", "fist"] : ["fist", "fist"], faceX: 0.3 }) };
  }
  // ── the sprint ──
  if (t < SLIP1) {
    const x = DASH_X0 + RUN_V * (t - HOOK.run);
    return { c: mk(t, { x, lift: 0, pose: P_("stand"), gait: "run", face: "determined" }) };
  }
  // ── #1 the slip: feet out, a short parabola, flat on his back ──
  if (t < LAND1) {
    const u = prog(t, SLIP1, LAND1);
    const x = SIGN1_X + 40 + RUN_V * (t - SLIP1);
    const tau = t - SLIP1;
    const T = LAND1 - SLIP1;
    const up = ((LIE - 0) / T + (G * T) / 2) * tau - 0.5 * G * tau * tau; // ballistic from 0 to LIE
    return { c: mk(t, { x, lift: up, pose: blend(t, SLIP1, SLIP1 + 0.15, "stand", "flail"), rot: -90 * ease("in", u), face: "shocked", hands: ["open", "open"] }) };
  }
  // ── sliding on his back to the display case, then through it ──
  if (t < STOP1) {
    const x = slide1X(t);
    const hitNow = HIT_T.find((h) => t >= h && t < h + 0.18);
    const face: FaceName = t < HIT_T[0] - 0.4 ? "horror" : hitNow !== undefined ? "squashed" : t < HIT_T[0] ? "alarmed" : "scream";
    return { c: mk(t, { x, lift: LIE, pose: P_(t < HIT_T[0] ? "lieReach" : "lie"), rot: -90, face, hands: ["open", "open"], extras: ex(t), sy: hitNow !== undefined ? 0.92 : 1 }) };
  }
  // ── #2 the bride: dazed, then up, blind under the veil ──
  if (t < GOWN.stagger) {
    const u = prog(t, GOWN.up, GOWN.stand);
    return { c: mk(t, { x: STOP1_X, lift: lerp(LIE, 0, ease("io", u)), pose: blend(t, GOWN.up, GOWN.stand, "lie", "stand"), rot: lerp(-90, 0, ease("io", u)), face: t < GOWN.up ? "dazed" : "uhoh", hands: ["open", "open"], extras: ex(t) }) };
  }
  if (t < ESC_ON) {
    const x = STOP1_X + 300 * (t - GOWN.stagger);
    const wob = Math.sin(t * 7) * 6;
    const c = mk(t, { x, lift: 0, pose: { ...P_("reachFwd"), aS: 80, bS: 70, bE: 10, lean: 4 + wob }, gait: "walkLegs", face: "uhoh", hands: ["open", "open"], extras: ex(t) });
    return { c };
  }
  // ── #3 up the escalator (still blind) ──
  if (t < ESC_TOP) {
    const u = prog(t, ESC_ON, ESC_TOP);
    const x = lerp(ESC_UP.x0, ESC_UP.x1, u);
    const lift = (GY - UPPER_Y) * u;
    return { c: mk(t, { x, lift, pose: { ...P_("reachFwd"), aS: 80, bS: 70, bE: 10, lean: 6 + Math.sin(t * 6) * 5 }, gait: "walkLegs", face: "uhoh", hands: ["open", "open"], extras: ex(t) }) };
  }
  if (t < TOP.hop) {
    const x = lerp(ESC_UP.x1, TOP_X, ease("out", prog(t, ESC_TOP, TOP.off)));
    const lift = GY - UPPER_Y;
    let pose = P_("stand");
    let face: FaceName = "uhoh";
    let hands: [Hand, Hand] = ["open", "open"];
    if (t < TOP.off) pose = { ...P_("reachFwd"), aS: 80, bS: 70 };
    else if (t < TOP.rip + 0.4) {
      pose = blend(t, TOP.rip - 0.3, TOP.rip, "reachFwd", "tossUp", "out");
      face = t < TOP.rip ? "suspicious" : "surprised";
    } else if (t < TOP.smug) {
      pose = P_("shadeEyes");
      face = "tempted";
      hands = ["open", "fist"];
    } else {
      pose = P_("handsHips");
      face = "cocky";
      hands = ["fist", "fist"];
    }
    return { c: mk(t, { x, lift, pose, face, hands, faceX: t > TOP.smug ? 0 : 0.6, lookY: t > TOP.rip + 0.4 && t < TOP.smug ? 1 : 0, gait: t < TOP.off ? "walkLegs" : "none", extras: ex(t) }) };
  }
  // ── #4 hop onto the down escalator's handrail ──
  const railTop = { x: ESC_DN.x0, y: UPPER_Y - RAIL_H };
  if (t < RAIL0) {
    const u = prog(t, TOP.hop, RAIL0);
    const x = lerp(TOP_X, railTop.x, ease("io", u));
    const hipY = lerp(UPPER_Y - sitH("stand"), railTop.y - 8, ease("io", u)) - Math.sin(u * Math.PI) * 60;
    return { c: mk(t, { x, lift: GY - hipY - sitH("sitRide"), pose: blend(t, TOP.hop, RAIL0, "leap", "sitRide"), rot: RAIL_ANG * ease("in", u), face: "cocky", hands: ["fist", "open"], extras: ex(t) }) };
  }
  if (t < RAIL1) {
    const s = railS(t);
    const a = (RAIL_ANG * Math.PI) / 180;
    const hip = { x: railTop.x + s * Math.cos(a), y: railTop.y - 8 + s * Math.sin(a) };
    const late = t > RAIL1 - 0.55;
    return {
      c: mk(t, { x: hip.x, lift: GY - hip.y - sitH("sitRide"), pose: { ...P_("sitRide"), aS: late ? 150 : 60, bS: late ? -140 : 44, lean: late ? -14 : 4 }, rot: RAIL_ANG, face: late ? "alarmed" : "confident", hands: late ? ["open", "open"] : ["thumb", "fist"], extras: ex(t) }),
    };
  }
  // ── flying off the end of the rail, into the fountain ──
  if (t < SPLASH) {
    const f = flight(t);
    const u = prog(t, RAIL1, SPLASH);
    return { c: mk(t, { x: f.x, lift: GY - f.y - sitH("sitRide"), pose: blend(t, RAIL1, RAIL1 + 0.15, "sitRide", "flail"), rot: lerp(RAIL_ANG, -10, u), face: "scream", hands: ["open", "open"], extras: ex(t) }) };
  }
  if (t < SOAK.climb) {
    const sink = Math.min(1, (t - SPLASH) / 0.12);
    const hipY = GY - FOUNTAIN.water - 4 - 40 + sink * 8;
    const spout = t > SOAK.spout && t < SOAK.spout + 0.8;
    return {
      c: mk(t, { x: SPLASH_X, lift: GY - hipY - sitH("sitGround"), pose: P_(spout ? "sitLookUp" : "sitGround"), face: spout ? "battered" : "soggy", hands: ["open", "open"], extras: ex(t), faceX: 0.5 }),
      clipBelow: GY - FOUNTAIN.water + 8,
    };
  }
  if (t < SOAK.out) {
    const u = ease("io", prog(t, SOAK.climb, SOAK.out));
    const x = lerp(SPLASH_X, OUT_X, u);
    const lift = Math.sin(u * Math.PI) * 90 + (1 - u) * (FOUNTAIN.water - 40);
    return { c: mk(t, { x, lift: Math.max(lift, 0), pose: blend(t, SOAK.climb, SOAK.out, "sitGround", "stand"), face: "soggy", hands: ["open", "open"], extras: ex(t) }), clipBelow: u < 0.5 ? GY - FOUNTAIN.water + 8 : undefined };
  }
  // ── #5 dripping; he sees the stand again; the janitor's sign; the hurdle ──
  if (t < RUN2) {
    const face: FaceName = t < SPOT ? "soggy" : t < SIGN2 + 0.2 ? "tempted" : "smug";
    const pose = t < SPOT ? P_("stand") : t < SIGN2 + 0.2 ? P_("shadeEyes") : P_("handsHips");
    return { c: mk(t, { x: OUT_X, lift: 0, pose, face, hands: t < SIGN2 + 0.2 && t > SPOT ? ["open", "fist"] : ["fist", "fist"], faceX: t > SIGN2 + 0.2 ? 0 : 0.6, extras: ex(t) }) };
  }
  if (t < JUMP) {
    return { c: mk(t, { x: OUT_X + 1080 * (t - RUN2), lift: 0, pose: P_("stand"), gait: "run", face: "determined", extras: ex(t) }) };
  }
  if (t < SLIP2) {
    const T = JUMP_LAND - JUMP;
    const tau = Math.min(t - JUMP, T);
    const up = Math.max(0, (G * T) / 2 * tau - 0.5 * G * tau * tau);
    return { c: mk(t, { x: OUT_X + 1080 * (t - RUN2), lift: up, pose: P_("leap"), face: "cocky", hands: ["fist", "fist"], extras: ex(t) }) };
  }
  if (t < LAND2) {
    const u = prog(t, SLIP2, LAND2);
    const x = OUT_X + 1080 * (t - RUN2);
    const T = LAND2 - SLIP2;
    const tau = t - SLIP2;
    const up = ((LIE - 0) / T + (G * T) / 2) * tau - 0.5 * G * tau * tau;
    return { c: mk(t, { x, lift: up, pose: P_("flail"), rot: -90 * ease("in", u), face: "shocked", hands: ["open", "open"], extras: ex(t) }) };
  }
  // ── sliding again: under the sample stand (he grabs it!) and into the revolving door ──
  if (t < DOOR_IN) {
    const s = slide2(t);
    const grab = t > PASS - 0.35;
    return { c: mk(t, { x: s.x, lift: LIE, pose: P_(t > PASS - 0.5 && t < PASS + 0.1 ? "lieReach" : grab ? "lieThumb" : "lie"), rot: -90, face: t < PASS - 0.5 ? "horror" : t < PASS ? "tempted" : "confident", hands: grab ? ["fist", "open"] : ["open", "open"], extras: ex(t) }) };
  }
  // ── #6 the revolving door: carried round on a wing ──
  if (t < DOOR_OUT) {
    const th = doorAngle(t) + Math.PI / 4;
    const x = DOOR_X + DOOR_R * 0.82 * Math.sin(th);
    const depth = Math.cos(th);
    const vx = Math.cos(th);
    return { c: mk(t, { x, lift: 6, pose: P_("flail"), facing: vx >= 0 ? 1 : -1, face: t > DOOR_IN + 1.2 ? "dazed" : "scream", hands: ["fist", "open"], extras: ex(t), scale: 1 + depth * 0.07 }), depth };
  }
  // ── #7 flung onto the street, sliding on his wet back toward the road works ──
  if (t < DROP) {
    const s = slide3(t);
    const u = prog(t, DOOR_OUT, DOOR_OUT + 0.35);
    const face: FaceName = t < DOOR_OUT + 0.5 ? "dazed" : t < READ - 0.1 ? "confident" : "horror";
    return { c: mk(t, { x: s.x, lift: lerp(40, LIE, u), pose: P_(t < READ - 0.1 ? "lieThumb" : "lieReach"), rot: lerp(-30, -90, ease("out", u)), face, hands: t < READ - 0.1 ? ["fist", "open"] : ["open", "open"], extras: ex(t) }) };
  }
  // ── into the manhole ──
  if (t < SPLASH_FAR + 0.2) {
    const tau = t - DROP;
    const x = slide3(DROP).x + 120 * Math.min(tau, 0.3);
    return { c: mk(t, { x, lift: LIE - 0.5 * G * tau * tau, pose: P_("flail"), rot: lerp(-90, -150, clamp01(tau / 0.4)), face: "scream", hands: ["open", "open"], extras: ex(t) }), clipBelow: GY + 6, hidden: tau > 0.9 };
  }
  // ── the ghost rises out of the hole and waves ──
  if (t < GHOST.gone) {
    const u = prog(t, GHOST.rise, GHOST.gone);
    const wave = t > GHOST.wave;
    return {
      c: mk(t, { x: MANHOLE.x + Math.sin(t * 2.2) * 14, lift: lerp(-420, 520, ease("out", u)), pose: wave ? { ...P_("waveBye"), aE: 30 + Math.sin(t * 14) * 25 } : P_("stand"), face: "content", hands: ["open", "fist"], faceX: 0, extras: { ghost: true } }),
      clipBelow: t < GHOST.rise + 0.6 ? GY + 6 : undefined,
      hidden: t < GHOST.rise,
    };
  }
  return { c: mk(t, { x: -9999, lift: 0, pose: P_("stand"), face: "happy" }), hidden: true };
};

/** where Dash's front hand is (for the cupcake) */
export const dashHand = (t: number): P => {
  const c = dashAt(t).c;
  return toWorld(c, solve(c.pose).aHand);
};

// ═══════════════════════ The janitors (unnamed extras) ═══════════════════════
export const janitorA = (t: number): CharState => {
  if (t < EPI.at) {
    const mopping = Math.sin(t * 4) * 14;
    const placing = t < HOOK.sign + 0.4;
    const look = t > SLIP1 && t < 9;
    return mk(t, { x: JAN1_X + (placing ? 0 : mopping), lift: 0, facing: -1, pose: placing ? { ...P_("reachFwd"), lean: 22, aS: 40 } : P_("stand"), face: look ? "unimpressed" : "deadpan", hands: placing ? ["open", "fist"] : ["fist", "fist"], extras: { mop: !placing }, faceX: look ? 0.2 : 0.6 }, 2);
  }
  // the epilogue: at the grave he eats the cupcake, mops the headstone, sets a WET FLOOR sign
  const x = t < EPI.walk + 1.4 ? lerp(GRAVE_X + 520, GRAVE_X + 230, prog(t, EPI.walk, EPI.walk + 1.4)) : GRAVE_X + 230;
  const eating = t > EPI.bite - 0.4 && t < EPI.mop;
  const mopping = t >= EPI.mop && t < EPI.sign;
  const pose = eating ? P_("lickCone") : t >= EPI.sign && t < EPI.sign + 0.6 ? { ...P_("reachFwd"), lean: 26, aS: 40 } : P_("stand");
  return mk(t, {
    x: x + (mopping ? Math.sin(t * 6) * 16 : 0),
    lift: 0,
    facing: -1,
    pose,
    face: eating ? (Math.sin(t * 12) > 0 ? "content" : "deadpan") : "deadpan",
    hands: eating ? ["fist", "fist"] : ["fist", "fist"],
    gait: t < EPI.walk + 1.4 && t > EPI.walk ? "walk" : "none",
    extras: { mop: mopping },
  }, 2);
};

export const janitorB = (t: number): CharState => {
  const placing = t > SIGN2 - 0.3 && t < SIGN2 + 0.4;
  const watching = t > RUN2;
  return mk(t, {
    x: JAN2_X + (placing || watching ? 0 : Math.sin(t * 4 + 1) * 14),
    lift: 0,
    facing: t > PASS ? 1 : -1,
    pose: placing ? { ...P_("reachFwd"), lean: 22, aS: 40 } : P_("stand"),
    face: watching ? "unimpressed" : "deadpan",
    hands: placing ? ["open", "fist"] : ["fist", "fist"],
    extras: { mop: !placing },
    faceX: watching ? 0.3 : 0.6,
  }, 3);
};

// ═══════════════════════ Props that move ═══════════════════════
/** the WET FLOOR signs: [x, drop-in height] */
export const sign1 = (t: number) => ({ x: SIGN1_X, up: (1 - ease("bounce", prog(t, HOOK.sign - 0.3, HOOK.sign + 0.1))) * 80 });
export const sign2 = (t: number) => ({ x: SIGN2_X, up: t < SIGN2 - 0.3 ? -1 : (1 - ease("bounce", prog(t, SIGN2 - 0.3, SIGN2 + 0.1))) * 80 });

/** the last free sample: on the tray → in Dash's fist → thrown clear as he drops → in the janitor's hand */
export const cupcakeAt = (t: number): { p: P; rot: number; bitten: number } | null => {
  const tray = { x: STAND_X + 10, y: GY - 214 };
  if (t < PASS) return { p: tray, rot: 0, bitten: 0 };
  if (t < DROP + 0.05) {
    if (t > DOOR_IN && t < DOOR_OUT) {
      const h = dashHand(t);
      return { p: { x: h.x, y: h.y - 14 }, rot: 0, bitten: 0 };
    }
    const h = dashHand(t);
    return { p: { x: h.x, y: h.y - 14 }, rot: 0, bitten: 0 };
  }
  // his fist opens as he drops: it keeps his forward speed (inertia) and lands on the far rim
  const h0 = dashHand(DROP + 0.05);
  const land = { x: MANHOLE.x + MANHOLE.w * 0.75, y: GY - 2 };
  const T = 0.55;
  const tau = Math.min(t - DROP - 0.05, T);
  const vy = (land.y - h0.y - 0.5 * G * T * T) / T;
  const vx = (land.x - h0.x) / T;
  if (t < EPI.at) return { p: { x: h0.x + vx * tau, y: h0.y + vy * tau + 0.5 * G * tau * tau }, rot: tau * 600, bitten: 0 };
  // epilogue: in the janitor's hand
  const j = janitorA(t);
  const hand = toWorld(j, solve(j.pose).aHand);
  if (t > EPI.mop) return null;
  return { p: { x: hand.x, y: hand.y - 12 }, rot: 0, bitten: t > EPI.bite ? Math.min(2, 1 + Math.floor((t - EPI.bite) / 0.5)) : 0 };
};

/** glass shards and water drops: simple ballistic particles from an event */
export type Part = { x: number; y: number; r: number; rot: number; kind: "glass" | "drop" };
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const burst = (t: number, at: number, o: P, n: number, kind: Part["kind"], vx: [number, number], vy: [number, number], life = 1.2, floor = GY): Part[] => {
  const tau = t - at;
  if (tau < 0 || tau > life) return [];
  const out: Part[] = [];
  for (let i = 0; i < n; i++) {
    const ux = lerp(vx[0], vx[1], rnd(i, 1));
    const uy = lerp(vy[0], vy[1], rnd(i, 2));
    const x = o.x + ux * tau;
    const y = Math.min(floor - 3, o.y + uy * tau + 0.5 * G * tau * tau);
    out.push({ x, y, r: 5 + rnd(i, 3) * 9, rot: rnd(i, 4) * 360 + tau * ux, kind });
  }
  return out;
};

export const UPPER_FLOOR = UPPER;
export const ESC = { up: ESC_UP, dn: ESC_DN };
export { SPLASH_FAR, SIGN2_X, STAND_X, JUMP, ESC_ON, ESC_TOP, OUT_X };
