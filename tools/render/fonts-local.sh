#!/usr/bin/env bash
# For render hosts whose headless Chrome can't reach fonts.gstatic.com (e.g. sandboxed cloud sessions):
# copies the Google Fonts the reels use into public/gfonts/ (git-ignored) and writes *.local.mjs copies
# of their @remotion/google-fonts modules that load them from there. remotion.config.ts switches to those
# modules when REMOTION_LOCAL_FONTS=1. Re-run after `npm ci`.
set -euo pipefail
cd "$(dirname "$0")/../.."
ESM=node_modules/@remotion/google-fonts/dist/esm
for f in PermanentMarker PatrickHand Montserrat; do
  grep -o "https://fonts.gstatic.com/[^\"']*" "$ESM/$f.mjs" | sort -u | while read -r url; do
    out="public/gfonts/${url#https://fonts.gstatic.com/}"
    [ -s "$out" ] || curl -sSfL --create-dirs -o "$out" "$url"
  done
  sed 's#https://fonts.gstatic.com/#/public/gfonts/#g' "$ESM/$f.mjs" > "$ESM/$f.local.mjs"
done
echo "fonts → public/gfonts ($(find public/gfonts -type f | wc -l) files)"
