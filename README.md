# KAMPUNG CUP — Underdogs of the Muddy Pitch

[![KAMPUNG CUP on make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![KAMPUNG CUP rank](https://make.fun/badge/best-soccer-game-20261207-1600/taufanriztiananwari/kampung-cup-muddy-pitch/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![KAMPUNG CUP reward](https://make.fun/badge/best-soccer-game-20261207-1600/taufanriztiananwari/kampung-cup-muddy-pitch/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 5v5 arcade soccer game, built for the make.fun bounty
**[Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600)**.

> Dusk. Floodlights. A rain-soaked village pitch. Muddy Boots FC —
> farmers, fishermen and one schoolteacher — face the unbeaten Golden
> Eagles in the Kampung Cup final. The Eagles' star striker Rian is the
> younger brother of Muddy Boots' captain Bimo. Tonight, brothers collide
> with the Cup on the line.

Two 60-second halves (00:00 → 90:00 on the match clock), half-time,
golden-goal extra time, and a penalty shootout if it is still level.
Full-time brings the result, the trophy, match stats, and a rematch.

## Play it

No build step, no dependencies, fully offline. Serve the `game/` folder
and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly from disk.

Controls: `WASD` / arrows to move, `Space` (hold) to charge a shot,
`K` / `X` to pass, mouse click to pass, right-click to shoot toward the
cursor, `Shift` to sprint, `Tab` / `Q` to switch player, `P` / `Esc` to
pause, `M` to mute. No offsides. No fouls. Just football.

## Build the entry

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` with
the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are taken from the running game (deterministic `?shot=` mode):

```sh
node serve.ts      # in one shell
node take-shots.mjs
```

## How it is built

- `game/index.html` — canvas + HUD + overlays, no external requests.
- `game/src/` — one module per job: `config` (all tuning), `random`
  (seeded mulberry32), `data` (teams, squads, commentary), `state`
  (single source of truth), `pitch` (procedural floodlit pitch),
  `players` (movement + AI + keepers), `ball` (physics, posts, goals),
  `match` (clock, restarts, extra time, penalties), `input`, `audio`
  (11 synthesized WebAudio SFX + chiptune), `ui`, `effects`, `shots`.
- Everything visual is drawn procedurally on Canvas 2D; every sound is
  synthesized with the Web Audio API. Zero raster assets, zero network.
