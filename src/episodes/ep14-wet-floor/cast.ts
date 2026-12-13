import { ease, type Ease } from "../../lib/kf";
import { applyGait, blinkAt, breathe, FACES, mixPose, POSES, type FaceName, type Gait, type PoseName } from "../../rig/library";
import { solve, toWorld } from "../../rig/Stickman";
import type { CharState, Extras, Hand, Pose } from "../../rig/types";
import {
  BACK1,
  BACK2,
  BACK2_X,
  BANK_X,
  CART_X,
  DASH_X0,
  DROP,
  EDGE1,
  EPI,
  FLIP_VY,
  G,
  GHOST,
  GRAVE_X,
  groundY,
  GY,
  HOOK,
  HOP_VY,
  JAN1_X,
  JAN_LANE,
  LAND1,
  LAND1_X,
  LIE,
  MANHOLE,
  OUT,
  OVER,
  OVER_END,
  PASS,
  PHEW,
  POND,
  POND_T,
  READ,
  RUN,
  RUN_V,
  SIGN1_X,
  SIGN2_X,
  slide1,
  slide2,
  SLIP2,
  slopeAt,
  SPLASH,
  SPLASH_X,
  STOP0_X,
  TAKEOFF,
  TAKEOFF_X,
  TIP_V,
  V_DROP,
  V_EDGE1,
  WALK_V,
} from "./timeline";

// Dash plays every incident dead serious and greedy; the groundskeeper is a deadpan extra.
// Positions come from timeline.ts physics; this file adds poses, faces, squash & stretch and
// follow-through (the three stray hairs swing after every sudden stop or start).

