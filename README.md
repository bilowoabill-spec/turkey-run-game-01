# Gobble Run — Turkey Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bilowoabill-spec/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bilowoabill-spec/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming. The farmer is coming faster. You are the turkey.

**Gobble Run** is a side-scrolling escape game: run 1,400 m from the farmyard,
through the barn and into the kitchen, and reach the forest before the farmer
catches you. Jump the fences and hay bales, dodge the carving knives falling
from above, duck into a haystack to lose the trail, and grab corn, pie and the
rare golden feather on the way.

## How to play

- **SPACE / ↑ / click** — jump
- **← →** — run slower / faster (faster outruns the farmer, but the world comes at you faster)
- **↓ near a haystack** — hide and shake the farmer off your trail
- **P** — pause, **M** — mute, **R** — run again after being caught

Three lives. Every stumble brings the farmer closer. Reach 1,400 m and you
are free; let the farmer close in and it is Thanksgiving dinner for you.

## The game

- Vanilla JavaScript + Canvas, no framework, no network request: every file
  the game loads lives under `game/`.
- Three stages that grow harder: **The Farmyard**, **The Barn** (knives start
  falling), **The Kitchen** (ovens join the obstacles).
- Synthesized WebAudio sounds: gobbles, thuds, dings and a fanfare — no audio
  files.
- Best score kept in your browser. Deterministic screenshot scenes via
  `?shot=start|play|kitchen|end&seed=N` (see `shots.json`).

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
