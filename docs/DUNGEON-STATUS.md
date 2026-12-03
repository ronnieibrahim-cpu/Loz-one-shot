# Dungeon status — the board

**This file is the answer to "which dungeon do I build next?" and it is the
first thing a P8 session reads.** Every other document describes what was done;
this one describes what is left, and it is the only place the two are kept in
the same table.

It exists because a finished dungeon was very nearly built twice. D2 was
re-authored, proved and committed on `claude/p8-dungeon-generation-faqood` and
never merged, so `main` still carried the pre-P8 Coral Spire and every document
still said "D2 outstanding". A later session read that, believed it, and built a
second D2 from scratch before anyone noticed the first. Nothing was wrong with
either dungeon; what was wrong was that the record of what exists lived in the
git history of a branch nobody thought to look at.

So: **a dungeon is not done when it is authored, it is done when this table says
so and names the commit.** If you cannot find the commit, the work is not done,
whatever a commit message elsewhere claims.

**THE GAME IS FINISHABLE, PROVED BY PLAYING IT (S121).** All six dungeons are
built and all six are now played end to end in one unbroken run — title screen
to the ending cutscene, nothing granted, no warp, no flag set from outside.
`node tools/check-playthrough.mjs` is the proof and it is 37 assertions green.
What is left in `d6` is not the dungeon: floor 1's west and east wings are
authored and parked in `docs/prompts/QUEUE.md` because the run cannot afford
the health, not because the rooms do not work.

---

**S137: D1 IS REBUILT AT ORACLE ROOM SIZE** (15x11 rooms, Seasons wall ring and
doors, key doors in the ring) — commits `91cc5c7` and `50d8419`. **S138: D2 is
rebuilt too**, with the Explorer's Crypt kit. **S139: D3**, with the Poison
Moth's Lair kit (`08a4e74`). **S140: D4**, with the Dancing Dragon kit
(`4d61f0e`). **S141: D5**, with the Ancient Ruins kit (`ef1b1ea`). **S142: D6**, with the
Sword & Shield Maze kit. All six are Oracle size; growing them to the size
ladder is objective 10's remaining work in `docs/prompts/STATE.md`. A dungeon rebuilt at Oracle size is not "done" until
its map declares `cell: [15, 11]`, it has its own Seasons kit, and
`check-playthrough.mjs` is green through it.

**S154: EVERY DUNGEON IS LOCKED BEHIND ITS OWN KEY**, given by a story beat
after the dungeon before — see docs/GAME-PLAN.md "Dungeon keys". The six are
played strictly in order; check-progression and check-playthrough prove it.

## S256: EVERY DUNGEON'S FLOOR IS DRESSED

