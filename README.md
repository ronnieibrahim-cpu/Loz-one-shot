# The Legend of Zelda: Oracle of Tides

A Game Boy Color style action-adventure in the mould of *Oracle of Seasons* and
*Oracle of Ages*, built to run in a browser with no dependencies.

Where Seasons gave you the Rod of Seasons and Ages gave you the Harp of Ages,
this one gives you the **Moon Conch**: a shard of the shattered Tide Bell that
raises and lowers the sea across the entire world.

## The tide

One global variable with three states, cycled LOW → MID → HIGH → LOW by sounding
the conch. Every tide-sensitive tile in the world resolves differently at each
level, so a single button press reshapes the map:

| Level | What changes |
|---|---|
| **LOW** | Sandbars and seafloor exposed. Sunken cave mouths open. Channels become wadeable. |
| **MID** | The world's default state. |
| **HIGH** | Shallows become deep water. Low walls submerge so you can swim over them. Rafts float up to high ledges. |

In room data this is expressed directly: **digits 0-9 in a room's text grid are
always tide tiles**, so a screen's tide behaviour is readable at a glance.

## Playing it

**Version 1.0.** The whole game is one file: open `dist/oracle-of-tides.html`
in a browser — from disk, no server and no network, on a phone or a desktop.
For development, `npm run dev` serves the source on http://localhost:8080.

| Input | Action |
|---|---|
| Arrows / WASD | Move |
| Z / J / N | B item |
| X / K / Space | A item, talk, read, open |
| Enter | Start (pause menu, and fast-forwards cutscenes) |
| Tab / Shift | Select (cycles menu tabs) |
| P | Mute |
| O | Debug overlay |

Gamepads work (the right face button is A, the bottom one B, as on a Game Boy
or a Switch controller), and on-screen controls appear on touch devices.

A complete walkthrough is in `docs/GUIDE.md`.

## What is in it

- **The land of Thalassia**: 170 overworld screens in nine regions, three towns,
  20 caves and 9 houses, all of it reshaped by the tide.
- **Six dungeons**, each built on a different consequence of the tide, and
  three optional ones — 237 dungeon rooms in all, at Oracle room size, with
  every kind of puzzle proved solvable by its own checker.
- **Our own items**: the Moon Conch, the Tidewright's Anchor, the Brineglass
  Lens, the Kelp-Soled Cleats, the Squall Bellows, the Reefseed, the Dredge
  Line, the Kilnshell, the Ferryman's Coin, the Resonance Rod and the Bottled
  Tide, each with a verb for movement, combat and puzzles (`docs/ITEMS.md`).
- **Six bosses, three minibosses and Nereth**, 23 kinds of enemy graded
  dungeon by dungeon, and 28 Pieces of Heart.
- **Side content**: the Coastwise Chain trade, errands, a race, a dive, the
  bell-buoy echo, the scrimshander's charms, hidden merchants in caves and the
  Parrots' Roost, whose birds tell you what you have left to find.
- Seasons' own sound engine playing both cartridges' music and effects, and
  our tracks compiled for it.

## How it is proved

```sh
node tools/check-playthrough.mjs   # a new game played to THE END in the real engine
node tools/test.mjs                # everything else that boots the game
node tools/validate.mjs            # every room, tile and sprite, no browser
```

Beside those, 71 `tools/check-*.mjs` checkers each prove one part of the
game — every dungeon finishable in any order of spending keys, every puzzle
solvable and impossible to get trapped in, every chest reachable, every line
of dialogue written, every generated art file exactly what its ripper emits.
`CLAUDE.md` lists what each one proves. Version 1.0 shipped with every one of
them green and the playthrough finishing without dying.

## Project layout

```
src/core/     screen, input, audio (the Game Boy's own sound engine)
src/gfx/      art pipeline, palettes, bitmap font
src/world/    tile registry with tide variants, rooms, maps
src/game/     player, enemies, bosses, items, objects, HUD, menus, cutscenes
src/data/     all content: tiles, sprites, maps, dungeons, enemies, story, music
tools/        rippers, checkers, the playthrough robot, screenshot tools
assets/       the cartridges' graphics, tables and sound data, with credits
docs/         GUIDE.md (walkthrough), GAME-PLAN.md, ITEMS.md, ART-DIRECTION.md,
              NEXT-SESSION.md and HANDOFF.md (project history)
```

Content is data, not code. `src/data/index.js` installs every pack into the
engine registries, and both the game and the offline checkers go through it,
so whatever validates is exactly what the game loads. See `CHANGELOG.md` for
what 1.0 is.

## A note on names and art

This is a private fan project. It uses the Oracles' names directly (Link,
Zelda, Farore, the Maku Tree, Rupees, Octoroks), and its sprites and terrain are
extracted from *Oracle of Ages* and *Oracle of Seasons* — the cartridges'
own graphics and tables via oracles-disasm, and rips via spriters-resource.com — which is the point rather than a shortcut: fidelity to
how those games look and move is goal one, and an extraction is exact where a
hand-drawing drifts. The engine, the tide mechanic, the land of Thalassia, its
items, bosses and music are original.

Every extraction lands in a generated file whose header names its sheet and its
ripper, and `tools/rip-*.py` regenerate them from `assets/`
(`node tools/check-rippers.mjs` proves they do, byte for byte). See `docs/ART-DIRECTION.md`.
