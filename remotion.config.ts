/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// GPU WebGL for the three.js sets (ep06+); without it headless Chrome falls back to software GL
Config.setChromiumOpenGlRenderer("angle");
// Sandboxed render hosts whose Chrome can't reach fonts.gstatic.com: `bash tools/render/fonts-local.sh`
// (copies the fonts into public/gfonts/ and writes *.local.mjs font modules pointing at them), then
// render with REMOTION_LOCAL_FONTS=1.
if (process.env.REMOTION_LOCAL_FONTS === "1") {
  const dir = `${process.cwd()}/node_modules/@remotion/google-fonts/dist/esm`;
  Config.overrideBundlerConfig((c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      alias: {
        ...(c.resolve?.alias ?? {}),
        ...Object.fromEntries(["PermanentMarker", "PatrickHand", "Montserrat"].map((f) => [`@remotion/google-fonts/${f}$`, `${dir}/${f}.local.mjs`])),
      },
    },
  }));
}
