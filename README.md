[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/rohmanaskng69/best-space-exploration-game-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/rohmanaskng69/best-space-exploration-game-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starlight Cartographer

A space exploration game for make.fun's best-space-exploration-game-20261204-1200 bounty. You are the pilot of the survey ship SS Wayfinder, out from Meridian Station to chart three unmapped worlds — Verdant, Ember and Frost — and bring the survey home. Fuel is life: every burn costs it, and the asteroid belt does not forgive carelessness.

The whole system is painted in code on a canvas: a glowing sun, three worlds in their own colours, a ring of asteroids, and the little station where the mission begins and ends. No images, no network, no libraries — just layered shapes, gradients and a seeded starfield.

## The mission

1. **Fly out.** Thrust with the arrow keys or WASD. The ship drifts — plan your burns, because fuel is the one resource you cannot make.
2. **Scan the worlds.** Hold near a world and the scan ring fills; the log records the find — water ice on Verdant, helium-3 on Ember, cryo crystals on Frost.
3. **Come home.** Chart all three worlds, then dock at Meridian Station. Tanks refill there, so a careful pilot can go out, come back, and go out again.

Fuel pods drift where a careful pilot can reach them (+35 fuel each). Asteroids cost 12 hull a hit. Lose the hull and the Wayfinder is lost; run dry and adrift, and there is no way home.

## How to play

- **Arrow keys / WASD** — thrust. The ship keeps its momentum, so feather the burns.
- **Click** — drop a nav marker, a dotted line from the ship to the spot you mean to reach.
- **R** — fly again after the mission ends.

The top bar shows fuel, hull, the mission clock and how many worlds are charted. The ship's log at the bottom records every discovery, every impact, every refuel.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a browser (the game is plain static files; it works from `file://` too).

To stage a screenshot, add a query: `game/index.html?shot=start&seed=1` (shots: `start`, `scan`, `field`, `home`). Each shot paints the same frame twice and sets `window.__shotReady` for a screenshot tool.

To build the entry dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Design

The source is split into files with one job each, loaded in order as classic scripts (so the game runs from `file://` as well as over HTTP):

- `game/src/config.js` — every tuning number, colour and layout rect; the sun, the three worlds, the belt and the pods.
- `game/src/random.js` — a seeded RNG (mulberry32) for the stars and the belt, so screenshots repeat exactly.
- `game/src/state.js` — the mission's rules: thrust and fuel, scanning, hull, pods, refuelling, winning and losing.
- `game/src/world.js` — the star system built from a seed: the background stars and the asteroid belt.
- `game/src/art.js` — the painted system: space, the sun, the worlds, the station, the ship, the rocks and the scan ring.
- `game/src/render.js` — a frame: the top bar, the map, the ship's log and the ending banner.
- `game/src/input.js` — keyboard thrust, the click-to-mark nav marker, and R to fly again.
- `game/src/shots.js` — the four staged moments, reached through the game's own rules.
- `game/src/main.js` — boot, the fixed-step loop, `?shot` handling and `window.__shotReady`.

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library. `vendor/makefun-game.ts` is the kit's file, unchanged.

## Screenshots

Four moments, in mission order: `1-start.jpg` (the system at launch), `2-scan.jpg` (scanning Verdant), `3-field.jpg` (through the belt, two worlds charted), `4-home.jpg` (mission complete, the Wayfinder home).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
