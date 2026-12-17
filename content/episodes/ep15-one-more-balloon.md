# Ep 15 — One More Balloon

- **Composition:** `OneMoreBalloon` · ~32 s · `src/episodes/ep15-one-more-balloon/` (not built yet)
- **Status:** idea approved by the user (2026-12-17); waiting to be built.
- **Series:** dark-comedy run (from ep14). Dash dies a cartoon death, his ghost waves bye, and the DASH DEATHS tally ticks over. Ad-safe: the fall happens off-screen, so the hit is only a thud and a hole.
- **Cast:** **Dash only**, plus an unnamed balloon seller and a pigeon. No Newt.
  - Use the user's own Dash designs and expressions, made with Modal, from their local repo or Modal account. Never guess a named character's design.
  - Their short "Up a Tree" (youtube.com/shorts/OhW_oHg8OZs) is the look reference: flat 2D, pastel park, rolling hills, fence, big layered tree.
- **Lessons from ep14 (the user rejected the first cut as "not understandable at all"):**
  - three incidents, each held in one clear shot of 2–3 s;
  - close and medium shots;
  - almost no on-screen text;
  - readable with no sound;
  - not stiff: squash and stretch, anticipation, follow-through.
- **Logline:** A balloon ride costs $50 and Dash has $1. Party balloons are $1 each. He buys the whole cart and floats. Then a pigeon lands on him, his long nose pops balloons whenever he turns his head, and a sneeze pops the lot.
- **Physics (one principle):** buoyancy. Lift = (ρ_air − ρ_He) · V · g ≈ 1 g per litre of helium.
  - A 14 L party balloon lifts about 14 g; less ~3–4 g of rubber and string, that's **≈ 10 g net**.
  - Dash weighs about 70 kg, so he needs **≈ 7,000** balloons just to break even. A few hundred more give a slow rise.
  - Small differences in force decide whether he goes up or down, so the motion is slow: speed settles where drag balances the leftover force.
  - The pigeon (~300 g) is worth ~30 balloons. He visibly sinks.
  - One nose sweep pops a cluster of ~40 balloons, worth ~400 g, so he sinks again.
  - The sneeze pops everything, and he falls freely under the shared `G` with nothing holding him up.
  - Derive every rise and sink from the balloon count in `timeline.ts`. Never hand-tune them.

## Set & plants (Chekhov rule)

- The **BALLOON RIDE $50** basket stands in the park from the first shot. He lands in it.
- The **$1 EACH** balloon cart is in view in the hook.
- **Dash's long pointy nose** has been part of his design all along. Here it becomes the weapon.
- A **pigeon** pecks on the fence in the hook.

## Beats

| Time | Beat |
|---|---|
| 0–5 s · Hook | Title *"ONE MORE BALLOON."* The sign: BALLOON RIDE $50. Dash opens his wallet and a moth flies out, leaving $1. He sees the cart, **$1 EACH**, and grins smugly. |
| 5–13 s · #1 Not enough lift | One balloon tied to his belt: nothing. Ten: still nothing. The only physics caption: *"Each balloon lifts 10 g. Dash weighs 70 kg. He needs 7,000."* He buys the **whole cart** and the seller's jaw drops. A huge cloud of balloons lifts him off the grass, slowly. He's thrilled and waves down at the $50 ride. |
| 13–20 s · #2 The pigeon | He floats, perfectly balanced. A pigeon lands on his head and he sinks a little. He shoos it, and as he turns his head **his nose sweeps through the balloons**: pop-pop-pop. He sinks again. |
| 20–27 s · #3 Don't move | Panic. He looks left (pops) and right (pops); every head turn costs height. He freezes, sweating, the balloons squeaking against his nose. His nose twitches. Close-up. **He sneezes.** Every balloon pops at once. Silence; he looks at the camera, then drops out of frame. |
| 27–30 s · Ghost | Thud off-screen. Cut to a Dash-shaped hole in the $50 ride's basket. His ghost rises and floats gently upward: finally flying, for free. The DASH DEATHS tally ticks up. |
| 30–32 s · Epilogue | At his grave, the balloon seller ties one balloon to the headstone, then walks off carefully, nose first. |

## Sound

- **New sounds** go in a seeded generator, `tools/sfx/ep15_balloon.py`: balloon squeak, rubber creak, pop (single and cluster), mass pop for the sneeze, helium hiss, the sneeze build-up, a moth flutter, and the pigeon coo/flap (house kit has `pigeon-coo` and `pigeon-flap`).
- **Score:** a light, floaty waltz that rises as he rises and stumbles at each pop. It cuts to silence before the sneeze, then a slide-whistle fall. The ghost gets a music box.
- **Voice:** none, apart from Dash's non-verbal signature sounds (`hero-blip`, `hero-scream`).

## Publish brief

```yaml
hook: "He Bought EVERY Balloon… 🎈💀"
story:
  - "A balloon ride costs $50. Dash has $1. Party balloons are $1 each. You see where this is going. 🎈"
  - "Real physics: one party balloon lifts about 10 grams. To lift a 70 kg person you'd need around 7,000."
  - "And his nose is very, very pointy. 👃💥"
question: "How many balloons would it take to lift YOU? 👇"
keywords: [buoyancy, helium balloon, how many balloons to lift a person, physics cartoon, funny animation, dark comedy cartoon, cartoon shorts, animated short, dash and newt]
hashtags: [physics, buoyancy]
playlists: [worst-ideas]
cover_s: 11.0
instagram:
  hook: "Cheapest flight in town. 🎈💀"
  story:
    - "1 balloon lifts ~10 g. Dash needs ~7,000."
    - "Then a pigeon lands on him. And his nose is pointy."
  question: "Would you try it? 👇"
  tag_friend: "Tag the friend who'd buy the whole cart 😂"
  hashtags: [funnyanimation, darkcomedy, physics, dashandnewt]
  alt_text: >-
    Flat cartoon animation in a park. A grumpy man with a long pointy nose can't afford a $50 balloon ride,
    so he buys a whole cart of party balloons and slowly floats up. A pigeon lands on his head and he sinks;
    turning his head, his nose pops balloons; he freezes, then sneezes and pops them all and falls. His ghost
    floats up, and the balloon seller ties one balloon to his headstone.
```
