import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/PermanentMarker";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../lib/kf";
import { solve, toWorld } from "../../rig/Stickman";
import { Flat, FLAT_INK } from "../../rig2d/Flat";
import { FONT_STACK, HookTitle } from "../../shared/ui";
import { camAt, CUTS } from "./camera";
import { coneAt, dashAt, duckAt, keeperAt, sign1Up } from "./cast";
import { Backdrop, Bang, BigTree, Cart, Cone, Duck, GraveYard, ManholeBack, ManholeFront, Park, PondFront, Sky, Thought, WetSign } from "./world";
import {
  BACK1,
  BACK2,
  DROP,
  EDGE1,
  EPI,
  FAR_SPLASH,
  G,
  GHOST,
  GRAVE_X,
  groundY,
  GY,
  HOOK,
  LAND1,
  MANHOLE,
  OUT,
  OVER,
  OVER_END,
  PASS,
  PHEW,
  POND,
  POND_T,
  READ,
  realAt,
  RUN,
  SIGN1_X,
  SIGN2_X,
  SLIP2,
  SLOW,
  SPLASH,
  SPLASH_X,
  storyAt,
  STORY_END,
  TAKEOFF,
  DURATION,
  OUT as OUT_T,
} from "./timeline";

loadFont();

// Ep 14 — Wet Floor (v2). The look of the user's "Up a Tree" short: Dash in the flat cartoon style,
// a pastel park with rolling hills, a wooden fence and big layered trees. One principle: friction.
// Three incidents, each caused by the one before; almost no on-screen text: the signs, the bubbles
// and Dash's face tell it.

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pop = (t: number, a: number, b: number) => (t < a || t > b ? 0 : Math.min(ease("back", clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2)));
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** water drops thrown up at an event (ballistic) */
const Drops: React.FC<{ t: number; at: number; x: number; y: number; n: number; vx: [number, number]; vy: [number, number]; life?: number }> = ({ t, at, x, y, n, vx, vy, life = 1.1 }) => {
  const tau = t - at;
  if (tau < 0 || tau > life) return null;
  return (
    <g>
      {[...Array(n)].map((_, i) => {
        const ux = vx[0] + (vx[1] - vx[0]) * rnd(i, 1);
        const uy = vy[0] + (vy[1] - vy[0]) * rnd(i, 2);
        const r = 6 + rnd(i, 3) * 10;
        return <ellipse key={i} cx={x + ux * tau} cy={y + uy * tau + 0.5 * G * tau * tau} rx={r * 0.75} ry={r} fill="#8fd3ea" stroke={FLAT_INK} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** while he slides: speed lines behind him and a spray of water off the wet paving */
const SlideFx: React.FC<{ t: number }> = ({ t }) => {
  const sliding = (t > BACK1 && t < EDGE1) || (t > BACK2 && t < DROP);
  if (!sliding) return null;
  const c = dashAt(t).c;
  const x = c.x;
  const y = groundY(x);
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const len = 90 + i * 40;
        const yy = y - 30 - i * 28;
        const x0 = x - 240 - i * 30 - ((t * 900 + i * 70) % 60);
        return <path key={i} d={`M ${x0} ${yy} L ${x0 + len} ${yy}`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />;
      })}
      {[...Array(6)].map((_, i) => {
        const ph = ((t * 3 + i / 6) % 1 + 1) % 1;
        const dx = 120 + ph * 120;
        const dy = -ph * 70 + 0.5 * ph * ph * 160;
        return <ellipse key={`d${i}`} cx={x + dx + rnd(i, 5) * 30} cy={y - 6 + dy} rx={5} ry={7} fill="#8fd3ea" stroke={FLAT_INK} strokeWidth={2} opacity={1 - ph} />;
      })}
    </g>
  );
};

const World: React.FC<{ t: number; cam: { x: number; y: number } }> = ({ t, cam }) => {
  const d = dashAt(t);
  const k = keeperAt(t);
  const cone = coneAt(t);
  const duck = duckAt(t);
  const epi = t >= EPI.at;
  const head = toWorld(d.c, solve(d.c.pose).head);
  const dash = d.hidden ? null : d.clipBelow !== undefined ? (
    <g clipPath="url(#above)">
      <Flat c={d.c} who="dash" />
    </g>
  ) : (
    <Flat c={d.c} who="dash" />
  );
  return (
    <g>
      <defs>
        <clipPath id="above">
          <rect x={-20000} y={-20000} width={60000} height={20000 + (d.clipBelow ?? GY)} />
        </clipPath>
      </defs>
      <Backdrop cam={cam} />
      {epi ? (
        <GraveYard />
      ) : (
        <>
          <BigTree x={-520} y={GY - 40} />
          <Park t={t} wet={[[SIGN1_X - 60, POND.x0], [SIGN2_X - 80, MANHOLE.x + 600]]} />
          <WetSign x={SIGN1_X} up={sign1Up(t)} />
          <WetSign x={SIGN2_X} />
          <Cart hasCone={t < PASS} t={t} />
          <ManholeBack />
        </>
      )}
      {k ? <Flat c={k} who="janitor" /> : null}
      {epi && t > EPI.sign ? <WetSign x={GRAVE_X - 330} up={(1 - ease("bounce", clamp01((t - EPI.sign) / 0.4))) * 90} /> : null}
      {dash}
      <SlideFx t={t} />
      {cone ? <Cone x={cone.p.x} y={cone.p.y} rot={cone.rot} bites={cone.bites} /> : null}
      {duck ? <Duck x={duck.x} y={duck.y} flap={duck.flap} facing={-1} /> : null}
      {!epi ? (
        <>
          <PondFront t={t} splash={SPLASH} />
          <ManholeFront />
        </>
      ) : null}
      {/* splashes */}
      <Drops t={t} at={SPLASH} x={SPLASH_X} y={POND.surf} n={22} vx={[-600, 600]} vy={[-1500, -700]} life={1.3} />
      <Drops t={t} at={POND_T.spit} x={head.x + 70} y={head.y + 40} n={9} vx={[300, 650]} vy={[-500, -250]} life={0.6} />
      <Drops t={t} at={FAR_SPLASH} x={MANHOLE.x} y={groundY(MANHOLE.x)} n={8} vx={[-120, 120]} vy={[-800, -500]} life={0.8} />
      {/* reaction bubbles */}
      <Bang x={head.x + 10} y={head.y - 120} s={pop(t, HOOK.see, HOOK.see + 0.55)} />
      <Thought x={head.x + 130} y={head.y - 210} s={pop(t, HOOK.crave + 0.2, HOOK.read - 0.1) * 0.9} />
      <Bang x={head.x + 10} y={head.y - 120} s={pop(t, OUT.see, OUT.see + 0.6)} />
      <Bang x={head.x + 10} y={head.y - 120} s={pop(t, READ - 0.05, DROP - 0.05)} text="!!" color="#e05a5a" />
      {t > PHEW && t < SLIP2 ? <Bang x={head.x + 70} y={head.y - 70} s={pop(t, PHEW + 0.15, SLIP2) * 0.6} text="✓" color="#7fc24a" /> : null}
    </g>
  );
};

/** the tally: it shows up when he dies and ticks over */
const Deaths: React.FC<{ t: number }> = ({ t }) => {
  if (t < GHOST.rise + 0.3) return null;
  const n = t >= GHOST.tick ? 1 : 0;
  const s = 1 + 0.4 * Math.max(0, 1 - Math.abs(t - GHOST.tick) / 0.3);
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_STACK, fontSize: 72, color: "#fff", background: "rgba(42,26,20,0.85)", borderRadius: 24, padding: "10px 36px", border: "6px solid #fff", scale: String(s) }}>
        DASH DEATHS: <span style={{ color: n ? "#ff6b5e" : "#fff" }}>{n}</span>
      </div>
    </div>
  );
};

