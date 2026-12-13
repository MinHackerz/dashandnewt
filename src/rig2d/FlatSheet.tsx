import React from "react";
import { AbsoluteFill } from "remotion";
import { FACES, POSES, type FaceName, type PoseName } from "../rig/library";
import type { CharState, Extras, Hand } from "../rig/types";
import { Flat, type FlatWho } from "./Flat";

// Model sheet for the flat dark-comedy look (ep14 on). Compare against the user's reference short.
//   npx remotion still FlatSheet out/flat.png
export const fs = (x: number, pose: PoseName, face: FaceName, o: Partial<CharState> = {}, hands: [Hand, Hand] = ["fist", "fist"], extras: Extras = {}): CharState => ({
  x,
  lift: 0,
  facing: 1,
  scale: 1,
  sx: 1,
  sy: 1,
  pose: POSES[pose],
  faceX: 0.5,
  lookY: 0,
  expr: FACES[face],
  blink: 0,
  aHand: hands[0],
  bHand: hands[1],
  extras,
  t: 0.4,
  speed: 0,
  ...o,
});

const Row: React.FC<{ y: number; items: { who: FlatWho; c: CharState }[] }> = ({ y, items }) => (
  <g transform={`translate(0 ${y - 1380})`}>
    <rect x={0} y={1380} width={1080} height={12} fill="#b9c98a" />
    {items.map((it, i) => (
      <Flat key={i} who={it.who} c={it.c} />
    ))}
  </g>
);

export const FlatSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#dbe9df" }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Row y={600} items={[
        { who: "dash", c: fs(190, "stand", "unimpressed") },
        { who: "dash", c: fs(520, "smugPoint", "smug", {}, ["point", "fist"]) },
        { who: "dash", c: fs(860, "alarmed", "horror", { facing: -1 }, ["open", "open"]) },
      ]} />
      <Row y={1180} items={[
        { who: "dash", c: fs(200, "reachFwd", "uhoh", {}, ["open", "open"], { dress: true, veil: 1 }) },
        { who: "dash", c: fs(540, "stand", "soggy", {}, ["fist", "fist"], { drip: true }) },
        { who: "janitor", c: fs(860, "stand", "unimpressed", { facing: -1 }, ["fist", "fist"], { mop: true }) },
      ]} />
      <Row y={1780} items={[
        { who: "dash", c: fs(330, "lieReach", "caught", { rot: -90, lift: 40 }, ["open", "fist"]) },
        { who: "dash", c: fs(800, "waveBye", "happy", {}, ["open", "fist"], { ghost: true }) },
      ]} />
    </svg>
  </AbsoluteFill>
);
