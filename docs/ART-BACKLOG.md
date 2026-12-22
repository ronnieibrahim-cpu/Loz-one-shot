# Art backlog

Work that is identified, scoped and not done. Each entry says what blocks it.


## THE USABLE ITEMS ARE HAND-DRAWN AND THE SHEET HAS 29 OF THEM (S33) — NOT STARTED

**Requested directly: clean up the pixel art on the usable items — the gear
icons, the pickups and the dungeon items — so they read as Oracle art.** This
is the single largest remaining violation of CLAUDE.md's first hard art rule,
"if a sheet has it, extract it", and it is concentrated in two files.

### What the sheet actually holds — SURVEYED AND LARGELY SETTLED (S36)

The first cut of this entry said "29 of the gear grid's 37 cells are
unextracted" and treated that as 29 jobs. **It is not.** Every one of the 37
was cropped, zoomed and named, and the answer is that nearly all of them are
items THIS GAME DOES NOT HAVE. The roster in `docs/ITEMS.md` is ours by design
(Goal 2), so an unextracted cell is usually not a gap — it is an Oracle item
with no counterpart here.

`assets/sheets/oracle-seasons-hud-gear.png`, the 6x7 grid at `GRID_COLS`/
`GRID_ROWS` in `tools/rip-hud.py`. **[E] = already extracted.**

| | c0 | c1 | c2 | c3 | c4 | c5 |
|---|---|---|---|---|---|---|
| r0 | sword L-1 **[E]** | sword L-2 **[E]** | sword L-3 **[E]** | shield L-1 **[E]** | shield L-2 **[E]** | shield L-3 **[E]** |
| r1 | Roc's Feather | Roc's Feather L-1 | Roc's Cape L-2 | boomerang | boomerang L-1 | magic boomerang L-2 |
| r2 | switch hook | switch hook L-1 | long hook L-2 | bombs **[E]** | seed satchel | shovel |
| r3 | flute (green) | flute (blue) | flute (orange) | flute (red) | dark pouch, amber top | sword, laid diagonally |
| r4 | Rod of Seasons | slingshot L-1 | slingshot L-2 | Gasha seed | magnetic glove S | magnetic glove N |
| r5 | ring box + green ring | ring box + orange ring | ring box + blue ring | power bracelet L-1 | power bracelet L-2 | amber vase, quantity swatch |
| r6 | the red '?' **[E]** | — | — | — | — | — |

**The verdict: there is nothing left on this grid worth taking.** Of the 29
un-extracted cells, 28 are items Oracle of Tides does not have — feathers,
capes, boomerangs, hooks, satchels, shovels, animal flutes, the Rod of Seasons,
slingshots, Gasha seeds, magnetic gloves, rings and bracelets. Our items are
ours and pasting the nearest Oracle icon onto one is the straight port
`docs/ITEMS.md` forbids.

The one cell that looked like a shared object was **r5c5**, taken for a flask
and tried as `i_bottle`. **Extracted, rendered beside the hand-drawn one, and
REJECTED**: it is an amber vase with a narrow waist, and the hand-drawn blue
bottle with its cork reads far better as the Bottled Tide, is already in the
correct register (hard outline, three tones) and is the better sprite. The
change was reverted; `rip-hud.py` is untouched. **Do not redo this** — the work
is in the git history of S36 if anyone wants to see the two side by side.

### THE REGISTER, MEASURED — and four icons brought into it (S37)

**The reference is not the eight extracted icons, it is all 37 on the grid.**
Measured with their level captions stripped the way `rip-hud.py` strips them:

    width   min 6   median 8    max 16
    height  min 9   median 15   max 16
    fill    min 20% median 30%  max 57%

Taking only the extracted subset (swords and shields) gives a misleadingly
narrow 6-8px, because a sword and a shield are narrow objects; the full 37
includes four animal flutes at 15-16 wide and 43-57% full. So WIDE IS ALLOWED —
it is just not the middle of the distribution.

Against that, the hand-drawn set had drifted to a median 12 wide and 35-53%
fill: half the cell where the source takes a third. **Four were brought in**,
chosen because they failed on LEGIBILITY and not merely on width:

| | was | now | what it was reading as |
|---|---|---|---|
| `i_cleats` / `i_cleats2` | 14x14, 48% | 8x12, 28% | a fir tree or a dune, not a boot |
| `i_rod` | 12x15, 47% | 8x13, 27% | a horseshoe or a tuning fork |
| `i_dredge` | 15x14, 49% | 8x13, 19% | a crab, or a claw machine |

`i_cleats2` is now the SAME boot in the deep-water palette — one silhouette,
two palettes, which is how the source separates sword and shield levels and is
why `icon: ['i_cleats','i_cleats2']` reads as one item upgraded.

**The kilnshell/shield collision is fixed, and the fix was NOT a redraw (S38).**
`i_kilnshell` and `o_kilnshell` drew in the `stone` palette, and a grey fan with
ribs IS a shield — the actual shield sits two cells away in the same menu.
Three options were built and rendered side by side: hinge ears added to the
existing fan, a fan redrawn column-by-column with a scalloped rim, and the
palette alone. **The ears came out a lumpy blob, the redraw read as a claw, and
the palette alone fixed it.** They now carry their own bone-and-scorch palette.
Its 12x11 footprint is left alone deliberately — a cockle is a wide object, the
source's own widest icons (the four animal flutes) are 15-16 wide and up to 57%
full, and width was never what made this read wrong. **Do not redraw this
shape**; the two attempts are in S38's history if anyone wants to see them.

**Still outside the register, and still to do:** `i_coin` (12x13, 51%),
`o_kilnshell_lit0/1` (12x16, 53%), `i_bellows` (12x14, 47%), `i_lens` (12x14,
41%), `i_charm`, `i_bottle`. None of these is illegible, which is why they were
left; they are width alone.

**A hard constraint discovered drawing these: nothing narrower than 4px carries
an interior.** Every pixel of a 2px run is an edge, so the outliner paints the
whole run index 3 and it renders as a solid black bar. The first grapnel had
1-2px flukes and came out as loose black specks. Keep anything meant to read as
metal at least four across.

**The remaining art job is CRAFT, and it is measurable.** `sprites-gear.js`'s
own header sets the register off the 18 extracted icons: "~30% of the cell —
gear icons are slender portraits". Measured fills against that: `i_chart` 66%
(now redrawn), `i_coin` 51%, `i_dredge` 49%, `i_cleats` 48%, `i_bellows` 47%,
`i_rod` 47%. The hand-drawn icons are systematically FATTER than the extracted
ones they sit beside, and that — not outlines — is what makes a screen betray
which is which.

**Do NOT write a per-pixel outline checker.** It was the obvious next tool and
it would be wrong: the extracted art has exposed pixels of its own (`i_bomb` 6,
`p_fairy` 8, `p_fairy_1` 10, the part-filled hearts 3 and 4). "A hard 1px black
outline all the way round" means the silhouette reads with a dark edge, not
that every body pixel is enclosed. See docs/HANDOFF.md.

