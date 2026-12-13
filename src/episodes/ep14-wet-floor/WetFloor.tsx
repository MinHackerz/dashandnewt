import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/PermanentMarker";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../lib/kf";
import { solve, toWorld } from "../../rig/Stickman";
import { Flat, FLAT_INK } from "../../rig2d/Flat";
import { Stamp } from "../../shared/lesson";
import { Caption, FONT_STACK, HookTitle, Stars } from "../../shared/ui";
import { camAt, CUTS } from "./camera";
import { burst, cupcakeAt, dashAt, janitorA, janitorB, sign1, sign2, type Part } from "./cast";
import {
  Cupcake,
  DisplayCase,
  Escalators,
  FountainBack,
  FountainFront,
  Grave,
  MallBack,
  ManholeLip,
  RevolvingDoor,
  RoadWorks,
  Stand,
  Street,
  WetSign,
} from "./world";
import {
  CASE,
  CRASH,
  DOOR_IN,
  DOOR_OUT,
  DROP,
  EPI,
  ESC_ON,
  ESC_TOP,
  GHOST,
  GOWN,
  GY,
  HIT_T,
  HOOK,
  JUMP,
  JUMP_LAND,
  LAND1,
  LAND2,
  MANHOLE,
  PASS,
  RAIL0,
  RAIL1,
  READ,
  RUN2,
  SIGN2,
  SLIP1,
  SLIP2,
  SOAK,
  SPLASH,
  SPLASH_FAR,
  SPLASH_X,
  STOP1,
  TOP,
  DURATION,
  MANNEQUINS,
} from "./timeline";

loadFont();

// Ep 14 — Wet Floor. One principle: friction. On a mopped floor (μ ≈ 0.06) a body keeps almost all its
// speed, so every slide in this short is long, and every stop is something hard. Seven incidents in a
// chain, each caused by the one before: slip → display case (wedding dress + veil) → blind up the
// escalator → handrail slide → fountain (soaked shoes) → the second wet floor, the last free cupcake →
// the revolving door → the open manhole. Dash only, in the look of the user's flat-cartoon shorts;
// the janitors are unnamed extras.

