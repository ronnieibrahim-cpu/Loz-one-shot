# Oracle of Tides

## How to talk to the person running these sessions

Explain things in plain, everyday language. No code terms, no jargon, no
file names or function names in chat replies unless they're asked for.
Describe what changed in the game and what it means for them to see or do
— the way you'd explain it to a friend who doesn't program — not how it
was built. Save the technical detail for the code, the commit messages,
and the docs in this repo, where it belongs; it does not belong in the
chat reply. If a chat reply would otherwise read like an engineering
report, rewrite it before sending.

A personal, unpublished GBC-style Zelda. Two goals, in order:

1. **It must look and feel like Oracle of Seasons / Ages.** Fidelity is the
   product. Aim for the closeness of a ROM hack: a screen of this game should
   be hard to tell from a screen of the originals until you notice that the
   items, dungeons, terrain and enemies on it are ones the originals never had.
   A feature that works but feels wrong is a regression, and so is art that
   reads as someone's impression of the source rather than the source.
2. **Its design must be original.** Mechanics, items, dungeons and story are
   ours. Only the genre grammar is borrowed.

These are not in tension as often as they look. Goal 1 governs the *surface* —
sprites, tiles, timing, motion — and there the answer is almost always to take
what the source games already drew. Goal 2 governs *what the game is about*,
and there nothing is borrowed. Where they do conflict, fidelity wins; we are
not being different for its own sake.

**Goal 2 is about design, not branding.** This is an openly-labelled personal
fan game: it stars Link, it is built on sprite sheets ripped from the
cartridges, and the title screen says THE LEGEND OF ZELDA — ORACLE OF TIDES
in the Oracle series' own layout, with the Moon Conch set as its marquee item
the way the source cards set the Rod of Seasons and the Rod of Ages. That is
deliberate and it is not a Goal 2 violation. **Do not "fix" it.** A session
once stripped the series line from the title screen reading Goal 2 as a rule
about names; it is a rule about *mechanics, items, dungeons and story*, and
those stay ours.

---

## Hard rules

**Never call `Math.random()` in `src/`.** All randomness comes from
`src/core/rng.js` — one global stream seeded from the save, plus a per-room
derived stream so a room replays identically. `tools/test.mjs` greps for
violations and fails.

**Every timing and speed constant lives in `src/data/feel.js`.** No
module-level `const WALK_SPEED = …` anywhere else. Each export carries a unit
and a provenance comment: `measured`, `derived`, or `guessed`. Never silently
upgrade a `guessed` to `measured` — that word means someone actually
frame-stepped a reference and wrote down the number.

**Positions are 8.8 fixed-point.** An integer subpixel accumulator plus a
derived integer pixel position. Rendering reads the integer. Do not reintroduce
float positions; do not use `| 0` to floor a coordinate (it truncates toward
zero and misrounds across x=0, which happens on every room transition).

**A diagonal is the same speed as a straight line.** Seasons splits Link's
speed across both axes when two directions are held (`DIAGONAL_FACTOR`,
measured from the frame-exact footage at S147). This rule used to say the
opposite — "diagonal is faster, a signature of the source games" — and nobody
had looked; the footage settled it, and the human chose the footage.
**Link walks at 1 px/f** (SPEED_100, Seasons' own speed table, S164 at the
human's word): the TAS in assets/footage/ moves him at the Pegasus-Seed
1.5, so it is not the reference for his walk.

**A checker may never define its own collision, passability or push logic; it
calls the engine's.** `Room.solidAt`/`tileDefSolid` (src/world/room.js,
src/world/tileset.js) and `canOccupy`/`moveEntity` (src/game/entity.js) are the
only place a "can something stand here" formula may live. `tools/lib/
collision.mjs` is the one shim allowed to know which raw tile flags mean
"solid" — it composes the engine's own functions with an explicit `avoid` flag
mask or `caps` object, the same way `canOccupy` already composes `solidAt`
with an enemy's `avoidFlags`, and every other tool imports it (or, inside a
Playwright page, calls `canOccupy`/`room.solidAt` live) rather than
re-deriving the rule. `tools/test.mjs` fails if a tool combines three or more
collision-shaped flags in a bitwise mask outside that file. This is not a
style preference: 550 assertions were once green while no block in the game
could actually be pushed, because `solve-switches.mjs` and
`walk-dungeons.mjs` each modelled movement with a private copy of the rule
instead of asking the engine, and a private model does not fail when the real
rule changes under it — it just quietly starts being wrong.

**If a sheet has it, extract it.** Fidelity to the source games is the whole
product, and extraction is the only way to get it exactly — it is reproducible,
free of drift, and it cannot slowly wander into someone's own style the way
hand-drawing does. Do not redraw by hand something `assets/sheets/` already
provides. `docs/ART-DIRECTION.md` is the authority; `docs/briefs/AGENTS.md`
section J is the workflow.

**Oracle of Ages is a full reference too, assets and all (the human, S160
and again S162).** Everything above that says "Seasons" or "the sheets" means
BOTH cartridges: Ages' tilesets, sprites, sound effects, music, room layouts
and footage are as usable a source and as valid a fidelity reference as
Seasons'. The Sunken Palace (S161) is built from Ages' Mermaid's Cave;
`rip-objects.py`'s `Tileset(('ages', n))` and `rip-dungeon-themes.py`'s
`ages:NN` read Ages' data from `assets/objects/oracles-disasm/ages/`, and
oracles-disasm (github.com/Stewmath/oracles-disasm) holds the rest of Ages
alongside Seasons. When the two disagree, pick whichever fits the place
better and say which.

**This stands for ALL future work, not one dungeon (the human, S231).**
Every session may read Ages' CODE as well as its art — `ages.s`,
`object_code/ages/`, `code/` and `scripts/ages/` in oracles-disasm, and the
`.ifdef ROM_AGES` side of every shared file — and may rip anything Ages has
(tilesets, sprites, sound effects, music, room layouts, enemy and object
behaviour) into the game by the same rules as Seasons: through a ripper, into
a generated file, with the credit kept. A look-through against "the
originals" means both cartridges; when Seasons has no answer, look in Ages
before drawing or guessing anything.

**If no sheet has it, draw it to match.** Everything original to this game —
the bosses, Nereth, the Essence orb, the tide valve, the Moon Conch, the
tide-variant terrain — has to be indistinguishable in register from the
extracted art next to it on screen. A screen mixing an extracted Octorok and a
hand-drawn boss must not betray which is which.

**Extraction lands in a generated file. Never hand-edit one.** Add the frame to
the ripper's coordinate map and re-emit, so the next regeneration does not
silently throw your edit away. Every generated module records its sheet and its
ripper credit in the header. The current set:

| Generated file | Tool |
|---|---|
| `src/data/sprites-player.js` | `tools/rip-link.py` (the Ages sheet, plus — since S173 — the swing's two bodies and the sword's eight pictures from Seasons' own graphics in `assets/link/`; since S241 his side-view swim, LINK_ANIM_MODE_SWIM_2D) |
| `src/data/sprites-npcs.js` | `tools/rip-npcs.py` (Farore from Seasons' own graphics in `assets/npcs/`, S168; since S214 Seasons' walking townsfolk for the credits' scenes, the same way; since S256 the standing townsfolk, the Parrots' Roost's four INTERAC_BIRDs and the business scrub, INTERAC_BUSINESS_SCRUB) |
| `src/data/sprites-races.js` | `tools/rip-races.py` |
| `src/data/sprites-enemies.js` | `tools/rip-enemies.py` |
| `src/data/sprites-hud.js` | `tools/rip-hud.py` |
| `src/data/tiles-terrain.js` | `tools/rip-terrain.py` |
| `src/data/tiles-dungeon-themes.js` | `tools/rip-dungeon-themes.py` (since S241 also Seasons' side-view kit, layout $32, in each dungeon's side-view colours — `svBog*`, and since S243 the Dancing Dragon's `svCis*` with its wall lamp — and Ages' coral sprig for the Reefseed pillar; since S256 each dungeon's carpet, `dFloor*Deco`, laid as `:`, and the caves' bush, `cvBush`, which a business scrub wears) |
| `src/data/tiles-cliffs.js` | `tools/rip-cliffs.py` (S258: the overworld's cliff walls and lips with their ends and corners, the shoreline, the cave mouth and the hollow tree, from Seasons' own tilesets; Ages' palettes for the grey regions. `src/world/cliffs.js` chooses the pieces) |
| `src/data/tiles-dungeon-dress.js` | `tools/rip-dungeon-dress.py` (S258: each dungeon's entrance mat, lit doorway and pillars, and the wall torches with their flame, from its own source tileset. `src/world/dressing.js` lays them) |
| `src/data/tiles-maku.js` | `tools/rip-maku.py` |
| `src/data/screens-seasons.js` | `tools/rip-screens.py` (title sheet + the file select cut from the footage by `tools/grab-footage-frames.py`) |
| `src/data/sprites-keys.js` | `tools/rip-keys.py` (the six dungeon keys, from the Oracles' key-item graphics in `assets/keys/`) |
| `src/data/sprites-treasures.js` | `tools/rip-treasures.py` (the rupees, hearts, healing fairy (S230, ITEM_DROP_FAIRY, replacing a fan sheet's and `rip-fairies.py`), Piece of Heart, Heart Container, keys, bomb drop and dungeon map as Seasons draws them in the world, from its own graphics and tables in `assets/treasures/`; since S212 the Abyssal Keep's slate, Ages' TREASURE_OBJECT_SLATE_00, from Ages' own tables in `assets/treasures/oracles-disasm/ages/`) |
| `src/data/sprites-effects.js` | `tools/rip-effects.py` (the puff things vanish in, the puff an enemy dies in and the bomb's blast, from Seasons' common sprites and its INTERAC_PUFF, PART_ENEMY_DESTROYED and ITEM_BOMB tables in `assets/effects/`, S165; since S183 the Cliffside Cistern's floats, INTERAC_MOVING_PLATFORM from spr_dungeon_sprites; since S185 the fall into a hole, INTERAC_FALLDOWNHOLE; and since S189 the Abyssal Keep's ice chunk, INTERAC_D8_GRABBABLE_ICE from spr_pedestal_ice; since S211 the eye statue's eyeball, INTERAC_STATUE_EYEBALL, with the pixel it moves to look, EYEBALL_LOOK; since S217 the leaves, splash, shards and clink; since S218 the dust, INTERAC_FALLDOWNHOLE's puff, and the twinkle, INTERAC_SPARKLE from spr_triforce_sparkle; since S243 the side-view float, INTERAC_MOVING_SIDESCROLL_PLATFORM) |
| `src/data/sprites-hud-tiles.js` | `tools/rip-hud-tiles.py` (the status bar's own bold digits, its "L-" and "x", and the dungeon key that replaces the rupee, from Seasons' gfx_hud and gfx_key_orechunk in `assets/hud/`, S167) |
| `src/data/sprites-objects.js` | `tools/rip-objects.py` (chests, the sign, torches and their flame, and each dungeon's own push block and floor button, read out of Seasons' tilesets, layouts, palettes and animation tables in `assets/objects/`; since S208 the Shrine's mirror statue, the armos statue metatile $25 in the Ancient Ruins' tileset; since S209 the Keep's ice block, TILEINDEX_PUSHABLE_ICE_BLOCK $2f in the Sword & Shield Maze's ice half; since S211 the eye statue, TILEINDEX_EYE_STATUE $ee in the Explorer's Crypt's) |
| `src/data/sprites-cube.js` | `tools/rip-cube.py` (Ages' rolling colour cube: its sprite tiles, OAM frames, the 30 rest-and-roll animations, which roll a push plays and each orientation's top colour, from Ages' own graphics, tables and coloredCube.s in `assets/cube/`, S207) |
| `src/data/sprites-bosses-seasons.js` | `tools/rip-bosses.py` (the cartridge's own boss graphics, frame layouts and palettes, from `assets/bosses/oracles-disasm/`) |
| `src/data/screens-intro.js` | `tools/rip-intro.py` (the opening's pictures: the sea and sky behind Seasons' linked ending, its ship and gull (INTERAC_LINK_SHIP) and its lightning (PART_LIGHTNING), from Seasons' own graphics and tables in `assets/intro/` and `assets/effects/`, S168) |
| `src/data/screens-save.js` | `tools/rip-save.py` (Seasons' save screen — CONTINUE, SAVE & CONT., SAVE & QUIT — and the same screen as its GAME OVER, with the acorn cursor, from Seasons' own graphics, maps and palettes in `assets/save/`, S169) |
| `src/data/screens-menu.js` | `tools/rip-menu.py` (Seasons' three inventory pages — items, treasures and ring box, Essences/heart pieces/SAVE — with the block that fills an empty part, the page's digits, the heart's quarters and the submenu arrow, from Seasons' own graphics, maps and palettes in `assets/menu/`, S176) |
| `src/data/screens-map.js` | `tools/rip-map.py` (Seasons' overworld and dungeon map screens — the sky and Ages' open sea round the grid, the cursor, Link's arrow, the corner popup and its pictures, the dungeon map's frame, rooms, floor list and sprites — and the dungeon name box with letters cut off both cartridges' boxes, from `assets/map/`, S177; K and V drawn to match in `src/data/sprites-map-drawn.js`) |
| `src/data/screens-ending.js` | `tools/rip-ending.py` (Seasons' credits sky, its outlined credits lettering in its two inks, and its THE END sunset, from Seasons' own graphics, maps and palettes in `assets/ending/`, S213; the digits it lacks drawn to match in `src/data/sprites-credits-drawn.js`) |
| `src/data/music-seasons.js` | `tools/rip-music.py` (Seasons' own channel scripts and, since S163, both cartridges' sound effects with their channel priorities (S211: Ages' SND_DOORCLOSE for the held bridge's planks; S247: the mini-game theme, mus/minigame.s; S253: the indoor and Maku Tree themes), from oracles-disasm copied into `assets/music/`; played by `src/core/gbsound.js`) |

This cuts both ways: **removing** an extracted icon means removing its entry
from the ripper's coordinate map and re-emitting, not deleting lines from the
output. `pip install pillow` first, and run the ripper once before you change
anything to confirm it reproduces byte-identically. **`node tools/check-rippers.mjs` now proves that for all eleven**, by re-running each one and comparing — which catches a hand-edit AND a ripper that has quietly stopped being deterministic, the second being the one that does not look like a mistake.

**This binds the art, not the design.** Goal 2 is unchanged and is not
negotiable by this rule: mechanics, items, dungeons and story are ours. We
borrow how the source games *look and move*, never what they are about.

**Keep the ripper credits** in `assets/sheets/README.md` and in every generated
file's header. They name the people who pulled this art off the cartridge, and
they are also how a future session finds which sheet a tile came from.

---

## Traps that have already cost a session each

- **A solid tile can strand a room and still pass validation.** Anything
  carrying `F.SOLID` — new terrain, a misplaced ledge — can sever a room's
  connectivity while rendering fine and validating clean. Run
  `node tools/walk-dungeons.mjs` and `node tools/check-overworld.mjs` after any
  tile placement, not at the end of a batch.
- **A ledge is solid from three sides.** A ledge run dropped across a corridor
  makes rooms unreachable. Use `node tools/find-ledges.mjs` to pick placements;
  do not place by eye.
- **A ledge only belongs where the source games would actually draw one: the
  edge of a real elevation change** — a cliff, a terrace, a raised bank, a
  dais — never sitting alone in the middle of flat, open ground with plain
  walkable tiles on every side. Oracle of Seasons/Ages never place a one-way
  drop with nothing above it to drop FROM and nothing below it to land INTO;
  a lone `_`/`"`/`>`/`<` run stranded in open field reads as broken art, not
  terrain, and is a Goal 1 violation on sight. `node tools/find-ledges.mjs`
  only proves a placement is SAFE (won't sever the room); it says nothing
  about whether the surrounding art gives the ledge a reason to exist — that
  half is a by-eye check against a real screenshot, the same pass region-art
  audits already do room by room. Remove any ledge that fails it; if it was
  load-bearing for connectivity, re-route around it with the actual tool
  rather than leaving mismatched art in place to keep a shortcut open.
- **A checker's flood only knows the movement verbs somebody taught it.**
  `walk-dungeons.mjs` treated a one-way ledge as a wall for the whole life of
  the project, which was harmless until D2 made a ledge the only way into
  anywhere and eight rooms read as stranded in a dungeon that walks fine. If you
  give the player a new way to move, add it to the flood in the same commit.
- **The overworld is 17 screens across since S157, and a save names screens
  by position.** Tidewatch (Horon Village's size, 0,4,7 to 0,8,8) and Sandpiper
  Row (0,12,8 to 0,14,8) grew by whole COLUMNS, because a grid cannot grow in
  two rows only: every row got the new cells. `tools/oneshot/widen-overworld.mjs`
  is how every reference moved; `widenOverworldX` (src/data/overworld.js) is
  how an OLD SAVE moves, and `tools/test.mjs` proves it. A checker that writes
  its own `OW = 12` or its own list of `0,x,y` keys silently goes on checking
  the old map — read `OVERWORLD_W` and the room data. 42 of the new screens were
  laid down as PLACEHOLDERS (`placeholder: true`: each row is its west
  neighbour's edge tile repeated, so every old crossing still crosses and
  nothing new connects) and are to be authored by hand, region by region.
- **Digits 0–9 in a room grid are always tide tiles.** See
  `src/data/legends.js`. Never reuse a digit for anything else.
- **A building is not a tile, and a town screen has one corridor.** The town
  kit's buildings are 3x3 BLOCKS: one legend character drawn as the building's
  footprint, expanded by `Room.expandBlocks`, throwing if the rectangle is not
  exactly the block's size. What no throw catches is that a 10x8 screen holding
  two 3x3 buildings has exactly one row left that crosses it, so ANY object
  three tiles wide dropped into that row severs the screen — usually only at
  HIGH, where the tide has already taken the other way round. Four separate
  layouts died of this before `check-towns.mjs` existed, and its flood is
  deliberately ON FOOT: granting swimming hides the failure entirely.
- **Compositing two source tiles into one game tile is authoring, not
  extraction.** It needs an in-game screenshot across several regions before it
  is believed. `tools/preview.mjs` renders one palette and cannot show it.
- **A SOLID ENTITY IS SOLID NOW — this trap is CLOSED, and the note is kept
  because the shape of it recurs.** `canOccupy` reads `Entity.solid`
  (src/game/entity.js), so push blocks, chests, torches and signposts block the
  player, `Player.tryPush` fires on the movement hit, and blocks push. It landed
  in `0b68e6b` ("Push blocks, chests, torches and signposts are solid to the
  player") and `solve-switches.mjs` now reports all nine switch rooms solvable
  by real pushing rather than by a model of one. **D1 is finishable**: its
  Switch Room key can be answered by two blocks on two `hold` switches.
  The cost was exactly as predicted — every replay wanted re-recording — which
  is the reusable part: **a five-line change to the movement path is never a
  five-line change**, because the recorded baselines are downstream of it.
  **THE GAME HAS NOW BEEN PLAYED TO THE END** (S121): `check-playthrough.mjs`
  drives a new game from the title screen to Nereth's death, the sixth Essence
  and the ending. The rule below still stands — every other tool proves a part
  — and it is now backed by a run rather than by an argument.
- **A test that fails intermittently is a real bug, not load flakiness.** If a
  seeded, deterministic run varies, the non-determinism is in initialisation
  order. Find it. Never add a retry.
- **A chest can hand over an item that does not exist, silently.** `giveItem`
  records any id; `itemName` returns the raw id and `itemIcon` falls back to
  `i_unknown`. The chest opens, the jingle plays, the save records it, and the
  player gets nothing. `tools/check-items.mjs` is what catches it.
- **A tiledef field the registrar does not name is discarded.** `registerTiles`
  copies field by field rather than spreading, so `liftLevel` sat in the data
  and `liftTile` read it and the two never met — for the whole life of the
  project. Adding a tiledef field means adding it in `src/world/tileset.js` too.
- **Animated tiles are not in the room's render cache.** Water, lava and
  torches are pushed to `animCells` and drawn separately, so sampling
  `room.render()` alone reads them as transparent. Composite `render` +
  `drawAnim` + `drawOver` the way `drawScene` does, and hash a whole 16x16 tile
  rather than one pixel — shallow and deep reef water share their colour at the
  tile's centre.
- **Rebuilding an options object field by field drops what you forget.**
  `addOverride` did exactly that and silently discarded the tag the Anchor used
  to find its own override. Everything worked except the one thing.
- **Dungeons are being rebuilt at Oracle room size, and a room's size is
  the MAP's.** A map with `cell: [15, 11]` has 15x11 rooms with a wall ring
  drawn by position (`Room.ringArt`), a scrolling camera, and key doors that
  are one door seen from two rooms (`Game.openDoorAt`). `cellTiles(map)`
  (src/world/room.js) is the only place the size lives: six tools once
  computed `sw * 10` and silently stopped at column ten. D1 is rebuilt (S137);
  the recipe for the next one is in `docs/NEXT-SESSION.md` S137.
- **A counted item used to arrive with an empty pouch.** The rule that a
  Reefseed, a bomb or a bottle comes with something in it lived inside
  `Game.openChest` and nowhere else, so every other way of granting one — a
  giver, a cutscene, a harness — produced a working inventory entry attached to
  zero ammunition, and the B button denied for ever. It now lives in
  `progress.giveItem`, with the grant. If you add a counted item, put its
  capacity there.

---

## Verification — what proves what

| Command | Proves |
|---|---|
| `node tools/validate.mjs` | Room grids are well-formed; and (S240) every tile draws the picture its tiledef names — a tile NAMED like an art draws that art whatever its `art` says, so a repoint used to change nothing on screen and pass |
| `node tools/walk-dungeons.mjs` | Every dungeon is completable; no room is stranded |
| `node tools/check-overworld.mjs` | Region gates seal and open correctly |
| `node tools/check-scenery.mjs` | The scenery that is a picture and nothing else, and the people who watch Link (S258). Cliffs, shores, dungeon mats and wall torches are drawn over the tiles by `src/world/cliffs.js` and `src/world/dressing.js`, and no tile names them, so `validate` cannot see a missing piece. In the real engine: every room at every sea draws with no missing art; the mat lies inside every dungeon's way in and nowhere else; torches hang in exactly the dungeons whose source hangs them, on plain ring wall only, flicker, and are the same at every sea; and somebody standing still faces Link inside `NPC_WATCH_DISTANCE` and turns no oftener than `NPC_TURN_HOLD` (npcFaceLinkAndAnimate) |
| `node tools/check-strands.mjs` | No room has quietly lost part of its own floor. `check-overworld` floods tile by tile but keys `reached` on the ROOM, so a screen reduced to a four-tile doorway is indistinguishable from one you can walk all of — the tree-crown fix severed The Gyre's whole southern lobe and Drowned Hollow's north doorway, fifteen cells and the corridor between them, with EVERY tool in this table green, `replay` to the pixel and `check-playthrough` included. The lost cells held the sign that teaches the Cleats, and swimming IS the Cleats. This floods on foot with all four gates held open (terrain, not gates), groups the unreached foot-passable cells into regions ACROSS SEAMS — group per-room and a severed corridor reads as two innocent pockets — and diffs `tools/strands-baseline.json`. A baseline, not a zero-assertion: water is legitimately unwalkable and 14 one-cell root pockets inside border treelines are correct. A region that grows or appears with more than one cell fails |
| `node tools/check-keys.mjs` | No order of spending small keys strands the player (S256). Every other dungeon tool floods with the whole dungeon's key supply in hand from the start, which proves a dungeon CAN be finished and is blind to the classic Zelda soft-lock: a key spent on a door that leads to nothing needed while the key the way on wanted lies behind another locked door. This searches the choices with the same flood (`openOnly`: exactly the doors chosen open, the boss door once a Boss Key room is stood in): from each set of opened doors, the keys held are the key sources in rooms stood in less the doors opened, and every locked door stood beside is a branch while one is spare. A state with no key to spare, locked doors shut and the boss room unreached fails. Every dungeon and optional dungeon; up to 28 choice states each. Goes red when one D5 key is removed |
| `node tools/check-dungeon-strands.mjs` | The dungeon equivalent of `check-strands.mjs` above: `walk-dungeons.mjs` has the SAME room-keyed blind spot by construction — its flood walks cell by cell internally but the assertion it reports is "every ROOM reached", so a room reduced to a four-tile doorway would read as fully walkable there too. Shares its flood with `walk-dungeons.mjs` (`tools/lib/dungeon-flood.mjs`) rather than re-deriving which movement verbs each dungeon has been handed by that point — every locked door counted against the dungeon's own key supply, the boss door against its Boss Key, every ledge, every puzzle/wheel/snarl door, the Cleats' swim from D3 on, the Dredge Line's mooring from D6 on — so the two tools cannot silently diverge. Groups unreached floor cells into regions ACROSS ROOM SEAMS AND WARPS and diffs `tools/dungeon-strands-baseline.json`. A baseline, not a zero-assertion: on its first run it found 9 regions, 12 cells, all legitimate — single-tile pockets boxed in by a pot or a wall corner, and one 4-cell floor strip in the Abyssal Keep's Colonnade of the Drowned sealed behind a `dGrate` only the Coastwise Chain's Resonance Rod retracts, a verb this flood does not model (`check-trade.mjs` is what proves that crossing). A region that grows or appears with more than one cell fails |
| `node tools/check-kiln.mjs` | The Salt Pan's lower vault — "fire the sea puts out" (S160). Every room declaring `kilnRoom` is DAMP (the Kilnshell will not strike there, and a dry room of the same dungeon does), nothing beside its target can be walked to at any sea (unless the claim says `reach`), and a lit shell THROWN from the stated tile lights or burns the target at exactly the stated sea levels — driven in the real engine, the shell's own arc, deep water putting it out in the air. Since S182 also `descend` claims (the Bogwater Sanctum's Reliquary): the room is reached by nothing but the hole above it, a lit shell carried in at LOW falls with Link (he lets go, as in Seasons) and lands lit, none gets down at MID or HIGH, one thrown into the hole goes down, and set beside each torch in turn the puzzle pays out the Boss Key |
| `node tools/check-coin.mjs` | The Gullwind Eyrie — "the tide change is how you move" (S160). Every crossing a room declares with `coinRoom`: the landing cannot be walked to from the throw (with everything the dungeon's `index` says the player owns, swim included), and in the real engine the Ferryman's Coin thrown from the stated tile rests on the landing and brings Link there one conch step later, unhurt, at exactly the stated seas — the High Water Wall only at HIGH, over a wall the sea covers. A map with a crossing must declare `dungeon.coin`, which is what teaches the dungeon flood the verb |
| `node tools/check-whirlpool.mjs` | The Sunken Palace — "the sea's height decides which floor you're on" (S161). Finds EVERY whirlpool cell in the world (a tile carrying `F.WHIRL` at some sea) rather than trusting a declaration, and proves each is a whirlpool only at HIGH, has a room directly beneath it, and in the real engine takes Link down at HIGH to the same cell one floor below, unhurt and standing, and does NOT at LOW or MID. Then every `whirlRoom: { lands }` claim — a cell of the room beneath that only its whirlpools reach — against the dungeon flood run with and without whirlpools (`floodDungeon(map, { whirl: false })`). The flood learned the verb in the same commit |
| `node tools/check-shafts.mjs` | The Bogwater Sanctum — "the bog is a sieve over a cellar" (S181). Finds EVERY drop hole (`F.DROP`) and cracked floor in the world rather than trusting a declaration, and proves each shaft is an open hole at LOW only and flooded at MID and HIGH, has a room directly beneath it with a landing at some sea (or is a declared `decoy` over a pit), and in the real engine: walked into at LOW it drops Link to the same cell one floor down, unhurt and standing — or, over no landing, is a pit fall upstairs — and at MID without the Cleats it does not; sunk with the Cleats, he goes down a flooded one. Every `shaftRoom: { lands }` claim against the dungeon flood with and without that room's drops (`floodDungeon(map, { dropSkip })`); the Sluice Cell's `anchor` claim (no landing at LOW, at MID or at HIGH alone; the Anchor at LOW then MID lands); and every crack holds a walker and a stander one frame short, and gives way at `CRACK_BREAK_FRAMES`, for good. The flood learned both verbs in the same commit, and that a puzzle door only opens once the flood has stood in its puzzle's room |
| `node tools/check-floats.mjs` | The Cliffside Cistern's floats — Seasons' moving platforms that run only while their race runs (S183). Finds EVERY float in the world and proves its race is still at LOW and running at MID and HIGH, and in the real engine that it does not move at LOW, runs at MID, carries a rider without dropping him, and holds still while the conch sounds (the cartridge's wLinkPlayingInstrument rule). Then every `floatRoom` claim: nothing in the room but the float joins `board` to `stop`; a `station` stop is one the float waits at and a rider gets off there at MID; a `brake: L` stop is one it never waits at (its script simulated for two cycles), and in the engine a rider pumping the Bellows at its race stops it there and steps off at sea L and at no other sea it runs at. The dungeon flood learned floats in the same commit (`opts.float: false` floods without them) |
| `node tools/check-holes.mjs` | Things that go over a hole go DOWN it, as Seasons draws it (S185): INTERAC_FALLDOWNHOLE, the ball that shrinks in three pictures held 8, 12, 12 frames while it slides to the hole's middle at SPEED_60, with SND_FALLINHOLE. In the real engine: a thrown pot that LANDS on a hole goes down it (no shatter, no drop) and one landing on floor still breaks; a push block pushed onto one goes down it; an enemy KNOCKED onto one is harmless and unhittable at once, pulled half a pixel every 8 frames for at most 60, then goes down — counted as beaten, no kill puff, no drop; a dropped rupee that comes down on one goes down it and a key does not; and enemies left to walk about ringed by holes never walk into one. Since S250 also that a fall puts Link back on the tile he stepped in from, at every hole beside floor in every dungeon, cave and house at every sea (it used to set him on the floor nearest the HOLE, which could be a nook that hole walls off: trapped for good). 21 assertions |
| `node tools/check-belts.mjs` | The Drowned Wood Shrine's belts (S186), the Ancient Ruins' own conveyors. Finds EVERY belt tile in the world and proves it runs at exactly its bough's seas (a high bough's at LOW and MID, a low bough's at LOW) and is still water at the others; in the real engine that Link standing on one is carried BELT_SPEED a frame and not when it is drowned, that walking against one he still makes headway (so a belt never gates Link, only what cannot walk), that one carries him into its knot-hole and down to the room beneath unhurt, and that it carries an enemy down the same hole; and every `beltRoom.seed` claim: a seed thrown from the stated place comes up on the plate at LOW and at MID, grows where it fell at HIGH, and comes up short from one tile nearer the belt's start |
| `node tools/check-canopy.mjs` | The Canopy plants the Shrine (S186). Every knot-hole has a room beneath it; every `dropRoom` plate is reached by no foot and by NO THROW from its own room — a seed thrown in the real engine from every pixel Link can stand on in line with it, at every sea, because a seed flies two or three tiles depending on where in his tile he stands (a ring of holes two wide was crossed from the lip) — and no foot reaches the knot-hole above it; and from above, at each sea, a seed thrown into the knot-hole grows on the plate below, holds it, pays out, and is still there after a save and a load. Every `beltRoom.plate` is reached by no foot, its belt by no foot, and the plate by no direct throw. And a stake grown the ordinary way is gone when Link leaves the room while one from above stays. Goes red on the S185 mock's two-wide ring. Since S187 (K4, K5) a `dropRoom` may be a list with `seas` and `perch`: from every standing place near the room's knot-holes a seed is thrown and FOLLOWED over belts and crossings, and each knot-hole is reached at exactly its claim's seas (a perch's at none from the floor, at LOW from the stake stood on); then every claim is fed for real and the room below pays out and keeps its stakes after a load |
| `node tools/check-hold.mjs` | The Abyssal Keep's Hold — "what the sea puts down, the line brings up" (S189). Finds EVERY Keep shaft (a tile whose tiledef says `shaft`) and proves each is a hole at LOW and flooded at MID and HIGH on 1F, and a hole until HIGH on 2F (S190: the sea rises a floor at a time), has a room beneath it — by place on the map (`cellBeneath`), as a wide room stands over several — whose cell holds a chunk at every sea and, in the Hold, is marked (the ring, or a plate), and in the real engine: Link walking into a dry one falls as into a pit and stays on his floor (Seasons' rule, the human's S189 choice: only the ice goes through); a chunk over it at every dry sea goes down to the same cell one floor down and at its first wet sea floats and stays; the Dredge Line cast over it at that wet sea from every side Link can stand brings up a chunk lying beneath, and at every dry sea nothing. Holding a chunk, a stair does not take Link (Seasons' checkTileWarps); empty-handed it does. Ice: let go at speed he slides on, held against him he stops sooner, off the ice he stops at once. Every `holdRoom` claim: a `plate` no foot reaches at any sea and — unless the claim's `feeds` say a throw in that room is the way — no chunk thrown from any standing pixel of the room lands on; each `feeds`/`drops` throw puts a chunk on it, which holds it, solves the room's puzzle and is still there after a save and a load; each `hauls` brings a chunk up at its sea and not at any lower one; each `catches` brings home a chunk lying across the shafts. A room may claim several `plates` (the Crossed Shafts' two, S190): each fed with the ones before it held, only the last solving the room. 109 assertions |
| `node tools/check-buoys.mjs` | The bell-buoy echo in Sunken Cove (S201): the Resonance Rod rings every bell in earshot, so the mini-game is where you stand. Every `buoyRoom` claim — each buoy rung ALONE from its stated tile at exactly its stated seas, and from NO standing place at any other sea (walkable there and reachable on foot at some sea, the conch in hand), and the whole bay from its `all` tile at HIGH and from nowhere lower — struck in the real engine; then the game played: each round's tune rung back from the claims' own places wins it, a wrong note sours the round, the first win pays the bigger seed bag (before the Reefseed it waits as a flag), a second pays rupees. 25 assertions |
| `node tools/check-blocks.mjs` | Real block puzzles are puzzles (S204, docs/briefs/PUZZLE-PASS.md). Every room declaring `blockRoom` (blocks that move any number of times, `once: false`) is searched IN THE ENGINE over where every block stands, the sea and, if the claim names one, the Anchor: a move is one push by the block's own `PushBlock.push` and slide (so one pushed onto an open drain goes down it) from a tile Link can reach, with the blocks as walls. Proves it can be solved, that no single sea solves it, that the shortest solution sounds exactly the claim's `seas`, that it takes more pushes than there are blocks, that the solution played back through the room's own puzzle check pays out, and with `anchor` that it cannot be solved without the Anchor. `solve-switches.mjs` skips these rooms: one push per block is what they refuse |
| `node tools/check-tideplates.mjs` | Pick the right one, by the sea (S204, docs/briefs/PUZZLE-PASS.md kind H; the Sunken Hall). Every room declaring `tidePlates` has exactly one plate in wading water at each sea, the one the claim names; in the real engine each plate pressed at its own sea stays down and looses nothing, a plate under deep water cannot be pressed, a plate pressed dry looses the claim's keese and puts every plate back up, the plates pressed in turn pay out, and a wrong press after two right ones does not |
| `node tools/check-toggles.mjs` | The Coral Spire's red and blue blocks (S205, Oracle of Ages' toggle blocks with the conch as the orb: EVERY TIDE CHANGE FLIPS THEM). Every room declaring `toggleRoom`, over (tile, sea, which colour stands, where the Anchor is), the engine's collision at each step: solvable however you walk in; not with the blocks frozen either way; not with the sea held at any one level while they flip; with `anchor`, not with the conch alone, and with every block lowered the conch alone can; and no state you can reach strands you. Every room that places a block claims it. In the engine: the conch swaps every block and flips `progress.toggle`, an `instant` level does not, on a lowered block that would rise the conch is refused, the Lens shows the next tide's blocks, a save and load keep them, and the fewest-press solution played tile by tile arrives and pays out. `--mock spec.json` runs the model on proposed rooms. Shares `tools/lib/toggle-flood.mjs` |
| `node tools/check-flames.mjs` | Torches that burn out, and a rising sea that puts them out (S206, docs/briefs/PUZZLE-PASS.md kind E; the Sunken Vestry and the Silt Vault). Every room declaring `flameRoom` (its torches `burn: true`): each torch can be lit at exactly its claimed seas — the Kilnshell set down, or THROWN lit from every standing pixel on a 6 px grid at each sea in the real engine; not with the sea held at any one level; without `anchor` the conch alone lights them all, with it the conch cannot and one Anchor can; no place strands you; and in the engine a lit torch burns exactly `TORCH_BURN_FRAMES`, the sea rising over it puts it out, under water it cannot be lit, the sea going out does not relight it, a dry one outlives every tide change; the fewest-press solution played at walking pace has every torch burning and pays out; solved, they burn on and come back lit after a load. `--mock spec.json` runs the model on proposed rooms. Shares `tools/lib/flame-flood.mjs` |
| `node tools/check-cube.mjs` | The colour cube (S207, kinds D and G; Ages' coloredCube.s with the sea added: a cube moved onto deep water floats and drifts on without tipping; the Bellows' gust rolls it from afar with the water under the cone a level lower; the Cistern's cracked floor gives way under it into the sea — a hole at LOW and MID, deep water at HIGH). The model's rolls are the cartridge's own table. Every room declaring `cubeRoom: { from, seas, bellows?, cracks? }`, by the model (`tools/lib/cube-flood.mjs`, the engine's collision, tide tiles and cone): solvable walking in at every sea; not at any one sea held; the fewest-press solution sounds exactly `seas`; not if deep water tipped it (floating matters); not without the Bellows / with cracks that never give way, where claimed; no reachable state strands Link. In the engine: the solution played as directives (`cube`, `crack`) puts the cube on its spot and pays out; a crack stood on drops Link down a hole at LOW (hurt) and into the sea at HIGH (unhurt), is not saved and mends when the room is left; the cube set on a crack at LOW goes down and comes back to its start. `--mock spec.json` runs the model on proposed rooms. 35 assertions |
| `node tools/check-statues.mjs` | The mirror statues (S208, kind F; Seasons' Unicorn's Cave armos, unicornsCaveReverseMovingArmos.s, with the sea added: a statue will not step into water, shallow or deep, a hole or a hazard — `STATUE_AVOID`, objects.js `Statue`). Link cannot move one; every block push moves each statue a tile the other way if it can. Every room declaring `statueRoom: { from, seas }` (plates are its puzzle's `blocks`), by the model (`tools/lib/statue-flood.mjs`): solvable walking in at every sea; not at any one sea held; the fewest-press solution sounds exactly `seas`; more pushes than blocks; not with the statues never moving; not if water did not stop them; no reachable state shuts Link in. In the engine: the solution played as walk-and-lean directives puts every statue on its plate and pays out; leaning on a statue moves nothing. `--mock spec.json`. 27 assertions |
| `node tools/check-tidefloor.mjs` | The tide floor (S208, kind C; Ages' red and blue floor with the sea as the thing that turns it): when the conch raises the sea every floor tile it newly covers changes colour, unless a block stands on it (`Game.floodFloor`; tiles `dTile*`, `floorFlip`/`floorColour`). Every room declaring `floorRoom: { from, seas }` with puzzle `floor: true`, by the model (`tools/lib/tidefloor-flood.mjs`): solvable at every sea; not at any one sea held; exactly `seas`; not with the blocks never moved; not if the sea got under a block; no state shuts Link in. In the engine: the solution turns the floor blue and pays out; a tile under a block keeps its colour while the rest turn; a floor left unsolved is back as drawn on re-entry; a load's instant tide turns nothing; solved, it comes back blue. `--mock spec.json`. 29 assertions |
| `node tools/check-iceblocks.mjs` | Seasons' sliding ice block (S209, kind A with ice; pushblock.s state 2, the Sword & Shield Maze's $586): pushed, it slides at `ICE_BLOCK_SPEED` until the square ahead will not take it, and ours meets the sea square by square (objects.js `iceBlockMeets`): a hole takes it down, WADING water catches it in the first square, DEEP water it floats over; the ring stops it, so it never leaves by a door; Link swimming cannot shove it. Every room declaring `iceRoom: { from, seas }` (plates are its puzzle's `blocks`), by the model (`tools/lib/iceblock-flood.mjs`): solvable walking in at every sea; not at any one sea held; the fewest-press solution sounds exactly `seas`; more pushes than blocks; not if the water never caught or took it; not if it moved one square a push; no reachable state shuts Link in. In the engine: the solution played as directives (`['goto', x, y, f, 'skate']` lines Link up on ice from a standstill, `['ice', dir]` shoves) puts every block on its plate and pays out, and a load brings it back solved; one block in a probe room slides at the cartridge's speed, clinks, is caught by a well at LOW and a sluice at MID, floats over deep water, goes down a drain at LOW, comes back with the room, and left in a drain at MID goes down when the sea goes out. `--mock spec.json`. 33 assertions |
| `node tools/check-fords.mjs` | A stake grown INSIDE another puzzle (S210, the last of PUZZLE-PASS step 6): a pillar's other two lives — a wall at MID, deep water at HIGH — used by what is round it. A push block crosses it at LOW only; a mirror statue walks onto it at LOW only; an ice block slides over it at LOW, stops against it at MID, floats over it at HIGH; a thrown seed is caught by it at MID and grows at its foot. Every room declaring `fordRoom: { from, seas, stakes, cut?, cutFrom?, anchor?, without? }`, by the model (`tools/lib/ford-flood.mjs`: the engine's collision, `PushBlock`/`Statue`/`IceBlock` rules and the seed's own flight from several places in the tile): solvable walking in at every sea; not at any one sea held; the fewest-press solution sounds exactly `seas`; not with no stake grown; not under each named what-if (`pillarSoft`: the pillar stops nothing; `noAnchor`); no stray pillar a seed can put near the puzzle saves a press or solves it at one sea; no reachable state shuts Link in. In the engine: the solution played as walk/throw/lean/conch/Anchor directives grows every stake where the model said and pays out (or opens the snarl), and the room is still solved after a load; a probe room proves the four rules above and that a push block left on a drain goes down it when the sea goes out (S210's engine fix) and comes back with the room. `--mock spec.json`, `--fast` (model only), `--engine` (skip the slow clauses). The Root Ford, the Long Ford, the Ferry Pocket, the Seedwarden's Ferry, the Drowned Garden |
| `node tools/check-eyes.mjs` | The eye statues (S211; Seasons' eye puzzle, statueEyeball.s and screenTransitionEyePuzzle, room $59c; the Coral Spire's Eye Hall). A room declaring `eyeRoom: { back, exit, statues, passes: [{ answer, look: [[LOW, MID, HIGH], ...] }] }` loops: every door but `back` brings Link into the same room again, the pass's way on counts, any other door starts over, and the last pass's way on (`exit`) leads on. The eyes stand in wells and turn with the tide. Model: no eye looks at the way on at any sea; at every single sea two doors are still unwatched (one tide never tells); the three seas together watch both wrong doors; every eye turns; three passes or more; every door reaches every door at every sea. Engine: the eyes are what the claim says at each sea and turn with the conch; the walks loop, count, restart and leave as claimed; a save and a load starts the loop over. The robot's `exit` directive counts a loop as through. `--mock spec.json`. 29 assertions |
| `node tools/check-bridges.mjs` | The held bridge (S211; Ages' INTERAC_EXTENDABLE_BRIDGE, extendableBridge.s, room $44c; the Grotto's Tide Gallery). A room declaring `bridgeRoom: { from, target, plate, planks, dir, seas }` has planks over a hole that go down one every BRIDGE_PLANK_FRAMES from the near end while its plate is held and come up from the far end when it is not (`Game.updateBridge`, SND_DOORCLOSE each). Deep water does NOT press it (the Sunken Hall's rule; the human's S211 choice). Model: the far side reachable from `from` at every sea; not with the blocks never moved; not at any one sea; exactly `seas`; no state shuts Link in. Engine: the solution played crosses and opens the chest; entering, the bridge is up; the planks' order and timing both ways; Link on the far plank falls when it comes up; a save and a load puts it up. The dungeon flood counts the planks as a puzzle door (floor once the room is stood in). `--mock spec.json`. 13 assertions |
| `node tools/check-slates.mjs` | The slate slots (S211 model, S212 built: the Abyssal Keep's Stairhead; Ages' INTERAC_SLATE_SLOT, room $58a). A room declaring `slateRoom: { from, opens, dais, floor, stair, slots: [{ at, face, height }] }`: each slot a slot tile, leaned on from open floor reached at every sea, and level with Link (dry low, wading mid, swimming high) at exactly one sea; the slots need more than one sea; the dungeon holds as many slates as slots (`pickup`s of kind `slate`), each on a cell no foot reaches, under a Keep shaft whose side the dungeon flood stands on. In the engine: each slate's shaft cast at LOW brings nothing and at MID brings it up, once; each slot with no slate says it fits, at a wrong sea says why and keeps the slate, at its sea takes it after exactly SLATE_PUSH_FRAMES of leaning; the last sinks the dais and stands the stair, which goes on; a save and a load keeps them; and (S213) the inventory's second page shows the slates in hand, the tablet with an "x" and the count, where Ages keeps TREASURE_SLATE. `--mock spec.json`. 47 assertions |
| `node tools/check-keydrop.mjs` | A key from above (S206, kind G; Seasons' Explorer's Crypt drops its key a floor). Every room declaring `keyDrop: { from, at, flag }`: the room above is directly above, its puzzle sets the flag and its reward `fallKey` is `at`, which is a drop hole there at every sea; below, a Small Key waits on the flag on floor at every sea, reached by the dungeon flood and by nothing but the hole; in the engine the key solved at each sea is seen falling and goes down, nothing upstairs can be taken, the key below counts one and is not there again after a walk out and back or a save and a load |
| `node tools/check-spikes.mjs` | The Cistern's spike pools (S183): every spike tile is a hazard, every spike pool is deep water wherever it is not spikes, and every `spikeRoom` claim's target is reached from its `from` at its `sea` and at no other single sea, spikes counted as walls the way the route planner counts them |
| `node tools/check-sluices.mjs` | The Cistern's Sealed Cistern and its gates (S184). 2F is a floor the conch is not heard on, and each of its three tanks has a sluice gate and a `tank` declaration that the wheel directly above it on 3F (a sill with `drains`) opens for good, after which the tank reads one level under the sea. Proves every gate is drawn in its tank and drained by exactly one wheel directly above it; that every tank, and the Intake's far side, is reached only at the sea the claim names (the dungeon flood floods a sealed floor PER SEA since S184); that with no gate ever opened the flood never reaches the East Tank's stand or past the Float Tank's ledge, and with them it does; and in the real engine that each Loft wheel turns and opens its gate, the tank below then reads one under (the cone adding one more), the West Tank's blocks do not move at HIGH shut and go onto their plates drained, the Float Tank's float is braked at its ledge only drained, and the East Tank's wheel turns and raises the Boss Key only drained |
| `node tools/check-sideview.mjs` | The side-view passages (S242, docs/briefs/SIDE-VIEW.md; the Sounding Way under the Bogwater Sanctum's Bell Cell). A room with `side: true` declares `sideRoom: { entries, reach: [{ name, at, from, seas, onFoot? }] }`. Model (`tools/lib/side-flood.mjs`, the verbs the dungeon flood walks passages with: walk, fall with a cell's drift, ladders, swim with the Cleats, the hop out of the water, drowned without them back to the way in, the conch anywhere): every entry is a ladder dry at every sea under a way out, every way out lands on floor and its stair comes back; each claim is reached with the sea HELD at exactly its seas, and without the Cleats never (or at LOW only, `onFoot`); no state reachable from an entry, Cleats or not, is cut off from every way out. Engine: down each stair at each sea Link arrives on the ladder and holds; the plans play the prize at HIGH only (+100 once, not there after a leave and a return), the east ledge at MID; both ladders come out on floor; without the Cleats the pool and the conch each wash him back to the way in once; and wandering at each sea held never puts him in a cell the model rules out. Since S243 also the Cistern's Float Shaft (d4 1,5,5): a float (`svFloat`, objects.js SideFloat) on its shaft's waterline that carries Link when the sea changes and that nothing swims past — the flood learned RIDE, `dry` claims (held seas without the Cleats) and `conch` claims (reached at no held sea, only by changing it inside); in the engine the alcove prize at LOW only, the ride out at MID with and without the Cleats, the conch from the alcove leaving him under the float, the float level with the gallery at HIGH, the east-to-west ride. And the strider (ours): it stands on the surface at each sea, the conch lifts and drops it, drained out from under it it is gone, it is not there where no water is, it hurts to touch and one cut kills it. 63 assertions |
| `node tools/check-progression.mjs` | The world can be finished IN ORDER — flood the overworld from a new game holding nothing, add exactly what each dungeon grants as its door is reached, and prove every dungeon's door is reachable while its own item is still inside it. The only tool that can see a gate CYCLE; check-overworld drops one gate at a time while holding the others, and a cycle survives every such run |
| `node tools/check-gates.mjs` | Gates hold in-engine with a live player |
| `node tools/solve-switches.mjs` | Every switch puzzle has a solution |
| `node tools/check-anchor.mjs` | A room that claims to need the Tidewright's Anchor cannot be crossed with the conch alone, and can be with one anchor placement — or, for a gate declaring `placements: 2`, cannot be with one and can be with a throw, a recall and a second throw. A gauge door (`anchorGauges`) opens with one placement; since S205 it may list three `marks` (the Drip Vault), and then the iron on any one mark opens nothing and exactly one mark is out of every bite's reach |
| `node tools/check-cleats.mjs` | Every room that claims to need the Cleats' floor mode cannot be reached on foot, cannot be reached on the surface against the current, can be reached on the seafloor, and the crossing fits in one breath |
| `node tools/check-lens.mjs` | Every room that claims to need the Brineglass Lens pins its tide, commits the player one way, cannot be answered at the level it is chosen at, and draws every branch as the same tile there |
| `node tools/check-bellows.mjs` | Every room that claims to need the Squall Bellows has a wheel no hand reaches, drowned at the sea the room is played at, freed by one level of cone and by nothing else, from a place you can only stand while it is still drowned — and a sill declared `after` another is sealed at every sea until that one's door opens |
| `node tools/check-reefseed.mjs` | Every room that claims to need the Reefseed grows its stakes on open water no seed can reach at LOW, opens on a snarl no blade but a stake's reaches, and cannot be sealed shut by a pillar the player grew in the wrong place — and every block that must cross a pillar gets to its plate with the stakes grown at LOW and at no sea without them. Its flood knows the conch goes round HIGH -> LOW, so a player who swims out over a pillar at HIGH is set down standing on it |
| `node tools/check-dredge.mjs` | Every room that claims to need the Dredge Line puts its far side across a pit nothing walks, its mooring in reach of one sea and no other, its cache in a floor that only gives up what the sea is covering, and anything it HAULS on a pillar nobody walks to, reached by one sea's cast and no other's — each closure clause proved twice, once at the line's reach and once at the Coilrope's |
| `node tools/check-trade.mjs` | The Coastwise Chain is one total order with no gap, fork or cycle; every object in it exists and is passed exactly once; every link can be reached with bombs and without the Rod the chain itself pays out — and, in-engine, the whole chain plays end to end and the Rod that comes out of it still retracts the Abyssal Keep's grate |
| `node tools/check-towns.mjs` | Every town screen's ways in and doors all reach each other ON FOOT at all three tide levels, every doorway warps somewhere that warps back, no building is standing on an NPC, and no townsperson is standing on the one tile that severs the screen |
| `node tools/check-motion.mjs` | Ground enemies stay on the 8px lattice; fliers and swimmers stay off it; and every PORTED enemy (a spec declaring `port`, S151 — it walks as its Oracle of Seasons counterpart does, read from the disassembly) is off the lattice, walks and stands, and moves exactly its cartridge speed along one axis on every frame it moves under its own power |
| `node tools/check-placement.mjs` | Nothing is standing inside anything. Builds every room in the real engine and asks `canOccupy` **and** `terrainOk` — the engine's own pair, with no caps passed, so each entity's own nature answers — whether every placed entity can be where the room data put it, at any tide. A sign inside a tree, a trader inside a bush and a boss standing on a one-way ledge were all invisible to every other tool here, because a placed entity spawns, updates and draws identically whether or not there is a rock in the same square. `--json` emits the list with a suggested tile; the suggestion is a legal tile, never a good one. And (S162) that every chest holding a key, Boss Key or chartstone, opened in the real engine, lets its pickup come to rest where `canOccupy` says it can be: a chest pops its prize a tile ABOVE itself, and the Sunken Palace's Boss Key chest stood against a wall, so the key settled inside the wall and the dungeon could not be finished with every other tool green. Since S224 nothing a chest holds pops out (it rises out of the chest, as in Seasons), so that clause asserts none pops and each is given; and, chests opening from the front only (Seasons' checkFacingBottomOfTileAndPressedA), every chest has floor in front of it at some sea; and that floor can be WALKED TO — dungeon chests by the dungeon flood (S239), overworld, cave and house chests by the on-foot screen flood `tools/lib/screen-flood.mjs`, shared with `check-strands` (S240) |
| `node tools/check-ground.mjs` | Nothing is standing on ground its screen does not have. A prop is a transparent tile that NAMES the ground drawn beneath it — `rock` says `grass` — and that name is a property of the tile table, not of the place the tile was put, so a rock dropped on a reef brings a lawn with it and lands as a hard green square. Calls `Room.underGround` (R4) for every prop cell at every tide level and compares the answer's PALETTE against the grounds the screen actually has; `sand` and `sandRipple` are one material and pass, `grass` on a screen of `grassDark` and `mud` does not. 274 cells failed it the day it was written. Also that no room warp sits on a tile a 32x32 object may overhang — a room's `warps` list is a doorway that need not carry `F.WARP`, so `quadMayCover` says yes to it and a canopy would swallow the way in; that a 32x32 object overhangs the SAME cells at every tide, because `quadMayCover` refuses an animated cell and a tide tile is animated at some levels and not others, so 66 cells had the woods growing and shrinking as the conch was sounded; and that no decorative prop stands three in a straight line — sixteen screens laid their rocks out as `oooo`, five of them twice with an `o..o` between, which is a fence in open sand and reads from inside as Link standing on a field of rocks. Gates, ledges and trees are exempt, by flag rather than by name; and that no 32x32 object is cut short by plain ground — a refused quadrant is simply not drawn, so a tree beside a flower bed came out with a dead straight edge down its middle, 146 of 536 tree blocks incomplete; and that no placed OBJECT — a sign, a pickup, a chest — stands inside an overhang, a treeline being two tiles deep on screen and one in the data. People are reported, not asserted: an NPC stands beside the thing it belongs to, and the automatic move put the scrimshander in the middle of the village's only straight route west |
| `node tools/check-items.mjs` | Every item does the verb `docs/ITEMS.md` claims for it, and nothing hands out an item that no longer exists |
| `node tools/check-hearts.mjs` | Every heart piece in the world is counted and reachable by some verb, the six Heart Containers land the cap inside P9's 14-16 window with no piece left over, and every enemy's contact damage still sits on the rung of the damage ladder it was put on |
| `node tools/check-camera.mjs` | The camera is pinned at 0,0 in every room no bigger than the view (181 of 359 at S157), never leaves the room, never moves more than `CAM_MAX_SPEED` in a frame, is always whole-pixel, ignores a player inside the deadzone, and actually follows in the 178 rooms that are bigger than the view |
| `node tools/check-wide-rooms.mjs` | Every multi-screen room fills its authored grid (a short row silently becomes void), fits on its map, owns its cells alone, resolves every covered cell back to itself, is crossable at every internal seam by SOME verb, and never neighbours itself |
| `node tools/check-feel.mjs` | Every constant in `feel.js` has a comment with a unit and a provenance word, and **anything claiming `measured` must name the reference it was frame-stepped from**. `measured` has a specific meaning and inflating it destroys the file permanently |
| `node tools/check-text.mjs` | Every character the game can display has a glyph. `decode` falls back to `GLYPHS['?']`, so a missing glyph is not a gap or a crash — it is a QUESTION MARK that reads as authored punctuation. Six Essence title cards said "I ? the Shallow Bell" for the project's whole life |
| `node tools/shoot-cutscene.mjs` | Photographs each cutscene mid-scene, `--nereth` proves `nerethIntro` actually fires by reaching the throne room, and `--ending` proves claiming the sixth Essence actually chains into `ending` (it did not: nothing in the game ever called `startCutscene('ending')` until S43 wired `Game.claimEssence` to queue it) |
| `node tools/watch-cutscenes.mjs` | Plays all 13 cutscenes END TO END at 60fps, turning each dialogue page after a human reading time rather than instantly, and writes a beat-by-beat timeline (`--strips` adds a filmstrip per scene). Proves no scene hangs, and proves the ONE decidable thing about pacing: no caption is ever gone before its own words can be read. **Pacing itself is not assertable (§4.2)** — this ends with a person watching, and the timeline is what they read first |
| `node tools/check-dialogue.mjs` | Every dialogue id the world asks for is written, and every id written is asked for — `startDialogue` shows an EMPTY BOX on a miss and only warns to a console nobody reads. Also constructs each two-state townsperson and drives the real `NPC.interact` either side of its threshold, so a second line that is wired but unreachable fails |
| `node tools/check-sfx.mjs` | Every sfx name a call site or a data table can reach is actually defined — `Audio.sfx` returns silently on a miss, so a typo or a sound nobody authored is a verb that makes no noise and NOTHING else notices. Six such calls had survived six sessions. Also reports a sound that is defined and played by nothing |
| `node tools/check-music.mjs` | Every track's order references only patterns that exist, no melodic channel holds a note that was never struck, every note (including every note of a '+' arpeggio chord) is inside the Game Boy's real frequency range for its channel, and the noise channel carries only percussion and none of the melodic-only options. Since S164 every one of OUR tracks is compiled to a channel script for the cartridge's engine (`compileForGb`, which is how the game plays it) and gets every check a ripped Seasons script gets — gotos land, notes on the tables, every channel loops in the same length, not silence — and the intro is proved IN THE ENGINE: the loop `loopOf` finds starts exactly where the intro's rows end and lasts exactly as long as `order` |
| `node tools/check-audio-render.mjs` | Every one of OUR tracks still compiles to exactly the cartridge channel script it compiled to when it was last listened to (`tools/audio-render-baseline.json`), so a change to the compiler or to a track is never a silent change to the music. Since S164 our music plays through the Game Boy's own sound engine (`compileForGb` in src/core/audio.js -> src/core/gbsound.js) and the script IS the sound; re-record with `--record` only after listening |
| `node tools/replay.mjs` | Movement and combat are frame-identical to a recorded baseline |
| `node tools/check-build.mjs` | The shipped single-file build boots and plays from a `file://` URL |
| `node tools/check-rippers.mjs` | Every generated module is what its ripper actually emits. CLAUDE.md has always said extraction lands in a generated file and never to hand-edit one — and NOTHING ENFORCED IT: `check-tilesets` verifies exactly one ripper (`rip-dungeon-maps.py`, via its own `--verify`), and the eight that emit the modules the game draws from were on the honour system. Re-runs each and compares byte for byte, which catches two different faults: a generated file edited by hand, whose edit the next regeneration throws away silently; and A RIPPER THAT HAS STOPPED BEING DETERMINISTIC, which is the worse one because nothing about it looks like a mistake — `rip-hud.py`'s own header records that its rip was three pixels unstable across runs before it stopped using ripkit's nearest-colour search, and a checker that only diffed the committed file against itself could never see that. Restores the file from git on a mismatch, so a red run does not also leave a dirty tree, and sweeps `tools/` for a `rip-*.py` its table does not name. SKIPs (exit 2) without Pillow rather than passing. 19 assertions; goes red on a one-character hand-edit to a generated file |
| `node tools/check-exits.mjs` | Every interior can be WALKED OUT OF, driven in the real engine with a real player holding a real direction. **Nothing proved a dungeon could be LEFT.** `walk-dungeons` floods ROOMS and the mouth room is reachable — it is where you arrive; `check-towns` asks the round-trip question of a town and of nothing else; `check-playthrough` walks D1 by a route that already knows the door is at x=4. Every one of them was green while a person stood inside Tidewash Grotto unable to find the way out: the mouth was one 16px `dStairs`, Link's hitbox is 10px, and of a 160px room exactly NINE PIXELS led outside (start x=60/64/68 left; 72/76/80 stopped dead against blank brick), while the room's own north opening is two tiles wide and puts you in the middle. Asserts, per interior — six dungeons, four caves, five houses — that doorway tiles and the `warps` list agree BOTH ways; that walking at the door from its own span AND one tile either side leaves, one tile either side being the reach of `Game.doorwayPull` rather than a fudge factor; that the pull is BOUNDED, so two tiles clear does NOT leave (without this the first claim would pass everywhere and mean nothing); and that the way out lands somewhere standable in a room that comes back. A door in a wall and a door standing in open floor get different claims, because only the first can be missed by alignment. 12 assertions go red with the pull disconnected |
| `node tools/check-sword.mjs` | The sword hits where Oracle of Seasons' sword hits. Its hit area is the cartridge's own (`SWORD_ARC`, `SWING_PHASE_FRAMES` in `feel.js`, read from the oracles-disasm disassembly at S149): live on EVERY frame of the swing, travelling from Link's side through the diagonal to full reach and back, against a 12x12 box on the middle of each ordinary enemy's sprite rather than its walking footprint. Parks Link in the real engine, stands a frozen octorok at 19 places around him, swings once and asserts hit or miss for each — including the misses the cartridge has (behind him, the side the swing ends on). The old box, straight out in front and live only mid-swing, missed 10 of the 12 places the original hits. Since S172 also the SPIN (Link rooted; the blade's own eight 18x18 boxes, `SPIN_ARC`, reaching two tiles where the old square on Link reached one), what the blade CUTS (one tile under one point per frame that asks, `SWORD_CUT_POINTS` — a swing used to mow four tufts), the charged blade FLASHING in Seasons' palette 5 rather than throwing sparkles, the POKE (the held blade pushed into a wall jabs, clinks — hollow off a bombable wall — and restarts the charge; walked into an enemy it lands one hit and is put away) and the spin's double damage. Since S173 also how the swing is DRAWN (the wind-up body then the swing body, the body 3 px forward on full reach, the sword's own picture for each phase behind him where the cartridge stands it, no white arc of ours) and that the poke needs BOTH front corners against the wall. Since S225 also the Noble Sword's BEAM (one on the swing's full-reach frame at full health, 3 px a frame, one at a time, none from the Wooden Sword or a quarter-heart short, and a foe hit for the first sword's damage). Since S174 also the HELD sword (Link in his own walking frames, unable to turn, the sword's own picture at the swing's last phase behind him, keeping its colours when he flashes red) and that a BLOCK shoves only squarely — both corners, the count starting over when he lets go. 87 assertions |
| `node tools/check-seasons-mechanics.mjs` | Seasons' three enemy mechanics, driven in the real engine (S152): a gel that touches Link clings (no sword, movement every other frame, button presses shake it off, then it hops away); a bubble's touch takes the sword for 180 frames; a spiked beetle cannot be hurt right way up, is flipped by Link's raised shield without costing him a hit, can be hurt on its back, and rights itself armoured again. And (S157) a lifted rock THROWN flies Seasons' own arc (`itemWeights` row 0: 1.5 px/f, 27 frames from carry height, about 40 px) both ways and hurts an enemy in its path for Seasons' 3 (`ITEM_BRACELET` damage `$fd`) — before S157 it broke at Link's feet the frame it was thrown. Asserted on the engine's own state. Since S227 the octorok's rock, the moblin's spear and the wizzrobe's shot off a wall, the shield and the sword, and the shield bump; since S228 a shot flying through Link while he flashes (checkLinkVulnerable), the zol and gel taking a blow unshoved (ENEMYDMG_0c), the shield against a pincer shoving Link alone, and the beamos solid and untouchable (ENEMYCOLLISION_00); since S229 the sword darknut's guard (its blade turns a swing from its front round to its sword hand, the swords clash and both are shoved, the spin goes through, the blade hurts to touch, swordEnemies.s / parts/enemySword.s). 53 assertions; the four throw assertions go red on the old throw |
| `node tools/check-credits.mjs` | The staff roll (S213; Seasons' endgameCutscenes.s with our places and names, src/data/credits.js). Every scene is two overworld screens with a row above or below to fill the status bar's strip; every line fits the screen and every character is in the cartridge's lettering or the drawn digits (a missing one is silently not drawn); eight places and eight rolls, only the last scrolling the sky. In the engine: the ending's last beat goes to the credits, every part plays in order and hands over to THE END, the world does not move under it, THE END is the cartridge's sunset, holds against an early button and then A goes to the title, and the run is saved finished. Since S214 eight places, each with its own people (Seasons loads a cast per credits scene): every one of them a sprite the game has, standing where the engine's `canOccupy` lets it at every sea (they keep to dry land), everyone who wanders walks and stays on the screen, the same way twice, and the roll draws nothing from the game's random stream. 97 assertions |
| `node tools/check-lean.mjs` | Signs and the things Link leans on, Seasons' way (S225). Every sign in the world read from below facing up shows its words, and one tried from every other side says "You can't read it from here!" (nextToSignTile, TX_510e); check-placement proves each sign has floor below it. Leaning on a boulder, an unlit torch and a dungeon cracked wall (planted, as no dungeon of ours has one) says Seasons' hint after the lean a block takes and not before, once a screen (showInfoTextForTile, wInformativeTextsShown), and an overworld cracked cliff says nothing, as in Seasons. 15 assertions |
| `node tools/check-torches.mjs` | Something in `src/` actually EMITS the `'fire'` tile action, and no torch-gated key is the only key on its floor — the shape that deadlocked D2 behind a flame nothing could make |
| `node tools/check-bosses.mjs` | Every dungeon's declared boss actually spawns in its declared boss room, and its weak point OPENS at its design tide — so no boss is unkillable by construction, which no model in this table can see because none of them fights anything. Runs in GOD MODE and says so: it measures the fights, it does not yet claim them |
| `node tools/check-respawn.mjs` | A DEATH puts the player back where the source games would put him, and costs him nothing but the hearts. `progress.respawn` was written once by `newProgress` and never again, so every death anywhere in the world — a boss room, a cave on the far rim, the seafloor of D6 — dumped the player outside the Maku Tree in Tidewatch Village with the whole map to walk again. Nothing in the table could see it: every other tool models a PART, none of them dies, and `check-playthrough` asserts that its run never died at all. Asserts in-engine that an overworld seam moves the point and a dungeon, cave or house takes it ONCE on the way in (so dying on D2's floor 1 puts you at D2's mouth, not in the room that killed you), that the point is inside its room and standable per `canOccupy`, that the sea comes back at the level the point was taken at, that items, keys, boss keys, maps, opened doors, opened chests, flags, Essences, rupees and heart containers all survive, and that the run is written to its slot. 16 of its 42 assertions go red with the recording disabled. Also that a death in a REAL BOSS FIGHT lets go of the boss handle (the HUD drew a bar for a ghost), does not mark the dungeon beaten, and leaves the boss standing to be fought again — and that a death takes whatever was ON TOP of the game with it: `respawn` sets `mode = 'play'` unconditionally, and a cutscene, a text box and its queue, a pending fade callback and the item and room banners all used to survive it and land on the room the player was put back in. And — the one thing 60 in-session assertions could not see — that a SAVE carries the point and a LOAD does not move it: `loadGame` enters the saved map with `mapId` unset, so `changedMap` was true and the point was restamped on the room the save was made in, and a player who saved four rooms into a dungeon respawned four rooms into it on every death for the rest of the run. 64 assertions; 6 go red with the teardown removed and 3 with the load guard removed |
| `node tools/check-parrots.mjs` | The Parrots' Roost tells the truth (S256). Four of Seasons' hint birds (INTERAC_BIRD) live in the Palisade Row house, each telling, on every visit, the next thing of its kind Link has not done: GREEN the Pieces of Heart outside the six dungeons, BLUE the errands, RED the Coastwise Chain's next trader, ORANGE how things work. Proves GREEN's list is exactly the world's non-dungeon pieces (scanned, never typed), that each piece counts as taken by the very key the ENGINE writes when it is taken (a placed piece's own save key, a solved room's reward, the Dredge Line's `dredgeTile`), that every flag a parrot reads is one something sets, and in the engine that each parrot goes round its pending lines, drops what is done and says its last line when nothing is left, and that RED names the next trader's place at every stage. 31 assertions |
| `node tools/check-scrubs.mjs` | The business scrubs (S256): Seasons' merchants under a bush in a cave (businessScrub.s; objects.js `Scrub`). From the data: each sells something `SCRUB_STOCK` knows, every line he can say is written, he stands on floor beside floor walked to from the way in, and his solid tile cuts nothing off. In the engine: far off he is only his bush; at \|dx\| + \|dy\| = SCRUB_NOTICE he stays down and one pixel nearer he comes up, eight ways round (objectCheckLinkWithinDistance's diamond); his first picture holds SCRUB_RISE_FRAMES, then he sways, his bush SCRUB_BUSH_UP up; Link gone he ducks SCRUB_SWAY_FRAMES and is a bush; under his bush talking does nothing; Link cannot stand in his tile. Talking, in the cartridge's order: no bag says `need` and asks nothing; No, one Rupee short and a full bag each sell nothing; Yes takes the price, adds `count` up to the bag's size and plays SND_GETSEED; he talks on the game's clock with his bush SCRUB_BUSH_TALK up and sways again when the box closes; the Chandler's Eye's price is the one asked and taken. 65 assertions; goes red with the reach made inclusive (`<=`) or the full-bag check removed |
| `node tools/check-side.mjs` | The side content can be WON (S155). Every prize the side content pays — the secret caves, the errands, the tide-pool race, the salvage dive — is taken in the real engine by the playthrough's own actor directives from a stated world, and most are also REFUSED without the thing they are meant to need (no bomb, wrong tide, no clock left). The robot never plays side content, so this is the only proof the moved heart pieces can still be had. `check-hearts` proves the count. Since S162 it also plays the WHOLE Sunken Palace in one run, door to eel, which is the only proof that dungeon can be finished, since S182 the whole Bogwater Sanctum door to boss (`tools/playthroughs/d3-run.mjs`), and since S184 the whole Cliffside Cistern door to Essence on all three floors (`tools/playthroughs/d4-run.mjs`, cut from the robot's own route); `--dump <name>` prints a scenario as `{setup, steps}` for `film-steps`/`shoot-steps` |
| `node tools/try-room.mjs '<json>'` | Nothing — it asserts nothing. Runs a few route directives in ONE room and prints where they left the player, so a route step can be tried in seconds instead of a full three-minute playthrough |
| `node tools/film-bosses.mjs [outDir] [every]` then `python3 tools/film-bosses.py <outDir>` | Nothing — it asserts nothing. Plays the real playthrough route and FILMS every boss and miniboss fight in it (a PNG every `every` frames while one is alive), then turns each into a real-speed GIF and a twelve-frame strip. Also prints how far each boss's drawn art ran past the top of the play area — with the camera scrolled, and with the camera as high as it goes — which a hitbox check cannot see because the art is taller than the hitbox. S153: every boss had been approved from stills |
| `node tools/shoot-dungeon.mjs <mapId> <out.png> [--floor=0] [--tide=1] [--scale=2]` | Nothing — it asserts nothing. Every room of one dungeon floor drawn whole, in the real engine, laid out as the map lays it out: how S160 showed the human each optional dungeon |
| `node tools/shoot-mock.mjs <spec.json> <outDir>` | Nothing — it asserts nothing. Draws PROPOSED rooms (15x11 grids in a spec) in the real engine at a stated sea, optionally with an Anchor held, before the dungeon itself is touched: how S180 showed the human D3's two-floor mock (`docs/briefs/d3-mock/`) |
| `node tools/shoot-region.mjs <x0> <y0> <x1> <y1> <out.png> [tide] [scale]` | Nothing — it asserts nothing. Stitches a rectangle of overworld screens into one picture (no HUD, no banners), the way the source games' map sheets show a town: how S157 put Tidewatch beside Horon Village for the human |
| `node tools/render-sfx.mjs <outDir> [name ...]` | Nothing — it asserts nothing. Renders sound effects to WAVs through the game's own audio engine (synthesized or the cartridge's own alike): how S163 put every old sound beside the cartridge sound replacing it |
| `node tools/render-track.mjs <track> <out.wav> [loops]` | Nothing — it asserts nothing. Renders any music track (Seasons' own or ours) to a WAV exactly as the game plays it, through the cartridge's engine, in plain Node, so a person can LISTEN to it: a music change is judged by ear, and the human cannot run the game from a chat. S158 wrote it for the two town themes |
| `node tools/shoot-steps.mjs '<json>' <prefix>` | Nothing — it asserts nothing. `try-room`'s setup and directives, but it writes a 3x screenshot when each step named in `shots` finishes: how the side content was photographed for the human |
| `node tools/film-steps.mjs '<json or file>' <outDir> [every]` | Nothing — it asserts nothing. `shoot-steps`' directives, but a PNG every `every` frames for the whole run plus `frames.json` (step, room, tide per frame), for cutting a clip with ffmpeg: how S162 filmed the three optional dungeons for the human |
| `node tools/route-prefix.mjs <from> [<to>]` | Nothing — it asserts nothing. Plays the REAL route from a new game up to directive `<to>` in a few seconds (the run is ~90k frames to D4 and headless is fast), prints the trace from `<from>`, and with `HITS=<map>` every hit taken there. The real RNG history, which `try-room`'s stated setup cannot give; S140 re-routed all of D4 with it |
| `node tools/check-playthrough.mjs` | **THE GAME CAN BE FINISHED.** A new game, driven in the real engine with no items granted, no warps and no flags set from outside, plays from the title screen to the ending: all six dungeons in order, every Small Key earned and spent, the Coastwise Chain walked, six bosses and three minibosses beaten in real combat, Nereth killed and the sixth Essence claimed. S121. It is also the only tool that FIGHTS anything, which is how it found that the Brinehulk was declared as a full boss and was handing out the sixth Essence two rooms short of the throne room — the last dungeon could be finished without ever meeting the King, with every other tool in this table green |
| `node tools/check-drift.mjs` | The standing session charter's own documents (`docs/prompts/CHARTER.md`) haven't decayed. Measures sized-room variety, per-item capability reuse, `feel.js` provenance tags, and overworld-room audit progress — the four numbers the charter's rotation objectives track — but does not judge any of them; it exits non-zero only if `docs/prompts/NEXT-PROMPT.md` or `docs/prompts/STATE.md` have grown past their own size caps or lost their required shape. A session run under the charter cannot end green without it |
| `node tools/test.mjs` | Everything else |

Run the cheap deterministic checkers instead of reasoning about correctness.
They are faster than you are and they do not rationalise.

**Every one of those tools proves a PART. `check-playthrough.mjs` is the only
one that plays the game, and it is the only one that proves the game is
finishable — no session ends green without it. Since S121 it plays the whole
game, end to end.** The rest are models, and a
model does not fight a boss, spend a key or press a button — which is how
seven hundred green assertions once described a world that could not be
finished. On its first run the playthrough harness found that the world
cannot be finished NOW, for a different reason, and neither the room flood
nor the switch solver could see it. See "a solid entity is not solid" below.

---

## Art rules

**These are not a licence to hand-draw.** They describe the source games' own
grammar, measured across the existing cast, and extracted art satisfies every
one of them by construction — which is the argument for extracting rather than
the argument for drawing carefully. They exist for the art no sheet can supply:
the bosses, the tide-variant terrain, the items that are ours. Reach for them
only after `assets/sheets/` has been checked and come up empty.

Terrain and scenery are covered by this too. Rocks, trees, bushes, stumps,
cliffs and ground textures are exactly the things the sheets are richest in and
exactly the things most likely to betray a hand doing an impression of the
source. Extract them.

When you do have to draw:

- Three colours plus transparency. Index 3 is the outline; 0–2 carry the form.
- A hard 1px black outline all the way round. No exceptions.
- No anti-aliasing, no gradients, no dithering on characters. Light dithering
  on terrain only.
- Fill roughly two thirds of the 16×16 cell, feet near the bottom. A cell is
  16×16 unless `expectedSize` in `src/data/sprite-manifest.js` says otherwise —
  a few extracted frames are larger because the source draws past the cell, and
  the darknut's tall frames (`tools/rip-enemies.py` TALL) are one (Link's
  old `link_hold_*` were the worked example until S174 replaced them with the
  cartridge's own body-plus-sword).
- Two-frame cycles, and the frames must differ by at least three pixels.
- `_d` faces the viewer, `_u` faces away, `_s` faces **right**. The engine
  mirrors `_s`; never draw a left-facing frame.
- Draw the silhouette first. If it isn't identifiable in pure black, interior
  shading won't save it.

New art must be indistinguishable in register from the art sitting next to it
on screen. A screen mixing an old sprite and a new one should not betray which
is which.

---

## Design rules

**The tide is a field, not a global.** `tide.levelAt(tx, ty, room)`, or pass
`game.tide` straight to a room query and it resolves per tile. `tide.level` is
the BASE and only the HUD gauge, the music, the save and the conch's own
plumbing should read it. Inside the world, `tideAt(game, e)` is the level under
an entity's own feet — that is what an enemy, a boss or a raft means by "the
tide". A new call site that says `tide.level` and means "the water here" is
right until the first anchor lands near it and wrong forever after.

**A room's render cache is keyed on the field's stamp, not on a level.** The
stamp is monotonic and is never reset — not by `clearOverrides`, not by a new
game. Rooms outlive a new game, so a stamp that went backwards could collide
with a key a cached canvas still holds, and the room would draw the wrong water
while every collision query answered correctly.

**Every item needs three verbs** — one for movement, one for combat, one for
puzzles. An item with fewer than two is a key wearing a costume. The roster and
each item's verbs are in `docs/ITEMS.md`; `tools/check-items.mjs` proves each
verb in-engine, and asserts the registry is exactly that document's roster.

**No item may be a straight port of an Oracle item.** If the design reduces to
"it's the hookshot but wet," it isn't done.

**Every dungeon leans on a different consequence of the tide.** If two
dungeons' themes can be stated in the same sentence, one of them is wrong.

---

## Workflow

- `main` is trunk. Branch from it. One prompt = one session = one branch.
- Update `docs/NEXT-SESSION.md` before the session ends, losslessly. A future
  session that reads only that file must be able to continue.
- **A dungeon session starts and ends at `docs/DUNGEON-STATUS.md`.** It is the
  board: which dungeons are done, which commit each landed in, the checklist
  that defines "done", and every outstanding one as a to-do with the problem it
  has to solve written out. Read it before designing anything and tick it before
  you finish. A dungeon is done when that table says so and names a commit —
  **and one session's work is invisible to the next until it is merged**, which
  is how D2 came within a hair of being built twice. Before starting one, run
  `git ls-remote --heads origin` and look for a branch that has already done it.
- Record surprises in `docs/HANDOFF.md` under the hard-won-lessons section.
  Cost that was paid once should not be paid twice.
- Commit messages describe what changed in the game, not what changed in the
  code.
- Every session ends by running `npm run build` and committing
  `dist/oracle-of-tides.html`. That file is the playable game — one
  self-contained HTML document that runs from a `file://` URL with no server
  and no network, on a phone as well as a desktop. A commit that changes `src/`
  and leaves the build stale ships a game that is not the game.