So the honest state of the item art is: **the extraction opportunities are
spent.** The sword, shield, bomb, rupee, heart and fairy — the objects the genre
shares — are extracted or derived from extracted art. What remains hand-drawn
is what SHOULD be hand-drawn, and the standing job on it is craft (register,
outlines, shading against the extracted neighbours), not extraction.

**The held-item and projectile strips are surveyed too (S37) and are ALSO
spent.** An earlier note called them "the largest remaining extraction target";
they are not. The held sword poses are already extracted (`link_hold_*`, from
`rip-link.py`). The coloured bars are SWORD BEAMS and this game has no player
beam — `shot_beam` is an ENEMY projectile, fired by four bosses and one enemy.
The boomerangs, slingshots and seeds are items we do not have. The hookshot
head and chain are the Dredge Line's, and the Dredge Line is ours by design.
And `i_bomb_lit` is already the extracted bomb with its fuse alight, by its own
header. **There is nothing left on this sheet to take.**

Still genuinely unexamined, and not on the grid: **the second, white-plate icon set** lower down (the pause-menu
presentation of the same icons — worth a look only if the menu's own plate
style ever changes), and **the held-item and projectile strips** below that —
Link's hand holding a sword, a hookshot, a rod, a boomerang, bombs and seeds,
plus boomerang arcs and chain links. Those are the in-world half of "usable
items" and this project draws all of them by hand. That is the largest
remaining extraction target in the repo.

**`oracle-seasons-maku-tree.png` is NOT the easy job an earlier note called
it.** Measured: the Maku Tree occupies roughly 169x96 pixels of its own screen,
drawn into the room's tilemap with the face worked into the trunk. `npc_maku`
here is a 16x16 NPC standing on a village screen. Swapping one for the other is
not an art change, it is a redesign of that screen — its layout, its collision
and where everything else on it stands. Leave it, or take it as a deliberate
screen job with `docs/DUNGEON-STATUS.md`-style scoping.

### What the game currently hand-draws

  * `src/data/sprites-gear.js` — **25 icons**, every one hand-drawn:
    `i_conch i_cleats i_cleats2 i_chain i_hookhead i_map i_chart i_lens i_lens2
    i_bellows i_reefseed o_coralbud i_dredge i_rod i_coin i_bottle i_anchor
    o_anchor i_kilnshell o_kilnshell o_kilnshell_lit0 o_kilnshell_lit1
    i_bomb_lit p_blank i_charm`.
  * `src/data/sprites-world.js` `PICKUP_ART` — **every pickup in the game**:
    `p_rupee p_rupee5 p_rupee20 p_heart p_fairy p_bombs p_key p_bosskey
    p_heartpiece p_heartcontainer`, plus the tide bell and the six Essences.
    Note `hud_rupee` and `hud_heart0..4` ARE extracted, at 8x8, for the HUD
    only — so the rupee on the status bar and the rupee on the floor are
    different artwork by different hands. That is the mismatch to fix first;
    it is the one a player sees side by side.
  * Dungeon items: `i_map` and `i_chart` (the compass) are hand-drawn; there is
    no `p_key`/`p_bosskey` counterpart on the gear grid, but the sheet's jar,
    ring and bracelet cells are the register they have to match.

### The rule this work runs into, and how to hold both sides of it

**Goal 2 is not a reason to skip this, and it is not a licence to port.**
CLAUDE.md is explicit that the extraction rule "binds the art, not the design".
So:

  * Where the object is generic to the genre — a rupee, a heart, a fairy, a
    key, a bottle, a jar, a bomb, a map — **extract it.** There is no original
    design being protected by a hand-drawn heart.
  * Where the object is ours — the Moon Conch, the Brineglass Lens, the
    Tidewright's Anchor, the Squall Bellows, the Reefseed, the Dredge Line, the
    Kelp-Soled Cleats — **do not paste the nearest Oracle icon onto it.** The
    horn cell is not the Moon Conch and the switch hook is not the Dredge Line;
    shipping them as such would make the roster the straight ports
    `docs/ITEMS.md` forbids. What the extracted cells are for here is the
    REGISTER: `sprites-gear.js`'s header already measures its target off the 18
    extracted icons (median 8x15 content, ~30% fill, 2-3 colours plus a hard
    1px black outline). Twenty-nine more references make that measurement much
    sharper, and re-drawing our seven originals against it is the deliverable.

### How to do it, and what will bite

  1. Add the cells to `GRID`/`RECTS` in `tools/rip-hud.py` and re-emit
     `src/data/sprites-hud.js`. **Never hand-edit the generated file**, and run
     the ripper once before changing anything to confirm it still reproduces
     byte-identically (`node tools/check-tilesets.mjs`; `pip install pillow`
     first in a fresh container).
  2. Removing a hand-drawn icon means deleting it from `sprites-gear.js` AND
     from `src/data/sprite-manifest.js`, or `validate.mjs` will say so.
  3. Install order decides who wins. `sprites-npcs.js` already beats
     `sprites-world.js` by installing after it — the same mechanism applies
     here, so an extracted `p_heart` must install after `PICKUP_ART` or the
     hand-drawn one silently stays. Check the order in `src/data/index.js`
     rather than assuming.
  4. `SWATCH` in `rip-hud.py` paints out the quantity swatches that share a
     plate with the icon; several of the 29 cells have one (the satchel, the
     rod, the jar). Miss it and the swatch becomes a fourth colour.
  5. A palette is BOUND per sprite in these packs — draw sites must not pass
     one. See the header of `sprites-gear.js`.
  6. **Screenshot it.** `tools/preview.mjs` renders one palette and proves
     nothing about colour. Photograph the pause menu, the HUD and a floor drop:
     the whole point is that the icon on the status bar and the pickup on the
     ground stop looking like two different games.

**Nothing in CLAUDE.md's verification table can see this.** `check-items`
proves every item does its verb and that the registry matches `docs/ITEMS.md`;
`validate` proves every sprite the manifest names exists. Neither has an
opinion about whether a sprite was drawn or extracted, or whether it sits with
the art beside it. This one ends with a person looking.


## THE SHORE AND THE CLIFFS ARE THE CARTRIDGE'S (S258) — LANDED

Both shore entries below are history. The rim, the earthen banks and their
`family:` matching are gone; `src/world/cliffs.js` draws every shoreline and
cliff from `src/data/tiles-cliffs.js` (`tools/rip-cliffs.py`), in every region
and at every sea. Known leftovers: a lawn cell at a yard's inner corner keeps
one hard edge, and a tree beside the three-wide cliff on screen 3,6 is cut in
half by it.

## THE SHORE HAS A RIM (S27) — superseded by the entry above

**Done as of S27.** `docs/NEXT-SESSION.md`'s S27 entry has the full account;
this is the short version for anyone landing on this file first.

