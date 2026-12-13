# Ep 14 — Wet Floor

- **Composition:** `WetFloor` · 46.4 s · `src/episodes/ep14-wet-floor/`
- **Render:** `REMOTION_LOCAL_FONTS=1 bash tools/render.sh WetFloor` → `out/wet-floor.mp4` (on sandboxed hosts, run `bash tools/render/fonts-local.sh` once first)
- **Status:** built and rendered, waiting for review.
- **Series:** the first episode of the dark-comedy run. Dash dies a cartoon death each episode, his ghost waves bye, and the DASH DEATHS tally in the corner ticks over. Ad-safe: no blood and no gore, only a fall out of frame and a far-off splash.
- **Cast:** **Dash only.** No Newt (user, 2026-12-13: "make it without newt being present and make sure to not guess the character"). Two janitors appear as unnamed extras.
- **Look:** the flat vector look of the user's newer shorts ("Up a Tree", "Odd Sock"): thin dark outlines, muted pastel fills, and Dash in his blue bolt "DASH" tee, yellow shorts, long pink nose and high-tops. Renderer: `src/rig2d/Flat.tsx`. Model sheet: the `FlatSheet` still.
- **Camera:** `camera.ts`, about 26 shots (roughly one every 2 s). Each incident is held in one readable shot, so cause and result share the frame. Slow push-ins, with shake only on real impacts.
- **Plain words:** one numbered stamp per incident (#1–#7) and one short caption per beat.
- **Logline:** A janitor sets down a WET FLOOR sign. Across the mall is a FREE SAMPLE stand with one cupcake left. Dash runs for it, steps right past the sign, and the chain starts. Each incident is caused by the one before:
  1. He slips.
  2. He slides through the bridal display, knocks the mannequins down like dominoes, and comes out in a wedding dress and veil.
  3. The veil blinds him, so he rides the escalator up by mistake.
  4. Veil off, he spots the cupcake below and takes the handrail as a shortcut. It launches him into the fountain.
  5. Now his shoes are wet. He hurdles a second sign, lands on the second mopped stretch, and grabs the cupcake as he slides under the stand.
  6. The revolving door spins him round and flings him outside.
  7. He slides down the wet street, reads OPEN MANHOLE upside down, and drops in.

  The cupcake flies on by inertia and lands on the rim. Ghost, wave, tally 0 → 1. Epilogue at the grave: the janitor eats the cupcake, mops the headstone and puts a WET FLOOR sign on it.
- **Physics (one principle):** friction. All of it is derived in `timeline.ts` from μ:
  - wet tile μ = 0.06, dry tile μ = 0.45, rubber handrail μ = 0.05, wet street μ = 0.12;
  - a slide decelerates at μg, so on the wet floor he keeps almost all his speed;
  - he hits the case at 3.95 m/s and keeps 75–87 % of his speed at each mannequin;
  - the rail is 30°, and he leaves its end at 6.2 m/s (22 km/h);
  - the flight is a true parabola that lands inside the fountain;
  - the door spin comes from the angular momentum he hands to the door;
  - the cupcake keeps his forward speed when his fist opens.

## Beats (real time)

| Time | Beat |
|---|---|
| 0–4.5 s · Hook | The sign goes down. *"He put up a sign. Very clear."* The cupcake glows on the stand: *"Free cupcake. The LAST one."* Dash points: *"Dash wants it."* |
| 4.5–8 s · #1 WET FLOOR | Sprint, step past the sign, feet out, flat on his back, sliding. *"Wet floor = almost zero grip…"* |
| 6.4–10 s · #2 BRIDAL DISPLAY | Glass smash; four mannequins topple in turn; he leaves through the far pane in the gown and veil. Stars, then wedding bells. *"He's fine! Also: married?"* |
| 11.9–15 s · #3 BLIND ESCALATOR | Veiled and staggering, he rides up. |
| 15–20 s · Top floor | He rips the veil off. His view: rail → fountain → stand. A smug look. |
| 20–25 s · #4 THE HANDRAIL | Rail slide at 22 km/h, launch, SPLASH into the fountain, and the fish statue spits in his face. |
| 26.3–29.3 s · #5 WET FLOOR (AGAIN) | A second janitor sets a sign. Dash hurdles it, lands on the wet floor, slides under the stand and grabs the cupcake. *"GOT IT!"* |
| 29.3–32 s · #6 REVOLVING DOOR | He spins 3¼ turns and is flung out onto the street. |
| 32.6–35.2 s · #7 OPEN MANHOLE | He reads the sign as he slides past it and drops into the hole. Far-off splash. The cupcake lands on the rim. |
| 35.7–38.6 s · Ghost | The ghost rises and waves. Tally 0 → 1. *"Dash didn't make it."* |
| 38.8–46.4 s · Epilogue | At the grave, the janitor eats the cupcake (*"The cupcake did."*), mops the headstone, and sets a WET FLOOR sign on it. *"Careful. It's wet."* |

## Sound

- **Generator:** `tools/sfx/ep14_wetfloor.py`, with times exported by `node tools/sfx/ep14-times.mjs`.
  - New sounds: `mall-amb`, `mop-squeak`, `sign-clack`, `sparkle`, `wet-slide`, `glass-smash`, `escalator`, `cloth-rip`, `rail-zip`, `spit-water`, `door-spin`, `death-tick`.
  - Score: `score-wetfloor`, a sneaky pizzicato chase that speeds up with each incident, with stabs on the hits. It goes silent for the drop, then a music box plays for the ghost and a lullaby for the grave.
- **House kit:** `squeak`, `body-fall`, `bonk`, `thud`, `splash`, `long-fall`, `distant-thud`, `ghost`, `sad-trombone`, `church-bell`, `crickets`, and others.
- **Voice:** none, apart from Dash's non-verbal signature sounds (`hero-blip`, `hero-scream`).

## Publish brief

```yaml
hook: "He Saw the WET FLOOR Sign… 💀"
story:
  - "One free cupcake. One wet floor. One very clear sign. Dash runs anyway. 🧁"
  - "Seven disasters in a row, each one caused by the last: display case, escalator, handrail, fountain, revolving door… and an open manhole. 😱"
  - "Real physics: a mopped floor has about 1/8 the grip of a dry one, so once you slide, almost nothing slows you down."
question: "Which disaster got you? 1–7 👇"
keywords: [friction, wet floor, slippery floor, coefficient of friction, physics cartoon, funny animation, dark comedy cartoon, chain reaction, cartoon shorts, animated short, dash and newt]
hashtags: [physics, friction]
playlists: [worst-ideas]
cover_s: 7.3
instagram:
  hook: "He SAW the sign. 💀🧁"
  story:
    - "Wet floor → wedding dress → escalator → fountain → revolving door → manhole."
    - "Low friction = nothing slows you down. 🧠"
  question: "Which one got you? 👇"
  tag_friend: "Tag the friend who'd run for the free sample 😂"
  hashtags: [funnyanimation, darkcomedy, physics, dashandnewt]
  alt_text: >-
    Flat cartoon animation in a shopping mall. A janitor sets down a wet floor sign; a young man in a blue
    lightning-bolt tee runs for a free cupcake, slips, slides through a bridal display and comes out in a
    wedding dress, rides an escalator blind, slides down the handrail into a fountain, slips again, grabs the
    cupcake, is spun out of a revolving door and slides into an open manhole. His ghost waves goodbye, and at
    his grave the janitor eats the cupcake and sets a wet floor sign on the headstone.
```