const W = 1080;
const H = 1920;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const PartDot: React.FC<{ p: Part }> = ({ p }) =>
  p.kind === "glass" ? (
    <path d={`M ${-p.r} ${p.r * 0.4} L 0 ${-p.r} L ${p.r * 0.8} ${p.r * 0.6} Z`} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`} fill="#e6f6fc" stroke={FLAT_INK} strokeWidth={2.5} />
  ) : (
    <ellipse cx={p.x} cy={p.y} rx={p.r * 0.7} ry={p.r} fill="#7fd0ee" stroke={FLAT_INK} strokeWidth={2} />
  );

const World: React.FC<{ t: number }> = ({ t }) => {
  const d = dashAt(t);
  const cup = cupcakeAt(t);
  const epi = t >= EPI.at;
  const s1 = sign1(t);
  const s2 = sign2(t);
  const parts: Part[] = [
    ...burst(t, HIT_T[0], { x: CASE.x0, y: GY - 260 }, 16, "glass", [200, 900], [-900, -200]),
    ...burst(t, HIT_T[5], { x: CASE.x1, y: GY - 200 }, 16, "glass", [150, 700], [-800, -150]),
    ...burst(t, SPLASH, { x: SPLASH_X, y: GY - 60 }, 22, "drop", [-700, 700], [-1500, -600], 1.3),
    ...burst(t, SPLASH_FAR, { x: MANHOLE.x, y: GY }, 10, "drop", [-160, 160], [-900, -500], 0.9),
  ];
  const dash = d.hidden ? null : d.clipBelow !== undefined ? (
    <g clipPath="url(#above)">
      <Flat c={d.c} who="dash" t={t} />
    </g>
  ) : (
    <Flat c={d.c} who="dash" t={t} />
  );
  const behindDoor = (d.depth ?? 1) < 0;
  return (
    <g>
      <defs>
        <clipPath id="above">
          <rect x={-20000} y={-20000} width={60000} height={20000 + (d.clipBelow ?? GY) } />
        </clipPath>
      </defs>
      {epi ? (
        <Grave t={t} />
      ) : (
        <>
          <Street />
          <MallBack t={t} />
          <DisplayCase t={t} front={false} />
          <Escalators t={t} />
          <FountainBack t={t} />
          <Stand />
          <RoadWorks layer="back" />
          {s1.up >= 0 ? <WetSign x={s1.x} up={s1.up} /> : null}
          {s2.up >= 0 ? <WetSign x={s2.x} up={s2.up} /> : null}
          <Flat c={janitorB(t)} who="janitor" />
          {behindDoor ? dash : null}
          <RevolvingDoor t={t} layer="back" />
        </>
      )}
      <Flat c={janitorA(t)} who="janitor" />
      {epi && t >= EPI.sign ? <WetSign x={12000 + 60} up={(1 - ease("bounce", clamp01((t - EPI.sign) / 0.4))) * 80} /> : null}
      {!behindDoor || epi ? dash : null}
      {cup ? <Cupcake x={cup.p.x} y={cup.p.y} rot={cup.rot} bitten={cup.bitten} glow={t < HOOK.greed + 1 ? 0.6 + 0.4 * Math.sin(t * 6) : 0} /> : null}
      {parts.map((p, i) => (
        <PartDot key={i} p={p} />
      ))}
      {!epi ? (
        <>
          <DisplayCase t={t} front />
          <FountainFront t={t} />
          <RevolvingDoor t={t} layer="front" />
          <RoadWorks layer="front" />
          <ManholeLip />
        </>
      ) : null}
    </g>
  );
};

/** the tally in the corner: it ticks over when the ghost appears */
const Deaths: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0.3) return null;
  const n = t >= GHOST.tick ? 1 : 0;
  const pop = t >= GHOST.tick ? 1 + 0.35 * Math.max(0, 1 - (t - GHOST.tick) / 0.35) : 1;
  return (
    <div style={{ position: "absolute", top: 70, right: 50, fontFamily: FONT_STACK, fontSize: 46, color: "#fff", background: "rgba(42,27,22,0.82)", borderRadius: 18, padding: "8px 24px", border: "5px solid #fff", scale: String(pop) }}>
      DASH DEATHS: <span style={{ color: n ? "#ff6b5e" : "#fff" }}>{n}</span>
    </div>
  );
};

const Picture: React.FC = () => {
  const t = useT();
  const cam = camAt(t);
  const d = dashAt(t);
  const dazed = (t > STOP1 + 0.1 && t < GOWN.up) || (t > DOOR_OUT && t < DOOR_OUT + 0.7);
  const hd = toWorld(d.c, solve(d.c.pose).head);
  const flash = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.08);
  const white = Math.max(flash(CRASH), flash(SPLASH) * 0.7, flash(DOOR_IN) * 0.5);
  const fadeOut = clamp01((t - (DURATION - 0.35)) / 0.35);
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${W / 2} ${H / 2}) rotate(${cam.rot}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>
          <World t={t} />
          {dazed ? <Stars t={t} x={hd.x} y={hd.y - 70} /> : null}
        </g>
      </svg>
      {white > 0 ? <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${white * 0.6})` }} /> : null}
      <Deaths t={t} />
      {/* one stamp per incident, so the chain reads without sound */}
      <Stamp t={t} from={SLIP1 - 0.05} to={LAND1 + 0.7} text="#1 WET FLOOR" top={250} size={78} />
      <Stamp t={t} from={HIT_T[0]} to={STOP1 + 0.2} text="#2 BRIDAL DISPLAY" top={250} size={70} color="#d77fa1" />
      <Stamp t={t} from={ESC_ON} to={ESC_ON + 1.6} text="#3 BLIND ESCALATOR" top={250} size={66} color="#3d8fb7" />
      <Stamp t={t} from={RAIL0 - 0.2} to={RAIL1} text="#4 THE HANDRAIL" top={250} size={74} color="#333842" />
      <Stamp t={t} from={SIGN2 + 0.1} to={JUMP} text="#5 WET FLOOR (AGAIN)" top={250} size={64} />
      <Stamp t={t} from={DOOR_IN} to={DOOR_IN + 1.4} text="#6 REVOLVING DOOR" top={250} size={68} color="#3d8fb7" />
      <Stamp t={t} from={READ} to={DROP} text="#7 OPEN MANHOLE" top={250} size={74} color="#e8762c" />
      {/* plain words: what's happening, in one short line */}
      <Caption text="He put up a sign. Very clear." from={0.6} to={HOOK.stand - 0.05} />
      <Caption text="Free cupcake. The LAST one." from={HOOK.stand + 0.1} to={HOOK.greed - 0.05} />
      <Caption text="Dash wants it." from={HOOK.greed + 0.1} to={HOOK.run} />
      <Caption text="Wet floor = almost zero grip…" from={LAND1 + 0.1} to={CRASH - 0.05} />
      <Caption text="…so nothing slows him down." from={CRASH + 0.05} to={STOP1 + 0.3} />
      <Caption text="He's fine! Also: married?" from={GOWN.up} to={GOWN.stagger + 0.6} />
      <Caption text="The veil: he can't see a thing." from={ESC_ON + 0.2} to={ESC_TOP} />
      <Caption text="Top floor. Veil off." from={TOP.rip + 0.1} to={TOP.pov} />
      <Caption text="The cupcake is RIGHT down there…" from={TOP.pov + 0.2} to={TOP.smug} />
      <Caption text="…and the handrail is a shortcut." from={TOP.smug + 0.1} to={TOP.hop} />
      <Caption text="Smooth rubber: no grip. 22 km/h." from={RAIL0 + 0.3} to={RAIL1} />
      <Caption text="Bullseye." from={SPLASH + 0.5} to={SOAK.spout - 0.05} />
      <Caption text="Wet shoes. What could go wrong?" from={SOAK.out} to={SIGN2 - 0.05} />
      <Caption text="Another sign. He jumps it…" from={RUN2} to={LAND2} />
      <Caption text="…and lands on the wet part." from={LAND2 + 0.05} to={PASS} />
      <Caption text="GOT IT!" from={PASS + 0.05} to={DOOR_IN} />
      <Caption text="A spinning door keeps spinning." from={DOOR_IN + 0.3} to={DOOR_OUT} />
      <Caption text="Outside. Still sliding." from={DOOR_OUT + 0.2} to={READ - 0.05} />
      <Caption text="This time he reads the sign." from={READ + 0.05} to={DROP + 0.3} />
      <Caption text="Dash didn't make it." from={GHOST.tick + 0.2} to={GHOST.gone} />
      <Caption text="The cupcake did." from={EPI.walk + 0.6} to={EPI.mop} />
      <Caption text="Careful. It's wet." from={EPI.sign + 0.3} to={DURATION} />
      {fadeOut > 0 ? <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${fadeOut})` }} /> : null}
    </>
  );
};

const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

export const WetFloor: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = (s: number) => Math.max(0, Math.round(s * fps));
  const steps = (from: number, to: number, every: number) => [...Array(Math.max(0, Math.floor((to - from) / every)))].map((_, i) => from + i * every);
  return (
    <AbsoluteFill style={{ backgroundColor: "#f6ecd8" }}>
      <Picture />
      <HookTitle text="WET FLOOR." from={0.15} to={HOOK.stand} top={330} />

      <Audio name="Score" src={sfx("score-wetfloor")} durationInFrames={durationInFrames} volume={0.9} />
      <Audio name="Mall ambience" src={sfx("mall-amb")} durationInFrames={f(DOOR_OUT)} volume={0.45} />
      <Audio name="Street ambience" src={sfx("street-amb")} from={f(DOOR_OUT)} durationInFrames={f(EPI.at - DOOR_OUT)} volume={0.4} />
      {CUTS.filter((_, i) => i % 3 === 1).map((c, i) => (
        <Audio key={`cut${i}`} name={`Camera whoosh ${i + 1}`} src={sfx("whoosh-small")} from={f(c - 0.04)} volume={0.08} playbackRate={1.4} />
      ))}

      {/* hook */}
      <Audio name="Sign set down" src={sfx("sign-clack")} from={f(HOOK.sign)} volume={0.6} />
      {steps(0.6, HOOK.stand, 0.5).map((s, i) => (
        <Audio key={`mop${i}`} name={`Mop squeak ${i + 1}`} src={sfx("mop-squeak")} from={f(s)} volume={0.25} playbackRate={0.95 + (i % 3) * 0.05} />
      ))}
      <Audio name="Cupcake sparkle" src={sfx("sparkle")} from={f(HOOK.stand + 0.1)} volume={0.35} />
      <Audio name="Dash: ooh" src={sfx("hero-blip")} from={f(HOOK.greed + 0.1)} volume={0.3} />
      {/* #1 the slip */}
      {steps(HOOK.run, SLIP1, 0.22).map((s, i) => (
        <Audio key={`r${i}`} name={`Run step ${i + 1}`} src={sfx(`step-${(i % 4) + 1}`)} from={f(s)} volume={0.5} playbackRate={1.2} />
      ))}
      <Audio name="Shoe squeak (slip)" src={sfx("squeak")} from={f(SLIP1)} volume={0.7} />
      <Audio name="Dash: whoa" src={sfx("hero-scream")} from={f(SLIP1 + 0.05)} volume={0.35} playbackRate={1.2} />
      <Audio name="Lands on his back" src={sfx("body-fall")} from={f(LAND1)} volume={0.8} />
      <Audio name="Slide on the wet floor" src={sfx("wet-slide")} from={f(LAND1)} durationInFrames={f(CRASH - LAND1)} volume={0.55} />
      {/* #2 the display case */}
      <Audio name="Glass smash (in)" src={sfx("glass-smash")} from={f(HIT_T[0])} volume={0.9} />
      {HIT_T.slice(1, 5).map((h, i) => (
        <Audio key={`m${i}`} name={`Mannequin ${i + 1} knocked`} src={sfx("bonk")} from={f(h)} volume={0.55} playbackRate={1 + i * 0.08} />
      ))}
      {MANNEQUINS.map((_, i) => (
        <Audio key={`mf${i}`} name={`Mannequin ${i + 1} lands`} src={sfx("thud")} from={f(HIT_T[i + 1] + 0.45)} volume={0.4} playbackRate={1.1 + i * 0.05} />
      ))}
      <Audio name="Glass smash (out)" src={sfx("glass-smash")} from={f(HIT_T[5])} volume={0.7} playbackRate={1.15} />
      <Audio name="Dizzy stars" src={sfx("twinkle")} from={f(STOP1 + 0.1)} volume={0.3} />
      <Audio name="Wedding bells" src={sfx("church-bell")} from={f(GOWN.up)} volume={0.35} />
      {/* #3 blind escalator */}
      <Audio name="Escalator hum" src={sfx("escalator")} from={f(ESC_ON)} durationInFrames={f(ESC_TOP - ESC_ON)} volume={0.4} />
      <Audio name="Veil ripped off" src={sfx("cloth-rip")} from={f(TOP.rip)} volume={0.6} />
      <Audio name="Dash: heh (smug)" src={sfx("hero-blip")} from={f(TOP.smug + 0.2)} volume={0.3} playbackRate={0.9} />
      {/* #4 handrail → fountain */}
      <Audio name="Hops on the rail" src={sfx("thump")} from={f(TOP.hop + 0.4)} volume={0.5} />
      <Audio name="Rubber rail zip" src={sfx("rail-zip")} from={f(RAIL0)} durationInFrames={f(RAIL1 - RAIL0)} volume={0.6} />
      <Audio name="Launch whistle" src={sfx("fall-whistle")} from={f(RAIL1)} volume={0.4} playbackRate={1.6} />
      <Audio name="SPLASH" src={sfx("splash")} from={f(SPLASH)} volume={0.95} />
      <Audio name="Fish spits in his face" src={sfx("spit-water")} from={f(SOAK.spout)} volume={0.6} />
      {steps(SOAK.drip, SIGN2, 0.4).map((s, i) => (
        <Audio key={`d${i}`} name={`Drip ${i + 1}`} src={sfx("drop-plip")} from={f(s)} volume={0.3} playbackRate={1 + (i % 3) * 0.1} />
      ))}
      {/* #5 wet floor again */}
      <Audio name="Second sign set down" src={sfx("sign-clack")} from={f(SIGN2)} volume={0.55} playbackRate={1.05} />
      {steps(RUN2, JUMP, 0.18).map((s, i) => (
        <Audio key={`r2${i}`} name={`Wet run step ${i + 1}`} src={sfx("squelch")} from={f(s)} volume={0.45} playbackRate={1.4} />
      ))}
      <Audio name="Jump" src={sfx("boing")} from={f(JUMP)} volume={0.3} playbackRate={1.3} />
      <Audio name="Lands (squeak)" src={sfx("squeak")} from={f(JUMP_LAND)} volume={0.55} playbackRate={1.2} />
      <Audio name="Slips again" src={sfx("body-fall")} from={f(SLIP2 + 0.35)} volume={0.7} />
      <Audio name="Slide under the stand" src={sfx("wet-slide")} from={f(LAND2)} durationInFrames={f(DOOR_IN - LAND2)} volume={0.5} />
      <Audio name="Grabs the cupcake" src={sfx("pop")} from={f(PASS)} volume={0.5} />
      <Audio name="Dash: got it" src={sfx("hero-blip")} from={f(PASS + 0.1)} volume={0.3} playbackRate={1.2} />
      {/* #6 revolving door */}
      <Audio name="Hits the door" src={sfx("helmet-knock")} from={f(DOOR_IN)} volume={0.7} />
      <Audio name="Door spins" src={sfx("door-spin")} from={f(DOOR_IN)} durationInFrames={f(DOOR_OUT - DOOR_IN + 0.3)} volume={0.6} />
      <Audio name="Dash: dizzy scream" src={sfx("hero-scream")} from={f(DOOR_IN + 0.3)} volume={0.35} playbackRate={0.9} />
      <Audio name="Flung out the door" src={sfx("whoosh-small")} from={f(DOOR_OUT - 0.05)} volume={0.6} />
      <Audio name="Hits the pavement" src={sfx("body-fall")} from={f(DOOR_OUT + 0.1)} volume={0.6} playbackRate={1.1} />
      <Audio name="Slide on the wet street" src={sfx("wet-slide")} from={f(DOOR_OUT + 0.1)} durationInFrames={f(DROP - DOOR_OUT)} volume={0.45} playbackRate={0.9} />
      {/* #7 manhole */}
      <Audio name="Dash: uh-oh" src={sfx("hero-blip")} from={f(READ + 0.1)} volume={0.32} playbackRate={0.75} />
      <Audio name="Long fall" src={sfx("long-fall")} from={f(DROP)} volume={0.7} />
      <Audio name="Far-away splash" src={sfx("distant-thud")} from={f(SPLASH_FAR)} volume={0.6} />
      <Audio name="Cupcake lands on the rim" src={sfx("pomf")} from={f(DROP + 0.6)} volume={0.4} />
      <Audio name="Ghost rises" src={sfx("ghost")} from={f(GHOST.rise)} volume={0.5} />
      <Audio name="Death tally ticks" src={sfx("death-tick")} from={f(GHOST.tick)} volume={0.6} />
      <Audio name="Sad trombone" src={sfx("sad-trombone")} from={f(GHOST.wave)} volume={0.35} />
      {/* epilogue */}
      <Audio name="Cemetery crickets" src={sfx("crickets")} from={f(EPI.at)} volume={0.35} />
      {steps(EPI.walk, EPI.walk + 1.4, 0.35).map((s, i) => (
        <Audio key={`j${i}`} name={`Janitor step ${i + 1}`} src={sfx("sand-step")} from={f(s)} volume={0.35} />
      ))}
      <Audio name="Bite 1" src={sfx("pickle-crunch")} from={f(EPI.bite)} volume={0.5} />
      <Audio name="Bite 2" src={sfx("pickle-crunch")} from={f(EPI.bite + 0.5)} volume={0.5} playbackRate={1.1} />
      {steps(EPI.mop, EPI.sign, 0.5).map((s, i) => (
        <Audio key={`em${i}`} name={`Mop the headstone ${i + 1}`} src={sfx("mop-squeak")} from={f(s)} volume={0.3} />
      ))}
      <Audio name="Sign on the grave" src={sfx("sign-clack")} from={f(EPI.sign + 0.3)} volume={0.6} />
    </AbsoluteFill>
  );
};