The natural pond on the Seasons spring map (~1827,1066) has no bank tile: land
is untouched, and the water draws a dark, slightly irregular 1px rim along
whichever of ITS OWN edges face land. `waterS` now carries
`edgeAgainst: 'shore'` and `edgeArt: WATER_RIM_ART` (`src/data/tiles-core.js`);
`grass`/`grassDark`/`grassBog`/`sand`/`sandWet`/`sandRipple`/`mud` carry
`family: 'shore'`. The 24 rim grids (4 edges + 4 outer corners x 3 water anim
frames) are derived — not extracted — in `tools/rip-terrain.py`'s
`build_water_rim()`, from water's own already-extracted sparkle, using the
`water` palette's own unused darkest index for the outline.

**The blocker was real and it was the engine, not the art**: `Room.render`'s
animated-tile path never consulted `artAt`, so `edgeArt` on any animated tile
(water) was silently dead. Fixed by `Room.animArtAt` in `src/world/room.js`.

**Deliberately NOT extended to `waterD`/`openSea`** — the rim art binds
`pal: 'water'` and a deep-water edge would draw the shallow palette's colours
in a ring around every drop-off (`Room.palFor` looks up a substitution's OWN
palette). A coast in this game is always land -> shallow -> deep, so this
does not lose real coastline; a cliff dropping straight into deep water keeps
its pre-existing hard edge.

**Known, screenshotted, not fixed:** a water cell exactly one tile wide with
land on BOTH opposite sides (a narrow channel) shows the rim on only one of
its two facing edges — `tileEdgeArt`'s pre-existing "opposite pair" degrade,
the same one `cliffTop`/the old bank always had. Would need `up+down`/
`left+right` art added to `EDGE_ART_KEYS` (`src/world/tileset.js`) to close.

**Not audited:** salt flats, ice floors, and whether reef/abyss water wants
its own rim treatment against `rockFloor`. `family: 'shore'` went only on the
plain grass/sand/mud grounds the pond reference actually showed.

**What is still open below is the LAND/LAND fringe** — grass vs sand vs mud vs
stone, still a hard rectangular edge everywhere, unaffected by S27. Read the
"THE SHORE WAS BANKED (S21)" entry below for that job's own scoping; item 1
under "What is still open" there is the live one.

---

## THE SHORE WAS BANKED (S21) — superseded (S258)

`node tools/rip-terrain.py`'s PICKS gained `bankEdgeS`/`bankCornerSE` (the
other 6 orientations are rotations/mirrors of those two — see `TRANSFORMS`),
extracted off a plain garden-pool shore at `oracle-ages-overworld.png @
50,1200 500x300`, NOT the 1400,1900 crop the S19 entry below names — that
region turned out to be Ambi's moat, a canal/lock puzzle area, not a plain
shore; see docs/HANDOFF.md's hard-won-lessons for how that was found.
`tileEdgeArt` (src/world/tileset.js) is a real 4-neighbour mask now: 4
straight edges, 4 outer corners, and (where art exists — none does yet) 4
inner corners, replacing the old "first direction wins, no corners" rule.
A tile opts in with `family` + `edgeAgainst` (`edgeAgainst: 'water'` on
`grass`/`sand`/`sandRipple`) so a bank only grows against water — grass
meeting sand or mud is UNCHANGED, still the hard rectangle the entry below
describes, and is NOT this job.

**What is still open, in order of value:**

