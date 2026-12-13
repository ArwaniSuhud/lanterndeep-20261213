# lanterndeep-20261213

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ArwaniSuhud/lanterndeep-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ArwaniSuhud/lanterndeep-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Lanterndeep** — a complete roguelike deckbuilder about the last keeper of a
drowned lighthouse. Dive ten depths of rust and kelp, read every creature's
intent before it strikes, and build your deck from what the sea gives up,
until the Drowned Bellkeeper tolls at the end of the road.

Entered in make.fun's "Make the best roguelike deckbuilder game" bounty:
https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600

![Combat: a fanned hand, energy orbs, and two enemies showing their intents](screenshots/1-combat.jpg)
![The branching map of ten depths, ending at the Bellkeeper](screenshots/2-map.jpg)
![Drafting one of three reward cards after a victory](screenshots/3-reward.jpg)
![The final depth: the Drowned Bellkeeper](screenshots/4-boss.jpg)

## The game

- **A branching map of 10 depths** — battles, elites, rests, a salvager's
  shop, mystery events and treasure rooms, every road ending at the boss.
  HP, gold, relics and your deck persist between rooms; death ends the run.
- **Intent-reading combat** — 3 Energy and a 5-card hand each turn. The pill
  above a creature is the truth: sword + number is incoming damage, a shield
  means it will Block, a droplet is Rot. Plan your Block, then end the turn.
- **37 original cards** (attacks, skills, powers) with rarities and permanent
  upgrades, built around Pressure (+damage), Cracked (takes 50% more),
  Dimmed (deals 25% less), Rot (damage over time), Thorns and Plating.
- **Real deckbuilding** — draft 1 of 3 cards after victories, buy cards,
  relics and tonics in shops, pay to cut a card from your deck, rest to heal
  or forge a card stronger forever. 8 relics, 4 tonics, 10 creatures plus
  elites and the boss, each with its own intent pattern.
- **All art and sound are generated in code** — inline SVG creatures, cards
  and UI, WebAudio synth effects, zero external assets, zero network.
- Seeded runs (the seed is shown on the title screen), keyboard + mouse:
  click a card then its target, keys `1`–`9` play cards, `E` ends the turn,
  `D` views the deck, `M` the map, `H` help, `Esc` closes panels.
- Showcase scenes for screenshots: `index.html#scene=combat|map|reward|boss|shop`.

## Run it

```sh
# play in desktop Chrome (any static server works)
python3 -m http.server --directory game 8080
# then open http://localhost:8080

# hand-in program: copies game/ + screenshots/ to the output dir
# and writes dossier.json with the kit's buildDossier
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only).
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.
- `game/index.html`, `game/style.css` — the page and its deep-sea styling.
- `game/src/cards.js` — the 37-card pool, relics, tonics, status glossary.
- `game/src/enemies.js` — 11 creatures and their intent patterns.
- `game/src/state.js` — seeded runs and the branching map generator.
- `game/src/combat.js` — the turn-based combat engine (no DOM).
- `game/src/render.js` — every screen: title, map, combat, reward, shop,
  rest, events, treasure, endings.
- `game/src/art.js` — all SVG art: keeper, creatures, card scenes, icons.
- `game/src/audio.js` — WebAudio synth sound effects.
- `game/src/main.js` — screen flow, clicks, keys, showcase scenes.
- `screenshots/` — four real renders of the game in Chromium.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