const Picture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = storyAt(frame / fps);
  const cam = camAt(t);
  const slow = t > SLOW.s0 && t < SLOW.s1;
  const fadeOut = clamp01((t - (STORY_END - 0.4)) / 0.4);
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Sky />
        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>
          <World t={t} cam={cam} />
        </g>
        {/* slow motion: a soft vignette */}
        {slow ? (
          <g>
            <defs>
              <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
                <stop offset="0.55" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.45" />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#vig)" />
          </g>
        ) : null}
      </svg>
      <Deaths t={t} />
      {fadeOut > 0 ? <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${fadeOut})` }} /> : null}
    </>
  );
};

const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

export const WetFloor: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  // cue times are written in STORY seconds; f() places them on the real clock
  const f = (s: number) => Math.max(0, Math.round(realAt(s) * fps));
  const len = (a: number, b: number) => Math.max(1, f(b) - f(a));
  const steps = (from: number, to: number, every: number) => [...Array(Math.max(0, Math.floor((to - from) / every)))].map((_, i) => from + i * every);
  return (
    <AbsoluteFill style={{ backgroundColor: "#c4e4d9" }}>
      <Picture />
      <HookTitle text="WET FLOOR." from={0.15} to={HOOK.walk} top={260} />

      <Audio name="Score" src={sfx("score-wetfloor")} durationInFrames={durationInFrames} volume={0.85} />
      <Audio name="Park ambience" src={sfx("park-amb")} durationInFrames={f(EPI.at)} volume={0.5} />
      {CUTS.filter((_, i) => i % 2 === 1).map((c, i) => (
        <Audio key={`cut${i}`} name={`Camera whoosh ${i + 1}`} src={sfx("whoosh-small")} from={f(c - 0.04)} volume={0.07} playbackRate={1.4} />
      ))}

      {/* hook */}
      <Audio name="Sign set down" src={sfx("sign-clack")} from={f(HOOK.sign)} volume={0.6} />
      {steps(HOOK.sign + 0.5, HOOK.walk + 0.6, 0.5).map((s, i) => (
        <Audio key={`mop${i}`} name={`Mop squeak ${i + 1}`} src={sfx("mop-squeak")} from={f(s)} volume={0.28} playbackRate={0.95 + (i % 3) * 0.05} />
      ))}
      {steps(HOOK.walk, HOOK.stop, 0.31).map((s, i) => (
        <Audio key={`w${i}`} name={`Walk step ${i + 1}`} src={sfx(`step-${(i % 4) + 1}`)} from={f(s)} volume={0.4} />
      ))}
      <Audio name="Dash: !" src={sfx("hero-blip")} from={f(HOOK.see)} volume={0.35} playbackRate={1.2} />
      <Audio name="Ice cream sparkle" src={sfx("sparkle")} from={f(HOOK.cart + 0.2)} volume={0.4} />
      <Audio name="Dash: mmm" src={sfx("hero-blip")} from={f(HOOK.crave + 0.3)} volume={0.3} playbackRate={0.85} />
      <Audio name="Dash: pff (scoff)" src={sfx("snort")} from={f(HOOK.scoff)} volume={0.5} />
      {/* #1 */}
      {steps(RUN, TAKEOFF, 0.17).map((s, i) => (
        <Audio key={`r${i}`} name={`Run step ${i + 1}`} src={sfx(`step-${(i % 4) + 1}`)} from={f(s)} volume={0.5} playbackRate={1.2} />
      ))}
      <Audio name="Hurdle" src={sfx("boing")} from={f(TAKEOFF)} volume={0.3} playbackRate={1.3} />
      <Audio name="Shoe squeak (slip)" src={sfx("squeak")} from={f(LAND1)} volume={0.75} />
      <Audio name="Dash: whoa" src={sfx("hero-scream")} from={f(LAND1 + 0.05)} volume={0.35} playbackRate={1.2} />
      <Audio name="Lands on his back" src={sfx("body-fall")} from={f(BACK1)} volume={0.8} />
      <Audio name="Slide on the wet path" src={sfx("wet-slide")} from={f(BACK1)} durationInFrames={len(BACK1, EDGE1)} volume={0.55} />
      <Audio name="Off the edge" src={sfx("fall-whistle")} from={f(EDGE1)} volume={0.35} playbackRate={2} />
      <Audio name="SPLASH" src={sfx("splash")} from={f(SPLASH)} volume={0.95} />
      <Audio name="Spits water" src={sfx("spit-water")} from={f(POND_T.spit)} volume={0.6} />
      <Audio name="Duck quack" src={sfx("quack")} from={f(POND_T.duck)} volume={0.5} />
      <Audio name="Duck lands on his head" src={sfx("pomf")} from={f(POND_T.duckOn)} volume={0.45} />
      <Audio name="Duck quack 2" src={sfx("quack")} from={f(POND_T.stare + 0.5)} volume={0.4} playbackRate={1.15} />
      {steps(OUT_T.at + 0.2, OUT.tip, 0.45).map((s, i) => (
        <Audio key={`drip${i}`} name={`Drip ${i + 1}`} src={sfx("drop-plip")} from={f(s)} volume={0.3} playbackRate={1 + (i % 3) * 0.1} />
      ))}
      <Audio name="Duck flies off" src={sfx("pigeon-flap")} from={f(OUT.duckOff)} volume={0.4} />
      <Audio name="Dash: ! (again)" src={sfx("hero-blip")} from={f(OUT.see)} volume={0.32} playbackRate={1.25} />
      {/* #2 */}
      {steps(OUT.tip, OVER, 0.6).map((s, i) => (
        <Audio key={`tip${i}`} name={`Tiptoe squelch ${i + 1}`} src={sfx("squelch")} from={f(s)} volume={0.35} playbackRate={1.5} />
      ))}
      <Audio name="Careful step over" src={sfx("stretch")} from={f(OVER)} volume={0.3} playbackRate={0.9} />
      <Audio name="Phew" src={sfx("hero-blip")} from={f(PHEW)} volume={0.3} playbackRate={0.8} />
      <Audio name="Shoe squeak (slip 2)" src={sfx("squeak")} from={f(SLIP2)} volume={0.75} playbackRate={1.1} />
      <Audio name="Lands on his back 2" src={sfx("body-fall")} from={f(BACK2)} volume={0.7} />
      <Audio name="Slide down the slope" src={sfx("wet-slide")} from={f(BACK2)} durationInFrames={len(BACK2, DROP)} volume={0.55} />
      <Audio name="Grabs the ice cream" src={sfx("pop")} from={f(PASS)} volume={0.55} />
      <Audio name="Dash: got it" src={sfx("hero-blip")} from={f(PASS + 0.1)} volume={0.32} playbackRate={1.3} />
      {/* #3 */}
      <Audio name="Slow-mo whoosh" src={sfx("slowmo")} from={f(SLOW.s0)} volume={0.5} />
      <Audio name="Dash: uh-oh" src={sfx("hero-blip")} from={f(READ + 0.05)} volume={0.35} playbackRate={0.6} />
      <Audio name="Long fall" src={sfx("long-fall")} from={f(DROP)} volume={0.7} />
      <Audio name="Ice cream lands" src={sfx("pomf")} from={f(DROP + 0.35)} volume={0.4} />
      <Audio name="Far-away splash" src={sfx("distant-thud")} from={f(FAR_SPLASH)} volume={0.6} />
      <Audio name="Ghost rises" src={sfx("ghost")} from={f(GHOST.rise)} volume={0.5} />
      <Audio name="Hand through the cone" src={sfx("warp")} from={f(GHOST.through)} volume={0.35} />
      <Audio name="Death tally ticks" src={sfx("death-tick")} from={f(GHOST.tick)} volume={0.6} />
      <Audio name="Sad trombone" src={sfx("sad-trombone")} from={f(GHOST.wave)} volume={0.35} />
      {/* epilogue */}
      <Audio name="Crickets" src={sfx("crickets")} from={f(EPI.at)} volume={0.35} />
      {steps(EPI.at, EPI.at + 0.9, 0.3).map((s, i) => (
        <Audio key={`k${i}`} name={`Groundskeeper step ${i + 1}`} src={sfx(`step-${(i % 4) + 1}`)} from={f(s)} volume={0.35} />
      ))}
      <Audio name="Lick 1" src={sfx("slurp")} from={f(EPI.lick)} volume={0.45} />
      <Audio name="Lick 2" src={sfx("slurp")} from={f(EPI.lick + 0.9)} volume={0.45} playbackRate={1.1} />
      <Audio name="Sign on the grave" src={sfx("sign-clack")} from={f(EPI.sign)} volume={0.6} />
    </AbsoluteFill>
  );
};

export { DURATION, OVER_END };