type P = { x: number; y: number };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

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
  const sy = s.sy ?? 1;
  return {
    x: s.x,
    lift: s.lift + hop,
    facing: s.facing ?? 1,
    scale: s.scale ?? 1,
    sx: 1 + (1 - sy) * 0.9,
    sy,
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
const blend = (t: number, a: number, b: number, p: PoseName, q: PoseName, e: Ease = "io") => mixPose(POSES[p], POSES[q], ease(e, prog(t, a, b)));
const P_ = (p: PoseName) => POSES[p];
const with_ = (p: Pose, o: Partial<Pose>): Pose => ({ ...p, ...o });

/** a squash on impact that springs back (sy < 1 squashes) */
const squash = (t: number, at: number, amt = 0.18, dur = 0.35) => {
  const d = t - at;
  if (d < 0 || d > dur) return 1;
  return 1 - amt * Math.exp(-d * 9) * Math.cos(d * 26);
};
/** the stray hairs' swing after the jolts at the given times */
const wobAt = (t: number, jolts: number[], amp = 26) => {
  let w = 0;
  for (const j of jolts) {
    const d = t - j;
    if (d > 0 && d < 1.2) w += amp * Math.exp(-d * 4.5) * Math.sin(d * 22);
  }
  return w;
};
const JOLTS = [HOOK.see, HOOK.crouch + 0.25, TAKEOFF, LAND1, BACK1, POND_T.up, POND_T.duckOn, OUT.see, SLIP2, BACK2, PASS, READ];

/** the lift that puts a body's back on the path at x (the path slopes, so it can be below GY) */
const onPath = (x: number, h = 0) => GY - groundY(x) + h;

// ═══════════════════════ Dash ═══════════════════════
export type DashState = {
  c: CharState;
  /** hide everything of him below this world y (in the manhole) */
  clipBelow?: number;
  hidden?: boolean;
  /** inside the pond: draw the water over him */
  inPond?: boolean;
};

export const dashAt = (t: number): DashState => {
  const wob = wobAt(t, JOLTS);
  const ex = (o: Extras = {}): Extras => ({ wob, drip: t > SPLASH && t < DROP, ...o });
  // ── walking in ──
  if (t < HOOK.stop) {
    const x = t < HOOK.walk ? DASH_X0 - 200 : Math.min(STOP0_X, DASH_X0 + WALK_V * (t - HOOK.walk));
    return { c: mk(t, { x, lift: 0, pose: P_("stand"), gait: "walk", face: "content", extras: ex() }), hidden: t < HOOK.walk };
  }
  // ── sees the cart, wants it, reads the sign, scoffs ──
  if (t < HOOK.crouch) {
    const sy = squash(t, HOOK.see, 0.08);
    if (t < HOOK.crave)
      return { c: mk(t, { x: STOP0_X, lift: 0, sy, pose: t < HOOK.see ? P_("stand") : with_(P_("stand"), { head: -14, lean: -4 }), face: t < HOOK.see ? "content" : "surprised", extras: ex(), faceX: 0.8 }) };
    if (t < HOOK.read) return { c: mk(t, { x: STOP0_X, lift: 0, pose: blend(t, HOOK.crave, HOOK.crave + 0.3, "stand", "rub"), face: "tempted", hands: ["open", "open"], extras: ex(), faceX: 0.8 }) };
    if (t < HOOK.scoff) return { c: mk(t, { x: STOP0_X, lift: 0, pose: with_(P_("stand"), { head: 22, lean: 4 }), face: "curious", lookY: 1, extras: ex() }) };
    return { c: mk(t, { x: STOP0_X, lift: 0, pose: blend(t, HOOK.scoff, HOOK.scoff + 0.25, "stand", "smugPoint", "back"), face: "smug", hands: ["point", "fist"], extras: ex(), faceX: 0.3 }) };
  }
  // ── anticipation: a crouch, then the sprint ──
  if (t < RUN) {
    const u = prog(t, HOOK.crouch, RUN);
    return { c: mk(t, { x: STOP0_X - 10 * u, lift: 0, sy: 1 - 0.12 * Math.sin(u * Math.PI), pose: blend(t, HOOK.crouch, HOOK.crouch + 0.15, "stand", "crouch"), face: "determined", extras: ex() }) };
  }
  if (t < TAKEOFF) return { c: mk(t, { x: STOP0_X + RUN_V * (t - RUN), lift: 0, pose: P_("stand"), gait: "run", face: "determined", extras: ex() }) };
  // ── #1: the hurdle over the sign ──
  if (t < LAND1) {
    const tau = t - TAKEOFF;
    return { c: mk(t, { x: TAKEOFF_X + RUN_V * tau, lift: HOP_VY * tau - 0.5 * G * tau * tau, pose: P_("leap"), face: "cocky", hands: ["fist", "open"], extras: ex() }) };
  }
  // feet shoot out on the wet paving: up and over onto his back
  if (t < BACK1) {
    const tau = t - LAND1;
    const u = prog(t, LAND1, BACK1);
    return { c: mk(t, { x: LAND1_X + RUN_V * tau, lift: Math.max(0, FLIP_VY * tau - 0.5 * G * tau * tau) + LIE * u, pose: blend(t, LAND1, LAND1 + 0.12, "leap", "flail"), rot: -90 * ease("out", u), face: "scream", hands: ["open", "open"], extras: ex() }) };
  }
  // the long slide on his back, all the way down the path
  if (t < EDGE1) {
    const sy = squash(t, BACK1, 0.2);
    const flap = Math.sin(t * 18) * 10;
    return { c: mk(t, { x: slide1(t), lift: LIE, sy, pose: with_(P_("flail"), { aS: 150 + flap, bS: -150 - flap, aH: 70, aK: 20, bH: 60, bK: 10 }), rot: -90, face: "scream", hands: ["open", "open"], extras: ex() }) };
  }
  // off the end, into the pond
  if (t < SPLASH) {
    const tau = t - EDGE1;
    return { c: mk(t, { x: POND.x0 + V_EDGE1 * tau, lift: LIE - 0.5 * G * tau * tau, pose: P_("flail"), rot: -90 - 30 * prog(t, EDGE1, SPLASH), face: "scream", hands: ["open", "open"], extras: ex() }), inPond: true };
  }
  // under, then up: standing on the pond bed, the water to his chest
  if (t < POND_T.out) {
    const stand = GY - POND.bed;
    if (t < POND_T.up) return { c: mk(t, { x: SPLASH_X, lift: stand - 120, pose: P_("stand"), face: "squashed", extras: ex() }), inPond: true, hidden: true };
    const pop = prog(t, POND_T.up, POND_T.up + 0.35);
    const spit = t > POND_T.spit && t < POND_T.spit + 0.6;
    const stare = t > POND_T.stare;
    return {
      c: mk(t, {
        x: SPLASH_X,
        lift: stand - 120 * (1 - ease("back", pop)) + Math.sin(t * 3) * 4,
        sy: squash(t, POND_T.duckOn, 0.1),
        pose: with_(P_("wade"), { head: stare ? 0 : 20 }),
        face: spit ? "puffed" : stare ? "unimpressed" : "soggy",
        hands: ["open", "open"],
        faceX: stare ? 0.15 : 0.6,
        extras: ex(),
      }),
      inPond: true,
    };
  }
  // ── #2: out on the bank, dripping; sees the cart; tiptoes VERY carefully over the second sign ──
  if (t < OUT.tip) {
    const see = t > OUT.see;
    return { c: mk(t, { x: BANK_X, lift: 0, pose: see ? P_("shadeEyes") : P_("slump"), face: see ? "tempted" : "soggy", hands: see ? ["open", "fist"] : ["fist", "fist"], extras: ex(), faceX: 0.8 }) };
  }
  if (t < OVER) {
    return { c: mk(t, { x: BANK_X + TIP_V * (t - OUT.tip), lift: 0, pose: with_(P_("stand"), { aS: 84, aE: -10, bS: -84, bE: 10 }), gait: "tiptoe", face: "cautious", hands: ["open", "open"], extras: ex() }) };
  }
  if (t < OVER_END) {
    const u = prog(t, OVER, OVER_END);
    const x0 = BANK_X + TIP_V * (OVER - OUT.tip);
    return { c: mk(t, { x: x0 + 150 * ease("io", u), lift: 26 * Math.sin(u * Math.PI), pose: with_(P_("footUp"), { lean: 6, head: 18, aS: 84, aE: -10, bS: -84, bE: 10, aH: 95 * Math.sin(u * Math.PI) + 4 }), face: "strain", hands: ["open", "open"], extras: ex() }) };
  }
  const OVER_X = BANK_X + TIP_V * (OVER - OUT.tip) + 150;
  if (t < SLIP2) {
    // phew: made it. wipes his brow, smug at the camera
    return { c: mk(t, { x: OVER_X, lift: 0, pose: blend(t, PHEW, PHEW + 0.25, "stand", "wipeBrow"), face: t < PHEW + 0.4 ? "proud" : "smug", hands: ["open", "fist"], faceX: 0.2, extras: ex() }) };
  }
  // one more step, onto the wet slope: feet out again
  if (t < BACK2) {
    const u = prog(t, SLIP2, BACK2);
    const x = lerp(OVER_X, BACK2_X, u);
    return { c: mk(t, { x, lift: onPath(x, 0) + 70 * Math.sin(u * Math.PI) + LIE * u, pose: blend(t, SLIP2, SLIP2 + 0.1, "stand", "flail"), rot: (-90 + slopeAt(x)) * ease("out", u), face: "horror", hands: ["open", "open"], extras: ex() }) };
  }
  // sliding down the slope, faster and faster; under the cart he grabs the last ice cream
  if (t < DROP) {
    const x = slide2(t);
    const grabbing = t > PASS - 0.35 && t < PASS + 0.1;
    const got = t >= PASS;
    const reading = t > READ - 0.15;
    const pose = grabbing ? P_("lieReach") : got ? with_(P_("lieThumb"), { aS: 120, aE: 30, head: reading ? -30 : 0 }) : with_(P_("flail"), { aH: 60, aK: 20, bH: 50, bK: 10 });
    const face: FaceName = reading ? "horror" : got ? "laughing" : t > PASS - 0.9 ? "tempted" : "alarmed";
    return { c: mk(t, { x, lift: onPath(x, LIE), sy: squash(t, BACK2, 0.18), pose, rot: -90 + slopeAt(x), face, hands: got ? ["fist", "open"] : ["open", "open"], extras: ex() }) };
  }
  // ── #3: into the manhole ──
  if (t < GHOST.rise) {
    const tau = t - DROP;
    const x = slide2(DROP) + Math.min(tau, 0.25) * V_DROP * 0.4;
    return {
      c: mk(t, { x, lift: onPath(x, LIE) - 0.5 * G * tau * tau, pose: P_("flail"), rot: -90 - 60 * clamp01(tau / 0.5), face: "scream", hands: ["open", "open"], extras: ex() }),
      clipBelow: groundY(MANHOLE.x) + 10,
      hidden: tau > 1.0,
    };
  }
  // ── the ghost: rises, reaches for the ice cream (hand goes straight through), waves bye ──
  if (t < GHOST.gone) {
    const u = prog(t, GHOST.rise, GHOST.rise + 0.8);
    const up = prog(t, GHOST.wave + 0.4, GHOST.gone);
    const reach = t > GHOST.reach && t < GHOST.tick;
    const wave = t > GHOST.wave;
    return {
      c: mk(t, {
        x: MANHOLE.x + Math.sin(t * 2.2) * 10,
        lift: onPath(MANHOLE.x, 0) - 420 * (1 - ease("out", u)) + 30 + 600 * ease("in", up),
        pose: reach ? with_(P_("reachFwd"), { lean: 18 }) : wave ? with_(P_("waveBye"), { aE: 30 + Math.sin(t * 14) * 25 }) : P_("stand"),
        face: t > GHOST.through && t < GHOST.wave ? "sad" : reach ? "tempted" : "content",
        hands: ["open", "fist"],
        faceX: wave ? 0.2 : 0.7,
        extras: { ghost: true, wob: wobAt(t, [GHOST.through]) },
      }),
      clipBelow: t < GHOST.rise + 0.7 ? groundY(MANHOLE.x) + 10 : undefined,
    };
  }
  return { c: mk(t, { x: -9999, lift: 0, pose: P_("stand"), face: "happy" }), hidden: true };
};

/** where Dash's front hand is (the ice cream rides in it) */
export const dashHand = (t: number): P => {
  const c = dashAt(t).c;
  return toWorld(c, solve(c.pose).aHand);
};

// ═══════════════════════ The groundskeeper (unnamed extra) ═══════════════════════
export const keeperAt = (t: number): CharState | null => {
  const lane = { lift: JAN_LANE, scale: 0.94 };
  if (t < EDGE1 + 0.5) {
    const placing = t < HOOK.sign + 0.3;
    const watching = t > TAKEOFF - 0.4;
    const x = placing ? SIGN1_X + 110 : JAN1_X + Math.sin(t * 3.5) * 12;
    return mk(t, { x, ...lane, facing: -1, pose: placing ? with_(P_("crouchPlace"), {}) : P_("stand"), face: watching ? "unimpressed" : "deadpan", hands: placing ? ["open", "open"] : ["fist", "fist"], extras: { mop: !placing }, faceX: watching ? 0.3 : 0.7 }, 2);
  }
  if (t < BACK2 + 2.0) {
    // he has moved on to the far bank; sign 2 is already down
    const watching = t > OUT.tip;
    return mk(t, { x: SIGN2_X + 190 + (watching ? 0 : Math.sin(t * 3.5) * 12), ...lane, facing: -1, pose: P_("stand"), face: watching ? "unimpressed" : "deadpan", extras: { mop: true }, faceX: 0.3 }, 2);
  }
  if (t < EPI.at) return null;
  // the epilogue: he has the ice cream; he licks it at the grave, then sets down a WET FLOOR sign
  const walkEnd = EPI.at + 0.9;
  const x = t < walkEnd ? lerp(GRAVE_X + 520, GRAVE_X + 200, prog(t, EPI.at, walkEnd)) : GRAVE_X + 200;
  const licking = t > EPI.lick && t < EPI.sign - 0.3;
  const placing = t >= EPI.sign - 0.3 && t < EPI.sign + 0.4;
  const pose = licking ? P_("lickCone") : placing ? P_("crouchPlace") : t < walkEnd ? P_("stand") : with_(P_("lickCone"), { aE: 60 });
  return mk(t, {
    x,
    lift: 0,
    facing: -1,
    pose,
    face: t > EPI.look ? "deadpan" : licking ? (Math.sin(t * 10) > 0 ? "content" : "deadpan") : "deadpan",
    hands: ["fist", "fist"],
    gait: t < walkEnd ? "walk" : "none",
    faceX: t > EPI.look ? 0.1 : 0.7,
  }, 2);
};

// ═══════════════════════ Props that move ═══════════════════════
/** the first WET FLOOR sign drops into place in the hook */
export const sign1Up = (t: number) => (1 - ease("bounce", prog(t, HOOK.sign - 0.3, HOOK.sign + 0.15))) * 90;

/** the ice cream: on the cart → in Dash's fist → flung on by inertia as he drops → the keeper's */
export const coneAt = (t: number): { p: P; rot: number; bites: number } | null => {
  if (t < PASS) return null; // drawn by the cart
  if (t < DROP + 0.04) {
    const h = dashHand(t);
    return { p: { x: h.x + 4, y: h.y - 30 }, rot: 0, bites: 0 };
  }
  if (t < EPI.at) {
    // his fist opens as he drops; the cone keeps his forward speed (inertia) and lands past the hole
    const h0 = dashHand(DROP + 0.04);
    const y1 = groundY(MANHOLE.x) - 54;
    const T = Math.sqrt((2 * Math.max(10, y1 - (h0.y - 30))) / G);
    const tau = Math.min(t - DROP - 0.04, T);
    return { p: { x: h0.x + V_DROP * tau, y: h0.y - 30 + 0.5 * G * tau * tau }, rot: tau < T ? tau * 500 : 0, bites: 0 };
  }
  const k = keeperAt(t);
  if (!k || t > EPI.sign - 0.4) return null;
  const hand = toWorld(k, solve(k.pose).aHand);
  return { p: { x: hand.x, y: hand.y - 30 }, rot: 0, bites: t > EPI.lick ? Math.min(2, Math.floor((t - EPI.lick) / 0.45)) : 0 };
};

/** the duck: flies in, lands on his head in the pond, rides him out, flies off */
export const duckAt = (t: number): { x: number; y: number; flap: number } | null => {
  if (t < POND_T.duck || t > OUT.duckOff + 1.2) return null;
  const head = (tt: number) => {
    const c = dashAt(tt).c;
    const h = toWorld(c, solve(c.pose).head);
    return { x: h.x - 4, y: h.y - 74 };
  };
  if (t < POND_T.duckOn) {
    const u = prog(t, POND_T.duck, POND_T.duckOn);
    const end = head(POND_T.duckOn);
    return { x: lerp(end.x + 420, end.x, ease("out", u)), y: lerp(end.y - 520, end.y, ease("io", u)), flap: Math.abs(Math.sin(t * 30)) };
  }
  if (t < OUT.duckOff) return { ...head(t), flap: 0 };
  const u = prog(t, OUT.duckOff, OUT.duckOff + 1.2);
  const s = head(OUT.duckOff);
  return { x: s.x + 600 * u, y: s.y - 700 * ease("in", u), flap: Math.abs(Math.sin(t * 30)) };
};

export { CART_X, SIGN2_X };