1. **The land/land fringe (grass vs sand vs mud vs stone) is not started.**
   This is the harder half of the S19 entry below and everything in it is
   still accurate: it needs its own per-pair art (a transition cell holds
   both materials' tones) and its own palette per ordered pair.
2. **Reef and abyss water were deliberately left unbanked.** `waterSReef`/
   `waterDReef`/`waterAbyss` do not carry `family: 'water'`, on purpose —
   those regions have their own rocky shore treatment (`rockFloor`) already
   and extending the same earthen bank there was out of scope; scoping
   whether they want the same bank or a rock-specific one is undone.
3. **Inner corners have no art.** The mask supports `innerUp/Down/Left/Right`
   (a tile nearly engulfed, connected to its own mass on one side only) and
   nothing defines them, so that case degrades to a single straight edge —
   graceful, not wrong, but not what a real peninsula tip should look like.
   Nothing in the current 273 rooms appears to need one (the room-shape pass
   below would be the place to find out for certain).
4. **The regional SHAPE of the ground (CLAUDE.md's Phase 2)** — grass and mud
   drawn as organic interlocking blobs rather than axis-aligned rectangles —
   is a room-DATA problem, not an art or engine one. This session did 8 of
   the wood region's 15 screens and 7 of the marsh region's 12 (the rest of
   each region is riptide/channel/gate rooms or sits on the sea rim — see
   docs/NEXT-SESSION.md for exactly which and why they were left). Every
   other region — `cliffs`, `dunes`, `reef`, `coral`, `salt`, `abyss`,
   `coast` — was surveyed by reading every room's grid and found NOT to have
   the same shape of problem: those regions' ground pairs are mostly one
   material and its own palette variant (already solved by `tileVariant`) or
   puzzle-room floors bounded by boulders/gates rather than meadows. If a
   future pass disagrees with that read, it should say which room and why
   before touching it — this is an eyes-on judgement call, not a census.


## EVERY GROUND BOUNDARY IS A STRAIGHT PIXEL EDGE — **LANDED (S39)**

**Done.** The 17 land/land pairs the overworld actually contains now interlock
along a wiggly fringe instead of meeting at a hard pixel edge. `West Bluff`'s
sand read as painted rectangles cut into a lawn, because it was; it reads as a
shape now. Screenshotted across coast, marsh, reef, salt, cliffs, dunes and
abyss before it was believed, per CLAUDE.md's rule on composited art.

**BOTH THINGS THIS ENTRY CALLED BLOCKERS WERE WRONG, and that is the reusable
part.**

1. *"`tileEdgeArt` takes the FIRST direction that matches and stops."* **Already
   fixed** — the water-rim work (S27) rewrote it as a full 4-neighbour mask with
   all 12 keys. This entry was simply stale, and a session could have spent a
   day rebuilding what was already there. **Re-read the code the entry names
   before believing the entry.**
2. *"`edgeArt` names one art per direction, with no way to say which
   neighbour."* True but not the real blocker. **The real blocker was that
   `family` cannot see a land/land join at all**: every dry ground carries
   `family: 'shore'` — that is exactly what lets the water rim fire against all
   of them — so grass and sand are the same family by construction, and
   `differs()` returns false. No amount of per-direction art would have helped.

**The fix is a SECOND comparison axis.** `material` is the specific ground and
`edgePairs` maps a neighbour's material to that pair's 12 mask keys.
`tileEdgeArt` checks it before the family path and runs it through the SAME
mask classifier (`pickByMask`, extracted for the purpose), so a fringe gets
real corners rather than the first direction that matched. Both fields had to be
added to `registerTiles` or the registrar drops them — CLAUDE.md's `liftLevel`
trap, hit again.

**204 tiles, none of them typed.** 17 pairs x 12 mask cases, composited at
install time from the two materials' own extracted textures (`installGroundFringes`
in tiles-core.js), so a re-rip of the terrain moves every fringe with it. All 12
cases fall out of one rule: a pixel belongs to the intruder if it lies past the
wiggle on ANY differing side, which makes corners and inner corners the union of
their edges rather than art of their own.

**The four-colour budget is the whole constraint.** A transition cell holds both
materials and a tile has four colours, so each side gets its two lightest;
grass's darkest speckle is dropped in a fringe cell and nothing else is.

**Only one side of each pair carries it** (`FRINGE_PAIRS` is ordered [carrier,
intruder]). Fringing from both sides doubles the transition to two tiles and
reads as a seam rather than a join.

**TIDE TILES DELIBERATELY CARRY NO MATERIAL.** `sandbar`, `tidePool`, `shoal`,
`seafloor`, `channel` and the reef tiles resolve to ground at some sea levels
and water at others, and several animate — the same reason `quadMayCover`
refuses an animated cell. A fringe that appeared and vanished as the conch was
sounded would be worse than none. With no `material` they never match, so this
needed no special case.

**It is not partial.** This entry's old warning — do not soften grass/sand while
mud/grass stays rectangular — is honoured: all 17 static pairs are covered,
including the near-identical ones (`stone|stonedk`, `sand|sandwet`), which were
screenshotted specifically because a fringe between two similar greys was the
most likely thing to read as noise. It does not.

Render-only: `artAt` is on the draw path and no fringe tile carries flags, so
passability is untouched. `replay` 51/51 with **no baseline re-recorded**, and
`check-strands`, `check-overworld`, `check-ground`, `check-placement`,
`check-playthrough` all green. `validate.mjs` learned to reach tiles through
`edgePairs`, or the 204 new names drown the one warning that sweep exists for.

## S3 left these: water edges, tree borders, and the cliff corner set

S3 extracted `cliff` and `cliffTop` from Seasons' terraced cliffs and built the
autotiler (`family` + `edgeArt`) that draws the lip from the neighbours. What it
found and did not do:

**Water edges (S3 job 2) are BLOCKED by the sheets, not by effort.** The
mechanism is now in place and would fit exactly — `Room.artAt` resolves the tide
before it compares families, so a derived shoreline would be correct at all
three tide levels automatically, which is the property the job asks for and the
reason the existing `foamN` was never placed in a single legend (a foam tile
placed by hand is wrong at two levels out of three). **The blocker is that the
water is ANIMATED and every sheet in `assets/sheets/` is a static map** —
`rip-terrain.py`'s header has said so since it was written: "The sheets are
static maps and hold no second frame, so water stays hand-drawn." Foam for four
directions at three frames each cannot be extracted from them. Either a sheet
with animation frames has to be found, or the foam has to be drawn to match
(`T24`), which is `R5`'s second branch. **Do not ship a one-sided foam edge**:
50 of the 52 static water cells in the overworld touch land, and foam on the
north side only is the same "reads wrong immediately" failure the prompt warns
about for cliffs without inside corners.

**Tree borders (S3 job 3): the premise does not survive checking the source.**
The job is to "break the period", and the source games do not. Crops of Seasons'
own forests show **every tree identical and repeating**, spaced across the
ground rather than packed. So giving our trees varied crowns would be a
deviation from the source, and `R9` says fidelity wins. What IS different is
that our rooms pack identical trees shoulder to shoulder into an unbroken wall
while the source spaces them and mixes other objects in — **that is a room-data
question across 1,000+ cells, not an extraction one**, and it carries the full
`T10` stranding risk, so it wants its own session with the floods run after
every batch. The 32x32 constraint recorded at `tiles-core.js` is real and
confirmed: every tree on every sheet is 32x32, and 643 of this game's vertical
tree runs are one row tall, so a quad tree cannot be used for them. (The `QUADS`
machinery in the ripper is empty and **the `quad` field it describes does not
exist in the engine at all** — `registerTiles` never named it, which is `T15`
again. Either implement it or delete the comment.)

**The cliff corner set is still missing, and now it shows more.** S3 added the
top lip only. `tileEdgeArt` takes any of up/down/left/right and returns the
first that matches, so sides are a data change away — but a cliff with a top and
sides and no CORNER piece reads wrong at every turn, and the corners on the
Seasons sheet are structural (they include the map's own void beyond the
cliff) rather than clean reusable cells. Picking them needs a region where a
cliff turns a corner against ordinary ground on both sides. Use
`rip-terrain.py --phase` over that region first: the whole-sheet phase is wrong
(`T64`).


## S2 left these: what the sheets could NOT cover for the ground pass

S2 extracted `grass` (Seasons' own field grass) and `grassClump`, retired the
hand-drawn `grass`, and gave `grass`/`grassDark`/`grassBog` a one-in-seven
scatter. What it looked for and did not find:

**`rockFloor` has no partner on any sheet, and it grids.** It is `g` in the
reef, cliffs and abyss legends, so it is a large-area ground, and rendered as a
whole room its cobble motif repeats visibly (see the ground montage in S2's
`docs/NEXT-SESSION.md` entry). It is a full four-tone tile — 23/26/24/25 across
the palette indices — and **nothing on any sheet in `assets/sheets/` shares that
profile**; every floor candidate found is three-tone. Either a fourth tone has
to be found, or `rockFloor` needs a second cell drawn to match (`T24`), which is
`R5`'s "if no sheet has it" branch and wants a person's eye. This is the biggest
remaining piece of the grid.

**`dFloor` has a tonal match that is a MOTIF mismatch, and it was reverted.**
`oracle-seasons-dungeon-backgrounds.png @ 258,42` profiles at 34/50/14 against
`dFloor`'s 27/53/18 — the closest partner found anywhere. It was extracted,
wired at one-in-nine and **backed out**: `dFloor` is a scallop and 258,42 is a
diagonal streak, so scattered through a floor it read as random patches rather
than as masonry. Recorded here with its coordinates so the next session does not
re-hunt it. **The lesson generalises: matching tone is necessary and not
sufficient — the motif has to match too**, and no number catches that.

**A pale grass and a dark grass exist and are not variants of ours.** The scans
found two more coherent grass families the game does not use: an index-0
dominant *pale tuft* field (`sp 2374,1378`, `sp 1289,400`, `ow 854,549`, `sp
1450,1` — all 81/13/5) and an index-2 dominant *dense blade* field (`sp
1047,565`, `sp 1321,936`, `ow 1820,1194` — all 5/45/49). Neither can be
scattered into our `grass`, whose dominant index is 1: a variant with a
different dominant tone reads as a patch, not as variation. They are whole
REGIONAL grasses — a bright meadow and a dark wood floor — and that is an S3
question about what regions should look like, not an S2 one.

**Sand, `sandWet`, `sandRipple` and `mud` were measured and deliberately left
alone.** Rendered at room scale they are fine-grained enough that no lattice
appears; they are already extracted, and there was nothing to fix. Changing them
would have been churn.


## The Keep's mooring ring reads as a block, and its silt ring reads better dry

**S255: the silt is DONE (the human's pick D):** pale rings under the
sea and two of Seasons' twinkles on every wet cache. **DECIDED S253: the post stays.** Searched both cartridges: no ring or cleat
exists. Offered Ages' bollard (Ancient Tomb $10), a ring in stone (Ages
underwater $8a) and Seasons' pilings ($b9), each in a Keep room
(docs/briefs/s253/art/); the human kept the post.

Two findings from P8/D6, and they are the small change left in an otherwise good
result. The Abyssal Keep is the second dungeon running whose mechanic is legible
in a still frame — `tools/shots/room-d6_1_2_3-tide1-px80.png` and `-tide2-` are
the same room one conch apart and a whole slab of masonry has gone under the sea
between them — so this is polish rather than the "silent failure" complaint that
D2, D3 and D4 all shipped with.

**The mooring is `ART.dPost` in the `stone` palette and it reads as a grey
block, not as something a line takes hold of.** It is the same art the game uses
for every post everywhere, which is correct extraction practice and is exactly
why it says nothing specific. What it wants is a RING or a cleat — a shape whose
silhouette says "hook this" — and `assets/sheets/` should be checked for one
before anything is drawn. This matters more here than it did for `dPost`'s old
decorative use, because in the Keep the post is the answer to the room.

**The silt cache is clearer on the dry pan than under the water.** `dSiltDry` is
dark rings on grey flagstone and `dSiltWet` is dark rings on light blue; both
read, but the marker is *sharper* at the sea where dredging it does nothing. The
thing that actually tells the player is the whole pan turning blue, which works —
so this is a second-order fix. A brighter or animated glint on the wet variant
would put the emphasis where the verb is. Compare
`tools/shots/room-d6_0_5_3-tide0-px80.png` against `-tide1-`.


## THE ONE THAT WORKED, AND WHY (P8/D5) — not a job, a precedent

Three dungeons in a row shipped with the same finding: the mechanic is legible
when it works and silent when it does not. D2's fork draws three dark blues four
RGB units apart. D3's torrents are ordinary deep water with a faster ripple. D4's
drained wheel is unmissable at MID and invisible at HIGH. All three are the same
mistake — **the state was carried by a shade of water.**

The Drowned Wood Shrine's bole is not. `dSnag` is `treeDark`'s trunk at LOW and
MID and `dWaterD` at HIGH: a whole 16x16 tile of art that is there or is not.
Nothing has to be compared to anything, it survives a still frame, it survives a
screenshot at 1x, and the Standing Grove at d5 3,5 teaches it with two 2x2 stands
before any room depends on it.

    node tools/shoot-rooms.mjs --tide=1 --px=72 --py=72 d5,0,3,5
    node tools/shoot-rooms.mjs --tide=2 --px=72 --py=72 d5,0,3,5

The precedent, and it is the answer to the three entries below as much as to
anything in D6: **when a tide state has to be readable, spend a tile on it, not
a shade.** The palette has nowhere near enough room to say four things in blue,
and every attempt to make it costs a session and lands on the backlog.

**S255: D5's `dSnarl` is Ages' seaweed now (the human's pick); the Spire's
and the Keep's snarls are still the bush.** One job the Shrine did leave: **`dSnarl` is the extracted bush in the dark-oak
palette**, which reads correctly as "cut this" and identically to every bush in
the game that a BOMB also opens. A snarl is sword-only by construction — `cut`
is its only transform — so the sprite is telling the player something false about
which of their items to reach for. Wants a kelp/weed frame off the sheets rather
than a recolour.

## A DROWNED WHEEL LOOKS EXACTLY LIKE A WORKING ONE (P8/D4) — ADDRESSED S146

`GustWheel.draw` paints a drowned wheel in the `deep` palette (its body
takes the water's colour; rim and slot show through), off the same
`drowned()` test the gust asks. A wheel under wind alternates `o_valve`
and `o_valve_turn`, so it visibly turns. Point 2 below (something at the
cone's mouth) is still open. The original entry follows.


The Cliffside Cistern is built on paddle wheels that jam under deep water and
turn in shallow. The mechanic is proved, the rooms are proved, and **the wheel
never says which it is.** `o_valve` is one sprite in every state — dry, wading,
drowned — so the fixture that the whole dungeon turns on carries no information
about the one property that matters about it.

The water half of the read is good where it works and absent where it does not,
and both halves were measured off screenshots rather than argued:

| | wheel's tile | how it reads |
|---|---|---|
| MID, not pumping | (38, 76, 140) | deep |
| MID, cone open | (70, 133, 175) | shallow — **and the undrained shaft three tiles away is still (38,76,140), so the difference is on screen side by side** |
| HIGH, not pumping | (38, 76, 140) | deep |
| HIGH, cone open | (38, 76, 140) | **identical.** The cone IS working — the water inside it is at MID — but `dWell` draws the same tile at MID and at HIGH |

Reproduce both with:

    node tools/shoot-rooms.mjs --tide=1 --px=68 --py=18 --bellows --dir=left d4,0,1,3
    node tools/shoot-rooms.mjs --tide=2 --px=68 --py=18 --bellows --dir=left d4,0,1,3

So the successful case teaches itself and the failing case teaches nothing: a
player pumping at the wrong sea cannot tell "my cone is not reaching that far"
from "my cone is reaching and one level down is still too deep". Those want
completely different responses — walk closer, or sound the conch — and the
screen distinguishes them not at all.

What it wants, in the order it should be tried:

1. **A drowned state for the wheel.** `GustWheel.drowned` already computes it
   every frame; it needs a second sprite — the same wheel with weed on it, or
   pale and out of focus the way the source games draw a submerged object — and
   `spriteName()` returning it. This is the whole fix for the fixture and it is
   about twenty minutes of pixels.
2. **Something at the cone's mouth that is not water.** The gust puffs
   (`BELLOWS_PUFF_EVERY`) are drawn at the near end only, so a cone reaching
   three tiles is signalled at one of them. Puffs travelling the length of the
   cone would say "this is where the wind is going" independently of whether
   the water under it changed.
3. **Do NOT solve it by making MID and HIGH different blues.** That is a change
   to the whole game's water for one dungeon's fixture, and it would break the
   Lens's reads as well.

Blocked on nothing but the drawing.

## A CURRENT IS INVISIBLE (P8/D3) — ADDRESSED S146

Torrents and riptides now draw the Ages current tile, extracted by
`tools/rip-terrain.py` from the loose-tile strip at the bottom-left of
`oracle-ages-overworld.png` (x 90..141, y 2852..2903; one row per direction,
four frames each). The dashes travel the way the water runs, at about the
speed it pushes (`TORRENT_ANIM_RATE`/`RIPTIDE_ANIM_RATE`, feel.js). Still
wanted: a person reading the Undertow cold. The original entry follows.


The Bogwater Sanctum is built on torrents: deep water that runs harder than a
swimmer can, so the surface route fails and the seafloor route works. The
mechanic is proved, the rooms are proved, and **the player cannot see it.**

`dTorrentE/W/N/S` reuse `waterD0` in the `deep` palette, exactly as the
riptides do, on the argument that the source games signal a current by how the
water MOVES rather than by a different blue. That argument is right about the
source games and wrong about what shipped here: the only difference between
still water and a torrent is `animRate` — 13 against 4 — so in a screenshot they
are the same pixels, and in motion the tell is a slightly faster ripple that
nobody has any reason to read as "this will carry you". Which WAY it runs is not
signalled at all.

Seen in `tools/shots/room-d3_0_2_3-tide1-px80.png`: the Undertow reads as a
handsome flooded drain and gives no hint that the water in it is moving.

What it wants, in the order it should be tried:

1. **Directional foam.** The Oracles draw moving water as a surface pattern that
   travels, not as a colour. Two or three frames of foam streaks offset along
   the push vector, drawn over the water tile, would say both "current" and
   "this way" in the source games' own vocabulary. It is a new animated overlay
   rather than a new tile, so it does not disturb the tide-variant machinery.
2. **A cheaper stopgap** if that is too much: reuse the existing wake/foam
   effect (`spawnEffect('foam', …)`) spawned along torrent tiles, which is
   already how wading is signalled.
3. **Do NOT solve it with a different blue.** That is the hand-drawn drift
   ART-DIRECTION warns about, and it would make a torrent read as a different
   substance rather than as the same water moving.

Blocked on nothing but the drawing. Until it lands, every torrent room in the
game is a room the player learns by being swept out of it once.

## Dungeon map rips (P7.5) — BLOCKED ON ASSETS

P7.5 is written against four Oracle of Seasons dungeon map rips: **Ancient
Ruins, Explorer's Crypt, Poison Moth's Lair and Dancing Dragon Dungeon**. They
are not in `assets/sheets/`. Everything in P7.5 that depends on them is
therefore not done:

- **The colour-register decision** (steps 1–3). See docs/ART-DIRECTION.md,
  "The colour register of the sheets" — the evidence that can be gathered
  without the maps is recorded there, and it is not enough to decide on. This
  is explicitly the user's call, not a session's.
- **Tiledefs for those four dungeons** (step 8). Nothing to derive them from.
  Note the EXISTING dungeon map did yield eight themes — see below — so what is
  blocked is the extra material those four would add, not the technique.
- Their entries in `MAPS` at the top of `tools/rip-dungeon-maps.py`. Adding
  them is the only change the tool needs once the files land.

## What P7.5 DID land

`tools/rip-dungeon-maps.py` exists, works, and is proven on the one stitched
full-floor map that IS in the repo, `oracle-seasons-dungeon-backgrounds.png`:

- 24389 cells scanned across 18 bands and 157 blocks, **2181 unique**.
- Output is `assets/tilesets/seasons-dungeons.png` (a 16-column deduplicated
  tileset, frequency-ordered) plus `seasons-dungeons.json`, which records for
  every tile its occurrence count and one map coordinate where it appears.
- `node tools/check-tilesets.mjs` re-runs the ripper and fails unless it is
  byte-identical, and also fails if the manifest loses its frequency counts or
  its ordering.

**The alignment trap, because it will happen again.** The first cut gridded
every band from the image's global content edge and reported 4936 unique tiles.
That number looks like a working deduplicator. It was noise: a stitched sheet
does not align its floors to a common origin, so a floor offset by 8px turns
one wall tile into a family of sixteen. The grid must start at each BLOCK's own
top-left corner — `blocks_in()` finds them by splitting each band on
all-background columns. The honest ratio is 2181/24389, and the most common
tile occurs 1244 times, which is what a wall should look like.

## Dungeon themes (P7.5 step 8) — LANDED

Eight dungeons shared one legend and therefore one look: `dFloor` and `dWall`
in a different palette, eight times. They now have eight themes, extracted from
the map by `tools/rip-dungeon-themes.py`:

| Dungeon | Floor | Wall |
|---|---|---|
| d1 Tidewash Grotto | pale scalloped flagstone | blue brick courses |
| d2 Coral Spire | blue scored flagstone | rose-bevelled blocks |
| d3 Bogwater Sanctum | gold lattice on olive | knurled gold-olive masonry |
| d4 Cliffside Cistern | sunken tan panels | cold studded wall |
| d5 Drowned Wood Shrine | amber lozenge tiling | brown brick courses |
| d6 Salt Pan Vault | bleached rosette | pale bevelled blocks |
| d7 Reef Palace | rosette flagstone | gold-studded wall |
| d8 Abyssal Keep | studded violet-black | violet capstone masonry |

**A theme is a legend, not a room edit.** `registerLegend(name, overrides,
'dungeon')` points five characters — floor, cracked floor, wall, bombable wall,
block — at themed tiles and inherits everything else. A dungeon changes its
look by changing one `legend:` field and not one character of one room grid
moves. `validate.mjs` asserts every themed tile carries EXACTLY the flags of
the shared tile it stands in for, so a theme can never change where the player
can walk.

### Three things this cost, all of which will recur

**A wall tile must tile with itself in BOTH axes.** The first cut picked
`hatchWall` and `forgeWall` for four dungeons off a single-cell contact sheet.
In game they came out as vertical stripes: both are wall RUNS, directional by
construction, and repeating one down a two-tile border reads as a picket fence.
There is no substitute for rendering a 4x4 tiling of a candidate and looking at
it. What does tile in both axes is bevelled block grids and brick courses.

**`registerPalettes` silently drops anything that is not exactly four
colours.** A flat tile can have two or three, so its palette registered
nothing, its tiledef named a palette that did not exist, and it drew in the
fallback. `validate.mjs` caught it and nothing else would have. The ripper pads
to four now. `rip-terrain.py` emits the same short arrays and has never
noticed, because it does not install its palettes.

**A tile on a room boundary carries the room frame.** Both copies of the pale
panelled flagstone on the map have a stripe of the stitcher's frame bled into
the right edge. The deduplicator cannot know that is not art — it is different
pixels, so it is a different tile, and it dedupes to itself perfectly. Always
check a pick against the contact sheet.

**And one legibility rule.** d5's floor and wall were both brick courses, so
the room read as one continuous texture with no line between what you can walk
on and what you cannot. A theme has to keep floor and wall legible before it is
allowed to be atmospheric.

## The 60-tile limit

P7.5 says to stop after the 60 most common tiles per dungeon and log the rest
here. That limit applies to the TILEDEF pass, which has not started — the
tileset and manifest carry all 2181 so the cut can be made against real
frequencies rather than re-ripped. The manifest is already in frequency order,
so "the top 60" is `doc.tiles.slice(0, 60)`.

## A tide gauge fixture (new, from P8/D1)

**DONE S245.** Oracle of Ages' Spirit's Grave has the grammar (interaction21
subid 4: a flame that reports the tile beside it, in red, yellow or blue); the
human chose the simpler form, a torch that is LIT ONLY WHILE ITS WELL READS
RIGHT. `gaugeTorch` (objects.js `GaugeTorch`): Seasons' own torch, lit and
unlit, one over each well of the Two Gauges and one by each mark of the Drip
Vault (the basin's under its wall). It catches light with the torch's sound;
fire does nothing to it; leaning on it says nothing. The plaques now say
which torches to light. check-lean section 3 proves it. The history below
stands.

D1 has two rooms whose door opens only when one well reads drained and another
reads drowned (`0,4,3` and `0,1,1`). The rule is legible on paper and half
legible on screen: the two gauge tiles ARE wells, so their state is visible as
the water in them, and a plaque beside the door says what the door wants — but
nothing marks the two tiles as a matched pair, and nothing on the door shows
which of its two marks is currently satisfied.

What it wants is a small fixture: a carved mark or a float-and-chain that reads
lit/unlit, one beside each gauge and two on the door. It is a 16x16 with two
states, and it is the difference between the puzzle being read and being
stumbled into. Check `assets/sheets/oracle-seasons-tileset-subrosia.png` first —
it is the one true tileset in the repo and it carries dungeon fixtures.

Until it exists, both rooms lean on the plaque, and a session that plays them
should say whether the plaque is enough.

## The Lens shows three dark blues (new, from P8/D2)

**CLOSED S245.** Looked at again in the real engine (the Sounding Fork at
LOW, MID, HIGH): through the Lens's whole-room flicker (S220) the three read
plainly — pale speckled shallow water, a black pit, dark rippled deep water.
The "depth mark" fix (2 below) was checked against every dungeon floor of
both cartridges, rendered from the disassembly (tools/oneshot/oracle-study):
NEITHER Oracle draws a lip on dungeon water — Mermaid's Cave and the
Dancing Dragon's pools sit straight against the floor — so the human chose
to add none. Only the overworld's shores have a rim, and ours already does.

**S220: the overlay is gone.** The Lens now draws the next tide's room whole
on alternate frames (`LENS_FLICKER_L1`), so each tile is shown in its own
colours rather than blended 80% over a black pit; the table below measured the
old blend and no longer describes the game. The next-tide frames are a still
(`Room.renderAt`), so the TEXTURE difference reads and the MOTION one still
does not. The rest of this entry stands as the history of the question.

**This is the biggest legibility problem the game has, and it was found by
looking rather than by a checker.** The Brineglass Lens draws the room at the
next tide level as a ghosted overlay. In D2's forks the player has to read that
overlay for the only question the dungeon asks: is that shaft going to be
ankle-deep water, an open hole, or over my head? The three answers are
`dWaterS`, `dPit` and `dWaterD`, and all three are dark blue. Under a
half-opacity ghost over a black pit they come out 4-6 units apart in RGB.

Measured, at three ghost opacities (mean RGB of a throat in `d2 1,2,2`; the
numbers were kept in `src/data/feel.js` beside `LENS_GHOST_ALPHA` until S220
removed it):

| ghost | wadeable | a hole | drowning |
|---|---|---|---|
| 0.55 | (23, 33, 51) | (17, 21, 38) | (19, 27, 48) |
| 0.80 | (26, 38, 58) | (17, 21, 38) | (20, 29, 53) |
| 1.00 | (28, 40, 60) | (17, 20, 38) | (21, 30, 55) |

The opacity was raised from 0.55 to 0.80, which is a real improvement and is
not the fix. Opacity cannot separate three colours that are already the same
colour. What is genuinely different between the three on screen is TEXTURE and
MOTION — shallow water carries horizontal ripple lines and animates at rate 11,
deep water is speckled and animates at 13, a pit is flat and does not animate
at all — and a still screenshot throws all of that away. So the honest state is:

* **water vs no water reads.** A player will see which shafts fill.
* **shallow vs deep reads WEAKLY**, and that is the read D2's second fork turns
  on. It has not been watched in motion by a person.

Three things could fix it, in ascending cost:

1. **Give the ghost its own palette** rather than drawing the terrain's. The
   Lens already lays a cyan wash over the room; if the preview drew shallow
   water in a light tint and deep water in a dark one, the distinction would
   be carried by the Lens rather than borrowed from the terrain.
2. **A depth mark on the tile itself** — the source games mark a drop-off with a
   lighter lip. That is a terrain change, and it would help outside the Lens too.
3. **Sound.** Nothing in the Lens is audible.

Do not settle this from the table above. It wants a person holding the button.

## The Maku Tree and the Great Fairy are hand-drawn beside their own sheet

New from PT step 4, and cheap. `oracle-seasons-nonhuman-races.png` is extracted
from now (`tools/rip-races.py`, fourteen frames, the four peoples), and the two
biggest things on it were left behind: **the Maku Tree's face and the Great
Fairy, both at full size.** `npc_maku` is a 16x16 hand-drawn impression of an
object the source draws several cells across — the exact complaint that got the
trees rebuilt as blocks — and the Maku Tree is the character the player is sent
back to after every dungeon.

The block machinery that a multi-cell building needs already exists
(`registerBlocks`, `Room.expandBlocks`), but a Maku Tree is an ENTITY rather than
terrain, so this wants the sprite manifest's `expectedSize` route instead:
`link_hold_*` is the worked example of a frame larger than its cell and how it is
anchored. `assets/sheets/oracle-seasons-maku-tree.png` is a whole sheet of just
that character and has never been opened either.

Also still on the races sheet: the Gorons, and several more Zora and Tokay
poses — including the second walk frames that would let a townsperson stride
rather than merely turn.

## The cliff family — the survey is done, the decision is not

**DECIDED S253: keep ours.** Ages' pieces were mocked by the autotile rule
below on four real screens (docs/briefs/s253/cliffs/) and the human kept the
current cliff. Note for any later look: Ages' cliff cells sit at grid phase
(2, 2) — top lip 402,242, face 402,258, foot 402,274 — not (2, 8).

PT step 5's big item, and a session spent the expensive half of it: **finding
the art.** What follows is the survey, so the session that does the cliffs
starts at the design question rather than at a sprite sheet.

**The source is `assets/sheets/oracle-ages-overworld.png` at phase (2, 8)** —
the same phase `rock` and `bush` were taken at, verified against them
(418 mod 16 = 2, 936 mod 16 = 8). Labrynna Present is built almost entirely out
of cliff edges, so every case appears in situ rather than as a palette a ripper
has to guess the arrangement of. A complete run, checked against a grid overlay:

| Piece | Cell | What it is |
|---|---|---|
| N lip, interior | 402, 248 | the bright blue-white band, then rock |
| face, interior | 402, 264 | the repeating middle course |
| S foot, interior | 402, 280 | the base course, meeting ground below |
| NW corner | 386, 248 | the rounded outside corner |
| W edge | 386, 264 | |
| SW corner | 386, 280 | |
| a W-facing lip | 450, 280 | the vertical band, for a mass whose left side is the drop |
| an E edge against water | 466, 392 | |

`node tools/preview.mjs --tiles --scale=2` shows what the game has instead: one
`cliff` art, a texture of stone courses, palette-swapped eight ways
(`cliffDk`, `cliffSand`, `cliffRust`, `cliffCoral`, `cliffMarble`, `cliffAbyss`,
`cliffCracked`, plus `cliffTop`, which is the only piece an author places by
hand and the only one that admits a cliff has a top).

**THE DECISION, and it is the reason this is not a swap.** The Ages cliff is a
PLATEAU EDGE — a drop seen from above, with its bright lip on the side you would
fall off. This game's cliff is a WALL seen from the front. Those are different
objects and no coordinate list settles which one Thalassia has. Two honest
answers:

1. **Autotile the existing tiles.** A tiledef carries a `family`, the room picks
   the piece from which orthogonal neighbours share that family (off-room counts
   as SAME, so a cliff running off a seam grows no lip), and every screen in the
   game gains lips and corners with **no screen re-authored and no flag
   changed** — which is what makes it safe, because a cliff is F.SOLID and a
   solid tile severs screens. Needs the full 16-mask table, so it needs the four
   corner pieces above plus their mirrors, and `registerTiles` must be taught the
   new field IN THE SAME COMMIT (the `liftLevel` trap).
2. **Re-author by hand**, giving authors a vocabulary of named pieces. Truer to
   how the Oracles' own maps are built, and it is 120 screens of work with a
   connectivity checker to run after each one.

Option 1 is the recommendation. It is one function, it is testable against every
existing screen at once, and option 2 stays available on top of it.

## Carried over from docs/NEXT-SESSION.md

- **The `cliff` family** — surveyed above; the decision is what is left.
- **The `ledge` families** — four directions, nine palette variants each.
- ~~All six Essences share one orb~~ **DONE** (S19). They are six BELLS now:
  one silhouette — same loop, same rim, same clapper, so a row of them reads as
  a set — with a different mark on the body, which is the only part that
  varies and therefore the part that is legible at 16 pixels. Tide lines, a
  coral sprig, a bog reed, a terrace of steps, a ribbon of kelp, a crown, in
  that order, matching what the six are already CALLED in `src/data/story.js`.
  `p_tidebell_0/_1` is the unmarked bell the ending card holds up: six marked
  bells become one plain one. Hand-drawn — no sheet has our Essence — and the
  story cards had to be given `pal: 'essence'` explicitly, because the old orb
  used only index 0 and looked white in whatever palette it landed in.
- `sign`, `dBlock`, `dStairs`, `spikes`. Not found on a sheet yet; the
  Subrosia tileset is the one to mine, being the only true tileset in the repo.
- ~~`pot`~~ **DONE** (S19) — the Seasons dungeon backgrounds at 900,42, a PROP
  in `tools/rip-terrain.py`. It was NOT on the Subrosia tileset and that is why
  two sessions looked and did not find it: it is on the DUNGEON sheet, in rows
  of six against the ice room's north wall, and it was found by colour rather
  than by the seamless scan (a prop does not repeat, which is the definition of
  a prop). The hand-drawn one was a brown SPHERE — a circle with a highlight,
  no lip, no shoulder, no base — in 21 placements across the dungeons.
- ~~`caveMouth`~~ **DONE** — the Subrosia tileset at 176,1632, a full-cell PICK
  in `tools/rip-terrain.py`. The hand-drawn one was a rectangular frame with a
  hole in it and is on record as the reason three doors in a row once read as
  holes in the grass.
- **`palm` is 32x32, like every Oracle tree** — the Subrosia tileset at
  96,1616 through 127,1647, four cells on sand. It cannot be a straight swap:
  `palm` is one tile on the `dunes` legend's `T`, so taking the real one means
  making it a BLOCK (`registerBlocks` exists now) and re-authoring every dunes
  screen. Same shape of problem as the cliff below.
- **Water is still hand-drawn** and is genuinely blocked: every terrain sheet
  in the repo is an assembled static map, so there is no second animation frame
  to extract. It needs a sheet that has one.

## Boss art (S75) — sheets exist; extraction is the wrong move anyway

`docs/prompts/STATE.md`'s rotation #3 (boss-art) asks, for each of the
game's eight dungeon bosses, whether a `rip-bosses.py` extraction path
exists or whether the writeup should say why not. CLAUDE.md and STATE.md
both currently say "there is no rip script for it today" as if the
premise were that no source sheet exists. **That premise is wrong; the
sheets are there.** A web search this session found individual Oracle of
Seasons boss sprite sheets on spriters-resource.com — Onox, Gohma,
Digdogger, Gleeok, Mothula, Twinrova, Aquamentus, Dodongo are all
catalogued (`https://www.spriters-resource.com/game_boy_gbc/thelegendofzeldaoracleofseasons/`),
and Oracle of Ages has its own Enemies & Bosses and Minibosses pages on
the same site, not individually catalogued here for time but confirmed
to exist. **The answer is still no, for a reason that has nothing to do
with availability.**

**The eight bosses** (`src/data/bosses.js`'s own list): Gohmaraq (giant
crab), Anemos (anemone), Gloomtide (splitting bog creature), Wyverna (sea
wyvern), Rootmaw (drowned tree), Brinehulk (salt golem), Thalassor (giant
eel), Nereth (the Drowned King, final boss). None of the eight Oracle of
Seasons bosses found is a crab, an anemone, a bog thing, an eel, a
drowned tree, or a salt golem — no coincidental type overlap to even
weigh. The one real candidate is Wyverna: Aquamentus and Gleeok are both
winged dragon-type bosses, and "sea wyvern" is the same broad creature
class.

**Weighed that one seriously, and the answer is still no — CLAUDE.md's
own rule for the trade items says why, verbatim, and it generalises.**
The rule that blocked extracting Seasons' trade characters
(`sprites-trade.js`'s own header: "Extracting them would have imported
the other game's design, which is the one borrowing CLAUDE.md forbids:
the surface is theirs, the subject is ours") is not really about trade
items specifically — it is about the difference between a GENERIC,
recurring creature TYPE (an octorok, a keese, a villager — these repeat
across dozens of Zelda games as shared genre grammar, which is exactly
why extracting them was fine) and a SPECIFIC, individually-authored
character whose design IS its identity within one game (a named trade
NPC, a named boss). Aquamentus is not "a generic dragon enemy" the way
an octorok is "a generic tentacle enemy" — it is THE dragon that guards
the end of level 1, a specific character, however often the archetype
recurs series-wide. Pulling its sprite for Wyverna — even just its
silhouette, even recoloured — would make Wyverna legible as "Aquamentus,
but wet," which is exactly the shape Design rules already reject for
items ("No item may be a straight port of an Oracle item... 'it's the
hookshot but wet' isn't done") and which applies at least as strongly to
a boss, where the silhouette carries more of the character's identity
than any one item's shape does.

**Conclusion: no boss gets a `rip-bosses.py` path.** All eight stay
hand-drawn, per `sprites-bosses.js`'s own header, for the same reason
every trade item and every original overworld terrain feature stays
hand-drawn: nothing on any source sheet is a thing this game's own
bosses are, and the one place a generic-creature-type argument might
have applied (Wyverna, against the dragon-type bosses), the boss in
question is still specific enough that using it would import
characterisation, not merely surface grammar. `docs/prompts/STATE.md`'s
rotation #3 is DONE by its own wording (a writeup exists, per boss, why
extraction doesn't apply) without any code or asset change.
