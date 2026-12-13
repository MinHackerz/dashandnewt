// Exports ep14's cue times (src/episodes/ep14-wet-floor/timeline.ts, REAL clock) to tools/sfx/ep14_times.json,
// so the numpy generator (ep14_wetfloor.py) times the score from the one timeline. Re-run after changing it:
//   node tools/sfx/ep14-times.mjs
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
const out = await build({ entryPoints: ["src/episodes/ep14-wet-floor/timeline.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
const mod = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
const pick = Object.fromEntries(Object.entries(mod).filter(([, v]) => typeof v === "number" || (v && typeof v === "object" && Object.values(v).every((x) => typeof x === "number"))));
writeFileSync("tools/sfx/ep14_times.json", JSON.stringify(pick, null, 1) + "\n");
console.log(`ep14_times.json: ${Object.keys(pick).length} entries`);
