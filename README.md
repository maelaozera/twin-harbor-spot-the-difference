# Twin Harbor — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/maelaozera/twin-harbor-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/maelaozera/twin-harbor-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that runs offline in a desktop
browser from static files. Two near-identical hand-drawn (procedural canvas)
pictures sit side by side; hunt every difference before the clock runs out.

## The three scenes

1. **Twin Harbor at Dusk** — a fishing harbor at sunset: lighthouse, sailboats,
   crates, gulls and a leaping fish. 8 differences, 3:00 on the clock.
2. **The Morning Bakery** — a cozy bread shop with shelves of loaves, a cake
   stand, jam jars and a shop cat. 9 differences, 2:50 on the clock.
3. **Lantern Garden** — a moonlit garden with a pond, a red bridge, koi and
   glowing paper lanterns. 10 smaller, subtler differences, 2:40 on the clock.

Differences are hidden by design: a color quietly swapped, an object missing
or added, a flag turned, a clock showing another hour, a cherry gone from the
cake. Each find rings both pictures with a pulsing marker and a burst of
sparks; a wrong click costs 5 seconds and 40 points.

## How to play

- Click either picture on a spot that differs — both sides get marked.
- The big counter in the middle always shows how many differences remain.
- **Hint** (button or `H`) pulses around one remaining difference for 120
  points, with a short cooldown so it cannot be spammed.
- **Pause** (button or `P`) freezes the clock; **Restart** reshuffles nothing
  but resets the scene, score for that scene and timer.
- Finish a scene to bank a time bonus and move to the next; finish all three
  for the final summary.

## Controls

- Mouse: click a difference in either picture; click the Hint / Pause /
  Restart buttons.
- Arrow keys or WASD: move the keyboard crosshair inside the active picture.
- `Q` / `E` (or Tab): switch the crosshair between the left and right picture.
- Enter or Space: mark the spot under the crosshair.
- `H`: hint. `P`: pause. `R`: restart scene.

## Running it

Serve the `game/` folder with any static file server and open `index.html`,
or just open `game/index.html` in desktop Chrome. No network, no build step,
no external assets: every scene is drawn in code and every sound is a small
WebAudio chime. Screenshot staging modes (`?shot=cover`, `?shot=play`,
`?shot=level2`, `?shot=win`) render fixed mid-game states of the real game.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/src/scenes.js` — the three scenes and their difference lists.
- `game/src/draw.js` — procedural painting of each scene, original and twin.
- `game/src/audio.js` — WebAudio chimes for finds, misses, hints and wins.
- `game/src/input.js` — mouse and keyboard wiring.
- `game/src/ui.js` — HUD, counter, timer bar, buttons and overlays.
- `game/src/main.js` — game state, scoring, markers, particles and the loop.

MIT licensed; see `LICENSE`.