The rooms were plain rectangles of one floor tile next to Seasons', which
frames a room's corners in tile panels and lays carpets down its halls. Each
dungeon kit now has a third floor, the carpet `:` (`dFloor*Deco`, cut by
rip-dungeon-themes.py's "THE DUNGEON CARPETS" block from its source
dungeon's own decorative floors, metatiles $a2-$a5), laid in 75 rooms of
the nine dungeons by tools/oneshot/dress-dungeons.mjs: four corner panels,
a centre carpet, or nothing (a third of rooms stay plain). Floor and only
floor — the flood, every puzzle and the playthrough are unchanged; never on
or beside a tide tile; side-view passages and painted tide floors skipped.
Not `,`, the kit's second floor, because that is also what a damp basin
looks like. Also S256: the Sunken Palace's Under the Court gained a tide floor
(Ages' red and blue floor, one block, four turns of the conch) for a
100-rupee chest, off the way to the eel. Pictures: docs/briefs/s256/dressing-*.png. Not done: block
clusters, inner wall pieces and statues (a layout change, not a look).

## S247: THE ENEMY LADDER, AND PUZZLES THAT CHIME

The whole-game audit (docs/AUDIT-S247.md). D4 and D5 were D1's keese and
tektites and every darknut and wizzrobe arrived in D6; each dungeon from D2
now places a kind no earlier one does (octorok; beetle and zol; wizzrobe and
bubble; moblin, darknut and wisp), asserted by `tools/test.mjs`. The robot's
damage per dungeon reads 12, 17, 26, 35, 32, 112 (was 12, 17, 30, 29, 29,
109). A solved puzzle no longer opens a text box unless what it opened is in
another room (The Sump keeps its line). Open: the D5 -> D6 jump, D2's thin
puzzle count, and more of the ladder in rooms off the route.

## S212: THE SLATE SLOTS

The Abyssal Keep's **Stairhead** (2,3,1), the last room before the King, is
Oracle of Ages' slate room: four slots round a walled dais, each cut at its own
height, so the sea decides which one Link can reach (the east one dry at LOW,
the south one wading at MID, the north and west ones swimming at HIGH). The
four slates lie in the Hold on floor no foot reaches, and come up flooded
shafts on the Dredge Line at MID: one under the Slack Water, three under the
Tally Hall's north bank. The fourth slate sinks the dais and stands up the
King's stair; the boss door moved to the Keep Gate's north wall, and the throne
room's way back is a stair that stands up when Nereth falls
(`tools/check-slates.mjs`, 45 assertions).

## S211: THE EYE HALL AND THE HELD BRIDGE

Thirteen more signs hint instead of solving. The Coral Spire's empty corridor
before the Lens is now **The Eye Hall** (1,3,4): Seasons' eye-statue loop,
where every door but the west brings you back in and the way on is the door no
eye looks at, with eyes that turn at every tide, so no single sea tells you
(`tools/check-eyes.mjs`). The Grotto's **Tide Gallery** (0,3,4) gains Ages'
bridge laid plank by plank while its plate is held: the lane's block crosses
the drain to the plate only at MID, and the chest of 100 Rupees beyond is only
reachable at LOW (`tools/check-bridges.mjs`). The Keep's slate slots are mocked
and approved for S212.

## S210: THE STAKE INSIDE OTHER PUZZLES

The last copies in the Shrine and the Keep are gone. A coral pillar is a step
at LOW, a wall at MID and deep water at HIGH, and until now only the first
life was ever used. Five rooms now use the others, each its own way: the
**Root Ford** (0,0,3, main, Small Key 4) takes its block over the stake at LOW
and onto a drain at MID (at LOW the drain swallows it), from islets in a field
of sumps you can only reach swimming; the **Long Ford** (0,4,3, main) has a
square beside the snarl that a throw always flies past, until a first stake,
a wall at MID, catches the second; the **Ferry Pocket** (0,0,4) walks a mirror
statue over the stake at LOW and holds it there at MID while the block is
pushed back; the **Seedwarden's Ferry** (0,5,6) needs its two stakes at LOW and
the drain past them at MID at once, which is the Anchor's job; and D6's
**Drowned Garden** (1,4,2) floats Seasons' ice block over the lintel at HIGH and
stops it on its plate against a stake at MID (a chest of 100 Rupees rises; the
kelp and its 20 Rupees are gone). `tools/check-fords.mjs`. Engine: a push block
left on a drain goes down it when the sea goes out; a sliding ice block no
longer counts as standing on the plate it is crossing.

## S209: THE KEEP'S ICE BLOCKS

The Abyssal Keep's last one-push room is gone. The **Drain Court** (1,4,5)
holds Seasons' sliding ice block — shoved, it slides until something stops it
— and the sea decides each stretch: the drain swallows it at LOW and catches
it at MID, the drowned wall stops it until HIGH floats it over, the well
catches it at LOW, and only a floating block crosses the sump into the plate's
alcove. Four shoves, MID, HIGH, LOW, MID, for Small Key 2 (the beamos is
gone). New and optional in the Hold, through the Rime Landing's north door:
the **Rime Gauge** (0,6,2), Seasons' $586 in the Hold's ice — two ice blocks,
two plates past sumps, and one row that reads the sea (dips that catch at
HIGH, a well at LOW, a stopper under the sea at HIGH); each block is the
other's stopper and the conch goes round twice. A blank for the scrimshander.
`tools/check-iceblocks.mjs`. D1-D6 now have no one-push room.

## S208: THE LAST COPIED SILLS, AND THE SHRINE'S STATUES AND TIDE FLOOR

D4's two optional wheel rooms that were still copies are colour-cube rooms:
the **Gull Roost** (0,6,5) sails the cube across a bay of sumps (push in and
north at MID from the sluice step, blow it into the nook at HIGH; at MID the
wind drains the sump under it) and the **Siphon Stair**'s upper half (0,0,1)
floats it over the pool at MID and sends it up the siphon at HIGH (MID runs
it aground a square short). D5 gets two new kinds: the **mirror statue**
(Seasons' Unicorn's Cave armos; every block push moves it the other way, and
it will not step into water) in the **Sunken Bracken** (0,4,4, no longer a
one-push room) and the **Sunken Nave** (0,2,2, two statues); and the **tide
floor** (Ages' red and blue floor; every tile the rising sea covers turns,
except under a block) in the **Bole Walk** (0,2,3) and the optional **Knot
Garden** (0,0,6, two heights, twice round the tide). `tools/check-statues.mjs`,
`tools/check-tidefloor.mjs`. Three one-stake copies are gone; the First
Stake still teaches the stake, and the Long Ford's floor and D6's Drowned
Garden are the copies left.

## S207: THE CISTERN'S COLOUR CUBE, AND THE FLOOR THAT FALLS INTO THE SEA

D4's **Cistern Floor** (0,4,4) is no longer a one-push room: Ages' rolling
colour cube, rolled through one well at LOW and floated over the other at MID
onto the blue spot (a cube on deep water does not tip). The **Cistern Gauge**
(0,2,2) swaps its wheel for the cube on a channel ringed by holes, blown round
from the rim with the Bellows at LOW, MID and HIGH. The **Spill Vault**
(0,1,5) puts a cracked bridge between the cube and its spot: the cracks give
way into the sea (a hole at LOW and MID, deep water at HIGH), and broken
first, the bridge carries it over without a tip. `tools/check-cube.mjs`.
D4 now has no one-push room; the Gull Roost and the Siphon Stair's upper
wheel are the last copied sills.

## S206: THE SANCTUM'S TORCHES THAT BURN OUT, AND A KEY FROM ABOVE

D3's **Sunken Vestry** (1,1,3) is no longer a one-push room: four torches
that burn out (Seasons' TORCH_BURN_FRAMES, 416) and go dark when the sea
reaches them — two in a closet you swim into at HIGH, two in a sluice pool
dry only at LOW; light the closet at HIGH, let the sea out, light the pool.
Its key then falls down the hole in the floor to the new **Vestry Crypt**
(0,1,3), Seasons' Explorer's Crypt's key from above; the crypt's stair comes
back up into a walled alcove. The optional **Silt Vault** (1,1,4) is the step
up: a pool torch (LOW only) and an island torch (MID only), the Anchor holding
the pool while the sea rises; 100 Rupees. `tools/check-flames.mjs`,
`tools/check-keydrop.mjs`. D3 now has no one-push room.

## S205: THE DRIP VAULT AND THE CORAL SPIRE'S RED AND BLUE BLOCKS

D1's **Drip Vault** (0,1,1) is the Two Gauges' step up: three marks, one out
of every bite's reach, one iron between two wells (check-anchor `marks`).
D2 has Ages' red and blue blocks, flipped by every tide change: the **Rising
Chamber** (0,3,4) teaches them (one forced press in the sluice row) and the
**Turning Pool** (1,2,3, formerly the empty Drowned Cell) asks for the Anchor
to hold the water while the blocks go round. `tools/check-toggles.mjs`.
D2 now has five real puzzles (two forks, the Glass Cell, these two).

## S204: THE PUZZLE PASS BEGINS — the plan is docs/briefs/PUZZLE-PASS.md

The human asked for "top notch" puzzles; shown the audit (eight one-push
rooms, copied rooms, signs that solve, a thin D2), then every puzzle kind Ages
and Seasons have that we lack, and chose all of them, plus more, plus all the
fixes. One dungeon at a time, D1 first, each room mocked beside the cartridge.

Built so far: D1's **Switch Room** (0,4,4) is a two-block, two-sea block
puzzle and the optional **Weeping Cistern** (0,1,3) its step up, a block
pushed the length of the gate primitive with the Anchor holding the wells.
Both proved by the new `tools/check-blocks.mjs`. The **Sunken Hall**
(0,3,5) is kind H: three plates in three pools, each right only while its
pool is ankle-deep (LOW, MID, HIGH), a wrong one loosing two keese and
resetting the rest (`tools/check-tideplates.mjs`). Still to do in D1: the
Drip Vault made a step up from the Two Gauges.

## S203: THE SIX COMPARED (rotation (g), pass 1) — the write-up, nothing changed yet

Read off one real run (`check-playthrough`, seed 20260806, after S203's
redraw), plus `tools/oneshot/our-dungeon-stats.mjs`. Damage and health in
quarter-hearts; time is the ROBOT's time inside the dungeon (a person takes
several times longer, but the ratios hold). Fights = placed enemies.

| | screens | floors | keys | fights | robot min | damage taken | lowest health (of max) | boss: in -> lowest | optional charms |
|---|---|---|---|---|---|---|---|---|---|
| D1 Tidewash Grotto | 25 | 1 | 3 | 29 | 7.5 | 12 | 8 / 16 | Gohmaraq 16 -> 10 | 1 |
| D2 Coral Spire | 27 | 2 | 3 | 29 | 4.7 | 36 | **2 / 24** | **Anemos 23 -> 2** | 1 |
| D3 Bogwater Sanctum | 42 | 2 | 5 | 42 | 9.7 | 30 | 12 / 28 | Gloomtide 28 -> 12 | 3 |
| D4 Cliffside Cistern | 44 | 3 | 5 | 63 | 11.8 | **16** | 22 / 36 | **Wyverna 26 -> 22** | 4 |
| D5 Drowned Wood Shrine | 47 | 2 | 7 | 62 | 12.5 | 31 | 17 / 44 | Rootmaw 30 -> 17 | 4 |
| D6 Abyssal Keep | 53 | 3 | 6 | 73 | 16.3 | 98 | 7 / 48 | Nereth 44 -> 28 | 4 |

Size, keys, fights and time climb D1 -> D6 cleanly. DIFFICULTY DOES NOT:

- **D2 is the hardest boss in the game.** Anemos takes 21 of the 23
  quarter-hearts Link walks in with — the deepest trough of the whole run
  (2/48 at the end, 2/24 then). Nereth, the final boss, takes 16 of 44. The
  dungeon around him is the shortest in the game (4.7 robot-minutes), so the
  second dungeon is both the quickest and the most dangerous.
- **D4 is the easiest dungeon after D1.** 16 quarter-hearts across 44
  screens, and Wyverna takes 4 — the gentlest boss of the six, sitting
  between Gloomtide (16) and Rootmaw (13).
- **D6's cost is two rooms**: d6/2,4,2 (the Crossed Shafts, 24) and Nereth
  (16) are 40 of its 98; the rest is a steady tax. Fine for a last dungeon.

Ways to level it WITHOUT touching damage or health numbers (S150's rule):
D2 — a heart/fairy before Anemos's door, a fairer arena (room to back off),
or a slower opening pattern; D4 — more of the Cistern's own enemies in
Wyverna's arena or on the walk to it, or a second phase that uses the wind.
**Ask the human before any of it.**

Clarity, the two rooms S143 flagged (signs as they read after S202):
- **The Two Weights** (D3): "A block won't go into deep water. The other
  switch is where only a floor-walker can go." Says what but not WHEN: the
  well square is only shallow at LOW. Candidate: "A block won't go into deep
  water. Push it on at LOW tide. The other switch is at the bottom of the
  pool -- walk the floor to it."
- **The Ebb Cell** (D4): "This well is two levels deep, and wind only lowers
  it one. Come in at HIGH tide, then let the sea go out around you." The
  last clause is the riddle: swim over the low wall at HIGH, sound LOW from
  inside the cell, then blow the wheel. Candidate: "Swim in over the low
  wall at HIGH tide. Then sound the conch for LOW and blow the wheel dry."
Both still want a person to play them cold.

**The human's choices (S203):** a FAIRY under Anemos's door (Spire Ascent
7,3, `life: 1e9`, the Keep Gate's pattern) — done; Wyverna LEFT for a later
session; BOTH SIGNS REWORDED — done ("A block won't go into deep water. Push
it on at LOW tide! The other switch is on the bottom of the pool. Walk the
floor to it." / "Swim in over the low wall at HIGH tide. Then sound the
conch for LOW, and blow on the wheel!"). The fairy only refills a player who
arrives hurt; the robot arrives full, and its Anemos entry wait swept 30-270
wins only at 192-234, on 1-8/24. THE FIGHT ITSELF IS STILL THE GAME'S
HARDEST, and the only levers left under S150 are the arena and his pattern.

**S246: BOTH LEVELLED, BY PATTERN (the human's choices).** Measured on the
real route first (`route-prefix` with PATCH on the entry wait, a whole run
per wait): Anemos took 24 -> 10 at the chosen wait but the route won at only
9 of 71 waits (0-420 by 6) — luck, not skill; Wyverna took 17 -> 10 and won
at 34 of 35. Anemos now HOLDS HIS FIRE WHILE HE FEEDS in every phase (only
the last did): 138 of 141 waits get past him, mostly on 9/24. Wyverna now
FLOODS FROM HER FIRST PHASE (timer 400, as her second): every wait 60-360
wins; the route takes her 17 -> 5. Offered and declined: floods sooner in
every phase (31/36 waits win); fire breath and keese from the start (19/36).
Clips: the human was shown both fights before and after. Damage and health
untouched (S150).

**S249: PASS 1 OF (g) CLOSED.** Nothing left in the S203 list: both bosses
were levelled at S246; D5 -> D6 was asked again and the human has not played
it, so it stays as it is until they do. The rest of S249 was side content on
the overworld (NEXT-SESSION S249), not dungeons.

## S179: MEASURED AGAINST SEASONS AND AGES — AND THE PLAN TO GROW D3-D6

The human asked for the dungeons' complexity to be reassessed against both
Oracles and the later ones scaled to match, "both in terms of environment and
puzzle complexity". Chosen (S179): **all of D3-D6, one per session, D3
first**, and **yes to the classic terrain** — drop-through holes, spikes,
cracked floors, moving platforms and the like, from the cartridges' own art
and timings, each given a tide twist so the mechanic stays ours.

Measured with `tools/oneshot/oracle-dungeon-stats.py` (an oracles-disasm
clone: dungeonLayouts.s, the large room files through tileTypeMappings.s
@dungeons, objects/*/mainData.s, chestData.s) and
`tools/oneshot/our-dungeon-stats.mjs`. An Oracle "room" is one screen, so
ours are compared by SCREENS.

| | Seasons | Ages | Ours |
|---|---|---|---|
| D1 | 20 screens, 1F | 22, 1F | 25, 1F |
| D2 | 29, 1F | 34, 2F | 27, 2F |
| D3 | 32, 2F | 30, 2F | **42, 2F (S182)** |
| D4 | 40, 3F | 43, 2F | **36, 1F** |
| D5 | 38, 1F | 45, 2F | **40, 1F** |
| D6 | 45, 5F | 25+16 (two eras) | **47, 2F** |
| D7 | 39, 3F | 44, 3F | — |
| D8 | 51, 2F | 56, 4F | — |

Our six span their eight, so D3 sits at their D4, D4 at their D5-6, D5 at
their D6-7 and D6 at their D8. Read that way:

- **SIZE is close; FLOORS are not.** By screens D3-D6 run 0-15% short of the
  slot they stand in (targets: D3 ~40, D4 ~43, D5 ~43, D6 ~52). By floors
  they are flat: three of the four are one floor where the slot is 2-5.
- **ENEMIES are thin.** Seasons places 87-130 enemies in its D5-D8 (Ages
  45-78); ours 33-55. Raising density costs hearts: re-check
  check-hearts' ladder and the robot's health on every one.
- **TERRAIN is where the gap is widest.** Our rooms use water (shallow and
  deep, by the tide), pits/drains, a few ledges and stairs — and nothing
  else. Their D4-D8 use, per dungeon, three to six of: holes that drop to the
  floor below (WARPHOLE), spikes, conveyors, cracked floors, ice, lava,
  puddles, and objects — moving platforms, trampolines, rollers, spinners,
  magnet balls, colour cubes, toggling floors, minecarts, side-view
  passages. Seasons D6 alone: holes in 11 rooms, warpholes in 8, spikes in 4,
  conveyors in 7, two moving platforms, four trampolines.
- **PUZZLE DEPTH is closer than it looks.** Every one of ours has a dungeon
  item with its own room-claims and checker, a miniboss, 3-4 keys and 9-24
  puzzle rooms (D6: 24 of 38). What theirs add at the end is CROSS-FLOOR
  puzzles (drop through to reach a floor's other half; a switch upstairs
  that drains a room downstairs) and the earlier items used together. Ours
  reuse earlier items (D5: Bellows, Lens; D6: Bellows, Reefseed, Lens,
  Kilnshell) but almost never across floors.

### The growth plan — one dungeon a session, in order

Each one: show the human a mock or a picture BEFORE building (Seasons' room
beside ours), then build, then the whole table, check-playthrough re-routed
44/44 to THE END, the guide re-shot. New terrain lands with its OWN checker
or flood verb in the same commit (CLAUDE.md: "a checker's flood only knows
the movement verbs somebody taught it"), its art ripped (CLAUDE.md "if a
sheet has it, extract it"), its timings read from the disassembly.

| D | Now | Target | New terrain (and its tide twist) | Puzzle depth to add |
|---|---|---|---|---|
| 3 Bogwater Sanctum | **DONE S182: 42 screens, 2F** | ~40, **2F** (a cellar under the bog) | **drop-through holes** (TILETYPE_WARPHOLE: fall to the same spot one floor down) — and at HIGH the hole is a flooded shaft you swim straight down, at LOW you fall; **cracked floors** that give way after you stand on them | a cellar half reached only by dropping; a key upstairs that needs a switch downstairs |
| 4 Cliffside Cistern | 36, 1F; **S183: designed to 44 on 3F (docs/briefs/D4-CLIFFSIDE-CISTERN.md, approved); first half built — spikes, floats, N1-N3; S184: second half built — 44 screens on 3 floors** | ~43, **2-3F** | **spikes** (TILETYPE_SPIKE, its damage and knockback) — drowned and harmless at HIGH; **moving platforms** over pits (INTERAC_MOVING_PLATFORM's paths and speed) | a wheel on one floor drains the shaft of the floor below |
| 5 Drowned Wood Shrine | 40, 1F; S185: designed to 47 on 2F (docs/briefs/D5-DROWNED-WOOD-SHRINE.md); **DONE S187: 47 screens, 2F (the Canopy, K1-K5)** | ~44, **2F** | **conveyors** (the four TILETYPE_*CONVEYOR) as root-sluices that stop when the tide drops; **cracked floors** | Reefseed pillars grown on one floor reached from the one above |
| 6 Abyssal Keep | 47, 2F; **S188: designed to 53 on 3F (docs/briefs/D6-ABYSSAL-KEEP.md: the Hold under the Keep, Seasons' ice half; "what the sea puts down, the line brings up"); S189: FIRST HALF BUILT — the Hold (B1: the Rime Landing, the Sounding Floor, the Rime Hall, the Plumb's Foot), Seasons' ice and its chunk, the Keep's shafts (pits to Link, the human's choice), the line's haul up a flooded shaft, K1-K4, check-hold.mjs; 52 screens on 3 floors, keys 7 / locks 5 until K5-K6 (S190); **DONE S190: 53 screens on 3 floors (K5 the Weighhouse, K6 the Crossed Shafts' two plates and 2F shafts, the Boss Key raised by both), keys 7 / locks 7** | ~52, **3F** | everything before it combined, plus **colour/toggle floor** (INTERAC_TOGGLE_FLOOR) or **trampolines** | 4-5 keys, three floors that interlock; enemy density toward Seasons' D8 |

These are proposals: each session confirms its own dungeon's terrain with the
human before writing any of it.

**PUZZLE DEPTH IS THE POINT (the human, S179):** "study the Oracle of Ages
dungeons especially, as that was a puzzle-focused entry, until you have a
good understanding of the dungeon design language", and develop "complex
novel puzzles in each of these dungeons akin to those seen in the original
Capcom games". So the first of these sessions studies Ages (then Seasons)
and writes docs/briefs/DUNGEON-DESIGN-LANGUAGE.md before designing anything;
every later one reads it first. See docs/prompts/NEXT-PROMPT.md.

## The board

| D | Map | Name | Item | Status | Where it landed |
|---|---|---|---|---|---|
| 1 | `d1` | Tidewash Grotto | Tidewright's Anchor | **DONE; ORACLE SIZE** | `d655d1f`; rebuilt at 15x11 S137 (`91cc5c7`) |
| 2 | `d2` | Coral Spire | Brineglass Lens | **DONE, AND PLAYED; ORACLE SIZE** | authored `0a3776f`; played end to end S41; rebuilt at 15x11 S138 |
| 3 | `d3` | Bogwater Sanctum | Kelp-Soled Cleats | **DONE, AND PLAYED; ORACLE SIZE; GROWN TO TWO FLOORS (S182)** | `a9eb63e`; rebuilt at 15x11 S139 (`08a4e74`); grown to 32 screens S143; two floors S181 (`1e10fcf`: P1-P4); **finished S182 (`6cf000d`): P5 the Sump under the Cistern Floor's well, P6 the Reliquary under the Weir's crack, the Undertow Cellar and the optional Reed Undercroft — 42 screens on 2 floors, 5 keys, the whole of docs/briefs/D3-BOGWATER-SANCTUM.md built and played by the robot** |
| 4 | `d4` | Cliffside Cistern | Squall Bellows | **DONE, AND PLAYED; ORACLE SIZE; GROWN TO THREE FLOORS (S184)** | `5fd7301`; rebuilt at 15x11 S140 (`4d61f0e`); grown to 36 screens S143; **S183 (`e6159ed`): the brief approved; spikes (and the spike pool) and floats ripped and built, the Spike Basin, the Weir and the Long Race reworked (N1-N3), check-floats and check-spikes. S184 (`fdaac7c`, guide `da3e105`): 2F the Sealed Cistern (the Intake, the Spike Gallery, the West, Float and East Tanks — `noTide`, every room) and 3F the Wind Loft (three wheels, one over each tank), the sluice gates (`tank`, `drains`, `Tide.resolve`), the Boss Key moved up to the East Tank, the Crossed Sluices' wheels removed — 44 screens on 3 floors, 6 keys; check-sluices, the flood taught the sealed floor and the gates, a whole-dungeon check-side run, the robot re-routed — the whole of docs/briefs/D4-CLIFFSIDE-CISTERN.md built and played** |
| 5 | `d5` | Drowned Wood Shrine | Reefseed | **DONE, AND PLAYED; ORACLE SIZE; GROWN TO TWO FLOORS (S187)** | `0db0eab`; rebuilt at 15x11 S141 (`ef1b1ea`); grown to 40 screens S142; **S185: grown to two floors on paper; S186: the human said yes; first half BUILT — belts (Ruins conveyors, rip-dungeon-themes $54-$57), knot-holes, stakes from above kept in the save, K1 Hollow Crown, K2 Belt Bough, K3 Grove Crown over the reworked Standing Grove, check-belts + check-canopy, robot re-routed (`cb5ce8f`). **S187 (`a2a0773`): K4 the Ford Crown over the Long Ford (a crossing: one throw, the west notch at LOW and the east at MID; Small Key), K5 the High Bough over the Shrine Ford (three notches; the Boss Key's chest rises when all are held from above), check-canopy follows every seed over the belts, the robot and the guide — 47 screens on 2 floors, 7 keys, the whole of docs/briefs/D5-DROWNED-WOOD-SHRINE.md built and played** |
| 6 | `d6` | Abyssal Keep | Dredge Line | **DONE, AND PLAYED TO THE END; ORACLE SIZE; GROWN TO THREE FLOORS (S190)** | authored `84d14e5`; played to the end S121; rebuilt at 15x11 and grown to 47 screens S142; the Hold under it and K1-K4 S189 (`88b7c32`); **S190 (`1de41b7`): K5 the Weighhouse (1F 5,2, new; its well over the Plumb's Foot, its plate opening the Garden's shutter), K6 the Crossed Shafts (two 2F shafts flooded only at HIGH, a plate on each island, the Boss Key's chest raised only by both), both new locks on the Weighhouse (the human's choice), the robot and the guide — 53 screens on 3 floors, 7 keys, 7 locks, the whole of docs/briefs/D6-ABYSSAL-KEEP.md built and played** |
| — | `d7` | Reef Palace | — | **FOLDED IN** | `84d14e5` |
| — | `d8` | Abyssal Keep | — | **FOLDED IN** | `84d14e5` |

### The optional dungeons (S159 plan) — APPROVED; ALL THREE BUILT (S160, S161)

The human chose "both smaller side dungeons AND a bigger optional dungeon",
more fleshed out, for the three bosses the six-dungeon fold left without a room
(the "What the fold cost" paragraph below). Plan approved in S159; the boss art
is done (Seasons + Ages blends, `tools/rip-bosses.py`). None of the three may
gate the main route. Each leans on a tide consequence no main dungeon states
(the six are in docs/ITEMS.md "The six dungeon items"), using a SIDE item the
player already owns:

| Optional | Where | Rooms | Theme (item) | Boss | Prize | Status |
|---|---|---|---|---|---|---|
| The Salt Pan Vault, lower vault | stair down inside `cave3` (Vault Approach 0,9,1) | 6 | fire the sea puts out (Kilnshell: damp rooms will not strike it; carry it down lit and throw it at LOW over the sumps and into the dry kelp) | `saltwraith` | Piece of Heart | **DONE S160** — map `vault`, the Hero's Cave kit; proved by `check-kiln.mjs` and `check-side.mjs` |
| The Gullwind Eyrie | NEW cave mouth in the north cliff of Kell Corner 0,3,2 | 6 | the tide change is how you move (Ferryman's Coin: throw, sound, swap; the High Water Wall only at HIGH) | `gustharpy` | Piece of Heart | **DONE S160** — map `eyrie`, the Snake's Remains kit; proved by `check-coin.mjs` and `check-side.mjs` |
| The Sunken Palace | stair down inside `cave4` (Palace Mouth 0,15,1; its notice "The rest of it is under") | 16-18, 2 floors | the sea's height decides which floor you're on (a NEW whirlpool tile) | `thalassor` | 2 Pieces of Heart + the charm "Coilbone" (any case: a moment's safety each tide change) | **DONE S161** — map `palace`, 16 rooms on 2 floors, Oracle of **Ages**' Mermaid's Cave (sunken past) kit and the Ages sea's whirlpool; a hatch in `cave4` the Bell's Clapper opens; proved by `check-whirlpool.mjs`, `check-anchor.mjs` (the Sunken Chapel), `check-side.mjs`, `check-bosses.mjs` |

HOW AN OPTIONAL DUNGEON DECLARES ITSELF (S160): `dungeon.optional: true`,
no `essence`, no `item`, and `opensAt` (Essences) for check-progression;
`index` keeps meaning "owns what the first `index` dungeons hand over".
`dungeons()` is the six; `optionalDungeons()` the rest. check-hearts pins each
one's pieces in OPTIONAL_PIECES and counts an unbuilt one as planned.

Hearts: 24 + 4 = 28 pieces -> 7 containers -> cap 16, inside P9's 14-16
window (2 new pieces would leave a remainder; 4 is the number). Build order:
Salt Vault, Eyrie, Palace; one commit each, whole table green. Each needs its
own prover written first, a `check-side` proof that its prize can be won and
is refused without its item, and pictures shown to the human.

### S104-S105 — D5 and D6 each gained one optional Lens fork

Neither dungeon's completion checklist moves. The Brineglass Lens had two
puzzles in the game, both inside the dungeon that hands it over, because
`tools/check-lens.mjs` refused on sight to look at a fork anywhere else; that
refusal is gone and the tool now models the player's real capabilities per
dungeon instead. The two new rooms are both optional side chambers, hung off
an existing room by a stair, off the critical path, holding rupees:

| Room | Dungeon | The read |
|---|---|---|
| `d6 1,5,4` The Two Arches | Abyssal Keep, off the Mermaid Vault | two blank stretches of the Keep's own wall at MID; one is an open flooded arch at HIGH |
| `d5 0,6,4` The Hollow Three | Drowned Wood Shrine, off the Coppice Cell | three drowned oaks at MID; one has washed hollow at HIGH |

Both pin the sea and refuse the conch, and every valve is inside a lane past a
one-way drop, so the water cannot be moved before the choice is made.

### ALL SIX MOUTHS WERE WIDENED IN S33 — and none of them is re-opened by it

A person got stuck inside Tidewash Grotto because a dungeon mouth was one 16px
tile and Link's hitbox is 10px: three of thirteen start positions across the
entrance room could actually leave. Every dungeon shared the grid, so all six
entrance rooms changed in one edit — `'####/#####'` became `'####CC####'`, the
`dMouth` block — and every mouth got a second `warps` entry for the arch's
right half. `Game.doorwayPull` is the engine half and applies to every warp in
the game, caves and houses included. `tools/check-exits.mjs` (new, 192
assertions, in CLAUDE.md's table) is what now proves a dungeon can be LEFT;
nothing did before. **No dungeon's status below changes** — the rooms, keys,
puzzles, bosses and items are untouched, and `walk-dungeons`, `solve-switches`,
`check-playthrough` and the six item checkers were all re-run green. See
`docs/NEXT-SESSION.md` S33.

### D1 AND D2 ARE PLAYED, NOT MODELLED (S19, S41)

`node tools/check-playthrough.mjs` drives ONE new game with nothing granted
through BOTH dungeons back to back: three Small Keys and the Boss Key in
Tidewash Grotto, four Pieces of Heart and the Heart Container they make, both
anchor gates in each wing, both pairs of gauges, Gohmaraq killed in real
combat on four hearts — then, without stopping, out of the dungeon, across
the overworld, into the Coral Spire: two more Small Keys and its own Boss Key,
the Lens, the Bombs, a second Heart Container completed mid-dungeon from four
Pieces of Heart (two the overworld itself was hiding, two in the Spire), and
Anemos killed in real combat on a health budget that was MEASURED (a full 40
quarter-hearts of survived damage against the current combat verb) rather
than assumed. 49,516 frames, no death, no warp, no flag set from outside.
21/21, `GOAL.essences: [1, 2]` in `tools/playthrough-route.mjs`. Landed in
S41 (`docs/NEXT-SESSION.md`); see that entry for exactly what changed and
S40, just above it, for why each fix was needed.

**That is two dungeons of six.** Nothing past D2 is routed, and until it is,
"D3 is DONE" in the table above means what it has always meant: authored,
flooded, and proved by models. See `GOAL` in `tools/playthrough-route.mjs`.

**S28 got a live-engine route all the way to Anemos's own room** — every
required room of Coral Spire, both Small Keys, the Lens, the Bombs, a heart
piece, the Boss Key, and through the boss door — not landed in
`tools/playthrough-route.mjs` (still D1-only), but verified against the real
engine in a scratch harness and written up in full in `docs/NEXT-SESSION.md`
S28. Read S28 before attempting D2 again: it names exactly which rooms are
solid and saves re-deriving the switch puzzle, the locked-door positions,
both `lensRoom` fork sequences, and a real, general `dTravel` gap (it cannot
path through a `size:[w,h]>1x1` room's non-anchor exits — hits both
Reefguard Hall and Spire Ascent) from scratch.

**S28 found and fixed a real engine bug along the way, landed in
`src/game/objects.js`.** `TideValve` (the fork valves that raise a
`tideForce`-pinned room's water) wrote its `open`/`saveKey` flag on interact
but never read it back on a fresh room load — the exact bug `GustWheel`
(D4's Squall Bellows wheel) already carries a fix and a comment for
("a wheel you turned and walked away from was shut again when you came
back"), just never applied to this fixture. A valve already thrown reset to
shut on re-entry, and since `Tide.applyRoomRules` re-pins a `tideForce`
room's level on every entry by design, that meant the water level reset too
— stranding the return trip from either D2 fork's far side in a shaft that
looked like a bare pit again, with the valve that would fix it on the other
side of that same pit. `TideValve.update` now restores both, scoped to
`tideForce` rooms only. Verified broadly (`test.mjs`, `replay.mjs` 51/51 no
re-recording, `check-playthrough.mjs` 21/21, `check-lens.mjs`,
`check-bellows.mjs`, `check-anchor.mjs`, `walk-dungeons.mjs`, all clean)
before trusting it, then re-ran the route through the fixed crossing to
Anemos's room and lost the fight at 3 hearts, well under the 4-heart
threshold `measure-boss-combat.mjs` already put on this boss (S5, below) —
a health-budget problem for the next pass, not a structural one. An earlier
pass this same session had misdiagnosed the Reefguard miniboss fight (a
route bug, not this one — the Lens had displaced the sword) and self-
corrected before finding the real valve bug; both are recorded in S28
rather than silently rewritten.

**S40 got a live-engine route past the boss door — every room, Anemos beaten,
the Essence collected — in a scratch harness, and did NOT land it in
`tools/` that session.** The route needed a fourth Heart Container completed
mid-dungeon (two overworld Pieces of Heart neither prior session used, plus
D2's own two) to survive Anemos at all — the fight measures at needing a
full 40 quarter-hearts of survived damage against the current combat verb,
not the 16 the in-order table below assumes — and needed several fixes to
things that only bite once a route runs long enough to reach them: D1's own
ending health (3-4 quarter-hearts) turns out to leave no margin for the
overworld at all, closed by spending rupees at the Tidewatch Shop (one heart,
genuinely one-per-save, checked against the code); a "shield: front" enemy
that only ever turns to face left/right can always be hit from directly
above or below, which one Sandpiper Row crab needed after resisting
`['fight', 25000, 25000]` outright; and the Essence entity itself has no
`isDrop`, so it needs an explicit `goto` rather than a `loot`. What stopped
S40 from landing it was that every timing-sensitive fix (a barnacle's fire
cycle, the boss's own attack windows) had been tuned against a scratch
harness that starts counting frames from zero, and the real route reaches
the same rooms tens of thousands of frames later.

**S41, the very next session, landed it — see that entry, immediately above
this one, and the board row at the top of this file.** The frame-phase
values needed re-sweeping against the real route (mechanical, not clever:
`beginPlaythrough` with the actual `ROUTE` prefix instead of an isolated
`boot()`), plus two ordinary assembly bugs S40 had not yet hit. Nothing in
S40's account of WHY each fix was needed changed; only the landing did.

### D2 has a Reefseed grove now: the Whelk Hollow (S108)

`1,5,5`, a new room hung by a stair off the Whelk Cell, which is the Spire's
far-east cul-de-sac and is itself off the dungeon's route. It is declared
`optional: true` and it pays out RUPEES and nothing else — no key, no boss key,
no item, no essence — because the Reefseed is D5's item and a D2 room that
stood in front of anything the Spire needs would deadlock the dungeon three
dungeons early. That is the shape the Dredge Line already has in D1's Sunken
Hall, D2's Tide Gallery and D3's Bog Hub: an alcove you come back for.

The fixture is the Drowned Wood Shrine's First Stake, turned east and sealed:
bank, drowned bar, stake, kelp in one row, the rest of the pool lined in sumps
so no stray seed can open the far side from the wrong direction. The bar is the
Spire's OWN coral wall on a tide (`dCoralBar`), not the Shrine's oak — the same
argument the Abyssal Keep's `dLintel` makes — and the kelp is `dSnarlCoral` in
the Spire's own second palette rather than the Shrine's brown oak ramp. Nothing
about D2's key count, boss, route or economy changed. `tools/check-reefseed.mjs`
proves all ten per-room clauses plus both placement clauses.

The sealed far pocket is a new entry in `tools/dungeon-strands-baseline.json`,
for the reason the Abyssal Keep's grate strip already is one: the dungeon flood
does not model cutting a kelp snarl from a grown pillar, and `check-reefseed` is
what proves that crossing.

### D2's Bone Cell now reuses the Anchor (S90)

`0,2,6`, the small side room off Coral Landing that never sat on the
dungeon's own route (`tools/playthrough-route.mjs` never visits it — the
route goes Landing straight to Tide Gallery), now carries an `anchorGate`:
the same `dWell`/`dDrain` pairing as the Iron Pipe in Tidewash Grotto
(walkable at LOW only vs. walkable at MID only, no single tide crosses
both), each half widened to 3 tiles so a 2-tile hop can't skip across the
unwalkable half either. The room's own pre-existing `blank` pickup was
moved behind the gate rather than a new item invented — nothing about the
dungeon's key count, boss, or economy changed. `tools/check-anchor.mjs`
proves both directions for the room; full regression
(`validate`, `walk-dungeons`, `check-dungeon-strands`, `check-placement`,
`check-ground`, `check-progression`, `check-playthrough`, `check-items`)
is unchanged from before this session, confirming the room really was
off the critical path. `check-drift.mjs` now reads `anchor dungeons: 1 of
5` (up from 0). The overworld half of this same task (item-reuse's
step 3) is NOT done — see `docs/prompts/LEDGER.md`'s "Known and
deliberately unfixed" for why (`tools/check-anchor.mjs`'s own whitelist
blocks it, not a design problem).

### Boss winnability, measured (S5)

`node tools/measure-boss-combat.mjs <id>` — real combat, no god mode, seed
20260806, at the **in-order** health a player carries (3 hearts + one Heart
Container per boss already beaten, counting **no heart pieces**: a deliberate
floor, since 24 pieces exist in the world).

| D | boss | in-order | before S5 | after S5 | wins at |
|---|---|---|---|---|---|
| 1 | Gohmaraq | 3 hearts | 16/24, died | **KILLED** (S19: 12 of 12 seeds) | **3 hearts** |
| 2 | Anemos | 4 hearts | 12/30, died | **KILLED**, 1 qh left | **4 hearts** |
| 3 | Gloomtide | 5 hearts | 28/36, died | **KILLED**, 8 qh left | **5 hearts** |
| 4 | Wyverna | 6 hearts | *reported* 40/44, died | **KILLED, unhurt** | **6 hearts** |
| 5 | Rootmaw | 7 hearts | *reported* 24/52, died | **KILLED**, 15 qh left | **7 hearts** |
| 6 | Nereth | 8 hearts | 0/80, died | **42/80**, died | **11 hearts** |

**Five of six are won at a floor that counts zero heart pieces.** D6 needs
three hearts' worth (12 of 24) — comfortably inside the route; 9 pieces sit in
the overworld and 3 in the caves before any dungeon is counted.

**S19 moved D1's row and put a caveat under it.** The verb learned not to walk
into things (`evade` in `tools/actor-runtime.mjs`) and now kills Gohmaraq on
three hearts on 12 of 12 seeds — but that measurement TELEPORTS into the arena
and starts from a standing position. Walked in through the south door with the
boss's intro already running, three hearts loses and four wins, which is why
`playthrough-route.mjs` collects a Heart Container before the door. The same
change costs Anemos, Gloomtide and Rootmaw a coin-flip each on the four seeds
swept; `measure-boss-combat.mjs --no-evade` reproduces the old row exactly.

Wyverna and Rootmaw were **already being won before this session** and the
harness was reporting them as unfinished fights: `g.boss` goes null when the
entity is removed, so `b.dead` read null on a kill. `progress.beaten` is the
ground truth (`T38` said so already) and the tool reads it now.

**A robot beating a boss is not a player beating a boss** (`§4.2`). These
numbers say the fights are *finishable*; whether they are *fair* is not a claim
any tool here can make.

**P8 is complete.** All fourteen boxes of the checklist below tick for all six
dungeons: each is authored against the constraint list, each has a prover
written before its rooms, each has a replay that walks its own idea in-engine,
each has been looked at on screen, and the six-versus-eight consolidation is
done. Audited by counting the live map data rather than by reading this table
back.

**What that does NOT mean.** "Nobody has played one" is not a box on the
checklist and it is still true of all six — see the bottom of this file. And P8
being finished does not make P9 the next thing by itself: `docs/EXECUTION-PLAN.md`
Part 4 puts **PT (towns) at step 8 and P9 at step 16**, deliberately, because
re-gating a finished village is a small edit and re-towning a gated screen is
not. P9's gates (P6 and P8) are satisfied, so it CAN start; PT is what the plan asks
for first, and its steps 1-4 have since landed — the block machinery, the
extracted town kit and four town screens, proved by `tools/check-towns.mjs`.
What is left of PT is the terrain backlog and the townsfolk sprites.

"DONE" means every box in the checklist below is ticked and every checker in
CLAUDE.md's table was green on the commit named. It does not mean the dungeon
has been played by a person — see "What no dungeon has yet" at the bottom.

---

## What "done" means, per dungeon

The P8 constraint list, as a checklist a session can tick. It is in
`docs/EXECUTION-PLAN.md` in prose; this is the same thing in a form you can
count.

- [ ] 22-32 rooms across 1-3 floors
- [ ] the dungeon's item is found roughly halfway through
- [ ] every room after the item requires the verb that item introduced, or the
      exception is stated in writing and is one or two rooms, not a wing
- [ ] the tide theme in the item table is the constraint: no room's puzzle
      survives being played at a fixed tide level
- [ ] Chartstone, 2-4 small keys against that many locks, one Boss Key
- [ ] one miniboss about two thirds of the way through
- [ ] a Heart Container from the boss room's `onEvent('bossDead')`
- [ ] essence index equals the dungeon number
- [ ] at most one room in six larger than 1x1, at most one larger than 2x1
- [ ] a charm placed by hand, in a case the player has open at that point
- [ ] **a prover, written BEFORE the rooms**, that proves in both directions
      that the rooms claiming to need the item actually do
- [ ] a replay that walks the dungeon's own idea and asserts it in-engine
- [ ] the rooms looked at on screen, at more than one tide level, and what was
      seen written down — including if it read badly
- [ ] this file updated, `docs/NEXT-SESSION.md` updated, `npm run build` run and
      `dist/oracle-of-tides.html` committed

---

## D3 — Bogwater Sanctum. DONE, and what it settled for D4-D6.

22 rooms, one floor, re-authored around the Cleats' two modes. Three torrent
rooms, `tools/check-cleats.mjs`, and the `d3-undertow` replay.

**The problem it had to solve.** D1's Anchor did not FIT. D2's Lens could not
be REQUIRED by terrain at all. D3's Cleats had the opposite problem: they are
required by every deep tile in the game the moment they exist, so "this room
needs the Cleats" is free and means nothing. The claim worth proving is about
the two MODES, not the item — *the surface route does not get there and the
floor route does* — and it is provable because the difference between the modes
is data. A tile's `push` is applied only while swimming, so comparing it to
SWIM_SPEED decides the question in arithmetic.

**The reusable part for D4-D6:** when an item's mere possession is the gate,
find the axis INSIDE the item and prove that instead.

**What it cost elsewhere**, both worth knowing before D4:

- `walk-dungeons.mjs` now swims in any dungeon of index 3 or higher, because
  the Cleats are the third dungeon's item. It stays off for d1/d2, so nothing
  already proved about those two moved.
- `Player.updateTerrain` gained four lines: entering water with the soles
  already set to sink now dives. `toggleCleats` on dry land had been setting
  `cleatMode`, saying "you will walk under the next water you meet", and then
  NOTHING EVER READ THE FLAG AGAIN.

**What is weak about it, and it is the same shape as D2's finding.** A torrent
is drawn as ordinary deep water. Same art, same palette, same blue; the only
difference is a faster ripple. In a screenshot it is invisible and in motion it
is nearly so, so a player has no way to know which water is a current or which
way it runs before swimming into it. The rooms are legible as drains and
illegible as currents. See `docs/ART-BACKLOG.md`.

## The consolidation, and how it was settled

**The plan said six dungeons and the data held eight.** It is six now.

**The item reconciliation, decided rather than papered over.** `docs/ITEMS.md`'s
primary roster — "The six dungeon items" — gives D6 as the Abyssal Keep holding
the Dredge Line, and CLAUDE.md says content that disagrees with that file is
wrong. So `d6` IS the Abyssal Keep: Dredge Line, essence 6, Nereth, entered from
the Gate of the Keep. The other two items the fold displaced kept their homes:

| Item | Was | Is |
|---|---|---|
| Dredge Line | `d8` Abyssal Keep | **`d6`, room 13 of 26** |
| Kelp-Soled Cleats L2 | `d7` Reef Palace | **`d6`, the Mermaid Vault behind the miniboss** |
| Bottled Tide (the case) | `d6` Salt Pan Vault | **`cave3`, at the Salt Pans mouth** |

**The two regions stayed on the map.** A region whose door leads nowhere is a
bug; a region with a sealed ruin on it is a place. The Salt Pans mouth opens on
the Salt Pan Vault, one room, holding the bottle case. The Reef Palace mouth
opens on the Palace Porch, one room, holding a Piece of Heart and a notice
saying the rest of it is under water. Their best rooms moved into the Keep —
`d8`'s Three Heights is the Keep's tide-vocabulary room and `d7`'s phasing fight
is the Tideshade Hall.

**The story counted to eight and now counts to five.** Farore breaks the Bell
into six, the Maku Tree asks for five and the sixth comes off Nereth's crown,
and `essenceCount()` in `src/world/maps.js` is the one place that knows the
number — the HUD, the quest screen and the save slots all read it. They had been
printing `/8` against a plan that said six for the whole life of the project.

**What the fold cost, stated rather than hidden.** Four hand-drawn enemies lost
their placements. The Brinehulk was given a new one — it keeps the Boss Key on
the far island of the Crossed Shafts, armoured at the one sea the crossing can
be made at — but `thalassor`, `saltwraith` and `gustharpy` are now registered
and unplaced. That is real content sitting in the build that nothing draws, and
it is a P9 job: either place them or take them out with their sprites.

---

## D4 — Cliffside Cistern. DONE, and what it settled for D5-D6.

24 rooms, one floor, re-authored around the Squall Bellows. Five sill rooms
holding six wheels, `tools/check-bellows.mjs` (60 assertions), and the
`d4-drowned-sill` replay.

**The problem it had to solve.** The Bellows are the Anchor inside out: the
cone lasts exactly as long as the button is down, follows your facing, and
takes your feet while it blows. So a room you cross by holding the button and
walking is not a Bellows room — the thing the cone frees has to act while you
stand still, somewhere you are not.

**The answer, stated once:** a paddle wheel drowned under deep water does not
catch the wind, and the only thing that takes the water off one tile while
leaving the room alone is the gust that has to turn it. Two shapes, because one
would have been the same idea five times:

* **the sump shelf, worked at MID** — `0` is a pit at LOW, deep above; `3` is
  shallow at LOW, drowned above. Standable from MID up, freeable from MID down.
* **the drown-wall shelf, worked at HIGH** — `9` is stone until HIGH; `1` is
  dry, wading, drowned. Both halves meet only at HIGH.

**The reusable part for D5-D6:** when the item is HELD rather than placed, the
room is somewhere the player is not. Ask what acts while they stand still.

**What it cost elsewhere**, all four worth knowing:

- **`Tide.blows` is new: the cone no longer blows through stone.** It was pure
  geometry, so a wheel sealed in an alcove could be turned through two walls by
  someone facing roughly at it. Line of sight resolves at the BASE level, never
  through the field — the field is what the call is computing.
- **`GustWheel` restores its open state from the save.** `interact` wrote
  `progress.flags[saveKey]` from the first day and nothing ever read it back.
- **`walk-dungeons.mjs` knows two new things**: a door a wheel opens
  (`bellowsRoom.opens`) is passable to the flood, the same exemption a
  puzzle-opened door already had, and a wheel that pays out
  (`bellowsRoom.gives`) is counted in the key and boss-key sweeps. A script
  spawn is invisible to every sweep in that tool.
- **`shoot-rooms.mjs --bellows`** pumps the item for a screenshot, because the
  cone is a held state and nothing about a sill can be seen without it.

**What is weak about it, and it is the same shape as D2's and D3's findings.**
The successful drain reads and the failed one does not. At MID with the cone
open the wheel's tile goes from (38,76,140) to (70,133,175) beside an undrained
tile of the same water — unmissable. At HIGH the cone is working just as hard
and the tile does not change at all, because `dWell` draws the same tile at MID
and HIGH, so a player pumping at the wrong sea cannot tell "my cone is not
reaching" from "my cone is reaching and one level is not enough". The wheel's
own sprite never says it is drowned. See `docs/ART-BACKLOG.md`.

**The Cistern Floor (`0,4,4`) widened from `2x1` to `3x1` (S3, standing session
charter, rotation #1 wide-rooms).** Cell `6,4` had nothing in it — Ironknight
Gallery (`0,5,3`, `2x1`) reaches only as far as `6,3`, one row north, so this
was a genuinely free block the way Tideshade Hall's was, growing right instead
of down. The old east wall (col 19) opened into a second, smaller pool with a
dry ledge past it; the switches, block, and every entity kept their original
local coordinates, unmoved. Screenshotted at all three tides
(`tools/shoot-rooms.mjs d4,0,4,4`): LOW drains the whole floor to walkable sand
as before, MID/HIGH show two lakes split by the old dry margin (now a
causeway) with Link able to stand and rest on the new far shore rather than
hitting a wall the instant the swim ends. `check-wide-rooms.mjs`,
`walk-dungeons.mjs`, `check-dungeon-strands.mjs`, `check-placement.mjs`,
`check-ground.mjs`, `check-camera.mjs`, `check-playthrough.mjs` and `test.mjs`
all re-run green; D4's own room count is unchanged at 24 (an existing room
widened, not a new one added).

---

## D5 — Drowned Wood Shrine. DONE, and what it settled for D6.

24 rooms, one floor, re-authored around the Reefseed. Five groves,
`tools/check-reefseed.mjs` (87 assertions), and the `d5-overthrow` replay.

**The problem it had to solve, and it was the flattest of the five.** A pillar
cannot open a path. `Reefseed.canPlant` refuses SOLID, PIT and VOID at EVERY
tide level, not merely the current one, so a seed may only be grown where the
player could already stand or already swim. Everything the item does, it does by
putting ground where there was sea — never by removing a wall. Three quarters of
this session went on discovering that and then on the two consequences of it
that no other item has:

* **A pillar is ground at LOW and at LOW alone** — floor, then `coralWall`, then
  `coralSunk`. So a grove is USED at LOW whatever else is true of it.
* **You cannot plant a stake from the water.** One new guard in
  `ITEMS.reefseed.use`, on the same grounds the Bellows refuse, and it is what
  makes throwing range mean anything: a seed carries exactly two tiles, so a
  stake more than two tiles from dry footing can only be planted from another
  stake.

**The answer, stated once:** a **drowned bole** (`dSnag`) is a tree that stands
at LOW and MID and is open water at HIGH, and `room.solidAt` refuses a SOLID
tile to a thrown seed exactly as it does to a walking body. So the throw is a
tide decision and the standing is the opposite one — throw at HIGH, sound the
conch to LOW, climb out of the water onto what you threw. What the stake buys is
a sword swing at a **kelp snarl** (`dSnarl`), whose only transform is `cut`:
`Player.startSwing` returns early while `inDeep`, so a swimmer beside a snarl
cannot touch it and a bomb finds nothing to break.

**The reusable part for D6:** the fixture is
`bank — bole — STAKE — snarl` in a straight line, with water on one
perpendicular side of the stake and a sump on the other, and the line matters.
A bole or a snarl two tiles from a standable tile CATCHES a seed onto the square
between them, so the two solids have to be opposite each other across the stake
or the room has a second answer. All four orientations of that line are used
once each; the fifth grove is two screens wide and builds it twice over.

**A structural dead end, written down because it cost the session its first
design.** The groves were originally push-block crossings — a block cannot enter
deep water, so a pillar is the only road across. It cannot be made to work: the
player pushing a block into a stake is ALWAYS standing exactly two tiles from
that stake with a non-solid square (the block's own tile) between, so they can
always throw the seed from the same square they push from, and the room falls to
a fixed LOW. Do not spend a session rediscovering it.

**What it cost elsewhere**, all three worth knowing:

- **`progress.giveItem` now stocks a counted item.** The rule that a Reefseed, a
  bomb or a bottle arrives with something in it lived inside `Game.openChest`
  and nowhere else, so every other grant path handed over an empty pouch. The
  replay found it: a run that threw a seed which did not exist, recorded
  perfectly deterministically, with every checker green.
- **`walk-dungeons.mjs` knows a snarl is a door.** Same exemption a puzzle door
  and a wheel door already had. Without it two thirds of d5 reads as stranded.
- **`replay.mjs` spans can claim what a TILE became** (`probeNames`). The whole
  point of `d5-overthrow` is to check the prover's reproduction of the seed's
  flight against the engine's own, and the only evidence that settles it is the
  name of the tile the seed came down on.

**What is GOOD about it, and it is the first dungeon of the five that can say
so.** D2, D3 and D4 all shipped with the same finding: the mechanic is legible
when it works and silent when it does not. The bole is not. It is a tree at LOW
and MID and open water at HIGH — a whole tile of art appearing and disappearing,
unmissable in a still frame, and the Standing Grove at 3,5 exists to show two
2x2 stands of them doing it before anything depends on it. A player who has
walked that room knows what a bole is.

**What is weak about it:**

- **Five groves, one fixture.** Four orientations and one double, and the
  engine argument above is why: any other arrangement of bole and snarl gives
  the room a second answer. It is honest and it is still repetitive.
- **The snarl is a bush.** It is the extracted bush in the dark-oak palette,
  which reads correctly as "cut this" and reads identically to every other bush
  in the game — including the ones a bomb DOES open.
- **Nobody has played it.** The replay proves the engine agrees with the model
  at one grove; the other four are a checker's word. And the replay does not cut
  a snarl, because a replay's equipment is fixed in its setup and the grove
  wants the Reefseed, the conch and the sword in two slots.

**The Shrine Ford (`0,4,2`) widened from `2x1` to `3x1` (S4, standing session
charter, rotation #1 wide-rooms).** Cell `6,2` was fully isolated — no room
anywhere adjacent to it. The dry ground east of the grove (columns 15-18)
used to end flush on the room's own east wall the instant the snarl was cut;
that wall opened into a plain clearing instead, four rows tall to match the
dry band it continues, dead-ended on its own far wall. Every coordinate the
puzzle depends on — the two stakes, the snarl, the chest, the boss key —
sits inside the original 20 columns and did not move.
`node tools/check-reefseed.mjs` (87/87), `check-wide-rooms.mjs`,
`walk-dungeons.mjs`, `check-dungeon-strands.mjs`, `check-placement.mjs`,
`check-ground.mjs`, `check-camera.mjs`, `check-playthrough.mjs` and
`test.mjs` all re-run green; D5's own room count is unchanged at 24.

**This is the third qualifying room (D4, D5, D6), which closes rotation #1.**
`check-drift.mjs`'s sized-room table now reads `2x2: 1, 3x1: 2` across three
distinct dungeons — the objective's own "3 of 6" bar. See
`docs/prompts/STATE.md` for the rotation's next objective.

---

## D6 — the Abyssal Keep. DONE, and it closes P8.

26 rooms over two floors, the Dredge Line at room 13, three crossings, three
caches, `tools/check-dredge.mjs` (103 assertions) and the `d6-mooring` replay.

**The problem it had to solve, and it is the one the whole game had been
building toward: THE PLAYER OF THE SIXTH DUNGEON OWNS THE CLEATS, SO WATER IS A
ROAD.** Deep water stopped being a barrier in D3. A room here that says "you
cannot get over there" has to mean a PIT — the only thing left that neither
Cleat mode crosses and no sea level fills. That is the Cistern's own finding
restated, and it decided the shape of every crossing before a tile was placed.

**The answer, stated once:**

> THE LINE CROSSES WHAT THE SEA UNCOVERS, AND THE FLOOR GIVES UP ONLY WHAT THE
> SEA COVERS.

Three tiles decide whether a crossing can be made, and the tide moves all three
independently — the ground you brace on, everything between, and the post
itself. Two of them are built on:

* **the drowned stand, crossed at LOW** — a `3` (`dWell`) shelf is wading depth
  at LOW and over your head above it, and `ITEMS.dredge.use` now refuses while
  `inDeep || underwater`, so the only sea you can brace at is the only sea the
  room is crossed at.
* **the sunken bar, crossed at HIGH** — a `7` (`dLintel`) is the Keep's own
  masonry standing across a shaft, stone until HIGH covers it, and a cast stops
  dead on `F.SOLID`. The post is in plain sight from the doorway the whole time.

And the tide theme is the second half, which no earlier dungeon could have had:
**`DredgeLine.dragBack` searches a tile the weight passed over only if it
carries `F.WET | F.SLOW` at the level it resolves at.** A silted cache (`6`,
`dSilt`) on a dry pan is dragged straight over. Five dungeons have asked the
player to take the water OFF something; this is the only place in the game that
wants it ON.

**The reusable part, if anything ever needs it:** when the item's own guard is
what makes its geometry mean anything, ADD THE GUARD. The Bellows refuse from
the water, the Reefseed refuses from the water, and the Dredge Line now does
too — and without it the answer to every mooring in the Keep is to swim into the
middle of the shaft and cast from there, with no arrangement of ground able to
matter.

**What it cost elsewhere**, all five worth knowing:

- **`ITEMS.dredge.use` refuses while `inDeep || underwater`.** The guard above.
  It is the single change the whole dungeon rests on.
- **`walk-dungeons.mjs` can cast.** From the dungeon that hands the line over,
  a post within reach with nothing solid in front of it makes the tile before it
  passable. Without it the Keep's whole upper floor reads as stranded. The reach
  comes out of `feel.js`, and the dungeon index comes out of the map registry
  rather than being written down, so the fold needed no edit there.
- **`walk-dungeons.mjs` counts a `buried` key.** `room.buried` is the Dredge
  Line's own list and was invisible to every sweep in that file, so the Keep was
  walked believing it had three keys for four locks.
- **`essenceCount()` is new in `src/world/maps.js`**, because the HUD, the quest
  screen and the save slots all hard-coded `/8`.
- **`dPostAbyss`** is the shared mooring post over the Keep's own floor. The
  shared `dPost` names the BRICK floor in its `underArt`, so every post in an
  abyss room had been drawing a square of another dungeon's flagstones round its
  own feet — the same defect the urn had before P7.5 gave every theme one.

**What is GOOD about it.** The crossing is legible in a still frame, which is
the complaint D2, D3 and D4 all shipped with. `tools/shots/room-d6_1_2_3-tide1
-px80.png` and `-tide2-` are the same room one conch apart: at MID a slab of
grey masonry stands in the shaft, at HIGH it is a square of open water. Nothing
else in the room has moved. A player who has seen that knows what a lintel is,
the way a player who walked D5's Standing Grove knows what a bole is.

The prover also earned itself, unlike `check-lens.mjs`. It failed four things on
its first run: two decorative `q` posts inherited from the pre-P8 Keep (a `q` is
a SNAG and a snag is a crossing), a cache exactly within the Coilrope's reach of
the near bank, and a mooring whose closure clause was asking the wrong question.

**What is weak about it:**

- **Three crossings, two shapes.** The Drowned Stand and the Drowned Sill are
  the same shelf crossing on different axes; the Sunken Bar is the only lintel
  before the Crossed Shafts composes both. That is one shape more than D5 had
  and it is still not four.
- **The cache marker reads better dry than wet.** `dSiltDry` is dark grey rings
  on grey flagstone and `dSiltWet` is dark rings on light blue; the ring is
  visible at both seas, which is right, but it is *clearer* at the sea where it
  does nothing. What actually tells the player is the whole pan turning blue.
- **The Slack Water is the only room in the dungeon that teaches for free**, and
  `check-dredge` enforces that it holds nothing the dungeon needs — but nothing
  makes the player walk into it. It is one room east of the vault.
- **Nobody has played it.** The replay proves the engine agrees with the model
  at one crossing and one cache. The other two crossings and three caches are a
  checker's word.
- **Three enemies are registered and unplaced** after the fold. See above.

**Tideshade Hall widened to `2x2`.** The miniboss arena (`1,4,5`) was `2x1` —
side-to-side room only. It is now four screens: the same tideshade fight, the
same north door opening on the kill, the same two `1111` basins, with an
identical second pair added south across an open seam (row 7, previously the
room's solid bottom wall, is now floor matching every other row in the
room). The tideshade gets somewhere to fall back into and the player gets
somewhere to give ground, rather than only east-west space. Nothing about the
puzzle, the door, or the entity's local coordinates moved — growth is
down-right from a room's own key, and `(4,6)`/`(5,6)` had nothing in them, so
the existing top half didn't need to shift. See
`docs/HANDOFF.md`'s hard-won-lessons entry on why this was the only sized
room in the game with a genuinely free down-right block, and
`docs/NEXT-SESSION.md` for the full session account, screenshots and
checker results. D6's room count is unchanged at 26 — this widened an
existing room rather than adding one.

**Nereth's own boss room (`1,3,1`) widened to `size:[2,1]` (S66), for a
fairness reason rather than a puzzle one.** Real-combat measurement (see
"Boss winnability, measured" above and `docs/NEXT-SESSION.md` S61-S66) found
every fight — wins included — froze the player against the room's own east
wall during Nereth's phase-1 tell, because the single-screen arena did not
have enough floor for the fight's own retreat rhythm to clear before hitting
a wall; four sessions of movement-layer fixes (S62-S65) all failed to solve
it without trading one seed's outcome for another, for a genuinely
structural reason (documented in `docs/prompts/LEDGER.md`'s "Measured and
rejected" section). Doubling the room removed the constraint outright: D6's
real-combat win rate went from 1 of 6 standard seeds to 3 of 6, with zero
seeds that were winning flipping to losing. The door stayed at its original
local columns so Keep Gate's own connection needed no change, and the new
half is walled off from Crossed Shafts below it on both sides. **This makes
Nereth's the only boss room in the game — and the only boss room in either
source Oracle game's own grammar — bigger than one screen.** That is a
known, deliberate trade against the "every boss fight is a static single
screen" convention every other fight here keeps, confirmed with the user
before building it, made because the alternative (a fifth movement-layer
patch) had already failed four times. D6's room count is unchanged at 26 —
same convention as Tideshade Hall above, this widened an existing room
rather than adding one. **Still open:** D6 is 3 of 6, not 6 of 6 — S67
traced seed2/3/4 separately (no shared cause, per this thread's own
standing habit of checking rather than assuming) and found three different
damage shapes: seed3 is ordinary ranged-attrition RNG variance, seed2 takes
three contact hits during one of Nereth's own designed extended-open
windows (the "break the pin, get ~260 frames to hit him" mechanic — not a
glitch, but not traced deeply enough to know if the actor mishandled it),
and seed4 loses by only 8 of 80 boss-hp in the phase-4 finale. All six
seeds — wins included — also share a bigger-than-previously-documented
deterministic opening tax: 13 of 32 qh (40.6%) gone identically before any
seed's RNG diverges. See `docs/NEXT-SESSION.md` S67 for the full per-seed
damage-log breakdown; no code changed this session.

**A 27th room, `0,4,2` "The Drowned Garden", added off Dredge Vault's own north
wall (item-reuse, docs/prompts/STATE.md).** D6's first Reefseed grove: the
Drowned Wood Shrine's GRAMMAR — bar, stake, snarl in a line, thrown at one sea
and stood on at another — in the Keep's OWN materials. Unlike Tideshade Hall
and Nereth's arena above, this is a genuinely new room, not a widened one, so
D6's room count moves from 26 to 27 — `check-dredge.mjs` counts rooms by
iterating `dungeon.rooms`, not by a written total, so nothing needed updating
there. It is a find, not a gate: nothing beyond the snarl is needed for
anything, the same shape as D5's own Grove 1 and Grove 2. Still 1 of 5
dungeons for the Reefseed — D6 is the only dungeon after D5, so that is the
rotation's real ceiling under `check-reefseed.mjs`'s current `r.index < 5`
filter, not a shortfall to chase.

**It did not ship that way, and the correction is the part worth reading
(S96 built it, S99 fixed it).** The room was first built by pointing
`dungeonAbyss` at D5's own `dSnag` and `dSnarl` — and both are drawn in
`treeoakdk`, an oak ramp with a brown trunk at index 2, with the bole sitting
on `underArt: 'dFloorWood'`. So the Keep's black stone hall shipped to `main`
with a green forest tree and a green shrub standing in it, on a square of
another dungeon's floor, under a committed comment claiming the tiles were
"generic". Every checker in the table was green on it, `check-reefseed`
included at 102/102; the one command that shows it, `tools/shoot-rooms.mjs`,
had not been run. The fix needed no new art: the snarl is now `dSnarlAbyss`
(same art, the `reef` sea-plant ramp, identical flags/`underArt`/`cut`,
following `dPostAbyss`'s precedent) and the bole is gone entirely in favour of
`7`/`dLintel` — the Keep's own masonry, which already carries `dSnag`'s exact
tide shape. **That is the better room as well as the correct one:** the bar
now drowns at HIGH the way the Sunken Bar on floor 1 already teaches, so the
grove reads as the Abyssal Keep arguing with itself rather than as a transplant
from D5. Screenshotted at LOW and HIGH before being believed this time.

---

## What no dungeon has yet, and it is the same gap in all of them

- **Nobody has played one.** Every claim on this board is a checker's. The
  checkers prove a dungeon is completable and that its rooms mean what they say;
  they cannot say whether it is any good to walk through.
- **Five dungeons, five different fixtures, and no session has compared them.**
  D1 is a held patch, D2 a blind fork, D3 a torrent, D4 a drowned wheel, D5 a
  bole and a snarl. Each was designed against its own item and against nothing
  else, so nobody knows whether the Shrine is harder than the Cistern or whether
  the difficulty curve across the five goes the right way at all.
- **No dungeon has been balanced against another.** D1 and D2 both hand out one
  Piece of Heart or two and a fixed number of keys because that is what the
  constraint list asks for, not because anyone compared them.
- **The tide-gauge fixture and the fork's three-blues problem were open art
  jobs; both are closed (S245)**: gauge torches that burn while their well
  reads right (the Two Gauges, the Drip Vault), and the fork already read
  through the Lens since S220 (neither Oracle lips its dungeon water, so none
  was added). `docs/ART-BACKLOG.md` has both. The second one is a real legibility
  finding from D2 and it will recur in any dungeon whose answer is a shade of
  water — which is the argument for D5's bole, and the argument for reaching for
  a whole tile of art rather than a shade of blue next time the question comes
  up.
