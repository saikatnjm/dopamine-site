# Phase 51 plan: CNG Driver (সিএনজি ড্রাইভার)

**Status:** built on `feat/cng-driver` (owner approved 2026-12-25: canvas 2.5D, name "CNG Driver"); shipped differences are in AGENTS.md · **Route:** `/games/cng-driver` · **Challenge code:** `dr` (unused as of 2026-12-25)

## 1. Why this game

- **People already search for it and we don't have it.** Search Console, Oct 31 to Dec 22, 2026: "cng simulator
  bangladesh" 163 impressions / 11 clicks, "ঢাকা বাস সিমুলেটর" 113 / 8, "dhaka bus simulation" 85 / 9, "dhaka cng
  driver game" 83 / 6, "dhaka cng game" 67 / 6. Our CNG and bus pages are the top game landing pages, but they are
  text-choice stories. Someone who typed "driver game" wants to drive.
- **The demand is proven in Bangladesh.** Baper Rasta, a browser game about driving an auto-rickshaw in Dhaka, went
  viral in late October 2026. In Google Trends (Bangladesh, 90 days) it peaked on Oct 27 and still holds about 20 % of
  the peak in late December, above "bus simulator bangladesh" (3–5), "ludo game" (1–2) and "carrom game" (0–1).
- **Original work only.** Do not copy its name, look, map or jokes. It was criticised for mob-beating scenes and for
  targeting poor drivers. Ours laughs at the traffic, never at people, and has no violence.

## 2. The game in one paragraph

You drive a green CNG up an endless Dhaka road, seen from behind. Steer between lanes, brake for potholes, buses and
rickshaws, pull over at the green bay to pick up a passenger, and drop them at the next bay before their patience runs
out. Each trip pays a fare. A run lasts 90 seconds; the score is the taka you earned.

## 3. Rules (`lib/games/cng-driver.ts`, pure and seeded)

| Part | Rule |
|---|---|
| Road | 4 lanes, fixed-step sim (60 Hz). `segment(seed, i)` fixes curves, obstacles and bays, so a challenge replays the same road |
| Fairness | Every segment keeps one passable lane, within one lane of the previous one (as in Traffic Dodge) |
| Controls | Hold the left/right half of the screen to steer; hold the brake button (≥ 44 px). It accelerates by itself. Keys: ←/→ or A/D, ↓ or Space |
| Trip | Slow down inside a bay to pick up; the next bay is the drop. Fare = distance + a tip for remaining patience |
| Obstacles | Bus stopping mid-road, rickshaw, pothole, waterlogging (slippery), cow, U-turn car, jam (gaps to weave through) |
| Damage | A bump costs speed, ৳20 and patience. Three hard crashes end the run at the garage |
| Difficulty | Speed and density rise in three 30 s phases; the last phase is "office time" |

Endings, ranks and passenger ids are permanent. Suggested ranks by taka: `learner`, `lane-finder`, `meter-master`,
`road-king`. The EN and BN copy is written with the build, for the owner to polish.

## 4. Rendering: all in the visitor's phone

- **Canvas 2D, pseudo-3D road** (scaled segments and sprites, drawn from behind the CNG). No library, no 3D engine.
  This feels like driving, starts fast on cheap Android phones, and keeps the site's sticker look.
- One rAF loop, paused while hidden; React changes only on events. Cap the canvas at 2× pixel ratio.
- The page is static. No server code, no API, no image optimisation: sprites are drawn in code or are small SVGs.
- Reduced motion: no camera sway or shake.
- **Budget:** ≤ 40 KB gzipped for the game chunk, loaded with `next/dynamic`; steady 60 fps on a mid-range phone,
  playable at 30 fps on a low-end one.

## 5. Wiring

- `data/games/index.ts` (category `bangladesh`, mechanic `reflex`), `data/games/cng-driver.ts`, how-to
  entry, Bangla SEO entry, `lib/challenge.ts`, `app/[lang]/c/[token]/page.tsx`, `components/games/game-from-url.tsx`,
  world node, moods, OG image.
- **Link from the pages that already rank:** a "🛺 Want to drive it yourself?" card on
  `/experiences/dhaka-cng-simulator` and `/experiences/dhaka-bus-simulator`. Keep those pages and their titles.
- SEO title: "CNG Driver — Dhaka CNG Driving Game Online". Hot right now: lead pick at launch.
- Achievements: finish 5 trips in one run; a run without a bump (hidden).

## 6. Bot tuning (required)

5,000 seeds with a human-like bot (reaction 250 ms, some missed lanes): median 3–4 trips, about 25 % of runs end at
the garage, an idle player crashes out within 20 s. Record the numbers in AGENTS.md.

### Bot results (2026-12-25, final numbers)

| Bot | Seeds | Garage | Trips (median) | Taka p10 / p50 / p90 / max | Bumps |
|---|---|---|---|---|---|
| idle (never steers) | 200 | 100 % (median 34 s) | 0 | 0 / 0 / 0 / 190 | 3.7 |
| human-like | 600 | 28 % | 3 | 140 / 410 / 600 / 745 | 2.8 |
| careful | 400 | 12 % | 3 | 170 / 390 / 630 / 805 | 2.2 |

Ranks for the human-like bot: learner 15 %, lane-finder 59 %, meter-master 23 %, road-king 3 %.

## 7. Later, if it does well

A bus mode on the same engine (`/games/bus-driver`): stop at stands, fill seats, beat the rival bus. It would answer
the "dhaka bus simulator" searches. Decide from four weeks of Search Console and Analytics data.

## 8. Open questions for the owner

1. Canvas pseudo-3D (default: light, fast on cheap phones) or real 3D with Three.js (closer to Baper Rasta, but a
   much bigger download and more work)?
2. Name: "CNG Driver / সিএনজি ড্রাইভার" (default, matches the searches)?

## 9. Done when

Tests (determinism, fairness, scoring, token round trip), lint, types and build pass; played at 360 px and with a
keyboard in both languages; docs updated; tested locally by the owner before any merge.
