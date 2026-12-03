// Core tile art: the universal tiles used by every region. Regional and dungeon
// tile packs extend this set. See gfx/art.js for the pixel grammar and
// world/tileset.js for the tile-definition contract.
//
// All background tiles are exactly 16x16. Tiles with transparent pixels declare
// `underArt` so a base tile is drawn beneath them.

import { tiles as tileSheet } from '../gfx/art.js';
import { registerTiles, registerBlocks, F, declareAnimArt, registerTransforms } from '../world/tileset.js';
import { TERRAIN_ART, TOWN_ART, TOWN_PALETTES, TOWN_BLOCKS, HORON_GROUND } from './tiles-terrain.js';
import { registerPalettes, PALETTES } from '../gfx/palettes.js';
import { DUNGEON_THEME_ART, installDungeonThemePalettes } from './tiles-dungeon-themes.js';
import { STEPSTONE_ART, STEPSTONE_PALETTES } from './tiles-stepstones.js';
import { MAKU_PALETTES, MAKU_TILE_ART, MAKU_GROVE } from './tiles-maku.js';
import { TORRENT_PUSH, TORRENT_ANIM_RATE, RIPTIDE_ANIM_RATE, WHIRLPOOL_ANIM_RATE, SEAWEED_ANIM_RATE, BELT_ANIM_RATE } from './feel.js';

const HAND_ART = {
  // ---- ground -------------------------------------------------------------
  //
  // `grass` USED TO BE HERE and is gone: it is extracted now, from Seasons'
  // own field grass, by tools/rip-terrain.py. It was a flat field of one tone
  // with fourteen dark speckles in a fixed constellation, and repeated across a
  // screen that constellation was the visible grid — a regular lattice of dots
  // on a 16-pixel pitch. It is retired rather than kept as a fallback because
  // `R5` says extract what a sheet has, and a hand-drawn tile left next to the
  // extracted one that replaced it is how the two slowly diverge.

  grassTuft: `
    1111111111111111
    1112111111111111
    1122211111121111
    1112111111222111
    1111111111121111
    1111111111111111
    1111111211111111
    1111112221111111
    1111111211111111
    1111111111111111
    1211111111112111
    2221111111112221
    1211111111112111
    1111111111111111
    1111112111111111
    1111111111111111`,

  flowers: `
    1111111111111111
    1111111111111111
    1112111111101111
    1111011111011111
    1111111111111111
    1011111111111111
    1111111111111101
    1111111111111111
    1111111111111111
    1111011111111111
    1111111111101111
    1111111111011111
    1111111111111111
    1011111111111111
    1111111111111101
    1111111111111111`,

  tallgrass: `
    1121111211112111
    1121121211212111
    2112121121212121
    2112121121212121
    2212212212212212
    1221221221221221
    1122112211221122
    1121121121121121
    1121111211112111
    1121121211212111
    2112121121212121
    2112121121212121
    2212212212212212
    1221221221221221
    1122112211221122
    1121121121121121`,

  sand: `
    1111111111011111
    1111111111111111
    1121111111111111
    1111111111111211
    1111101111111111
    1111111111111111
    1111111112111111
    1011111111111111
    1111111111011111
    1111111111111111
    1121111111111111
    1111111111111211
    1111101111111111
    1111111111111111
    1111111112111111
    1011111111111111`,

  sandWet: `
    1111111111111111
    1101111111011111
    1111111111111111
    1111211111111211
    1111111111111111
    1111111111111111
    1011111101111111
    1111111111111111
    1111111111111111
    1101111111011111
    1111111111111111
    1111211111111211
    1111111111111111
    1111111111111111
    1011111101111111
    1111111111111111`,

  sandRipple: `
    1111111111111111
    2211112222111122
    1111111111111111
    1111111111111111
    1122221111222211
    1111111111111111
    1111111111111111
    2211112222111122
    1111111111111111
    1111111111111111
    1122221111222211
    1111111111111111
    1111111111111111
    2211112222111122
    1111111111111111
    1111111111111111`,

  mud: `
    1122111111221111
    1221111122111111
    1111111111111112
    2111112211111121
    1111121111111211
    1111211111112111
    1222111111221111
    1111111122111111
    1122111111221111
    1221111122111111
    1111111111111112
    2111112211111121
    1111121111111211
    1111211111112111
    1222111111221111
    1111111122111111`,

  // ---- water: three animation frames each ---------------------------------
  waterS0: `
    1111111111111111
    1111111111111111
    0011000011000011
    1111111111111111
    1111111111111111
    1111111111111111
    1100001100110000
    1111111111111111
    1111111111111111
    1111111111111111
    0011000011000011
    1111111111111111
    1111111111111111
    1111111111111111
    1100001100110000
    1111111111111111`,
  waterS1: `
    1111111111111111
    1111111111111111
    1100110000110000
    1111111111111111
    1111111111111111
    1111111111111111
    0011000011001100
    1111111111111111
    1111111111111111
    1111111111111111
    1100110000110000
    1111111111111111
    1111111111111111
    1111111111111111
    0011000011001100
    1111111111111111`,
  waterS2: `
    1111111111111111
    1111111111111111
    0000110011000011
    1111111111111111
    1111111111111111
    1111111111111111
    0000001100001100
    1111111111111111
    1111111111111111
    1111111111111111
    0000110011000011
    1111111111111111
    1111111111111111
    1111111111111111
    0000001100001100
    1111111111111111`,

  // waterD0..3 — SUPERSEDED by the extracted Ages lake-and-river water in
  // tiles-terrain.js (tools/rip-terrain.py, the loose-tile strip of
  // oracle-ages-overworld.png), all four of the source's own frames. The
  // hand-drawn three that stood here were removed rather than left shadowed.

  // Water meeting land: a foam edge, one per side.
  foamN: `
    0000000000000000
    1001100110011001
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111
    1111111111111111`,

  // ---- rock / cliff -------------------------------------------------------
  cliff: `
    3333333333333333
    1111111111111111
    1111111111111111
    1211111111111121
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    1111112112111111
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    2222222222222222`,


  cliffTop: `
    2222222222222222
    2111111111111112
    2111211111121112
    2111111111111112
    2112111111111212
    2111111111111112
    2111111211111112
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    1211111111111121
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111`,

  rockFloor: `
    1111211111112111
    1112111111121111
    1111111111111111
    2111111211111112
    1111111111111111
    1111112111111121
    1211111111211111
    1111111111111111
    1111211111112111
    1112111111121111
    1111111111111111
    2111111211111112
    1111111111111111
    1111112111111121
    1211111111211111
    1111111111111111`,



  // ---- props (transparent, need underArt) ---------------------------------
  // A whole tree in ONE cell, because the game's rooms place trees one cell at
  // a time — 643 of its vertical tree runs are a single row tall. Every tree in
  // every Oracle sheet is 32x32, so this is drawn to match rather than
  // extracted: the source's silhouette (light crown, scalloped foliage line,
  // flared trunk) at the size the map actually uses. Index 2 is the trunk, so
  // it needs a palette with wood in it — see `treeoak` in gfx/palettes.js.
  tree: `
    ....33333333....
    ..333300003333..
    .33000000000033.
    3300000000000033
    3000000000000003
    3001100000011003
    3011110000111103
    3111111001111113
    3111111111111113
    .33111111111133.
    ..333322223333..
    ....33222233....
    ......3223......
    ......3223......
    .....322233.....
    ....32222233....`,

  palmTree: `
    ......33........
    ...333113330....
    ..3111111111330.
    .3311011111113..
    3111133113311133
    ..33..3223..33..
    ......3223......
    ......3123......
    ......3123......
    ......3123......
    ......3123......
    ......3123......
    ......3123......
    .....331233.....
    ....3312233.....
    ...331122233....`,

  bush: `
    ................
    ................
    ....33333333....
    ..331111111133..
    .31110111101113.
    3111111111111113
    3111121111211113
    3111111111111113
    3111111111111113
    .31111111111113.
    ..331111111133..
    ....33222233....
    ......3223......
    ................
    ................
    ................`,

  rock: `
    ................
    ................
    ....33333333....
    ..331111111133..
    ..311101111113..
    ..311111111123..
    ..311111111223..
    ..311111122223..
    ..311111222223..
    ..331122222233..
    ....33222233....
    ................
    ................
    ................
    ................
    ................`,

  // SUPERSEDED by the extracted pot in tiles-terrain.js (Seasons' own dungeon
  // pots, `rip-terrain.py` PROPS). Kept the way `sand` and `mud` are kept, as
  // the fallback if that pick is ever pulled — but do not edit it and do not
  // read it as what the game draws. What it was, and why it had to go: a brown
  // SPHERE. A circle with a highlight, no lip, no shoulder, no base. A Zelda
  // pot is read at a glance by its RIM, and in 21 placements across the
  // dungeons this one read as a polished boulder.
  pot: `
    ................
    .....333333.....
    ....31111113....
    ...3111111113...
    ..311110111123..
    ..311111111223..
    ..311111112223..
    ..311111122223..
    ..311111222223..
    ..311112222223..
    ..331122222233..
    ...3312222333...
    ....33333333....
    ................
    ................
    ................`,

  sign: `
    ................
    ................
    .33333333333333.
    .30000000000003.
    .30333033303303.
    .30000000000003.
    .30330330330003.
    .30000000000003.
    .33333333333333.
    ......3223......
    ......3223......
    ......3223......
    ......3223......
    ......3223......
    .....332233.....
    ................`,



  // --------------------------------------------------------------------------
  // THE SIX DUNGEON DOORS.
  //
  // A dungeon was entered through the same cave arch as a grotto, so nothing on
  // the overworld said which holes in the rock were the six places the game is
  // actually about. These are carved gates, 32x32, cut into four quadrants and
  // stood up by `installDungeonPortals` as 2x2 blocks — the same machinery the
  // town's buildings use.
  //
  // THE GRAMMAR IS THE SOURCE'S AND THE BUILDING IS OURS. Every carved door in
  // Holodrum and Labrynna stacks the same four things: a crown that breaks the
  // top line so the shape is not a box, a cornice that overhangs, a frieze
  // carrying one plaque, and two pillars either side of a black arch. What is
  // ours is what is ON the plaque — each dungeon's own argument with the tide,
  // the one from docs/DUNGEON-STATUS.md — and the ramp it is cut in, which is
  // its region's rock with a near-black at index 3 so the doorway is a hole
  // rather than a dark brown rectangle.
  //
  // The gaps between the crown's merlons are transparent, so the cliff each
  // gate is set into shows through them. That is the whole reason the crown is
  // there: it is what stops a 32x32 slab from reading as a slab.
  //
  // Drawn rather than extracted because no sheet has these doors — they are
  // six dungeons the source games never had. Read ART-DIRECTION.md before
  // touching them: three colours plus transparency, a hard 1px outline, no
  // dithering, and they have to sit beside extracted terrain without betraying
  // which is which.
  // Tidewash Grotto — the sea goes down its throat
  portalD1TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113200000
    3001111113200000
    3001111113220000
    3001111113222000
    3001111113222200
    3001111113222220
    3001111113222220
    3001111113333333`,
  portalD1TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    0000023111111223
    0000023111111223
    0000223111111223
    0002223111111223
    0022223111111223
    0222223111111223
    0222223111111223
    3333333111111223`,
  portalD1BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD1BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // Coral Spire — the sea carries you up it
  portalD2TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113222220
    3001111113222200
    3001111113222000
    3001111113220002
    3001111113200222
    3001111113222220
    3001111113222220
    3001111113333333`,
  portalD2TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    0222223111111223
    0022223111111223
    0002223111111223
    2000223111111223
    2220023111111223
    0222223111111223
    0222223111111223
    3333333111111223`,
  portalD2BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD2BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // Bogwater Sanctum — one height, and only one
  portalD3TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113222222
    3001111113200000
    3001111113200000
    3001111113222222
    3001111113200000
    3001111113200000
    3001111113222222
    3001111113333333`,
  portalD3TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    2222223111111223
    0000023111111223
    0000023111111223
    2222223111111223
    0000023111111223
    0000023111111223
    2222223111111223
    3333333111111223`,
  portalD3BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD3BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // Cliffside Cistern — the keyhole the water turns
  portalD4TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113222200
    3001111113222000
    3001111113222000
    3001111113222200
    3001111113222200
    3001111113222000
    3001111113220000
    3001111113333333`,
  portalD4TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    0022223111111223
    0002223111111223
    0002223111111223
    0022223111111223
    0022223111111223
    0002223111111223
    0000223111111223
    3333333111111223`,
  portalD4BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD4BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // Drowned Wood Shrine — something that floats
  portalD5TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113222220
    3001111113222220
    3001111113220000
    3001111113222000
    3001111113222222
    3001111113200220
    3001111113222002
    3001111113333333`,
  portalD5TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    0222223111111223
    0222223111111223
    0000223111111223
    0002223111111223
    2222223111111223
    0220023111111223
    2002223111111223
    3333333111111223`,
  portalD5BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD5BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // Abyssal Keep — the seal Nereth set across the road
  portalD6TL: `
    ..333333....3333
    ..300003....3000
    ..311113....3111
    ..311113....3111
    .333333333333333
    3000000000000000
    3222222222222222
    3001111113333333
    3001111113202220
    3001111113220200
    3001111113222000
    3001111113200020
    3001111113222000
    3001111113220200
    3001111113202220
    3001111113333333`,
  portalD6TR: `
    3333....333333..
    0003....300003..
    1113....311113..
    1113....311113..
    333333333333333.
    0000000000000003
    2222222222222223
    3333333111111223
    0222023111111223
    0020223111111223
    0002223111111223
    0200023111111223
    0002223111111223
    0020223111111223
    0222023111111223
    3333333111111223`,
  portalD6BL: `
    3333333333333333
    3000000000000000
    3100111122111333
    3100111122113333
    3100111122133333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3100111122333333
    3222222222333333
    .333333333333333`,
  portalD6BR: `
    3333333333333333
    0000000000000003
    3331110011112213
    3333110011112213
    3333310011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333330011112213
    3333332222222223
    333333333333333.`,

  // ---- transitions --------------------------------------------------------
  caveMouth: `
    3333333333333333
    3222222222222223
    3221111111111223
    3211133333311123
    3211333333331123
    3213333333333123
    3213333333333123
    3213333333333123
    3213333333333123
    3213333333333123
    3213333333333123
    3213333333333123
    3213333333333123
    3211333333331123
    3221133333311223
    3333333333333333`,

  stairsDown: `
    3333333333333333
    1111111111111111
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    2222222222222222
    3333333333333333
    1111111111111111
    1111111111111111
    2222222222222222`,

  // The lip of a one-way drop, facing south. The old art was two dark bands and
  // read as a painted line on the floor rather than an edge you can fall off.
  //
  // Three things make a drop read in a top-down game, and the tile needs all
  // three: a *lit* top edge catching the light, a face tall enough to be a
  // height rather than a border, and a shadow that falls onto the ground below.
  // The face is nine rows here — a thin one is what made the first attempt
  // vanish into the Drowned Wood's greens.
  //
  // Both ends are transparent on purpose. The top two rows let the room's own
  // ground run right up to the brink, so the lip sits flush with whatever
  // terrain is above it instead of stamping a strip of some other colour there;
  // the bottom two let the ground at the foot of the drop show through the
  // ragged shadow fringe, which is what sells the two levels as different
  // heights. `underArt` is what shows in both.
  dLedgeLipS: `
    ................
    ................
    0000000000000000
    0000000000000000
    2222222222222222
    2222322222232222
    2223322222233222
    2222322222232222
    3222322223232222
    3222222223232223
    3232333323333233
    3333333333333333
    3333333333333333
    .33.33333.333.3.
    ................
    ................`,

  // The two region gates. Both must read as MECHANISMS rather than terrain —
  // a player who cannot tell a lock from a rock just concludes the region is
  // scenery and stops looking for the way in.
  //
  // A salt vane: a bladed crossbar on a post, rung open by the Resonance Rod.
  // The blade is the widest thing on the tile so a run of them reads as a line
  // of machinery across the pass rather than a fence.
  saltVane: `
    ................
    ................
    ..333333333333..
    ..311111111113..
    ..312222222213..
    ..311111111113..
    ..333333333333..
    ......3113......
    ......3113......
    ......3113......
    ......3113......
    ......3113......
    ....33333333....
    ....31111113....
    ....32222223....
    ....33333333....`,

  // The Keep's seal: a riveted iron plate bolted across the road down. Four
  // corner rivets and a square bolt head, all in hard 1px dark, so it reads as
  // worked metal. It takes `rust`, not a grey: the abyss is blue-grey stone
  // throughout, and a grey plate sank into it in the first pass.
  //
  // It used to be `abyssPlug`, hauled out by the Dredge Line. Nothing hauls it
  // now — the Maku Tree's roots split it when the fifth Essence lands — so the
  // name says what it is rather than what used to move it.
  keepSeal: `
    3333333333333333
    3111111111111113
    3122222222222233
    3123132222313233
    3121032222103233
    3123332222333233
    3122223333222233
    3122223013222233
    3122223113222233
    3122223333222233
    3123132222313233
    3121032222103233
    3123332222333233
    3122222222222233
    3133333333333333
    3333333333333333`,

  // The other three faces. `tryLedgeHop` has always handled all four cardinals
  // and every legend only ever declared the south one, so ledgeN/E/W are a
  // tile-data gap, not an engine one.
  //
  // East and west are the south lip rotated a quarter turn, which keeps the
  // speckle and the 2/3 face weight identical rather than re-inventing them:
  // two transparent columns on the high side, the lit brink, the face darkening
  // across the tile, and the ragged fringe where the shadow meets the ground
  // below. Rotating puts the light on the high side of the drop in both, which
  // is what makes them read as the same cliff seen from a different side.
  dLedgeLipE: `
    ..00222223333...
    ..002222223333..
    ..00222222233...
    ..002232223333..
    ..002333333333..
    ..002222223333..
    ..00222233333...
    ..002222222333..
    ..002222223333..
    ..002222223333..
    ..002222223333..
    ..002333323333..
    ..00223222233...
    ..002222223333..
    ..002222222333..
    ..00222233333...`,

  dLedgeLipW: `
    ...33333222200..
    ..333222222200..
    ..333322222200..
    ...33222232200..
    ..333323333200..
    ..333322222200..
    ..333322222200..
    ..333322222200..
    ..333222222200..
    ...33333222200..
    ..333322222200..
    ..333333333200..
    ..333322232200..
    ...33222222200..
    ..333322222200..
    ...33332222200..`,

  // North is NOT the south lip flipped. A drop that faces away from the camera
  // shows almost no face — you are standing on the high ground looking over the
  // brink, and the nine-row wall that sells `ledgeS` would read as a dark stripe
  // painted across the floor. So the face is six rows, not nine, and the order
  // top to bottom is: the ground beyond the drop, the shadow the cliff casts
  // into it, then the lit brink of the ground you are standing on.
  dLedgeLipN: `
    ................
    ................
    ................
    ................
    ................
    ................
    .33.33333.333.3.
    3333333333333333
    3333333333333333
    3232333323333233
    2222322222232222
    2222222222222222
    2222222222222222
    0000000000000000
    0000000000000000
    ................`,

  // ---- dungeon ------------------------------------------------------------
  dFloor: `
    2222222222222222
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2222222222222222
    2222222222222222
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2111111221111112
    2222222222222222`,

  dFloorCrack: `
    2222222222222222
    2111111221111112
    2113111221111112
    2111311223111112
    2111131221311112
    2111113221131112
    2111111221113112
    2222222222222222
    2222222222222222
    2111111221111112
    2111111221111112
    2111311221111112
    2111131221111112
    2111111221111112
    2111111221111112
    2222222222222222`,

  dWall: `
    3333333333333333
    3011111111111113
    3111111111111123
    3111111111111123
    3111111111111123
    3111111111111123
    3222222222222223
    3333333333333333
    3333333333333333
    3011111111111113
    3111111111111123
    3111111111111123
    3111111111111123
    3111111111111123
    3222222222222223
    3333333333333333`,

  dWallCracked: `
    3333333333333333
    3011111111111113
    3111113111111123
    3111311111111123
    3113111113111123
    3111111311111123
    3222222222222223
    3333333333333333
    3333333333333333
    3011113111111113
    3111131111111123
    3111113111111123
    3111111311111123
    3111111131111123
    3222222222222223
    3333333333333333`,



  dPit: `
    3333333333333333
    3222222222222223
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3233333333333323
    3222222222222223
    3333333333333333`,

  dDoorClosed: `
    3333333333333333
    3111111111111113
    3122222222222213
    3123333333333213
    3123222222223213
    3123211111123213
    3123211111123213
    3123211111123213
    3123211111123213
    3123211111123213
    3123211111123213
    3123222222223213
    3123333333333213
    3122222222222213
    3111111111111113
    3333333333333333`,

  dDoorOpen: `
    3333333333333333
    3111111111111113
    3122222222222213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3120000000000213
    3122222222222213
    3111111111111113
    3333333333333333`,

  dDoorLocked: `
    3333333333333333
    3111111111111113
    3122222222222213
    3123333333333213
    3123222222223213
    3123211111123213
    3123210001123213
    3123210101123213
    3123210001123213
    3123211011123213
    3123211011123213
    3123222222223213
    3123333333333213
    3122222222222213
    3111111111111113
    3333333333333333`,

  dStairs: `
    3333333333333333
    3111111111111113
    3111111111111113
    3222222222222223
    3333333333333333
    3111111111111113
    3111111111111113
    3222222222222223
    3333333333333333
    3111111111111113
    3111111111111113
    3222222222222223
    3333333333333333
    3111111111111113
    3111111111111113
    3222222222222223`,



  dBlock: `
    3333333333333333
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3011111111111113
    3111111111111123
    3122222222222223
    3222222222222223
    3333333333333333`,

  spikes: `
    ................
    ......33........
    .....3003.......
    .....3003..33...
    ..33.3003.3003..
    .3003300330033..
    3003300330033003
    0033003300330033
    ................
    ......33........
    .....3003.......
    ..33.3003..33...
    .3003300330033..
    3003300330033003
    0033003300330033
    ................`,

  dDoorBoss: `
    3333333333333333
    3111111111111113
    3122222222222213
    3103333333333013
    3103022222203013
    3103021111203013
    3103021001203013
    3103021301203013
    3103021001203013
    3103021111203013
    3103022222203013
    3103333333333013
    3122222222222213
    3111111111111113
    3111111111111113
    3333333333333333`,

  dPost: `
    ................
    ....33333333....
    ..331111111133..
    ..310000000213..
    ..311111111213..
    ..311222221213..
    ..311211121213..
    ..311212121213..
    ..311211121213..
    ..311222221213..
    ..311111111213..
    ..310000000213..
    ..331111111133..
    ....33333333....
    ................
    ................`,

  siltFloor: `
    1111111111111111
    1111133331111111
    1112211223111111
    1132111112211111
    1121111111321111
    1112111112211111
    1111322211111111
    1111111111111111
    1111111111111111
    1111111133311111
    1111113221131111
    1111132111123111
    1111121111112111
    1111113222211111
    1111111111111111
    1111111111111111`,


  void: `
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333
    3333333333333333`,
};

// Terrain extracted from assets/sheets/ wins over the hand-drawn tile of the
// same name — ART-DIRECTION.md's rule 1, "if a sheet has it, extract it". Only
// the pixels are replaced; every tile keeps the palette its definition below
// binds, so the palette-swap variants and the region colour schemes are
// untouched. Regenerate with `python3 tools/rip-terrain.py`.
// The dungeon themes, by the suffix every one of their tiles carries.
const THEME_NAMES = ['Grotto', 'Coral', 'Bog', 'Cistern', 'Wood', 'Salt', 'Palace', 'Abyss', 'Eyrie', 'AbyssIce'];

const ART = { ...HAND_ART, ...TERRAIN_ART, ...DUNGEON_THEME_ART, ...TOWN_ART, ...MAKU_TILE_ART, ...STEPSTONE_ART };


// The houses' tiledefs (S215). `layered` names the pieces cut as two layers.
function house() {
  const out = {};
  const put = (n, def = {}) => {
    const name = 'hw' + n;
    if (ART[name + 'U']) {
      out[name + 'U'] = { art: ART[name + 'U'], pal: name + 'U', layerOf: name };
      Object.assign(def, { underArt: name + 'U', underExact: true });
    }
    out[name] = { art: ART[name], pal: name, ...def };
  };
  for (const n of ['TL', 'N', 'TR', 'W', 'E', 'BL', 'S', 'BR', 'Clock', 'BedT', 'BedB', 'WardT', 'WardB',
    'ShelfT', 'ShelfB', 'TableW', 'TableE', 'Stool', 'Seat', 'Chair', 'Box', 'Jar', 'Cabinet', 'HearthT',
    'HearthTM', 'HearthB', 'HearthBM', 'Crate', 'Cupboard']) put(n, { flags: F.SOLID });
  for (const n of ['Floor', 'Rug', 'RugEdge', 'Back', 'Mat']) put(n);
  put('DoorW', { flags: F.WARP });
  put('DoorE', { flags: F.WARP });
  put('Counter', { flags: F.SOLID, counter: true });
  // Metatile $10 is Seasons' TILEINDEX_DUNGEON_POT ("dungeons, indoors"): the
  // same pot a dungeon's is, lifted and thrown the same way (S216).
  put('Pot', { flags: F.SOLID | F.ROCK });
  put('StairsUp', { flags: F.WARP | F.STAIRS });
  put('StairsDown', { flags: F.WARP | F.STAIRS });
  return out;
}

/**
 * SEASONS' CAVES (S216): tileset $31, cut by rip-dungeon-themes.py as `cv*`.
 * The wall is one tile, `cvWall`, whose free ring draws every cell of a wall
 * mass from its neighbours (Room.faceArt); its own art is the rock no floor
 * sees. The way out is $36 set in the south wall, walked onto as a house's
 * doorway is, and wall to the ring either side of it.
 */
function cave() {
  const own = (n, flags, extra) => ({ art: ART['cv' + n], pal: 'cv' + n, flags, ...extra });
  const out = {};
  for (const n of ['N', 'E', 'S', 'W', 'CNW', 'CNE', 'CSW', 'CSE', 'TL', 'TR', 'BL', 'BR']) {
    out['cv' + n] = own(n, F.SOLID);
  }
  out.cvWall = own('Fill', F.SOLID, { ring: {
    free: true, N: 'cvN', E: 'cvE', S: 'cvS', W: 'cvW', TL: 'cvTL', TR: 'cvTR', BL: 'cvBL', BR: 'cvBR',
    cNW: 'cvCNW', cNE: 'cvCNE', cSW: 'cvCSW', cSE: 'cvCSE',
  } });
  // Seasons scatters the busier floor ($a1) about one cell in five ($b7).
  out.cvFloor = own('Floor', 0, { variants: ['cvFloorB'], variantOdds: 5 });
  out.cvFloorB = own('FloorB', 0);
  out.cvDoor = own('Door', F.WARP, { ringWall: true });
  // A cave entered walking DOWN (a crack in a cliff seen from above) is left
  // the way it was entered, by $34 in the north wall; one reached by a stair
  // is left by the stair up, $44, that Link arrives standing on.
  out.cvDoorN = own('DoorN', F.WARP, { ringWall: true });
  out.cvStairsUp = own('StairsUp', F.WARP | F.STAIRS);
  out.cvPot = own('Pot', F.SOLID | F.ROCK);
  out.cvRock = own('Rock', F.SOLID | F.ROCK);
  out.cvStairsDown = own('StairsDown', F.WARP | F.STAIRS);
  // Seasons' cave set has no mooring post; the overworld's wooden one (`post`)
  // stands on the cave floor instead.
  out.cvPost = { art: ART.dPost, pal: 'wood', flags: F.SOLID | F.SNAG, underArt: 'cvFloor' };
  return out;
}

/**
 * A dungeon's HOLE as the cartridges draw it (S236): `name` inside a run of
 * hole, and `name`N/S/NS/One beside it — the lip of the floor along the top,
 * the bottom, both, or (a hole alone in the floor) all round. `art` is the
 * pick prefix of that dungeon's own $f3-$f7 (rip-dungeon-themes.py); `Room
 * .artAt` reads `lip` and picks by what is above and below. `extra` is copied
 * onto all five (a shaft's `shaft`), and `family` is what counts as more
 * hole. Flags are one value for all five, so a lip is never a different
 * floor from the run it edges.
 */
/**
 * A side-view kit (S241): Seasons' side-view pieces in one dungeon's colours,
 * `svK*` art from rip-dungeon-themes.py, as tiles. Solid is solid from every
 * side, as the cartridge's side-view collision is; water is `F.DEEP` (swum
 * with the Cleats, drowned in without); spikes hurt where Link stands in
 * them (TILEINDEX_SS_SPIKE, dealSpikeDamageToLink); a ladder is `sv`.
 *
 * THE WATERLINE IS A TIDE TILE. Each row a waterline can cross is one of five
 * shapes over LOW, MID, HIGH: the LOW line (surface, water, water), between
 * LOW and MID (air, water, water), the MID line (air, surface, water), between
 * MID and HIGH (air, air, water) and the HIGH line (air, air, surface) — and
 * the same five for a ladder, whose under-water half is water, as the
 * cartridge's ladders stop at the surface (room $5e8). `svK0`-`svK4` and
 * `svKL0`-`svKL4` in that order; the side legends give them the digits.
 */
function sideKit(K, waterOf = K) {
  const k = 'sv' + K;
  // `waterOf`: the kit whose water this one draws (S243: the Cistern's is the
  // Poison Moth's blue; the Dancing Dragon's own side-view water is grey).
  const WET = new Set(['LadderWet', 'Water', 'Surface', 'Weed']);
  const t = (n, o = {}) => {
    const a = (WET.has(n) ? 'sv' + waterOf : k) + n;
    return { art: ART[a], pal: a, ...o };
  };
  const out = {
    [k + 'Air']: t('Air'),
    [k + 'Spike']: t('Spike', { flags: F.HAZARD }),
    [k + 'Ladder']: t('Ladder', { sv: 'ladder' }),
    [k + 'LadderTop']: t('LadderTop', { sv: 'ladderTop' }),
    [k + 'LadderWet']: t('LadderWet', { sv: 'ladder', flags: F.DEEP }),
    // The way out: a ladder climbed off the top of the passage.
    [k + 'LadderOut']: t('Ladder', { sv: 'ladder', flags: F.WARP }),
    [k + 'Water']: t('Water', { flags: F.DEEP }),
    [k + 'Surface']: t('Surface', { flags: F.DEEP }),
    [k + 'Weed']: t('Weed', { flags: F.DEEP }),
  };
  for (const n of ['Platform', 'Brick', 'Ledge', 'LedgeEnd', 'BrickEnd', 'WallW', 'WallE', 'Ceiling', 'CeilingLip', 'Rock', 'Bed']) {
    out[k + n] = t(n, { flags: F.SOLID });
  }
  // The Dancing Dragon's wall lamp (S243), scenery: a 3x3 block in its kit.
  for (let i = 0; i < 9; i++) if (ART[k + 'Lamp' + i]) out[k + 'Lamp' + i] = t('Lamp' + i);
  const shapes = [['Surface', 'Water', 'Water'], ['Air', 'Water', 'Water'], ['Air', 'Surface', 'Water'],
    ['Air', 'Air', 'Water'], ['Air', 'Air', 'Surface']];
  const ladder = { Air: 'Ladder', Surface: 'LadderWet', Water: 'Water' };
  shapes.forEach((sh, i) => {
    out[k + i] = { tide: sh.map(n => k + n) };
    out[k + 'L' + i] = { tide: sh.map(n => k + ladder[n]) };
  });
  return out;
}

function holeKit(name, art, family, flags, extra = {}) {
  const t = (a) => ({ art: ART[a], pal: a, flags, family, ...extra });
  return {
    [name]: { ...t(art), lip: { n: name + 'N', s: name + 'S', ns: name + 'NS', one: name + 'One' } },
    [name + 'N']: t(art + 'N'), [name + 'S']: t(art + 'S'),
    [name + 'NS']: t(art + 'NS'), [name + 'One']: t(art + 'One'),
  };
}

/**
 * One whole Oracle kit for theme `T`, from the picks prefixed `P` (S160).
 * Every piece names its own extracted palette, so the kit is the cartridge's
 * colours throughout. The three optional dungeons are built alike, so they
 * are built by one function; the six main kits predate it and stay spelled out.
 */
function optionalKit(T, P) {
  const own = (n, flags, extra) => ({ art: ART[P + n], pal: P + n, flags, ...extra });
  const out = {
    ['dFloor' + T]: own('Floor', 0),
    ['dFloor' + T + 'Alt']: own('FloorAlt', 0),
    ['dFloor' + T + 'Deco']: own('FloorDeco', 0),
    ['dWall' + T]: own('Fill', F.SOLID, { ring: {
      TL: P + 'RingTL', TR: P + 'RingTR', BL: P + 'RingBL', BR: P + 'RingBR',
      N: P + 'RingN', S: P + 'RingS', W: P + 'RingW', E: P + 'RingE',
      lockN: P + 'KeyN', lockS: P + 'KeyS', lockE: P + 'KeyE', lockW: P + 'KeyW',
      shutN: P + 'ShutN', shutS: P + 'ShutS', shutE: P + 'ShutE', shutW: P + 'ShutW',
      bossN: P + 'BossN', bossS: P + 'BossS',
      // Ages draws a jamb either side of a gap in the ring; a kit that
      // extracted them (the Sunken Palace's) uses them.
      ...(ART[P + 'JambNW'] ? {
        jNW: P + 'JambNW', jNE: P + 'JambNE', jSW: P + 'JambSW', jSE: P + 'JambSE',
        jWN: P + 'JambWN', jWS: P + 'JambWS', jEN: P + 'JambEN', jES: P + 'JambES',
      } : {}),
      // Seasons walls its masonry round every block that cuts into a room.
      faces: true,
    } }),
    ['dWall' + T + 'X']: { art: ART.dWallCracked, pal: P + 'RingN', flags: F.SOLID | F.BOMBABLE },
    ['dBlock' + T]: own('Block', F.SOLID),
    ['dUrn' + T]: own('Statue', F.SOLID, { underArt: 'dFloor' + T }),
    ['dExit' + T]: own('ArchC2', F.WARP),
    ['dPillar' + T + 'W']: own('ArchC1', F.SOLID, { ringWall: true }),
    ['dPillar' + T + 'E']: own('ArchC3', F.SOLID, { ringWall: true }),
    // A kit that extracted its own stairs (the Sunken Palace's, S162) draws
    // them; the flags are exactly `dStairs`'.
    ...(ART[P + 'StairsUp'] ? {
      ['dStairsUp' + T]: own('StairsUp', F.WARP | F.STAIRS),
      ['dStairsDown' + T]: own('StairsDown', F.WARP | F.STAIRS),
    } : {}),
  };
  for (const n of ['RingTL', 'RingTR', 'RingBL', 'RingBR', 'RingN', 'RingS', 'RingW', 'RingE',
    'JambNW', 'JambNE', 'JambSW', 'JambSE', 'JambWN', 'JambWS', 'JambEN', 'JambES']) {
    if (ART[P + n]) out[P + n] = own(n, F.SOLID);
  }
  for (const n of ['KeyN', 'KeyS', 'KeyE', 'KeyW', 'ShutN', 'ShutS', 'ShutE', 'ShutW', 'BossN', 'BossS']) {
    out[P + n] = own(n, F.SOLID | F.DOOR);
  }
  return out;
}

// --------------------------------------------------------------------------
// THE DUNGEON MOUTH, TWO TILES WIDE.
//
// Every dungeon's entrance room used to end in `'####/#####'` — one `dStairs`
// set into the bottom course of brick. A person got stuck inside Tidewash
// Grotto and could not find the way out: the door is 16px, Link's hitbox is
// 10px, and of a hundred-and-sixty-pixel room exactly nine pixels of it led
// outside. It did not read as a door either, and that is this half of the fix.
//
// The OUTSIDE of every dungeon has been a two-tile arch since the portals
// landed (see PORTALS below) — a framed opening in the cliff, not a tile laid
// into it. The inside now answers it at the same width.
//

// --------------------------------------------------------------------------
// THE TOWN KIT: what each extracted building DOES.
//
// The art, the cell layout and the palettes are generated (tools/rip-terrain.py
// -> tiles-terrain.js). This table is the half that is design rather than
// extraction, and it is small on purpose:
//
//   entrance  the cell that is a doorway. It carries F.WARP and is the tile a
//             room's `warps` list names; every other cell is SOLID. Exactly
//             the flags `caveMouth` has carried since the first cave, down to
//             `mask: 0` — SOLID so nothing spawns or is thrown into a doorway,
//             mask 0 so the player can walk in.
//   ground    the tile drawn UNDER the block. Every cell of the kit has
//             transparency at its edges — that is what makes a roof's rounded
//             corner show the region's own grass instead of a nub of Subrosian
//             dirt — so a block placed on grass and the same block placed on
//             sand are different tiles. Hence the variants: `bShop` stands on
//             grass, `bShopSand` on sand, `bShopPaved` on the village square.
//             Their ART is the same art; only what shows through changes.
//
// A shuttered house has no entrance and is solid throughout. That is not a
// flag on an ordinary house — it is a different building with a closed door
// drawn on it, because the player has to be able to see which doors open.
const TOWN_ENTRANCE = {
  bShop: [1, 2],
  bHouseGreen: [1, 2],
  bHouseRed: [1, 2],
};
const TOWN_GROUNDS = { '': 'grass', Sand: 'sand', Lawn: 'hLawn' };


// --------------------------------------------------------------------------
// THE SIX DUNGEON DOORS, stood up as 2x2 blocks.
//
// One per dungeon, one per region, because each region holds exactly one:
// dunes/d1, coral/d2, marsh/d3, cliffs/d4, wood/d5, abyss/d6. That is why the
// legends can all spell the door `D` and each mean its own — a room grid says
// what it is, and where it is says which.
//
// The bottom two cells are the doorway and carry F.WARP with `mask: 0`, the
// same flags a cave mouth has had since the first cave: SOLID so nothing
// spawns or is thrown into a doorway, mask 0 so the player can walk in. BOTH
// halves warp. A two-tile door whose right half is scenery is a door the
// player bumps into, and the arch is drawn across the seam.
//
// `ground` is what shows through the chamfered corners and the gaps in the
// crown. It is the tile the room actually has beside the gate, not the one the
// region is named after — see `Room.underGround` for the same problem one
// scale down.
//
// `key` (S154): the door is SHUT until its dungeon key is turned in it. The
// block's bottom row is drawn with the doorway stopped by a slab carrying a
// keyhole across the seam, and each shut cell is a keyhole story gate
// (`keyFlag`/`openFlag`, src/world/tileset.js) that becomes the open doorway
// cell above it once the key has been turned. The slab is DERIVED from each
// door's own drawn doorway (`shutDoorway`), so it is the same shape as the arch
// it stops and in the door's own colours. The Abyssal Keep's door has no key:
// its lock is the seal on the road to it (`keepSeal`), which the sixth key opens.
const PORTALS = {
  portalD1: { pal: ['#e8d0a0', '#c0a068', '#8c6c40', '#241810'], ground: 'sand', key: 'keyD1',
    deny: 'The door is stopped with stone.\nIts keyhole is crusted with barnacles.' },
  portalD2: { pal: ['#f0b0c8', '#c86888', '#8c3858', '#1c0c14'], ground: 'sandCoral', key: 'keyD2',
    deny: 'The door is stopped with stone.\nThe keyhole branches like coral.' },
  portalD3: { pal: ['#d8d8a8', '#a0a870', '#687044', '#101408'], ground: 'mud', key: 'keyD3',
    deny: 'The door is stopped with stone.\nPeat has silted up round its keyhole.' },
  portalD4: { pal: ['#d8dcd0', '#a0a898', '#646c64', '#14181a'], ground: 'sand', key: 'keyD4',
    deny: 'The door is stopped with stone.\nIts keyhole is cut square, for iron.' },
  portalD5: { pal: ['#d0b890', '#98764c', '#5c4028', '#140c08'], ground: 'sand', key: 'keyD5',
    deny: 'The door is stopped with stone.\nMoss grows thick in its keyhole.' },
  portalD6: { pal: ['#8c9cd0', '#4c5c94', '#2c3458', '#06080f'], ground: 'sandRust' },
};

const artRows = (a) => a.trim().split('\n').map(r => r.trim());

/**
 * The doorway of a portal's bottom row, stopped with a slab and a keyhole.
 *
 * The doorway is the dark (index 3) region that touches the seam between the
 * two bottom cells; it is filled with the door's lightest-but-one ink, its
 * border kept as outline, and a keyhole is cut across the seam where the two
 * halves meet — Seasons' keyholes sit in the middle of the thing they open.
 * Returns the two cells' art.
 */
function shutDoorway(bl, br) {
  const g = artRows(bl).map((r, y) => (r + artRows(br)[y]).split(''));
  const H = g.length, W = g[0].length;
  const inDoor = new Set(), q = [];
  for (let y = 2; y < H - 1; y++) for (const x of [W / 2 - 1, W / 2]) {
    if (g[y][x] === '3') { inDoor.add(y * W + x); q.push([x, y]); }
  }
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= W || ny < 2 || ny >= H - 1) continue;
      if (g[ny][nx] !== '3' || inDoor.has(ny * W + nx)) continue;
      inDoor.add(ny * W + nx); q.push([nx, ny]);
    }
  }
  const edge = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .some(([dx, dy]) => !inDoor.has((y + dy) * W + (x + dx)));
  for (const k of inDoor) {
    const x = k % W, y = (k - x) / W;
    if (!edge(x, y)) g[y][x] = '1';
  }
  const hole = ['.33.', '3333', '3333', '.33.', '.33.', '3333'];
  hole.forEach((r, i) => r.split('').forEach((c, j) => {
    if (c === '3') g[6 + i][W / 2 - 2 + j] = '3';
  }));
  const half = (x0) => '\n' + g.map(r => r.slice(x0, x0 + W / 2).join('')).join('\n');
  return [half(0), half(W / 2)];
}

// THE LIGHTHOUSE ON THE DROWNED SHORE (S200, the dark lighthouse quest).
// No Oracle game has a lighthouse, so it is DRAWN TO MATCH, a 2x4 block in the
// register of the Keep's gate beside it: four colours a cell, a hard outline,
// whitewash with Seasons' brick red banding and roof. The top two rows are the
// lamp room and its gallery; their glass is index 1 of `lighthouseLamp`, and
// once the lamp is lit (`lighthouseLit`, the story-gate machinery) every one
// of those four cells becomes its `Lit` twin: the same art in a palette whose
// glass is lamplight. The bottom row is the door, both halves of it, as a
// dungeon portal's is.
const LIGHTHOUSE_ART = {
  lighthouse0L: `
    ...............3
    ..............32
    ..............33
    .............302
    ............3022
    ...........30222
    ..........302222
    .........3022222
    ........30222222
    .......302222222
    ......3333333333
    .......300000000
    .......301111110
    .......301111110
    .......301111110
    .......301111110`,
  lighthouse0R: `
    3...............
    23..............
    33..............
    223.............
    2223............
    22223...........
    222223..........
    2222223.........
    22222223........
    222222223.......
    3333333333......
    000000003.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......`,
  lighthouse1L: `
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......301111110
    .......300000000
    .333333333333333
    .330030030030030
    .330030030030030
    .333333333333333
    .300000000000000
    ..33333333333333`,
  lighthouse1R: `
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    011111103.......
    000000003.......
    333333333333333.
    030030030030033.
    030030030030033.
    333333333333333.
    000000000000003.
    33333333333333..`,
  lighthouse2L: `
    ......3000000000
    ......3000000003
    ......3000000003
    ......3000000003
    ......3000000000
    ......3111111111
    .....32222222222
    .....32222222222
    .....32222222222
    .....32222222222
    .....32222222222
    .....31111111111
    .....30000000000
    .....30000000000
    .....31111111111
    .....32222222222`,
  lighthouse2R: `
    0000001113......
    3000001113......
    3000001113......
    3000001113......
    0000001113......
    1111111113......
    22222222223.....
    22222222223.....
    22222222223.....
    22222222223.....
    22222222223.....
    11111111113.....
    00000001113.....
    00000001113.....
    11111111113.....
    22222222223.....`,
  lighthouse3L: `
    ....322222222222
    ....322222222222
    ....322222222222
    ....311111111111
    ....300000000011
    ....300000000033
    ....300000000333
    ....300000013333
    ....300000013333
    ....300000013333
    ...3000000013333
    ...3000000013333
    ...3000000013333
    ...3000000013333
    ...3000000013333
    ...3333333333333`,
  lighthouse3R: `
    222222222223....
    222222222223....
    222222222223....
    111111111113....
    110000001113....
    330000001113....
    333000001113....
    333310001113....
    333310001113....
    333310001113....
    3333100001113...
    3333100001113...
    3333100001113...
    3333100001113...
    3333100001113...
    3333333333333...`,
};

/** Tiledefs and the block registry for the lighthouse, unlit and lit. */
function installLighthouse() {
  registerPalettes({
    lighthouseLamp: ['#f0f0e8', '#30406c', '#b83830', '#08080f'],
    lighthouseLit: ['#f0f0e8', '#f8d848', '#b83830', '#08080f'],
    lighthouseBody: ['#f0f0e8', '#a8b0c8', '#b83830', '#08080f'],
  });
  const defs = {}, tiles = [];
  for (let y = 0; y < 4; y++) {
    const row = [];
    for (const s of ['L', 'R']) {
      const name = `lighthouse${y}${s}`, art = LIGHTHOUSE_ART[name];
      const door = y === 3;
      defs[name] = {
        art, pal: y < 2 ? 'lighthouseLamp' : 'lighthouseBody', underArt: 'sandRust',
        flags: door ? F.SOLID | F.WARP : F.SOLID,
        ...(door ? { mask: 0 } : {}),
        ...(y < 2 ? { openFlag: 'lighthouseLit', openTo: name + 'Lit' } : {}),
      };
      if (y < 2) defs[name + 'Lit'] = { art, pal: 'lighthouseLit', underArt: 'sandRust', flags: F.SOLID };
      row.push(name);
    }
    tiles.push(row);
  }
  registerTiles(defs);
  registerBlocks({ lighthouse: { w: 2, h: 4, tiles } });
  return defs;
}

/** Tiledefs and the block registry for the six dungeon doors. */
function installDungeonPortals() {
  const pals = {}, defs = {}, blocks = {};
  for (const [name, p] of Object.entries(PORTALS)) {
    pals[name] = p.pal;
    const tiles = [];
    for (const [qy, row] of [['T', 0], ['B', 1]]) {
      const cells = [];
      for (const qx of ['L', 'R']) {
        const tile = name + qy + qx;
        defs[tile] = {
          art: ART[tile], pal: name, underArt: p.ground,
          flags: row ? F.SOLID | F.WARP : F.SOLID,
          ...(row ? { mask: 0 } : {}),
        };
        cells.push(tile);
      }
      tiles.push(cells);
    }
    if (p.key) {
      const [bl, br] = shutDoorway(ART[name + 'BL'], ART[name + 'BR']);
      const opened = 'opened' + p.key.slice(3);
      tiles[1] = tiles[1].map((open, i) => {
        const shut = open + 'Shut';
        defs[shut] = {
          art: i ? br : bl, pal: name, underArt: p.ground, flags: F.SOLID,
          keyFlag: p.key, openFlag: opened, openTo: open, openDeny: p.deny,
        };
        return shut;
      });
    }
    blocks[name] = { w: 2, h: 2, tiles };
  }
  registerPalettes(pals);
  registerTiles(defs);
  registerBlocks(blocks);
  return defs;
}

/** Tiledefs for every cell of every block variant, plus the block registry. */
function installTownBlocks() {
  registerPalettes(TOWN_PALETTES);
  registerPalettes(STEPSTONE_PALETTES);
  // The oak's two halves. Index 2 of the canopy is unused (it has three
  // colours), so it repeats the dark green rather than leaving a hole.
  //
  // The variants are palette swaps of the SAME extracted tree, which is how
  // `treeDark`/`treeDead` already worked and what keeps one piece of art
  // authoritative: a re-rip changes every wood in the game at once. The dark
  // set is the Drowned Wood's colder green, the dead set its bleached brown.
  registerPalettes({
    treeOakTop: ['#93a846', '#546d25', '#546d25', '#000000'],
    treeOakBot: ['#dfd9b5', '#b49d73', '#546d25', '#000000'],
    treeOakDkTop: ['#6c9848', '#3c6830', '#3c6830', '#08160c'],
    treeOakDkBot: ['#c4c4a4', '#8c6c44', '#3c6830', '#08160c'],
    treeOakDdTop: ['#c8b088', '#907048', '#907048', '#20140c'],
    treeOakDdBot: ['#e4dcc4', '#c8b088', '#907048', '#20140c'],
    // The palm's two halves share one palette — see the note in rip-terrain.py.
    palmFrond: ['#a7c947', '#5a9731', '#8c5527', '#000000'],
    // Horon's round tree (S157): the canopy in the spring map's leaf greens,
    // the root half in its timber browns with the leaf shadow at slot 1 — see
    // the note on `treeHoron` in tools/rip-terrain.py.
    treeHoronTop: ['#70e010', '#308800', '#308800', '#000000'],
    treeHoronBot: ['#c08018', '#308800', '#603800', '#000000'],
  });
  const defs = {}, blocks = {};
  for (const [name, b] of Object.entries(TOWN_BLOCKS)) {
    const door = TOWN_ENTRANCE[name] || null;
    for (const [suffix, ground] of Object.entries(TOWN_GROUNDS)) {
      const tiles = [];
      for (let y = 0; y < b.h; y++) {
        const row = [];
        for (let x = 0; x < b.w; x++) {
          const [art, pal, uArt, uPal] = b.cells[y][x];
          const isDoor = !!door && door[0] === x && door[1] === y;
          // `bShop_1_2` on grass, `bShopSand_1_2` on sand — same art, and the
          // tile named first is the art's own name so nothing has to alias it.
          const tile = suffix ? `${name}${suffix}_${x}_${y}` : art;
          // A TWO-PALETTE CELL (the shop's signed row: roof eaves over the
          // SHOP plate) is two stacked tiles, the Maku grove's trick: the
          // under layer is its own tiledef and `underExact` pins it, so the
          // renderer does not go looking for a ground to put there instead.
          if (uArt) defs[uArt] = { art: ART[uArt], pal: uPal, flags: F.SOLID };
          defs[tile] = {
            art: ART[art], pal, underArt: uArt || ground,
            ...(uArt ? { underExact: true } : {}),
            ...(name === 'bFence' || name === 'bLogFence' ? { fence: true } : {}),
            flags: isDoor ? F.SOLID | F.WARP : F.SOLID,
            ...(isDoor ? { mask: 0 } : {}),
          };
          row.push(tile);
        }
        tiles.push(row);
      }
      blocks[name + suffix] = { w: b.w, h: b.h, tiles };
    }
  }
  registerTiles(defs);
  registerBlocks(blocks);
  return defs;
}


// --------------------------------------------------------------------------
// GROUND FRINGES: where one dry ground meets another.
//
// Every land/land boundary in the game was a straight pixel edge — a sand patch
// cut into a lawn read as a painted rectangle, because it WAS one. The source
// does not do that: Seasons rounds a grass patch off against sand with its own
// edge metatiles (spring tileset $00, $13-$1c): the sand flat, the grass, and
// a scalloped rim of the grass's dark tone along the join, its bumps on an
// 8-pixel pitch. This is that edge, for the 17 ordered pairs the overworld
// actually contains.
//
// THE SHAPE IS THE CARTRIDGE'S (S237). Until S237 the join was a wiggle of our
// own (`FRINGE_WIGGLE`, S39) between the two grounds' textures, with no rim.
// Now each cell is the cartridge's own tile read as a MASK — sand, grass, rim
// (`ge*` in tiles-dungeon-themes.js, rip-dungeon-themes.py) — and painted
// with this pair's grounds: the carrier's own texture where the grass is, its
// dark tone where the rim is, and the intruder's commonest tone where the
// sand is (the cartridge's sand is one flat colour too). Every ground of ours
// is a palette of an extracted texture, and this is the same move: the
// cartridge's picture in the pair's colours.
//
// The cartridge has one edge each way, both opposite pairs and the four outer
// corners. A cell with ground on three sides or none is the corners it is
// made of laid over one another (`unionMask`): it never occurs in Seasons'
// own rooms, which are laid out to avoid it, and does in ours.
//
// ONE SIDE OF EACH PAIR CARRIES IT. `FRINGE_PAIRS` is ordered [carrier,
// intruder]: only the carrier's tiledefs get `edgePairs`, so a boundary is
// fringed once. Fringing from both sides doubles the transition to two tiles
// and reads as a seam rather than a join.

/** tiledef name -> the ground material it is made of. */
const GROUND_MATERIAL = {
  grass: 'grass', grassTuft: 'grass', grassClump: 'grass',
  grassDark: 'grassdk', tallgrass: 'grassdk',
  sand: 'sand', sandRipple: 'sand',
  sandWet: 'sandwet', sandDeep: 'sandwet',
  mud: 'bog', grassBog: 'bog', grassTuftBog: 'bog',
  rockFloor: 'stone', rockFloorDk: 'stonedk',
  rockFloorRust: 'rust', sandRust: 'rust',
  rockFloorCoral: 'coral', sandCoral: 'coral', coralStep: 'coral',
  saltFlat: 'marble', saltCrust: 'marble',
};

// TIDE TILES DELIBERATELY CARRY NO MATERIAL. `sandbar`, `tidePool`, `shoal`,
// `seafloor`, `channel` and the reef tiles resolve to a ground at some sea
// levels and to water at others, and several of them ANIMATE — the same reason
// `quadMayCover` refuses an animated cell (CLAUDE.md). A fringe that appeared
// and vanished as the conch was sounded would be worse than none. Without a
// `material` they simply never match, so this needs no special case.

/** material -> the tiledef whose art and palette represent it. */
const FRINGE_REP = {
  grass: 'grass', grassdk: 'grassDark', sand: 'sand', sandwet: 'sandWet',
  bog: 'mud', stone: 'rockFloor', stonedk: 'rockFloorDk',
  rust: 'rockFloorRust', coral: 'rockFloorCoral', marble: 'saltFlat',
};

// [carrier, intruder], commonest first. Counted off the real world at all three
// tide levels rather than guessed: 4,660 boundary cells, and these 17 pairs are
// all of them. The carrier is the finer or more organic of the two, so the
// coarser ground intrudes into it — which is the way round the source draws it.
const FRINGE_PAIRS = [
  ['grassdk', 'bog'], ['stone', 'sand'], ['stonedk', 'stone'],
  ['grass', 'sand'], ['stonedk', 'rust'], ['grassdk', 'sand'],
  ['sandwet', 'sand'], ['grass', 'bog'], ['marble', 'sand'],
  ['stonedk', 'sand'], ['coral', 'sand'], ['coral', 'stone'],
  ['marble', 'sandwet'], ['bog', 'sand'], ['grass', 'grassdk'],
  ['rust', 'sand'], ['grass', 'sandwet'],
];

/** A 16x16 art string as a list of 16 row strings. */
function fringeGrid(art) {
  return art.trim().split('\n').map((r) => r.trim()).filter((r) => r.length === 16);
}

/** `grid` with the quadrant [qx, qy] (0 or 1 each) set to plain carrier, '1'. */
function clearQuadrant(grid, qx, qy) {
  return grid.map((row, y) => (Math.floor(y / 8) !== qy ? row
    : [...row].map((c, x) => (Math.floor(x / 8) === qx ? '1' : c)).join('')));
}

/** Masks laid over one another: sand wins, then rim, then carrier. */
function unionMask(...masks) {
  return masks[0].map((row, y) => [...row].map((_, x) => {
    const cs = masks.map((m) => m[y][x]);
    return cs.includes('0') ? '0' : cs.includes('2') ? '2' : '1';
  }).join(''));
}

/**
 * The cartridge's edge masks, one per mask key: '0' the intruder, '1' the
 * carrier, '2' the rim. A straight edge is half of the opposite-pair tile (so
 * no tuft comes with it); a corner is its own tile with the quadrant away from
 * the corner cleared (that is where $17 and $1a keep a grass tuft).
 */
function fringeMasks() {
  const g = (n) => fringeGrid(DUNGEON_THEME_ART[n]);
  const ud = g('geUD'), lr = g('geLR');
  const half = (grid, keep) => grid.map((row, y) => [...row].map((c, x) => (keep(x, y) ? c : '1')).join(''));
  const m = {
    up: half(ud, (x, y) => y < 8), down: half(ud, (x, y) => y >= 8),
    left: half(lr, (x) => x < 8), right: half(lr, (x) => x >= 8),
    cornerUpLeft: clearQuadrant(g('geUL'), 1, 1), cornerUpRight: clearQuadrant(g('geUR'), 0, 1),
    cornerDownLeft: clearQuadrant(g('geDL'), 1, 0), cornerDownRight: clearQuadrant(g('geDR'), 0, 0),
  };
  m.upDown = unionMask(m.up, m.down);
  m.leftRight = unionMask(m.left, m.right);
  m.innerUp = unionMask(m.cornerDownLeft, m.cornerDownRight);
  m.innerDown = unionMask(m.cornerUpLeft, m.cornerUpRight);
  m.innerLeft = unionMask(m.cornerUpRight, m.cornerDownRight);
  m.innerRight = unionMask(m.cornerUpLeft, m.cornerDownLeft);
  m.all = unionMask(m.cornerUpLeft, m.cornerUpRight, m.cornerDownLeft, m.cornerDownRight);
  return m;
}

/**
 * One fringe cell: the carrier's own texture (its digits 0-2) where the mask
 * says carrier, 2 (the carrier's dark tone) on the rim, 3 (the intruder's
 * tone, in the pair's palette) where it says intruder.
 */
function fringeCell(carrier, mask) {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    let row = '';
    for (let x = 0; x < 16; x++) {
      const k = mask[y][x];
      row += k === '0' ? '3' : k === '2' ? '2' : String(Math.min(Number(carrier[y][x]), 2));
    }
    rows.push(row);
  }
  return rows.join('\n');
}

/** The digit an art grid uses most. */
function commonestDigit(grid) {
  const n = {};
  for (const row of grid) for (const c of row) n[c] = (n[c] || 0) + 1;
  return Number(Object.keys(n).sort((a, b) => n[b] - n[a])[0]);
}

/** Build every fringe tile and hang `material`/`edgePairs` on the ground defs. */
// THE MAKU GROVE, one screen of the Seasons original (tools/rip-maku.py). A
// cell is its bark layer drawn over its own grass layer, both cut off the same
// panel, so `underExact` pins the grass instead of letting the renderer guess
// a ground from the neighbours. What each cell DOES is decided here: the ring
// of trees and the trunk are solid, the clearing is not, and the two middle
// cells of the open bottom edge are the way out.
const MAKU_SOLID = [
  'SSSSSSSSSS',
  'SSSSSSSSSS',
  'S.SSSSS..S',
  'S....S...S',  // 4,3 is where she stands: her own body is the wall there
  'SS......SS',
  'SS......SS',
  'SS......SS',
  'SSS.WW.SSS',
];
function installMakuGrove() {
  registerPalettes(MAKU_PALETTES);
  const defs = {}, tiles = [];
  for (let y = 0; y < MAKU_GROVE.length; y++) {
    const row = [];
    for (let x = 0; x < MAKU_GROVE[y].length; x++) {
      const [art, base] = MAKU_GROVE[y][x];
      const m = MAKU_SOLID[y][x];
      const flags = m === 'S' ? F.SOLID : m === 'W' ? F.WARP : 0;
      const tile = 'makuGrove_' + x + '_' + y;
      if (base) defs[base] = { art: ART[base], pal: 'makuGrass', flags };
      defs[tile] = base
        ? { art: ART[art], pal: 'makuBark', underArt: base, underExact: true, flags }
        : { art: ART[art], pal: art.startsWith('makuB') ? 'makuBark' : 'makuGrass', flags };
      row.push(tile);
    }
    tiles.push(row);
  }
  registerTiles(defs);
  registerBlocks({ makuGrove: { w: tiles[0].length, h: tiles.length, tiles } });
  return defs;
}

function installGroundFringes(defs) {
  const pals = {}, tiles = {};
  const masks = fringeMasks();
  for (const [name, mat] of Object.entries(GROUND_MATERIAL)) {
    if (defs[name]) defs[name].material = mat;
  }
  for (const [carrier, intruder] of FRINGE_PAIRS) {
    const cd = defs[FRINGE_REP[carrier]], idf = defs[FRINGE_REP[intruder]];
    const cg = fringeGrid(cd.art), ig = fringeGrid(idf.art);
    const palName = `fr_${carrier}_${intruder}`;
    const cp = PALETTES[cd.pal], ip = PALETTES[idf.pal];
    pals[palName] = [cp[0], cp[1], cp[2], ip[commonestDigit(ig)]];
    const set = {};
    for (const [key, mask] of Object.entries(masks)) {
      const tile = `${palName}_${key}`;
      tiles[tile] = { art: fringeCell(cg, mask), pal: palName };
      set[key] = tile;
    }
    for (const [name, mat] of Object.entries(GROUND_MATERIAL)) {
      if (mat !== carrier || !defs[name]) continue;
      defs[name].edgePairs = { ...(defs[name].edgePairs || {}), [intruder]: set };
    }
  }
  registerPalettes(pals);
  Object.assign(defs, tiles);
  // The fringe art is addressed by TILE name, and `tileSheet` was loaded from
  // ART before these existed, so each one has to be added to the sheet too.
  tileSheet.add(Object.fromEntries(
    Object.entries(tiles).map(([n, d]) => [n, d.art])), 'grass');
  return tiles;
}


export function installCoreTiles() {
  // The themed dungeon tiles bring their own colours off the cartridge, and
  // the tiledefs below name them. Must run before registerTiles.
  installDungeonThemePalettes();
  // THE BANK. Installed rather than added to gfx/palettes.js's own hand-tuned
  // ramps for the same reason TOWN_PALETTES is: this is new art with no
  // existing hand-drawn tile to preserve the colours of, so it carries the
  // cartridge's own extracted values — see tools/rip-terrain.py's PICKS note
  // on `bankEdgeS`/`bankCornerSE`. Two palettes, not one, because the straight
  // edges and the outer corners kept different four-colour sets off the
  // source (the corner's window has more rim, less earth) and a tiledef binds
  // exactly one palette. Both keep the rim's cream sparkle over one of its
  // two blues — `GROUND_KEEP` in the ripper — because a side-by-side with the
  // source crop showed it as the rim's most distinctive feature, lost by the
  // automatic top-4-by-count choice on a tie-break.
  registerPalettes({
    bank: ['#f8f8c0', '#805000', '#0050b0', '#000000'],
    bankCorner: ['#f8f8c0', '#20b0f8', '#0050b0', '#000000'],
  });
  tileSheet.add(ART, 'stone');
  // Animation frames are art without being tiles in their own right.
  declareAnimArt(Object.keys(ART));

  // Shared by every LAND tile that wants a bank against water — the source
  // draws the same earthen bank under grass and under dune sand alike (see
  // rip-terrain.py's PICKS note), so this is one object every land family
  // below points `edgeArt` at, not one per material.
  const BANK_EDGE_ART = {
    up: 'bankEdgeN', down: 'bankEdgeS', left: 'bankEdgeW', right: 'bankEdgeE',
    cornerUpLeft: 'bankCornerNW', cornerUpRight: 'bankCornerNE',
    cornerDownLeft: 'bankCornerSW', cornerDownRight: 'bankCornerSE',
  };

  // THE SHORELINE RIM. docs/ART-BACKLOG.md's top entry, now landed: a natural
  // shore has no bank tile at all (S21/S26 both tried a bank; both picks
  // turned out to be a built pool's retaining wall). The land is untouched
  // and the water draws a dark scalloped 1px rim along whichever of its own
  // edges face land — the opposite of `BANK_EDGE_ART` in every sense but the
  // machinery: the substitution lives on WATER, not on the land tiles beside
  // it, and `tools/rip-terrain.py`'s `build_water_rim` derives the 24 pieces
  // (4 edges + 4 outer corners x 3 animation frames) from water's own already
  // -extracted sparkle rather than picking a rectangle off a sheet.
  //
  // This is the object that made the shore restorable at all: `Room.artAt`'s
  // edge substitution used to be applied to the STATIC render path only, and
  // `waterS` is animated, so an `edgeArt` here was silently ignored — see
  // `Room.animArtAt` in src/world/room.js. That is fixed; this is what it was
  // fixed for.
  const WATER_RIM_ART = {
    up: 'waterRimN', down: 'waterRimS', left: 'waterRimW', right: 'waterRimE',
    cornerUpLeft: 'waterRimNW', cornerUpRight: 'waterRimNE',
    cornerDownLeft: 'waterRimSW', cornerDownRight: 'waterRimSE',
  };
  // Each names a tiledef with its OWN 3-frame `anim`, resolved through
  // `Room.animArtAt` rather than the water tile's frames — see the block
  // comment on `waterS` below for why only shallow water carries the rim.
  const rimTile = (suffix) => ({
    art: ART['waterRim' + suffix + '0'], pal: 'water',
    anim: ['waterRim' + suffix + '0', 'waterRim' + suffix + '1', 'waterRim' + suffix + '2', 'waterRim' + suffix + '3'],
    animRate: 13,
  });

  const TILE_DEFS = {
    void: { art: ART.void, pal: 'abyss', flags: F.VOID | F.SOLID },

    // --- walkable ground ---
    // GROUND VARIANTS. `variants` names other art this tile may be drawn as;
    // `Room.render` picks with `tileVariant`, a pure hash of the room and the
    // cell (never the RNG stream — see `T2`). Nothing the simulation can see
    // changes: same flags, same palette, same tile.
    //
    // One cell in seven, not an even mix. An even mix of four good candidates
    // was rendered as a whole room and read as a patchwork quilt — worse than
    // the grid it replaced, because each tile is quantised against its own four
    // colours and a tonal seam appears wherever two of them meet. The rate was
    // settled by looking at 1-in-4 (busy), 1-in-7 (a meadow) and 1-in-12
    // (accidental) side by side at room scale.
    // THE SHORE. Land bordering water no longer stops at a flat colour seam —
    // `family`+`edgeAgainst` fire `edgeArt` only when the neighbour actually
    // resolves to 'water' (grass next to sand or mud stays the hard rectangle
    // docs/ART-BACKLOG.md tracks separately; only the land/water join is done).
    // The bank tiles themselves are plain walkable ground — no flags of their
    // own — because they replace grass at the edge cell, not add an obstacle.
    bankEdgeN: { art: ART.bankEdgeN, pal: 'bank' },
    bankEdgeS: { art: ART.bankEdgeS, pal: 'bank' },
    bankEdgeE: { art: ART.bankEdgeE, pal: 'bank' },
    bankEdgeW: { art: ART.bankEdgeW, pal: 'bank' },
    bankCornerNW: { art: ART.bankCornerNW, pal: 'bankCorner' },
    bankCornerNE: { art: ART.bankCornerNE, pal: 'bankCorner' },
    bankCornerSW: { art: ART.bankCornerSW, pal: 'bankCorner' },
    bankCornerSE: { art: ART.bankCornerSE, pal: 'bankCorner' },

    // See WATER_RIM_ART above. Plain walkable-water tiledefs — `edgeArt`
    // substitution never touches flags, only the pixels drawn, so these carry
    // none of their own; `waterS` below is what actually sits in a room grid.
    waterRimN: rimTile('N'), waterRimS: rimTile('S'),
    waterRimE: rimTile('E'), waterRimW: rimTile('W'),
    waterRimNW: rimTile('NW'), waterRimNE: rimTile('NE'),
    waterRimSW: rimTile('SW'), waterRimSE: rimTile('SE'),

    // THE SHORE BANK IS OFF, AND THE ART IS THE REASON — read this before
    // turning it back on. `bankEdgeS` was extracted from Ages at 545,1226,
    // which S21 believed was "a garden pool's shore". It is not. It is the
    // BRICK RETAINING WALL of an ornamental walled pool: brown courses with
    // dark mortar lines and a white stone coping above the water. Rotated into
    // `bankEdgeE`/`bankEdgeW` those courses stand on end, and every shoreline
    // in the game — 8,536 cells across all 120 screens — drew as a wooden
    // ladder laid on the ground.
    //
    // The irony is that S21 rejected the 1400,1900 crop for being exactly this
    // (its note says "Ambi's moat, a lock-puzzle canal... its bank is walled
    // masonry") and then picked a second walled pool 1,300 pixels away. A
    // built wall is what an Oracle sheet mostly SHOWS at a water's edge,
    // because ornamental pools are where the artists drew a deliberate edge;
    // a natural lake in these games generally has no bank tile at all — the
    // grass simply meets the water.
    //
    // So the hard boundary is back, which is the look the source actually has
    // in most places, and `docs/ART-BACKLOG.md`'s straight-edge entry is open
    // again. The tiledefs and the `tileEdgeArt` machinery are LEFT IN PLACE
    // and are correct — `cliffTop` still uses them — so rewiring this is
    // adding `family`/`edgeAgainst` back to these three tiles once a genuine
    // natural shore has been found and screenshotted. Do not restore it
    // without doing that; the machinery was never the problem.
    // `family: 'shore'` is read by `waterS`'s own `edgeAgainst` below — the
    // rim lives on the WATER cell, so this is what lets water tell a natural
    // beach apart from a neighbour it should not grow a rim against (cliff,
    // rock floor, a dungeon floor). Draw-time only, exactly like `edgeArt`
    // itself: nothing the simulation reads moves.
    grass: {
      art: ART.grass, pal: 'grass', variants: ['grassClump', 'grassTuft'], variantOdds: 7,
      family: 'shore',
    },
    grassTuft: { art: ART.grassTuft, pal: 'grass' },
    grassClump: { art: ART.grassClump, pal: 'grass' },
    grassDark: {
      art: ART.grass, pal: 'grassdk', variants: ['grassClump', 'grassTuft'], variantOdds: 7,
      family: 'shore',
    },
    // The extracted `flowers` is a transparent prop rather than a filled ground
    // tile, so it needs a base drawn under it like `bush` and `rock` do. Still
    // walkable, and still cuts down to plain grass (see TRANSFORMS below).
    flowers: { art: ART.flowers, pal: 'grass', underArt: 'grass' },
    flowersDark: { art: ART.flowers, pal: 'grassdk', underArt: 'grassDark' },
    tallgrass: { art: ART.tallgrass, pal: 'grassdk', flags: F.TALLGRASS },
    sand: { art: ART.sand, pal: 'sand', family: 'shore' },
    sandWet: { art: ART.sandWet, pal: 'sandwet', family: 'shore' },
    sandRipple: { art: ART.sandRipple, pal: 'sand', family: 'shore' },
    sandDeep: { art: ART.sand, pal: 'sandwet', flags: F.SLOW },
    mud: { art: ART.mud, pal: 'bog', flags: F.SLOW, family: 'shore' },
    rockFloor: { art: ART.rockFloor, pal: 'stone' },
    rockFloorDk: { art: ART.rockFloor, pal: 'stonedk' },
    // Regional palette variants. Same art, different colours — this is how the
    // GBC games gave each region its own look without redrawing every tile.
    rockFloorRust: { art: ART.rockFloor, pal: 'rust' },
    rockFloorCoral: { art: ART.rockFloor, pal: 'coral' },
    grassBog: {
      art: ART.grass, pal: 'bog', variants: ['grassClump', 'grassTuft'], variantOdds: 7,
      family: 'shore',
    },
    grassTuftBog: { art: ART.grassTuft, pal: 'bog' },
    saltFlat: { art: ART.sandRipple, pal: 'marble' },
    saltCrust: { art: ART.sand, pal: 'marble' },
    iceFloor: { art: ART.sandRipple, pal: 'ice', flags: F.ICE },
    sandCoral: { art: ART.sand, pal: 'coral' },
    sandRust: { art: ART.sand, pal: 'rust' },

    // --- water (concrete) ---
    // `family: 'water'` on the ordinary sea/lake water only — reef and abyss
    // water keep their own rocky shoreline treatment (rockFloor) and are
    // deliberately NOT tagged, so grass's bank never tries to grow along a
    // reef edge with the wrong art.
    //
    // ONLY `waterS` carries `edgeAgainst`/`edgeArt`, not `waterD` too. The
    // rim pieces are derived from waterS's OWN sparkle and bind `pal: 'water'`
    // (see WATER_RIM_ART above); `waterD` draws in `pal: 'deep'`, a visibly
    // darker ramp, and `Room.palFor` looks up a substituted art's OWN palette
    // rather than the cell's — so a deep-water rim would draw the shallow
    // palette's colours in a ring around every drop-off, a seam worse than
    // the hard edge it replaced. A coast is land -> shallow -> deep in this
    // game already; the land/water join is always against `waterS`.
    waterS: {
      art: ART.waterP0, pal: 'water', flags: F.WATER, family: 'water',
      anim: ['waterP0', 'waterP1', 'waterP2', 'waterP3'], animRate: 13,
      edgeAgainst: 'shore', edgeArt: WATER_RIM_ART,
    },
    waterD: { art: ART.waterD0, pal: 'deep', flags: F.DEEP, family: 'water', anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13 },
    waterSReef: { art: ART.waterP0, pal: 'reef', flags: F.WATER, anim: ['waterP0', 'waterP1', 'waterP2', 'waterP3'], animRate: 13 },
    waterDReef: { art: ART.waterD0, pal: 'reef', flags: F.DEEP, anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13 },
    waterAbyss: { art: ART.waterD0, pal: 'abyss', flags: F.DEEP, anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 16 },
    // THE OPEN SEA. Thalassia is an archipelago and had no coastline: the whole
    // rim of the world was cliff, and so was the wall round every one of the
    // 120 screens, which is why solid sits at a flat 33% at every tide while
    // water never reaches 9%. A game about the tide was a walled garden with
    // puddles in it.
    //
    // SOLID AND DEEP TOGETHER, and the order in `tileDefSolid` is the point:
    // SOLID is answered first, so this stops a swimmer as well as a walker.
    // That is what the world's edge has to do — there is no screen out there to
    // swim to — and it is what the source games do with the water past the last
    // screen of Holodrum. Everything else about it is water: it animates, it
    // draws as the deep, and the map screen finally has something other than
    // grey to paint the edge of the world with.
    //
    // It is NOT a substitute for real sea inside the world. Anywhere the player
    // can reach, use `waterD` and let the Flippers mean something.
    openSea: { art: ART.seaD0, pal: 'deep', flags: F.DEEP | F.SOLID, family: 'water', anim: ['seaD0', 'seaD1', 'seaD2', 'seaD3'], animRate: 13 },
    foamN: { art: ART.foamN, pal: 'water', flags: F.WATER },

    // ORACLE OF AGES' WATERFALL (S252 comparison; rip-terrain.py's fall*
    // picks). Nothing in the shipped world places one yet. Falling water is
    // not walked on, so both are solid; `waterfallTop` is the piece under a
    // dark cliff lip, `waterfall` the body, which tiles down any height.
    waterfall: { art: ART.fallBody0, pal: 'water', flags: F.SOLID, anim: ['fallBody0', 'fallBody1', 'fallBody2', 'fallBody3'], animRate: 8 },
    waterfallTop: { art: ART.fallCap0, pal: 'water', flags: F.SOLID, anim: ['fallCap0', 'fallCap1', 'fallCap2', 'fallCap3'], animRate: 8 },

    // --- riptides ---------------------------------------------------------
    // Deep water that moves. `push` is px/f and is applied to anything
    // SWIMMING on it (Player.updateTerrain); a walker on the seafloor in sink
    // mode is not touched by it, which is the trade the Kelp-Soled Cleats
    // exist to offer. See docs/ITEMS.md.
    //
    // Drawn with the source's own current tile (Ages, extracted in
    // tools/rip-terrain.py): the same water in the same `deep` palette, with
    // pale dashes that travel the way it runs. The source games signal a
    // current by how the water MOVES, not by a different blue — and they do
    // it with this tile. Running `waterD` faster, which is what stood here
    // before, turned out to say nothing a player could read (ART-BACKLOG).
    riptideN: { art: ART.currentN0, pal: 'deep', flags: F.DEEP, push: [0, -0.55], anim: ['currentN0', 'currentN1', 'currentN2', 'currentN3'], animRate: RIPTIDE_ANIM_RATE },
    riptideS: { art: ART.currentS0, pal: 'deep', flags: F.DEEP, push: [0, 0.55], anim: ['currentS0', 'currentS1', 'currentS2', 'currentS3'], animRate: RIPTIDE_ANIM_RATE },
    riptideE: { art: ART.currentE0, pal: 'deep', flags: F.DEEP, push: [0.55, 0], anim: ['currentE0', 'currentE1', 'currentE2', 'currentE3'], animRate: RIPTIDE_ANIM_RATE },
    riptideW: { art: ART.currentW0, pal: 'deep', flags: F.DEEP, push: [-0.55, 0], anim: ['currentW0', 'currentW1', 'currentW2', 'currentW3'], animRate: RIPTIDE_ANIM_RATE },

    // A TORRENT. The same water, running harder: `TORRENT_PUSH` is strictly
    // greater than a swimmer's own speed, so nobody on the surface makes
    // headway against one — while sink mode, which no current touches, walks
    // straight through. That inequality is what makes the Bogwater Sanctum's
    // rooms require the Cleats' floor mode rather than merely the Cleats, and
    // tools/check-cleats.mjs proves it by reading both numbers out of feel.js.
    // An ordinary riptide is deliberately weaker than swimming and stays that
    // way; it is a tax, and this is a wall.
    //
    // The riptides' current tile, stepping twice as fast: how quickly the
    // dashes go by is how hard the water pulls (feel.js, TORRENT_ANIM_RATE).
    dTorrentN: { art: ART.currentN0, pal: 'deep', flags: F.DEEP, push: [0, -TORRENT_PUSH], anim: ['currentN0', 'currentN1', 'currentN2', 'currentN3'], animRate: TORRENT_ANIM_RATE },
    dTorrentS: { art: ART.currentS0, pal: 'deep', flags: F.DEEP, push: [0, TORRENT_PUSH], anim: ['currentS0', 'currentS1', 'currentS2', 'currentS3'], animRate: TORRENT_ANIM_RATE },
    dTorrentE: { art: ART.currentE0, pal: 'deep', flags: F.DEEP, push: [TORRENT_PUSH, 0], anim: ['currentE0', 'currentE1', 'currentE2', 'currentE3'], animRate: TORRENT_ANIM_RATE },
    dTorrentW: { art: ART.currentW0, pal: 'deep', flags: F.DEEP, push: [-TORRENT_PUSH, 0], anim: ['currentW0', 'currentW1', 'currentW2', 'currentW3'], animRate: TORRENT_ANIM_RATE },

    // --- TIDE TILES: the heart of the game -------------------------------
    // A tide tile resolves to a different concrete tile per tide level.
    // low (0)            mid (1)            high (2)
    sandbar: { tide: ['sand', 'waterS', 'waterD'] },              // beach that drowns
    // The Cliffs of Kell's own (S195): a rock pool, dry stone at LOW where
    // `sandbar` left a square of beach on a grey shelf.
    rockPool: { tide: ['rockFloorDk', 'waterS', 'waterD'] },
    // The Drowned Wood's own (S197): a pool that dries to the wood's dark
    // grass, and a meadow that floods, where `sandbar` and `tideGrass` left
    // squares of beach and pale lawn on the dark floor at LOW.
    woodPool: { tide: ['grassDark', 'waterS', 'waterD'] },
    tideGrassDk: { tide: ['grassDark', 'grassDark', 'waterS'] },
    tidePool: { tide: ['sandWet', 'waterS', 'waterD'] },
    shoal: { tide: ['sandRipple', 'sandWet', 'waterS'] },         // only floods at high
    seafloor: { tide: ['sandWet', 'waterD', 'waterD'] },          // exposed only at low
    channel: { tide: ['waterS', 'waterD', 'waterD'] },            // wadeable only at low
    reefFlat: { tide: ['rockFloor', 'waterSReef', 'waterDReef'] },
    reefDeep: { tide: ['waterSReef', 'waterDReef', 'waterDReef'] },
    tideRock: { tide: ['rockFloor', 'rockFloor', 'waterS'] },     // stepping stone
    drownWall: { tide: ['cliff', 'cliff', 'waterD'] },
    // Ages' waterfall where the sea feeds it (S253): the cliff it pours down
    // at LOW, when the water above has drained, and the fall at MID and HIGH.
    fallTopDk: { tide: ['cliffDk', 'waterfallTop', 'waterfallTop'] },
    fallDk: { tide: ['cliffDk', 'waterfall', 'waterfall'] },
    fallTopAbyss: { tide: ['cliffAbyss', 'waterfallTop', 'waterfallTop'] },
    fallAbyss: { tide: ['cliffAbyss', 'waterfall', 'waterfall'] },            // swim over it at high
    // A sea cave's mouth (S155 side content): open at LOW, and at MID and HIGH
    // the sea stands in it — a swimmer can float into the notch, and there is
    // no way in until the water goes. Never solid at a higher level than a
    // lower one: check-anchor.mjs holds every tide tile to that.
    seaCaveMouth: { tide: ['caveMouth', 'waterD', 'waterD'] },
    // Every other outdoor region `9` has shown up in so far — the abyss, the
    // cliffs — already has a stone floor of its own, so plain grey `cliff`
    // never had to prove it against anything but more grey. The dunes are
    // the first sand-ground region to place one (item-reuse,
    // docs/prompts/STATE.md), and `tools/shoot-rooms.mjs` on it said what
    // colour alone can't be reasoned past: `cliffSand`'s own BODY was already
    // `pal: 'sand'`, and the swap below to point `9` at it changed nothing
    // visible, because a one-row wall is nothing but its own top edge, and
    // `cliffSand`'s `edgeArt.up` pointed at the shared `cliffTop` — the same
    // grey silhouette all six cliff palettes reuse, never itself repalletted
    // (see the comment on `cliff` below). Every existing dunes `#`/`^` sits
    // on a screen's own top row, where off-screen always counts as the same
    // family, so the edge never fires and nobody had seen this. `dunes`
    // already carries its own cliff body for exactly this reason — so it
    // gets its own top too: `cliffSandTop`, below.
    drownWallSand: { tide: ['cliffSand', 'cliffSand', 'waterD'] },
    // The Salt Pans' own (S166): the same marble as every pan wall round it,
    // so at low and mid it is indistinguishable from one, and only high water
    // shows which walls are low enough to swim over. The Lens reads it early.
    drownWallSalt: { tide: ['cliffMarble', 'cliffMarble', 'waterD'] },
    // The Salt Pans' own pools (S203): a pan that dries to salt crust at LOW,
    // and a shoal of salt flat, where `sandbar`, `tidePool` and `shoal` left
    // squares of yellow beach and brown wet sand on the white pans.
    saltPool: { tide: ['saltCrust', 'waterS', 'waterD'] },
    saltShoal: { tide: ['saltFlat', 'saltCrust', 'waterS'] },
    // The dark shore's own (S203): the same stone as every cliff round it.
    drownWallAbyss: { tide: ['cliffAbyss', 'cliffAbyss', 'waterD'] },
    tideGrass: { tide: ['grass', 'grass', 'waterS'] },
    mudflat: { tide: ['mud', 'waterS', 'waterD'] },
    abyssHole: { tide: ['waterD', 'waterAbyss', 'waterAbyss'] },
    // A SINKHOLE IN THE SHORE — and it exists because without it no anchor
    // gate can stand out of doors at all. An anchor gate needs a route no
    // single base level opens, and every outdoor tide tile in the game is
    // crossable at base LOW: run the tile table and `sandbar`, `tidePool`,
    // `shoal`, `seafloor`, `channel`, `reefFlat`, `reefDeep`, `tideRock`,
    // `tideGrass` and `mudflat` are open on foot at LOW to the last one. So
    // LOW answered any outdoor run of them and the conch alone always won.
    // Indoors `dDrain` is the tile that breaks that — shut at LOW, open one
    // level up — and D1's two gates are built on it. This is its outdoor
    // twin, tile for tile: a hole the sea has not filled yet, with nothing
    // in it to climb; wading depth once the water comes in; over your head
    // above that.
    //
    // No new art and no new mechanic. It is the CHASM's body and lip, which is
    // the hole this game already draws out of doors, autotiled top edge and
    // all — `dPit`'s lipped dark square was tried first and on open sand it
    // read as three black windows in a row rather than as ground. The flags
    // are `dDrain`'s, not the chasm's: a sinkhole is fallen into, not hopped,
    // because a hole you may hop is not a barrier the sea has to fill.
    sinkhole: {
      art: ART.owHole, pal: 'pit', flags: F.PIT, underArt: 'sand', family: 'chasm',
    },
    seaDrain: { tide: ['sinkhole', 'waterS', 'waterD'] },

    // --- The Mire Pool's footing (S249) -------------------------------------
    // A sinkhole in the marsh that drains to a pit at LOW and fills with deep
    // water at MID and HIGH, with three kinds of footing in it. All plain
    // floor a player stands on; the pool's room data lays the pits or the
    // water round them (art: tiles-stepstones.js, hand-drawn).
    //   stepStoneLow   a flat wet slab on the mud — seen at LOW, among pits
    //   stepStoneTall  a stone post, taller in silhouette — LOW and MID
    //   stepRaft       logs on deep water, rippling with it — MID and HIGH
    stepStoneLow: { art: ART.stepStoneLow, pal: 'stonedk', underArt: 'mud' },
    stepStoneTall: { art: ART.stepStoneTall, pal: 'stonedk', underArt: 'mud' },
    stepStoneTallWet: {
      art: ART.stepStoneTallWet0, pal: 'stepStoneWet',
      anim: ['stepStoneTallWet0', 'stepStoneTallWet1', 'stepStoneTallWet2', 'stepStoneTallWet3'], animRate: 13,
    },
    stepRaft: {
      art: ART.stepRaft0, pal: 'stepRaft',
      anim: ['stepRaft0', 'stepRaft1', 'stepRaft2', 'stepRaft3'], animRate: 13,
    },
    // THE SINKING STEPS (S249, Reedbank): a sinkhole pool that drains to a
    // pit at LOW and fills deep above it. Short stones stand only at LOW,
    // tall ones at LOW and MID; rafts lie at the bottom of the pit at LOW and
    // float at MID and HIGH. No single sea crosses it (StepKeeper).
    sinkStone: { tide: ['stepStoneLow', 'waterD', 'waterD'] },
    sinkPillar: { tide: ['stepStoneTall', 'stepStoneTallWet', 'waterD'] },
    sinkRaft: { tide: ['sinkhole', 'stepRaft', 'stepRaft'] },
    sinkGap: { tide: ['sinkhole', 'waterD', 'waterD'] },
    // A race: wadeable at LOW, and a running current above it. Passability is
    // identical to `dWell` at every level, so a run of these can be dropped
    // into an authored room without changing where anything can go — the only
    // difference is that a SWIMMER on it is carried and a walker on the
    // seafloor is not. That is the Kelp-Soled Cleats' whole trade.
    dRaceE: { tide: ['dWaterS', 'riptideE', 'riptideE'] },
    dRaceW: { tide: ['dWaterS', 'riptideW', 'riptideW'] },

    // --- Reefseed coral ---------------------------------------------------
    // What a Reefseed grows into. One tile, three lives:
    //
    //   LOW    a low step you walk over — a pillar grown in water is a bridge
    //          once the water leaves
    //   MID    a wall, chest high — it blocks a charge and a line of fire
    //   HIGH   submerged; you swim over it, and the Resonance Rod can ring it
    //
    // No new art. `rock` in the coral palette is the pillar and `waterD` is it
    // drowned, which is the same trick `grassDark` and `cliffCoral` already
    // use: ART-DIRECTION says extract rather than draw, and where no sheet has
    // the thing, reusing art the sheets DID supply beats inventing a look for
    // it. What tells the three states apart is the flags, not the drawing.
    //
    // S240: the wall at MID said `ART.rock` here for its whole life and never
    // drew it: the tile's NAME is also the name of the extracted rose block
    // (DUNGEON_THEME_ART.coralWall), and a tile named like an art draws that
    // art (see the `!(name in ART)` note at the alias pass). It now names the
    // block it has always drawn; validate.mjs fails on any tile whose drawn
    // picture is not the one its `art` names.
    //
    // S241: the wall at MID is Ages' own coral sprig (the sea floor's metatile
    // $86, `coralSprig`), the human's pick over the rose block, standing on
    // whatever ground it grew on: the dungeon's own floor through `dFloor`'s
    // substitution, and outdoors the ground round it (`Room.underGround`).
    // Stood on the pillar's own pink rock (`coralStep`) it was lost, pink on
    // pink; on the floor it reads, in a pool as a mound the coral grew from.
    coralStep: { art: ART.rockFloor, pal: 'coral' },
    coralWall: { art: ART.coralSprig, pal: 'coral', flags: F.SOLID | F.RING, underArt: 'dFloor' },
    coralSunk: { art: ART.waterD0, pal: 'coral', flags: F.DEEP | F.RING, anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13 },
    coralPillar: { tide: ['coralStep', 'coralWall', 'coralSunk'] },

    // --- metal the Resonance Rod answers ----------------------------------
    // A grate is a wall until it is rung, and then it is not. Reusing the
    // dungeon block art in a bronze ramp rather than drawing a new one: the
    // thing that says "metal" here is that the Rod moves it and nothing else
    // does, which the player learns in one room.
    grate: { art: ART.dBlock, pal: 'rust', flags: F.SOLID | F.RING, underArt: 'dFloor' },
    grateOpen: { art: ART.dFloor, pal: 'brickf' },
    grateOw: { art: ART.dBlock, pal: 'rust', flags: F.SOLID | F.RING, underArt: 'rockFloor' },
    grateOwOpen: { art: ART.rockFloor, pal: 'stone' },

    // --- barriers ---
    // EVERY CLIFF IN THE GAME IS THE SAME MASS, whatever palette it wears, and
    // that is what `family` says. A region boundary where `cliffDk` meets
    // `cliff` is one hillside in two lights, not two hillsides, and without the
    // shared family a lip would be drawn down the seam between them.
    //
    // `edgeArt` is what makes a cliff read as a cliff. `cliffTop` was placed
    // ZERO times in the whole overworld — 1,307 cells of `#` and not one `^` —
    // so every cliff in the game was a solid mass of body tile with no edge
    // anywhere, which is why they read as brickwork rather than as terrain. The
    // renderer now puts the lip on the top row of every mass by looking at the
    // neighbours, so no room grid changes and no author has to remember. See
    // `Room.artAt` for why off the edge of the screen counts as the same mass.
    cliff: { art: ART.cliff, pal: 'stone', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    cliffTop: { art: ART.cliffTop, pal: 'stone', flags: F.SOLID, family: 'cliff' },
    cliffDk: { art: ART.cliff, pal: 'stonedk', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    // `cliffSandTop`, not the shared `cliffTop` above: found placing the
    // outdoor Reefseed grove (item-reuse, docs/prompts/STATE.md) —
    // `cliffSand`'s own BODY has carried `pal: 'sand'` since before this
    // session, but every cliff variant's `edgeArt.up` pointed at the one
    // shared `cliffTop`, always `pal: 'stone'`, and a one-row wall is
    // nothing but its own top edge — so the tan cliff the body promised
    // rendered as a grey block on sand. `dunes` is the only region whose
    // ground colour is far enough from stone that this ever showed: every
    // existing `#`/`^` in it sits on a screen's own top row, where
    // off-screen always counts as the same family and the edge never fires.
    // The other five cliff palettes keep the shared grey lip untouched.
    //
    // `cliffSand`/`drownWallSand` are NOT actually dunes-exclusive, and the
    // third grove (`marsh`, Marsh Corner) is what found that out the hard
    // way: `1`/`sandbar` resolves to plain `sand` at LOW in every region
    // alike (digits are never region-overridden, CLAUDE.md), so the last
    // couple of rows before open sea are tan sand no matter whose legend is
    // in force — a `marsh`-toned grey bar (tried first, `pal:'stonedk'`,
    // matching `marsh`'s own `cliffDk`) still sat on that band as a flat
    // grey box, because the ground it actually touches there is the shared
    // sandy shore, not `marsh`'s dark interior mud. The Reefseed fixture
    // only ever gets built against open sea, and every room bordering open
    // sea uses this same sand fringe, so `drownWallSand` is the right bar
    // for a coastal grove in ANY region — this is a shore palette, not a
    // dunes one.
    cliffSandTop: { art: ART.cliffTop, pal: 'sand', flags: F.SOLID, family: 'cliff' },
    cliffSand: { art: ART.cliff, pal: 'sand', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffSandTop' } },
    cliffRust: { art: ART.cliff, pal: 'rust', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    cliffCoral: { art: ART.cliff, pal: 'coral', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    cliffMarble: { art: ART.cliff, pal: 'marble', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    cliffAbyss: { art: ART.cliff, pal: 'abyss', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' } },
    // Outdoor bombable walls. dWallCracked is the indoor equivalent; these let
    // an overworld region be gated on Bombs, which GAME-PLAN.md asks for and
    // nothing outdoors could express before.
    // Part of the same mass — a cracked cliff is a cliff — but it keeps its own
    // art at the top row rather than the lip, because the crack IS the tell and
    // a lip drawn over it would hide the one thing the player has to see.
    cliffCracked: { art: ART.owRubble, pal: 'stone', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // A cracked cliff with a cave behind it (S155): the same wall, and a bomb
    // leaves a cave mouth rather than sand. The room lists the warp on this
    // cell from the start; it is inert until the tile under it carries F.WARP.
    cliffCrackedCave: { art: ART.owRubble, pal: 'stone', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // The same in the dark stone of the Drowned Wood's bluffs (S191), whose
    // `#` is `cliffDk`: the light crack would be a pale patch in a dark wall.
    cliffCrackedCaveDk: { art: ART.owRubble, pal: 'stonedk', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // And in the Salt Pans' marble terraces (S191).
    cliffCrackedCaveMarble: { art: ART.owRubble, pal: 'marble', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // And in the Coral Reef's pink cliffs (S192).
    cliffCrackedCaveCoral: { art: ART.owRubble, pal: 'coral', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // The two region gates GAME-PLAN.md asks for. The Marsh gate proved the
    // shape — a solid tile with a flag, plus a transform naming what opens it —
    // and these two only add `level`, so the gate can name the MAGIC boomerang
    // rather than any boomerang.
    saltVane: { art: ART.saltVane, pal: 'marble', flags: F.SOLID | F.VANE | F.RING, underArt: 'saltFlat' },
    // THE KEEP'S SEAL IS NOT AN ITEM GATE. It is the one story gate in the
    // world: it opens when the Maku Tree opens the road at five Essences, and
    // no item in the game touches it.
    //
    // It was `abyssPlug`, F.SOLID | F.MAGNETIC, hauled by the Dredge Line —
    // and the Dredge Line is the Keep's own item, sitting behind this seal, so
    // the road to it was locked by the thing that unlocked the road. See
    // `openFlag` in src/world/tileset.js and `Game.applyStoryGates`.
    keepSeal: {
      art: ART.keepSeal, pal: 'rust', flags: F.SOLID, underArt: 'rockFloorDk',
      // THE SIXTH KEYHOLE (S154): the Bell's Clapper, which the Maku Tree
      // gives at five Essences, opens it; leaning on any course of it opens
      // both (the flag is the record, `applyStoryGates` the rest).
      keyFlag: 'keyD6', openFlag: 'openedD6', openTo: 'rockFloorDk',
      openDeny: 'Iron, bolted across the road down.\nThe lock in it is a hollow the shape\nof the inside of a bell.',
    },

    // THE PALACE PORCH'S HATCH (S161): the way down to the Sunken Palace,
    // bolted with the same iron as the Keep's seal, and it takes the same key
    // — the Bell's Clapper, which the Maku Tree gives at five Essences. Turned,
    // it is a stair down; the Porch's room lists the warp on this cell from
    // the start, inert until the tile under it carries F.WARP.
    palaceSeal: {
      art: ART.keepSeal, pal: 'rust', flags: F.SOLID, underArt: 'rockFloorDk',
      keyFlag: 'keyD6', openFlag: 'openedPalace', openTo: 'stairsDown',
      openDeny: 'An iron hatch, bolted over a stair going\ndown. The lock in it is the same bell-\nshaped hollow as the Keep\'s.',
    },

    // ---- the four terrain-shaped region gates ------------------------------
    // Each carries TWO flags: the ordinary one that tells the engine what the
    // tile physically is, and a marker naming the item that gets you past it.
    // The engine already knows how to cross all of these — `Room.solidAt` lets
    // a jumping player through JUMPABLE and a swimming one through DEEP — so
    // none of this needed an engine change. The marker is purely so a checker
    // can tell "gated on the Hookshot" from "unreachable".
    //
    // WIDTH IS PART OF THE GATE for three of them, and no flag can express it:
    // a jumping player crosses DEEP as well as JUMPABLE, so a one-tile channel
    // is not a Flippers gate, and a one-tile chasm is not a Hookshot gate.
    // `tools/check-gates.mjs` measures the reach in-engine rather than trusting
    // this comment; the widths it proved are recorded there.
    // Seasons' hole (TILEINDEX_HOLE $f3, S238): every cell its own rimmed
    // hole, a run of them a row of holes, as the cartridge lays them.
    chasm: {
      art: ART.owHole, pal: 'pit', flags: F.JUMPABLE | F.GAP, underArt: 'rockFloor', family: 'chasm',
    },
    boulder: {
      art: ART.owBoulder, pal: 'stonedk', flags: F.SOLID | F.ROCK | F.HEAVY,
      underArt: 'rockFloor', liftLevel: 2,
    },
    cliffCrackedDk: { art: ART.owRubble, pal: 'stonedk', flags: F.SOLID | F.BOMBABLE, family: 'cliff' },
    // A boulder already split by a fault: bombs open it, and nothing else
    // does. It carries NEITHER F.ROCK nor F.HEAVY on purpose — a boulder you
    // can also lift or also drag is not gated on bombs, it is gated on
    // whichever of the three you happen to have, and check-overworld would
    // read the gate as open under two different item sets.
    boulderCracked: {
      art: ART.owRubble, pal: 'stonedk', flags: F.SOLID | F.BOMBABLE,
      underArt: 'rockFloor',
    },
    treeDead: { art: ART.tree, pal: 'treeoakdd', flags: F.SOLID, underArt: 'grassBog',
      quad: 'treeOak', quadPalTop: 'treeOakDdTop', quadPalBot: 'treeOakDdBot' },
    treeDark: { art: ART.tree, pal: 'treeoakdk', flags: F.SOLID, underArt: 'grassDark',
      quad: 'treeOak', quadPalTop: 'treeOakDkTop', quadPalBot: 'treeOakDkBot' },
    // THE TREES ARE WHOLE 32x32 OBJECTS NOW, not 16x16 lollipops. `big` names
    // the pair of half-arts; see `registerTiles` and `Room.render`. `art` stays
    // as the fallback the rest of the engine (previews, the map screen's colour
    // sampler) reads when it wants one 16x16 cell to stand for this tile.
    tree: { art: ART.tree, pal: 'treeoak', flags: F.SOLID, underArt: 'grass',
      quad: 'treeOak', quadPalTop: 'treeOakTop', quadPalBot: 'treeOakBot' },
    treeSand: { art: ART.tree, pal: 'treeoak', flags: F.SOLID, underArt: 'sand',
      quad: 'treeOak', quadPalTop: 'treeOakTop', quadPalBot: 'treeOakBot' },
    palm: { art: ART.palmTree, pal: 'tree', flags: F.SOLID, underArt: 'sand',
      quad: 'palm', quadPalTop: 'palmFrond', quadPalBot: 'palmFrond' },
    bush: { art: ART.bush, pal: 'tree', flags: F.SOLID | F.BUSH, underArt: 'grass' },
    // DRIFT-TANGLE. A mat of sun-dried weed packed into a doorway: springy,
    // salt-stiff, and the one obstacle in the game a blade does nothing to —
    // a sword parts it and it closes again. It burns, and only burns, which is
    // what gives the Kilnshell a movement verb instead of two puzzle ones.
    //
    // It is the bush SILHOUETTE under the bog palette rather than new terrain
    // art: CLAUDE.md says extract rather than draw, and a recoloured existing
    // mass is the honest version of that when no sheet has the thing. It reads
    // as weed rather than hedge because of the palette, and it is deliberately
    // NOT given F.BUSH — that flag means "a blade clears this", and this is
    // the tile that exists to prove a blade does not.
    driftTangle: { art: ART.bush, pal: 'bog', flags: F.SOLID, underArt: 'grass' },
    driftTangleDk: { art: ART.bush, pal: 'bog', flags: F.SOLID, underArt: 'rockFloorDk' },
    // THE SALT PAN'S LOWER VAULT (S160). Its own drift-tangle, on its own
    // floor, and KELP: the same mat stranded in the pan, which is a tide tile —
    // dry weed at LOW, which burns, and sodden green at MID and HIGH, which
    // does not burn at all. Fire only takes it with the sea out.
    dTangleSalt: { art: ART.bush, pal: 'bog', flags: F.SOLID, underArt: 'dFloorSalt' },
    dTangleSaltWet: { art: ART.bush, pal: 'reef', flags: F.SOLID, underArt: 'dFloorSalt' },
    dKelpSalt: { tide: ['dTangleSalt', 'dTangleSaltWet', 'dTangleSaltWet'] },
    bushSand: { art: ART.bush, pal: 'tree', flags: F.SOLID | F.BUSH, underArt: 'sand' },
    // A bush with a stair under it (S192): cut it and the stair stays.
    bushSandStairs: { art: ART.bush, pal: 'tree', flags: F.SOLID | F.BUSH, underArt: 'sand' },
    // The Reefseed's snarl, outdoors — item-reuse (docs/prompts/STATE.md). Not
    // `dSnarl`: that one is drawn in `treeoakdk`, a ramp built for the Drowned
    // Wood's oaks, and S96 already proved what happens when it is dropped
    // somewhere its brown trunk doesn't belong (docs/prompts/LEDGER.md, "A
    // tile borrowed from another dungeon..."). `dSnarlAbyss` is the tile to
    // follow instead: `pal: 'reef'`, the sea-plant ramp the reef city already
    // uses, which fit the Abyssal Keep's black stone precisely because kelp in
    // water reads the same regardless of what land is next to it. `underArt`
    // is `waterD` rather than any region's ground for the same reason `dSnarl`
    // names `dWaterD` — the tile this sits on is always going to be water, cut
    // or not. No new art; same bush silhouette every solid bush in the game
    // already uses.
    seaSnarl: { art: ART.bush, pal: 'reef', flags: F.SOLID, underArt: 'waterD' },
    rock: { art: ART.rock, pal: 'stone', flags: F.SOLID | F.ROCK, underArt: 'grass' },
    rockSand: { art: ART.rock, pal: 'sand', flags: F.SOLID | F.ROCK, underArt: 'sand' },
    // A rock with a stair under it (S192), Seasons' commonest overworld secret:
    // drawn as any other sand rock, lifted bare-handed, and the stair stays.
    rockSandStairs: { art: ART.rock, pal: 'sand', flags: F.SOLID | F.ROCK, underArt: 'sand' },
    pot: { art: ART.pot, pal: 'pot', flags: F.SOLID | F.ROCK, underArt: 'dFloor' },
    // A cave's own rock and pot (S155): the same art on the cave's dark stone
    // floor. The plain ones name grass and dungeon floor beneath them, so a
    // rock lifted in a cave left a lawn behind on the rock.
    rockCave: { art: ART.rock, pal: 'stone', flags: F.SOLID | F.ROCK, underArt: 'rockFloorDk' },
    potCave: { art: ART.pot, pal: 'pot', flags: F.SOLID | F.ROCK, underArt: 'rockFloorDk' },
    sign: { art: ART.sign, pal: 'wood', flags: F.SOLID, underArt: 'grass' },
    // NO `stump` TILE. There was a hand-drawn one and no legend anywhere could
    // name it, so no room grid could place it — dead art carrying a SOLID flag.
    // The town kit's extracted `bStump` is the stump this game actually has.
    // Likewise no `dSwitchUp`/`dSwitchDown`: every floor switch in the game is
    // an ENTITY drawing `o_switch_up`/`o_switch_down`, and those two tiledefs
    // were an earlier design nothing had reached since.
    spikes: { art: ART.spikes, pal: 'stone', flags: F.HAZARD, underArt: 'dFloor' },

    // --- transitions ---
    //
    // A CAVE MOUTH IS A HOLE, NOT AN OBJECT. The extracted art is a dark arch
    // with a one-pixel lip and nothing else — on the Subrosia sheet the rock it
    // is cut into is supplied by the tiles AROUND it, and that is how the source
    // games do every cave in Holodrum and Labrynna too. Dropped on open sand or
    // open grass with no rock touching it, the same tile reads as a rectangle
    // somebody pasted on the ground, which is exactly what nine overworld
    // screens looked like until the rock went in above them. `family: 'cliff'`
    // is what makes that work: a cliff mass directly over a mouth is ONE mass,
    // so no lip is drawn along the seam between them and the mouth reads as
    // having been cut into the rock rather than parked under it.
    //
    // The palette variants are the same trick every cliff and every ledge here
    // already uses. A grey arch inside a sand-coloured cliff or a coral one is
    // the giveaway that the tile came from somewhere else, so each region's
    // mouth carries its own cliff's ramp — darker, because it is a hole.
    caveMouth: { art: ART.caveMouth, pal: 'stonedk', flags: F.SOLID | F.WARP, mask: 0, family: 'cliff' },
    caveMouthSolid: { art: ART.caveMouth, pal: 'stonedk', flags: F.SOLID, family: 'cliff' },
    caveMouthSand: { art: ART.caveMouth, pal: 'sandwet', flags: F.SOLID | F.WARP, mask: 0, family: 'cliff' },
    caveMouthCoral: { art: ART.caveMouth, pal: 'coraldk', flags: F.SOLID | F.WARP, mask: 0, family: 'cliff' },
    caveMouthAbyss: { art: ART.caveMouth, pal: 'abyss', flags: F.SOLID | F.WARP, mask: 0, family: 'cliff' },
    // THE LIGHTHOUSE COVE (S200): plain dark cliff until the lamp on the
    // Drowned Shore is lit, then the cave mouth its beam shows. A story gate
    // (`openFlag`); the room lists the warp on this cell from the start, inert
    // until the tile under it carries F.WARP, as the Palace Porch's hatch does.
    cliffAbyssCove: { art: ART.cliff, pal: 'abyss', flags: F.SOLID, family: 'cliff', edgeArt: { up: 'cliffTop' },
      openFlag: 'lighthouseLit', openTo: 'caveMouthAbyss' },
    // A HOLLOW IS NOT A CAVE. Tidewatch's Maku Tree is entered through a gap in
    // the tree line at the top of the square — the room data has said so since
    // it was laid out — and it was drawn with the grey stone cave arch, so the
    // village had a rock doorway standing in a row of oaks with no rock
    // anywhere near it. Same silhouette, the dead-oak ramp, and the tree line's
    // own canopy showing through: a hollow trunk instead of a quarry.
    treeHollow: { art: ART.caveMouth, pal: 'treeoakdd', flags: F.SOLID | F.WARP, mask: 0 },
    stairsDown: { art: ART.stairsDown, pal: 'stone', flags: F.WARP | F.STAIRS },
    // One-way ledges. Since S238 the art is Seasons' own drop ledge for each
    // way (cliffTiles.s @overworld: $cf down, $2a up, $28 right, $27 left —
    // `owLedge*`); indoors `dLedge*` keep the old hand-drawn lip. The art is one tile; what changes per region is the
    // palette and the ground drawn under its transparent top and foot, the same
    // palette-swap trick every cliff variant uses. Without these a ledge in the
    // dunes was a green lip on yellow sand, and the dungeons had no ledge
    // character in their legend at all.
    //
    // Every variant takes its region's CLIFF palette, not its ground palette.
    // A ledge is the lip of a short cliff — exposed rock, not grass seen edge
    // on — and that is also the only choice that guarantees contrast: the first
    // pass gave the Drowned Wood's ledge the region's own `grassdk`, and the
    // drop vanished into the grass it was cut out of.
    ledgeS: { art: ART.owLedgeS, pal: 'stone', flags: F.LEDGE, ledge: 'down', underArt: 'grass' },
    ledgeDk: { art: ART.owLedgeS, pal: 'stonedk', flags: F.LEDGE, ledge: 'down', underArt: 'grassDark' },
    ledgeSand: { art: ART.owLedgeS, pal: 'sand', flags: F.LEDGE, ledge: 'down', underArt: 'sand' },
    ledgeRock: { art: ART.owLedgeS, pal: 'stonedk', flags: F.LEDGE, ledge: 'down', underArt: 'rockFloor' },
    ledgeRockDk: { art: ART.owLedgeS, pal: 'stonedk', flags: F.LEDGE, ledge: 'down', underArt: 'rockFloorDk' },
    ledgeSalt: { art: ART.owLedgeS, pal: 'marble', flags: F.LEDGE, ledge: 'down', underArt: 'saltFlat' },
    ledgeCoral: { art: ART.owLedgeS, pal: 'coral', flags: F.LEDGE, ledge: 'down', underArt: 'rockFloorCoral' },
    ledgeAbyss: { art: ART.owLedgeS, pal: 'abyss', flags: F.LEDGE, ledge: 'down', underArt: 'rockFloorDk' },
    // Indoors the lip wants contrast against the tan flagstone, so it takes the
    // wall's palette rather than the floor's narrow `stonef` ramp — three
    // near-identical greys would lose the lit top edge entirely.
    dLedge: { art: ART.dLedgeLipS, pal: 'stonedk', flags: F.LEDGE, ledge: 'down', underArt: 'dFloor' },

    // The same nine families facing the other three cardinals. Each keeps its
    // family's palette and `underArt` exactly — only the art and the `ledge`
    // direction change — so a north drop in the dunes is the same rock as the
    // south drop beside it rather than a second, subtly different cliff.
    ledgeN: { art: ART.owLedgeN, pal: 'stone', flags: F.LEDGE, ledge: 'up', underArt: 'grass' },
    ledgeE: { art: ART.owLedgeE, pal: 'stone', flags: F.LEDGE, ledge: 'right', underArt: 'grass' },
    ledgeW: { art: ART.owLedgeW, pal: 'stone', flags: F.LEDGE, ledge: 'left', underArt: 'grass' },

    ledgeDkN: { art: ART.owLedgeN, pal: 'stonedk', flags: F.LEDGE, ledge: 'up', underArt: 'grassDark' },
    ledgeDkE: { art: ART.owLedgeE, pal: 'stonedk', flags: F.LEDGE, ledge: 'right', underArt: 'grassDark' },
    ledgeDkW: { art: ART.owLedgeW, pal: 'stonedk', flags: F.LEDGE, ledge: 'left', underArt: 'grassDark' },

    ledgeSandN: { art: ART.owLedgeN, pal: 'sand', flags: F.LEDGE, ledge: 'up', underArt: 'sand' },
    ledgeSandE: { art: ART.owLedgeE, pal: 'sand', flags: F.LEDGE, ledge: 'right', underArt: 'sand' },
    ledgeSandW: { art: ART.owLedgeW, pal: 'sand', flags: F.LEDGE, ledge: 'left', underArt: 'sand' },

    ledgeRockN: { art: ART.owLedgeN, pal: 'stonedk', flags: F.LEDGE, ledge: 'up', underArt: 'rockFloor' },
    ledgeRockE: { art: ART.owLedgeE, pal: 'stonedk', flags: F.LEDGE, ledge: 'right', underArt: 'rockFloor' },
    ledgeRockW: { art: ART.owLedgeW, pal: 'stonedk', flags: F.LEDGE, ledge: 'left', underArt: 'rockFloor' },

    ledgeRockDkN: { art: ART.owLedgeN, pal: 'stonedk', flags: F.LEDGE, ledge: 'up', underArt: 'rockFloorDk' },
    ledgeRockDkE: { art: ART.owLedgeE, pal: 'stonedk', flags: F.LEDGE, ledge: 'right', underArt: 'rockFloorDk' },
    ledgeRockDkW: { art: ART.owLedgeW, pal: 'stonedk', flags: F.LEDGE, ledge: 'left', underArt: 'rockFloorDk' },

    ledgeSaltN: { art: ART.owLedgeN, pal: 'marble', flags: F.LEDGE, ledge: 'up', underArt: 'saltFlat' },
    ledgeSaltE: { art: ART.owLedgeE, pal: 'marble', flags: F.LEDGE, ledge: 'right', underArt: 'saltFlat' },
    ledgeSaltW: { art: ART.owLedgeW, pal: 'marble', flags: F.LEDGE, ledge: 'left', underArt: 'saltFlat' },

    ledgeCoralN: { art: ART.owLedgeN, pal: 'coral', flags: F.LEDGE, ledge: 'up', underArt: 'rockFloorCoral' },
    ledgeCoralE: { art: ART.owLedgeE, pal: 'coral', flags: F.LEDGE, ledge: 'right', underArt: 'rockFloorCoral' },
    ledgeCoralW: { art: ART.owLedgeW, pal: 'coral', flags: F.LEDGE, ledge: 'left', underArt: 'rockFloorCoral' },

    ledgeAbyssN: { art: ART.owLedgeN, pal: 'abyss', flags: F.LEDGE, ledge: 'up', underArt: 'rockFloorDk' },
    ledgeAbyssE: { art: ART.owLedgeE, pal: 'abyss', flags: F.LEDGE, ledge: 'right', underArt: 'rockFloorDk' },
    ledgeAbyssW: { art: ART.owLedgeW, pal: 'abyss', flags: F.LEDGE, ledge: 'left', underArt: 'rockFloorDk' },

    dLedgeN: { art: ART.dLedgeLipN, pal: 'stonedk', flags: F.LEDGE, ledge: 'up', underArt: 'dFloor' },
    dLedgeE: { art: ART.dLedgeLipE, pal: 'stonedk', flags: F.LEDGE, ledge: 'right', underArt: 'dFloor' },
    dLedgeW: { art: ART.dLedgeLipW, pal: 'stonedk', flags: F.LEDGE, ledge: 'left', underArt: 'dFloor' },


    // --- dungeon themes (P7.5) -------------------------------------------
    //
    // Eight dungeons shared one legend and therefore one look: `dFloor` and
    // `dWall` in a different palette, eight times. The source does the
    // opposite — each of its dungeons has its own masonry and its own floor
    // pattern, and you know which dungeon a screenshot is from before you
    // recognise the room. These are the tiles that fix that, extracted from
    // the Seasons dungeon map by tools/rip-dungeon-themes.py, which cites the
    // map coordinate and the occurrence count for every one.
    //
    // A theme is FLOOR + FLOOR-ALT + WALL + CRACKED WALL + BLOCK, and a
    // themed legend in legends.js remaps the shared characters onto them, so
    // NO ROOM GRID CHANGES. A dungeon picks its look with one `legend:` field.
    //
    // The cracked wall keeps the hand-drawn `dWallCracked` art in the theme's
    // wall palette rather than taking the theme's own wall art. A bombable
    // wall has to be visibly cracked — theming it into invisibility would be a
    // puzzle regression wearing a coat of paint.
    //
    // Where a tile names a palette from palettes.js rather than its own
    // extracted one, that is a deliberate swap into a colour the game already
    // uses, so a theme never invents a hue the rest of the world does not have.

    // d1 Tidewash Grotto — ONE SEASONS DUNGEON'S KIT, whole. Floor, wall
    // ring, block and pot are all cut from the same blue dungeon on the
    // backgrounds sheet (rip-dungeon-themes.py, `g*`), so the Grotto is built
    // the way a Seasons dungeon is: one room's worth of masonry, used
    // everywhere. The ring only draws in a room built at Oracle size; see
    // `Room.ringArt`. The alt floor — the patches the tide leaves damp —
    // is that dungeon's own second floor, the inset slab. Grey flagstone read
    // as a different dungeon's floor, and the game's `deep` blues read as a
    // pool you could not stand in.
    dFloorGrotto: { art: ART.gFloor, pal: 'gFloor' },
    dFloorGrottoAlt: { art: ART.gFloorAlt, pal: 'gFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorGrottoDeco: { art: ART.gFloorDeco, pal: 'gFloorDeco' },
    dWallGrotto: { art: ART.gRingN, pal: 'gRingN', flags: F.SOLID, ring: {
      TL: 'gRingTL', TR: 'gRingTR', BL: 'gRingBL', BR: 'gRingBR',
      N: 'gRingN', S: 'gRingS', W: 'gRingW', E: 'gRingE',
      jNW: 'gJambNW', jNE: 'gJambNE', jSW: 'gJambSW', jSE: 'gJambSE',
      jWN: 'gJambWN', jWS: 'gJambWS', jEN: 'gJambEN', jES: 'gJambES',
      // A shut door in the ring draws the Seasons door for its wall, and the
      // boss door the kit's own $74 (S236; it was the shared hand-cut gold
      // square). From inside the boss room the way back is a shutter, as in
      // the other kits.
      lockN: 'gKeyN', lockS: 'gKeyS', lockE: 'gKeyE', lockW: 'gKeyW',
      shutN: 'gShutN', shutS: 'gShutS', shutE: 'gShutE', shutW: 'gShutW',
      bossN: 'gBossN', bossS: 'gShutS',
    } },
    dWallGrottoX: { art: ART.dWallCracked, pal: 'gRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockGrotto: { art: ART.gBlock, pal: 'gBlock', flags: F.SOLID },
    dUrnGrotto: { art: ART.urn, pal: 'urn', flags: F.SOLID, underArt: 'dFloorGrotto' },
    // THE WAY OUT OF AN ORACLE ROOM is a gap in the wall ring you walk down
    // through, the way the source leaves every dungeon: floor, carrying the
    // warp. The ring draws its jambs either side of it (`Room.ringArt`).
    dExitGrotto: { art: ART.gFloor, pal: 'gFloor', flags: F.WARP },
    // THE HELD BRIDGE (S211; Ages' INTERAC_EXTENDABLE_BRIDGE): the hole it
    // spans, and its planks, laid one at a time while its plate is held
    // (Game.updateBridges) and taken up again from the far end when it is not.
    // The Grotto's kit is the Sword & Shield Maze's ice half, so its hole is
    // the Hold's (S236: lipped where floor meets it, as the cartridge lays
    // it). The planks count as more hole for the lip, so laying one does not
    // redraw the rim of the hole beyond it: the cartridge only swaps the
    // tile the plank lands on.
    ...holeKit('dHoleGrotto', 'holdHole', 'grottoHole', F.PIT),
    dHoleGrotto: { ...holeKit('dHoleGrotto', 'holdHole', 'grottoHole', F.PIT).dHoleGrotto,
      bridge: { H: 'dBridgeGrottoH', V: 'dBridgeGrottoV' } },
    dBridgeGrottoV: { art: ART.gBridgeV, pal: 'gBridgeV', family: 'grottoHole' },
    dBridgeGrottoH: { art: ART.gBridgeH, pal: 'gBridgeH', family: 'grottoHole' },
    // Its drains and sumps at LOW are the same hole (S236; they were the
    // shared hand-drawn `dPit`).
    dSumpGrotto: { tide: ['dHoleGrotto', 'dWaterD', 'dWaterD'] },
    dDrainGrotto: { tide: ['dHoleGrotto', 'dWaterS', 'dWaterD'] },
    // THE SLATE SLOTS (S211; Ages' Ancient Tomb, room $58a): one per face of
    // the Keep's slate chamber, and each with its slate in.
    ...Object.fromEntries(['N', 'E', 'S', 'W'].flatMap(f => [
      ['dSlot' + f, { art: ART['aSlot' + f], pal: 'aSlot' + f, flags: F.SOLID, slot: f, slotFilled: 'dSlate' + f }],
      ['dSlate' + f, { art: ART['aSlate' + f], pal: 'aSlate' + f, flags: F.SOLID }],
    ])),
    // The ring's pieces, as tiles, so `palFor` finds each one's own palette.
    // Never placed by a legend: `Room.ringArt` names them.
    gRingTL: { art: ART.gRingTL, pal: 'gRingTL', flags: F.SOLID },
    gRingTR: { art: ART.gRingTR, pal: 'gRingTR', flags: F.SOLID },
    gRingBL: { art: ART.gRingBL, pal: 'gRingBL', flags: F.SOLID },
    gRingBR: { art: ART.gRingBR, pal: 'gRingBR', flags: F.SOLID },
    gRingN: { art: ART.gRingN, pal: 'gRingN', flags: F.SOLID },
    gRingS: { art: ART.gRingS, pal: 'gRingS', flags: F.SOLID },
    gRingW: { art: ART.gRingW, pal: 'gRingW', flags: F.SOLID },
    gRingE: { art: ART.gRingE, pal: 'gRingE', flags: F.SOLID },
    gJambNW: { art: ART.gJambNW, pal: 'gJambNW', flags: F.SOLID },
    gJambNE: { art: ART.gJambNE, pal: 'gJambNE', flags: F.SOLID },
    gJambSW: { art: ART.gJambSW, pal: 'gJambSW', flags: F.SOLID },
    gJambSE: { art: ART.gJambSE, pal: 'gJambSE', flags: F.SOLID },
    gJambWN: { art: ART.gJambWN, pal: 'gJambWN', flags: F.SOLID },
    gJambWS: { art: ART.gJambWS, pal: 'gJambWS', flags: F.SOLID },
    gJambEN: { art: ART.gJambEN, pal: 'gJambEN', flags: F.SOLID },
    gJambES: { art: ART.gJambES, pal: 'gJambES', flags: F.SOLID },
    gKeyN: { art: ART.gKeyN, pal: 'gKeyN', flags: F.SOLID | F.DOOR },
    gKeyS: { art: ART.gKeyS, pal: 'gKeyS', flags: F.SOLID | F.DOOR },
    gKeyE: { art: ART.gKeyE, pal: 'gKeyE', flags: F.SOLID | F.DOOR },
    gKeyW: { art: ART.gKeyW, pal: 'gKeyW', flags: F.SOLID | F.DOOR },
    gShutN: { art: ART.gShutN, pal: 'gShutN', flags: F.SOLID | F.DOOR },
    gShutS: { art: ART.gShutS, pal: 'gShutS', flags: F.SOLID | F.DOOR },
    gShutE: { art: ART.gShutE, pal: 'gShutE', flags: F.SOLID | F.DOOR },
    gShutW: { art: ART.gShutW, pal: 'gShutW', flags: F.SOLID | F.DOOR },
    gBossN: { art: ART.gBossN, pal: 'gBossN', flags: F.SOLID | F.DOOR },
    // The Coral Spire's own doors (S236), the Explorer's Crypt's.
    ...Object.fromEntries(['Key', 'Shut'].flatMap(k => ['N', 'S', 'E', 'W'].map(d =>
      ['c' + k + d, { art: ART['c' + k + d], pal: 'c' + k + d, flags: F.SOLID | F.DOOR }]))),
    cBossN: { art: ART.cBossN, pal: 'cBossN', flags: F.SOLID | F.DOOR },

    // d2 Coral Spire.
    // S137: THE CORAL SPIRE IS AN ORACLE DUNGEON, and its kit is the pink
    // Explorer's Crypt's, whole (`c*` picks in rip-dungeon-themes.py): the
    // swirl floor, the blue tile panels for its worn floor, the gold-framed
    // raised block, the crypt urn, and the wall ring. The crypt has no side
    // doorway jambs to cut, so a side opening is framed by plain runs; its
    // doors are the Seasons key doors and shutters the Grotto uses.
    dFloorCoral: { art: ART.cFloor, pal: 'cFloor' },
    // S236: the Coral Spire's own hole, pits and drains at LOW (they were the
    // shared hand-drawn `dPit`).
    ...holeKit('dPitCoral', 'cHole', 'coralPit', F.PIT),
    dSumpCoral: { tide: ['dPitCoral', 'dWaterD', 'dWaterD'] },
    dDrainCoral: { tide: ['dPitCoral', 'dWaterS', 'dWaterD'] },
    dFloorCoralAlt: { art: ART.cFloorAlt, pal: 'cFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorCoralDeco: { art: ART.cFloorDeco, pal: 'cFloorDeco' },
    dWallCoral: { art: ART.cFill, pal: 'cFill', flags: F.SOLID, ring: {
      TL: 'cRingTL', TR: 'cRingTR', BL: 'cRingBL', BR: 'cRingBR',
      N: 'cRingN', S: 'cRingS', W: 'cRingW', E: 'cRingE',
      jNW: 'cJambNW', jNE: 'cJambNE', jSW: 'cJambSW', jSE: 'cJambSE',
      // Its own doors (S236), the Explorer's Crypt's $70-$7b in its colour;
      // it had borrowed the Grotto's.
      lockN: 'cKeyN', lockS: 'cKeyS', lockE: 'cKeyE', lockW: 'cKeyW',
      shutN: 'cShutN', shutS: 'cShutS', shutE: 'cShutE', shutW: 'cShutW',
      bossN: 'cBossN', bossS: 'cShutS',
    } },
    dWallCoralX: { art: ART.dWallCracked, pal: 'cRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockCoral: { art: ART.cBlock, pal: 'cBlock', flags: F.SOLID },
    // The way out: the crypt entrance's two pillars in the south wall with
    // the lit step between them. The pillars are wall to the ring either
    // side of them (`ringWall`), so no jamb is drawn against a pillar.
    dExitCoral: { art: ART.cArchC2, pal: 'cArchC2', flags: F.WARP },
    dPillarCoralW: { art: ART.cArchC1, pal: 'cArchC1', flags: F.SOLID, ringWall: true },
    dPillarCoralE: { art: ART.cArchC3, pal: 'cArchC3', flags: F.SOLID, ringWall: true },
    cRingTL: { art: ART.cRingTL, pal: 'cRingTL', flags: F.SOLID },
    cRingTR: { art: ART.cRingTR, pal: 'cRingTR', flags: F.SOLID },
    cRingBL: { art: ART.cRingBL, pal: 'cRingBL', flags: F.SOLID },
    cRingBR: { art: ART.cRingBR, pal: 'cRingBR', flags: F.SOLID },
    cRingN: { art: ART.cRingN, pal: 'cRingN', flags: F.SOLID },
    cRingS: { art: ART.cRingS, pal: 'cRingS', flags: F.SOLID },
    cRingW: { art: ART.cRingW, pal: 'cRingW', flags: F.SOLID },
    cRingE: { art: ART.cRingE, pal: 'cRingE', flags: F.SOLID },
    cJambNW: { art: ART.cJambNW, pal: 'cJambNW', flags: F.SOLID },
    cJambNE: { art: ART.cJambNE, pal: 'cJambNE', flags: F.SOLID },
    cJambSW: { art: ART.cJambSW, pal: 'cJambSW', flags: F.SOLID },
    cJambSE: { art: ART.cJambSE, pal: 'cJambSE', flags: F.SOLID },
    dUrnCoral: { art: ART.urn, pal: 'urn', flags: F.SOLID, underArt: 'dFloorCoral' },

    // d3 Bogwater Sanctum.
    // S139: THE BOGWATER SANCTUM IS AN ORACLE DUNGEON, and its kit is the
    // Poison Moth's Lair's, whole (`b*` picks in rip-dungeon-themes.py): the
    // olive swirl floor and the entrance hall's darker octagon floor, blue
    // slate walls, the magenta block, the purple pot, the gold eye statue,
    // and the Lair's own key doors, shutters and boss door from the door key
    // the ripper laid out beside the map. Like the Crypt, the Lair frames an
    // open doorway with plain runs, so there are no jambs.
    dFloorBog: { art: ART.bFloor, pal: 'bFloor' },
    dFloorBogAlt: { art: ART.bFloorAlt, pal: 'bFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorBogDeco: { art: ART.bFloorDeco, pal: 'bFloorDeco' },
    dWallBog: { art: ART.bFill, pal: 'bFill', flags: F.SOLID, ring: {
      TL: 'bRingTL', TR: 'bRingTR', BL: 'bRingBL', BR: 'bRingBR',
      N: 'bRingN', S: 'bRingS', W: 'bRingW', E: 'bRingE',
      lockN: 'bKeyN', lockS: 'bKeyS', lockE: 'bKeyE', lockW: 'bKeyW',
      shutN: 'bShutN', shutS: 'bShutS', shutE: 'bShutE', shutW: 'bShutW',
      // Inside the boss's own room the door behind you reads as the shutter
      // it is in the source, not as the skull you saw from outside.
      bossN: 'bBossN', bossS: 'bShutS',
      // A thick wall inside a room has the ring's faces toward its floor, the
      // way the Lair draws its corridors (`Room.faceArt`).
      faces: true,
    } },
    dWallBogX: { art: ART.dWallCracked, pal: 'bRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockBog: { art: ART.bBlock, pal: 'bBlock', flags: F.SOLID },
    // The gold eye statue that lines the Lair's entrance hall stands where the
    // other dungeons put an urn.
    dUrnBog: { art: ART.bStatue, pal: 'bStatue', flags: F.SOLID, underArt: 'dFloorBog' },
    // The way out: the entrance hall's two green pillars in the south wall
    // with the lit step between them, wall to the ring either side.
    dExitBog: { art: ART.bArch2, pal: 'bArch2', flags: F.WARP },
    dPillarBogW: { art: ART.bArch1, pal: 'bArch1', flags: F.SOLID, ringWall: true },
    dPillarBogE: { art: ART.bArch3, pal: 'bArch3', flags: F.SOLID, ringWall: true },
    bRingTL: { art: ART.bRingTL, pal: 'bRingTL', flags: F.SOLID },
    bRingTR: { art: ART.bRingTR, pal: 'bRingTR', flags: F.SOLID },
    bRingBL: { art: ART.bRingBL, pal: 'bRingBL', flags: F.SOLID },
    bRingBR: { art: ART.bRingBR, pal: 'bRingBR', flags: F.SOLID },
    bRingN: { art: ART.bRingN, pal: 'bRingN', flags: F.SOLID },
    bRingS: { art: ART.bRingS, pal: 'bRingS', flags: F.SOLID },
    bRingW: { art: ART.bRingW, pal: 'bRingW', flags: F.SOLID },
    bRingE: { art: ART.bRingE, pal: 'bRingE', flags: F.SOLID },
    bKeyN: { art: ART.bKeyN, pal: 'bKeyN', flags: F.SOLID | F.DOOR },
    bKeyS: { art: ART.bKeyS, pal: 'bKeyS', flags: F.SOLID | F.DOOR },
    bKeyE: { art: ART.bKeyE, pal: 'bKeyE', flags: F.SOLID | F.DOOR },
    bKeyW: { art: ART.bKeyW, pal: 'bKeyW', flags: F.SOLID | F.DOOR },
    bShutN: { art: ART.bShutN, pal: 'bShutN', flags: F.SOLID | F.DOOR },
    bShutS: { art: ART.bShutS, pal: 'bShutS', flags: F.SOLID | F.DOOR },
    bShutE: { art: ART.bShutE, pal: 'bShutE', flags: F.SOLID | F.DOOR },
    bShutW: { art: ART.bShutW, pal: 'bShutW', flags: F.SOLID | F.DOOR },
    bBossN: { art: ART.bBossN, pal: 'bBossN', flags: F.SOLID | F.DOOR },

    // d4 Cliffside Cistern.
    // S140: THE CLIFFSIDE CISTERN IS AN ORACLE DUNGEON, and its kit is the
    // Dancing Dragon Dungeon's, whole (`x*` picks in rip-dungeon-themes.py):
    // grey bevelled stone round the green swirl floor, the grey paving for its
    // worn floor, the magenta block, the brown pot, the blue owl statue, and
    // the Dragon's own key doors, shutters and boss door from the door key the
    // ripper laid out beside the map. The Dragon draws jambs where a north or
    // south doorway cuts the bevel; its side doorways are plain gaps.
    dFloorCistern: { art: ART.xFloor, pal: 'xFloor' },
    dFloorCisternAlt: { art: ART.xFloorAlt, pal: 'xFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorCisternDeco: { art: ART.xFloorDeco, pal: 'xFloorDeco' },
    dWallCistern: { art: ART.xFill, pal: 'xFill', flags: F.SOLID, ring: {
      TL: 'xRingTL', TR: 'xRingTR', BL: 'xRingBL', BR: 'xRingBR',
      N: 'xRingN', S: 'xRingS', W: 'xRingW', E: 'xRingE',
      jNW: 'xJambNW', jNE: 'xJambNE', jSW: 'xJambSW', jSE: 'xJambSE',
      lockN: 'xKeyN', lockS: 'xKeyS', lockE: 'xKeyE', lockW: 'xKeyW',
      shutN: 'xShutN', shutS: 'xShutS', shutE: 'xShutE', shutW: 'xShutW',
      bossN: 'xBossN', bossS: 'xShutS',
      // The Dragon wraps its bevel round every block of rock that cuts into a
      // room, so a thick wall inside one draws the ring's faces (`Room.faceArt`).
      faces: true,
    } },
    dWallCisternX: { art: ART.dWallCracked, pal: 'xRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockCistern: { art: ART.xBlock, pal: 'xBlock', flags: F.SOLID },
    // The blue owl statue that flanks the Dragon's entrance stands where the
    // other dungeons put an urn.
    dUrnCistern: { art: ART.xStatue, pal: 'xStatue', flags: F.SOLID, underArt: 'dFloorCistern' },
    // The way out: the entrance hall's two green pillars in the south wall
    // with the lit step between them, wall to the ring either side.
    dExitCistern: { art: ART.xArch2, pal: 'xArch2', flags: F.WARP },
    dPillarCisternW: { art: ART.xArch1, pal: 'xArch1', flags: F.SOLID, ringWall: true },
    dPillarCisternE: { art: ART.xArch3, pal: 'xArch3', flags: F.SOLID, ringWall: true },
    // S183: the Dragon's own spikes and holes. Its hole is black where the
    // shared `dPit` is navy, and the Cistern's sump and drain are the same
    // hole at LOW — still one tile there, which is D2's rule for them.
    // `dSpikePoolCistern` is the SPIKE POOL, a tide tile: bare spikes at LOW
    // and MID, deep water over them at HIGH, so the top of the tide is the
    // only sea they are safe at (docs/briefs/D4-CLIFFSIDE-CISTERN.md).
    dSpikeCistern: { art: ART.xSpike, pal: 'xSpike', flags: F.HAZARD },
    ...holeKit('dHoleCistern', 'xHole', 'cisternHole', F.PIT),
    dSumpCistern: { tide: ['dHoleCistern', 'dWaterD', 'dWaterD'] },
    dDrainCistern: { tide: ['dHoleCistern', 'dWaterS', 'dWaterD'] },
    dSpikePoolCistern: { tide: ['dSpikeCistern', 'dSpikeCistern', 'dWaterD'] },
    // S207: THE FLOOR THAT GIVES WAY (kind G, docs/briefs/PUZZLE-PASS.md).
    // The Dragon's own cracked floor; what it breaks into is the sea under
    // the Cistern — the Dragon's hole at LOW and MID, deep water at HIGH. So
    // whatever the floor drops at HIGH drops into the sea, and floats.
    dBreachCistern: { tide: ['dHoleCistern', 'dHoleCistern', 'dWaterD'] },
    dCrackCistern: { art: ART.xCrack, pal: 'xCrack', crack: 'dBreachCistern', crackResets: true },
    // S207: THE COLOUR CUBE'S SPOTS (kind D), Ages' red, yellow and blue
    // floor: plain floor to everything, and the place a cube must come to
    // rest showing that colour on top (`cubeRoom`, objects.js ColourCube).
    dSpotRed: { art: ART.cSpotRed, pal: 'cSpotRed', cubeSpot: 0 },
    dSpotYellow: { art: ART.cSpotYellow, pal: 'cSpotYellow', cubeSpot: 1 },
    dSpotBlue: { art: ART.cSpotBlue, pal: 'cSpotBlue', cubeSpot: 2 },
    // S208: THE TIDE FLOOR (kind C, docs/briefs/PUZZLE-PASS.md), the same
    // Ages floor in red and blue. Every tile the sea newly covers when the
    // conch raises it changes colour — unless a block stands on it or the
    // Anchor holds the water off it (`Game.floodFloor`). Three heights: never
    // covered, under at MID and HIGH (`Low`), under at HIGH only (`Mid`).
    dTileRed: { art: ART.cSpotRed, pal: 'cSpotRed', floorFlip: 'dTileBlue', floorColour: 0 },
    dTileBlue: { art: ART.cSpotBlue, pal: 'cSpotBlue', floorFlip: 'dTileRed', floorColour: 2 },
    dTileRedLow: { tide: ['dTileRed', 'dWaterD', 'dWaterD'], floorFlip: 'dTileBlueLow', floorColour: 0 },
    dTileBlueLow: { tide: ['dTileBlue', 'dWaterD', 'dWaterD'], floorFlip: 'dTileRedLow', floorColour: 2 },
    dTileRedMid: { tide: ['dTileRed', 'dTileRed', 'dWaterD'], floorFlip: 'dTileBlueMid', floorColour: 0 },
    dTileBlueMid: { tide: ['dTileBlue', 'dTileBlue', 'dWaterD'], floorFlip: 'dTileRedMid', floorColour: 2 },
    // The Sunken Palace's own (S256, Under the Court): the same Ages floor,
    // going under in the Palace's own water rather than the shared navy.
    dTileRedLowPalace: { tide: ['dTileRed', 'dWaterPalaceD', 'dWaterPalaceD'], floorFlip: 'dTileBlueLowPalace', floorColour: 0 },
    dTileBlueLowPalace: { tide: ['dTileBlue', 'dWaterPalaceD', 'dWaterPalaceD'], floorFlip: 'dTileRedLowPalace', floorColour: 2 },
    dTileRedMidPalace: { tide: ['dTileRed', 'dTileRed', 'dWaterPalaceD'], floorFlip: 'dTileBlueMidPalace', floorColour: 0 },
    dTileBlueMidPalace: { tide: ['dTileBlue', 'dTileBlue', 'dWaterPalaceD'], floorFlip: 'dTileRedMidPalace', floorColour: 2 },
    // S184: THE SLUICE GATES of the Sealed Cistern, one in the north wall of
    // each tank on 2F: the Dragon's own shutter, shut, until the wheel over
    // it on 3F is turned (`openFlag`, `Game.applyStoryGates`), and then the
    // black culvert the water went down — still wall, with the jambs of an
    // open doorway either side of it. What the open gate DOES (the tank
    // standing one level under the sea) is the room's `tank` declaration,
    // read by `Tide.resolve`; this is only what it looks like.
    ...Object.fromEntries(['W', 'F', 'E'].map(k => ['dGateCistern' + k, {
      art: ART.xShutN, pal: 'xShutN', flags: F.SOLID, ringWall: true,
      openFlag: 'd4Gate' + k, openTo: 'dGateCisternOpen',
    }])),
    dGateCisternOpen: { art: ART.xHole, pal: 'xHole', flags: F.SOLID },
    xRingTL: { art: ART.xRingTL, pal: 'xRingTL', flags: F.SOLID },
    xRingTR: { art: ART.xRingTR, pal: 'xRingTR', flags: F.SOLID },
    xRingBL: { art: ART.xRingBL, pal: 'xRingBL', flags: F.SOLID },
    xRingBR: { art: ART.xRingBR, pal: 'xRingBR', flags: F.SOLID },
    xRingN: { art: ART.xRingN, pal: 'xRingN', flags: F.SOLID },
    xRingS: { art: ART.xRingS, pal: 'xRingS', flags: F.SOLID },
    xRingW: { art: ART.xRingW, pal: 'xRingW', flags: F.SOLID },
    xRingE: { art: ART.xRingE, pal: 'xRingE', flags: F.SOLID },
    xJambNW: { art: ART.xJambNW, pal: 'xJambNW', flags: F.SOLID },
    xJambNE: { art: ART.xJambNE, pal: 'xJambNE', flags: F.SOLID },
    xJambSW: { art: ART.xJambSW, pal: 'xJambSW', flags: F.SOLID },
    xJambSE: { art: ART.xJambSE, pal: 'xJambSE', flags: F.SOLID },
    xKeyN: { art: ART.xKeyN, pal: 'xKeyN', flags: F.SOLID | F.DOOR },
    xKeyS: { art: ART.xKeyS, pal: 'xKeyS', flags: F.SOLID | F.DOOR },
    xKeyE: { art: ART.xKeyE, pal: 'xKeyE', flags: F.SOLID | F.DOOR },
    xKeyW: { art: ART.xKeyW, pal: 'xKeyW', flags: F.SOLID | F.DOOR },
    xShutN: { art: ART.xShutN, pal: 'xShutN', flags: F.SOLID | F.DOOR },
    xShutS: { art: ART.xShutS, pal: 'xShutS', flags: F.SOLID | F.DOOR },
    xShutE: { art: ART.xShutE, pal: 'xShutE', flags: F.SOLID | F.DOOR },
    xShutW: { art: ART.xShutW, pal: 'xShutW', flags: F.SOLID | F.DOOR },
    xBossN: { art: ART.xBossN, pal: 'xBossN', flags: F.SOLID | F.DOOR },

    // d5 Drowned Wood Shrine.
    // S140: THE DROWNED WOOD SHRINE IS AN ORACLE DUNGEON, and its kit is the
    // Ancient Ruins', whole (`r*` picks in rip-dungeon-themes.py): brown
    // bevelled stone round the gold hex floor, the entrance hall's sunken
    // four-pane floor for its worn floor, the red block, the brown pot, the
    // purple eye statue, and the Ruins' own key doors, shutters and boss door
    // from the door key the ripper laid out beside the map. The Ruins draw
    // jambs where a north or south doorway cuts the bevel.
    dFloorWood: { art: ART.rFloor, pal: 'rFloor' },
    // S236: the Shrine's own hole, pits and drains at LOW (they were the
    // shared hand-drawn `dPit`).
    ...holeKit('dPitWood', 'rPit', 'woodPit', F.PIT),
    dSumpWood: { tide: ['dPitWood', 'dWaterD', 'dWaterD'] },
    dDrainWood: { tide: ['dPitWood', 'dWaterS', 'dWaterD'] },
    dFloorWoodAlt: { art: ART.rFloorAlt, pal: 'rFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorWoodDeco: { art: ART.rFloorDeco, pal: 'rFloorDeco' },
    dWallWood: { art: ART.rFill, pal: 'rFill', flags: F.SOLID, ring: {
      TL: 'rRingTL', TR: 'rRingTR', BL: 'rRingBL', BR: 'rRingBR',
      N: 'rRingN', S: 'rRingS', W: 'rRingW', E: 'rRingE',
      jNW: 'rJambNW', jNE: 'rJambNE', jSW: 'rJambSW', jSE: 'rJambSE',
      lockN: 'rKeyN', lockS: 'rKeyS', lockE: 'rKeyE', lockW: 'rKeyW',
      shutN: 'rShutN', shutS: 'rShutS', shutE: 'rShutE', shutW: 'rShutW',
      bossN: 'rBossN', bossS: 'rShutS',
      // The Ruins wrap their bevel round every block of rock that cuts into a
      // room, so a thick wall inside one draws the ring's faces.
      faces: true,
    } },
    dWallWoodX: { art: ART.dWallCracked, pal: 'rRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockWood: { art: ART.rBlock, pal: 'rBlock', flags: F.SOLID },
    // The purple eye statue that lines the Ruins' entrance hall stands where
    // the other dungeons put an urn.
    dUrnWood: { art: ART.rStatue, pal: 'rStatue', flags: F.SOLID, underArt: 'dFloorWood' },
    // The way out: the entrance hall's two pillars in the south wall with
    // the lit step between them, wall to the ring either side.
    dExitWood: { art: ART.rArch2, pal: 'rArch2', flags: F.WARP },
    // THE CANOPY'S BELTS AND KNOT-HOLES (S186). The Ancient Ruins' own
    // conveyors ($54-$57, four steps each) and warp hole ($48 and its lipped
    // neighbours). A belt is floor that carries (`belt`, a direction at
    // BELT_SPEED); a knot-hole is a drop hole (F.DROP) with the Shrine under
    // it, which a seed falls through as readily as Link.
    ...Object.fromEntries([['N', [0, -1]], ['E', [1, 0]], ['S', [0, 1]], ['W', [-1, 0]]].map(([d, v]) => ['rBelt' + d, {
      art: ART['rBelt' + d + '0'], pal: 'rBelt' + d + '0', belt: v,
      anim: [0, 1, 2, 3].map(k => 'rBelt' + d + k), animRate: BELT_ANIM_RATE,
    }])),
    // A DROWNED BELT DOES NOT TURN. A HIGH BOUGH's belt runs at LOW and MID
    // and is deep, still water at HIGH; a LOW BOUGH's runs only at LOW, is
    // shallow and still at MID and deep at HIGH. So the sea chooses which
    // belts carry.
    ...Object.fromEntries(['N', 'E', 'S', 'W'].flatMap(d => [
      ['dBeltHigh' + d, { tide: ['rBelt' + d, 'rBelt' + d, 'dWaterD'] }],
      ['dBeltLow' + d, { tide: ['rBelt' + d, 'dWaterS', 'dWaterD'] }],
    ])),
    // A CROSSING (S187): where a low bough's belt runs across a high
    // bough's. At LOW both turn and the low bough's is the one on top, so the
    // cell carries the LOW way; at MID the low bough is drowned and the cell
    // carries the high bough's way; at HIGH it is still water like the rest.
    // `dBeltCross` + low direction + high direction. So the sea chooses the
    // road a seed takes.
    // Only the two the Canopy lays are registered.
    ...Object.fromEntries([['W', 'E'], ['S', 'N']].map(([lo, hi]) =>
      ['dBeltCross' + lo + hi, { tide: ['rBelt' + lo, 'rBelt' + hi, 'dWaterD'] }])),
    dKnotHole: {
      art: ART.rHole, pal: 'rHole', flags: F.PIT | F.DROP, family: 'knot',
      lip: { n: 'dKnotHoleN', s: 'dKnotHoleS', ns: 'dKnotHoleNS' },
    },
    dKnotHoleN: { art: ART.rHoleN, pal: 'rHoleN', flags: F.PIT | F.DROP, family: 'knot' },
    dKnotHoleS: { art: ART.rHoleS, pal: 'rHoleS', flags: F.PIT | F.DROP, family: 'knot' },
    dKnotHoleNS: { art: ART.rHoleNS, pal: 'rHoleNS', flags: F.PIT | F.DROP, family: 'knot' },
    dPillarWoodW: { art: ART.rArch1, pal: 'rArch1', flags: F.SOLID, ringWall: true },
    dPillarWoodE: { art: ART.rArch3, pal: 'rArch3', flags: F.SOLID, ringWall: true },
    rRingTL: { art: ART.rRingTL, pal: 'rRingTL', flags: F.SOLID },
    rRingTR: { art: ART.rRingTR, pal: 'rRingTR', flags: F.SOLID },
    rRingBL: { art: ART.rRingBL, pal: 'rRingBL', flags: F.SOLID },
    rRingBR: { art: ART.rRingBR, pal: 'rRingBR', flags: F.SOLID },
    rRingN: { art: ART.rRingN, pal: 'rRingN', flags: F.SOLID },
    rRingS: { art: ART.rRingS, pal: 'rRingS', flags: F.SOLID },
    rRingW: { art: ART.rRingW, pal: 'rRingW', flags: F.SOLID },
    rRingE: { art: ART.rRingE, pal: 'rRingE', flags: F.SOLID },
    rJambNW: { art: ART.rJambNW, pal: 'rJambNW', flags: F.SOLID },
    rJambNE: { art: ART.rJambNE, pal: 'rJambNE', flags: F.SOLID },
    rJambSW: { art: ART.rJambSW, pal: 'rJambSW', flags: F.SOLID },
    rJambSE: { art: ART.rJambSE, pal: 'rJambSE', flags: F.SOLID },
    rKeyN: { art: ART.rKeyN, pal: 'rKeyN', flags: F.SOLID | F.DOOR },
    rKeyS: { art: ART.rKeyS, pal: 'rKeyS', flags: F.SOLID | F.DOOR },
    rKeyE: { art: ART.rKeyE, pal: 'rKeyE', flags: F.SOLID | F.DOOR },
    rKeyW: { art: ART.rKeyW, pal: 'rKeyW', flags: F.SOLID | F.DOOR },
    rShutN: { art: ART.rShutN, pal: 'rShutN', flags: F.SOLID | F.DOOR },
    rShutS: { art: ART.rShutS, pal: 'rShutS', flags: F.SOLID | F.DOOR },
    rShutE: { art: ART.rShutE, pal: 'rShutE', flags: F.SOLID | F.DOOR },
    rShutW: { art: ART.rShutW, pal: 'rShutW', flags: F.SOLID | F.DOOR },
    rBossN: { art: ART.rBossN, pal: 'rBossN', flags: F.SOLID | F.DOOR },

    // THE SIX MAIN DUNGEONS' OWN STAIRS (S164): each Seasons tileset's up
    // ($44) and down ($45) staircase, in its own colours. Exactly `dStairs`'
    // flags; the theme legends point `/` at the down one and `S` at the up.
    ...Object.fromEntries([['Grotto', 'g'], ['Coral', 'c'], ['Bog', 'b'], ['Cistern', 'x'],
      ['Wood', 'r'], ['Abyss', 'k'], ['AbyssIce', 'g']].flatMap(([T, P]) => [
      ['dStairsUp' + T, { art: ART[P + 'StairsUp'], pal: P + 'StairsUp', flags: F.WARP | F.STAIRS }],
      ['dStairsDown' + T, { art: ART[P + 'StairsDown'], pal: P + 'StairsDown', flags: F.WARP | F.STAIRS }],
    ])),

    // THE BOGWATER SANCTUM'S DROP HOLE AND CRACKED FLOOR (S181), the Poison
    // Moth's Lair's own (`bHole*`, `bCrack` picks in rip-dungeon-themes.py).
    //
    // `dShaftBog` is the SHAFT, a tide tile: at LOW the cartridge's warp hole,
    // which drops you to the same place one floor down (F.DROP with F.PIT, so
    // everything that already knows a pit — an enemy's feet, a pushed block,
    // the flood's walls — still does); at MID and HIGH the sea fills it, deep
    // water a swimmer floats across and a player sinking with the Cleats goes
    // down (F.DROP with F.DEEP). The hole draws its floor's lip where the run
    // of hole ends above or below, as the cartridge picks $48-$4b (`lip`).
    dHoleBog: {
      art: ART.bHole, pal: 'bHole', flags: F.PIT | F.DROP, family: 'shaft',
      lip: { n: 'dHoleBogN', s: 'dHoleBogS', ns: 'dHoleBogNS' },
    },
    dHoleBogN: { art: ART.bHoleN, pal: 'bHoleN', flags: F.PIT | F.DROP, family: 'shaft' },
    dHoleBogS: { art: ART.bHoleS, pal: 'bHoleS', flags: F.PIT | F.DROP, family: 'shaft' },
    dHoleBogNS: { art: ART.bHoleNS, pal: 'bHoleNS', flags: F.PIT | F.DROP, family: 'shaft' },
    dShaftWaterBog: {
      art: ART.waterD0, pal: 'deep', flags: F.DEEP | F.DROP,
      anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13,
    },
    dShaftBog: { tide: ['dHoleBog', 'dShaftWaterBog', 'dShaftWaterBog'] },
    // The Sanctum's DRAIN (S206): `dDrain`'s three states to the bit — an open
    // pit at LOW, shallow at MID, deep at HIGH — drawn in the Lair's own hole
    // rather than the shared grey pit. A plain pit, not a shaft: nothing
    // beneath it, so it carries F.PIT and not F.DROP.
    // S236: the Lair's PLAIN hole ($f3-$f7), not its warp hole: the
    // cartridge draws the hole you fall to the floor below through ($48,
    // patterned) differently from one with nothing beneath it (black).
    ...holeKit('dPitBog', 'bPit', 'bogPit', F.PIT),
    dDrainBog: { tide: ['dPitBog', 'dWaterS', 'dWaterD'] },
    dSumpBog: { tide: ['dPitBog', 'dWaterD', 'dWaterD'] },
    // THE SANCTUM'S ONE-WAY LEDGES (S181). A Seasons dungeon has no ledge
    // tile of its own: it jumps Link off the edge of a raised floor drawn with
    // its WALL RING's own runs — $b0 (the north run) down, $b1 (east) left,
    // $b2 (south) up, $b3 (west) right (oracles-disasm data/seasons/
    // tile_properties/cliffTiles.s, @dungeons). The shared `dLedge` is a grey
    // outdoor lip over a borrowed floor; these are the Lair's own masonry.
    dLedgeBogS: { art: ART.bRingN, pal: 'bRingN', flags: F.LEDGE, ledge: 'down' },
    dLedgeBogE: { art: ART.bRingW, pal: 'bRingW', flags: F.LEDGE, ledge: 'right' },
    dLedgeBogW: { art: ART.bRingE, pal: 'bRingE', flags: F.LEDGE, ledge: 'left' },
    dLedgeBogN: { art: ART.bRingS, pal: 'bRingS', flags: F.LEDGE, ledge: 'up' },
    // S237: the same for the Coral Spire (the Explorer's Crypt's runs), the
    // Drowned Wood Shrine (the Ancient Ruins') and the Abyssal Keep (its own
    // fire half's), which still drew the shared grey outdoor lip.
    dLedgeCoralS: { art: ART.cRingN, pal: 'cRingN', flags: F.LEDGE, ledge: 'down' },
    dLedgeCoralE: { art: ART.cRingW, pal: 'cRingW', flags: F.LEDGE, ledge: 'right' },
    dLedgeCoralW: { art: ART.cRingE, pal: 'cRingE', flags: F.LEDGE, ledge: 'left' },
    dLedgeCoralN: { art: ART.cRingS, pal: 'cRingS', flags: F.LEDGE, ledge: 'up' },
    dLedgeWoodS: { art: ART.rRingN, pal: 'rRingN', flags: F.LEDGE, ledge: 'down' },
    dLedgeWoodE: { art: ART.rRingW, pal: 'rRingW', flags: F.LEDGE, ledge: 'right' },
    dLedgeWoodW: { art: ART.rRingE, pal: 'rRingE', flags: F.LEDGE, ledge: 'left' },
    dLedgeWoodN: { art: ART.rRingS, pal: 'rRingS', flags: F.LEDGE, ledge: 'up' },
    dLedgeAbyssS: { art: ART.kRingN, pal: 'kRingN', flags: F.LEDGE, ledge: 'down' },
    dLedgeAbyssE: { art: ART.kRingW, pal: 'kRingW', flags: F.LEDGE, ledge: 'right' },
    dLedgeAbyssW: { art: ART.kRingE, pal: 'kRingE', flags: F.LEDGE, ledge: 'left' },
    dLedgeAbyssN: { art: ART.kRingS, pal: 'kRingS', flags: F.LEDGE, ledge: 'up' },
    // The cracked floor: dry floor that gives way into a shaft once Link has
    // stood on it long enough (`crack`). `dCrackPoolBog` is one in the bottom
    // of a sluice pool — shown and breakable only while the pool is dry, the
    // human's choice (S181); above LOW the pool's water hides it.
    dCrackBog: { art: ART.bCrack, pal: 'bCrack', crack: 'dShaftBog' },
    dCrackPoolBog: { tide: ['dCrackBog', 'dWaterS', 'dWaterD'] },

    // THE THREE OPTIONAL DUNGEONS (S160), each in the kit of a Seasons dungeon
    // no main dungeon had taken, read out of the cartridge's own tilesets
    // (`h*`, `n*` and `u*` picks in rip-dungeon-themes.py; the push block
    // and floor button are the same tilesets' in rip-objects.py):
    //   Salt    the Salt Pan's lower vault   the Hero's Cave
    //   Eyrie   the Gullwind Eyrie           Snake's Remains
    //   Palace  the Sunken Palace            Unicorn's Cave
    // `Salt` and `Palace` were the pre-fold d6/d7 themes — palette swaps of
    // sheet tiles that no room had drawn since the fold — and are replaced
    // outright. None of the three Seasons tilesets draws a jamb beside an
    // open doorway, so a gap in the ring is framed by plain runs; the way out
    // is the lit step between two pillars in the south wall, `(C)`.
    ...optionalKit('Salt', 'h'),
    // S236: the lower vault's own hole, pits and drains at LOW (they were the
    // shared hand-drawn `dPit`).
    ...holeKit('dPitSalt', 'hPit', 'saltPit', F.PIT),
    dSumpSalt: { tide: ['dPitSalt', 'dWaterD', 'dWaterD'] },
    dDrainSalt: { tide: ['dPitSalt', 'dWaterS', 'dWaterD'] },
    ...optionalKit('Eyrie', 'n'),
    // THE GULLWIND EYRIE'S CHASM (S160): Snake's Remains' own black drop, with
    // the floor's lip drawn along its top wherever floor is north of it — the
    // two metatiles the cartridge's rooms use, placed the way they place
    // them. And its high-water wall: the Eyrie's own masonry, standing until
    // the sea covers it at HIGH (the Keep's `dLintel`, in this dungeon's
    // stone), which is the only sea a thrown Ferryman's Coin can cross it at.
    // (S236: all five of the cartridge's hole pieces, by `holeKit`.)
    ...holeKit('dPitEyrie', 'nPit', 'pitEyrie', F.PIT),
    dDrownEyrie: { tide: ['dWallEyrie', 'dWallEyrie', 'dWaterD'] },
    ...optionalKit('Palace', 'u'),

    // FARORE'S ROOM (S168): Oracle of Seasons' own, every piece cut from its
    // tileset $4b (rip-dungeon-themes.py, `fr*`). Her desk is a COUNTER:
    // solid, and spoken across.
    ...Object.fromEntries(['RingTL', 'RingN', 'RingTR', 'RingW', 'RingE', 'RingBL', 'RingS', 'RingBR',
      'JambSW', 'JambSE', 'PillarT', 'PillarB'].map(n => ['fr' + n, { art: ART['fr' + n], pal: 'fr' + n, flags: F.SOLID }])),
    frFloor: { art: ART.frFloor, pal: 'frFloor' },
    frCarpet: { art: ART.frCarpet, pal: 'frCarpet' },
    frRug: { art: ART.frRug, pal: 'frRug' },
    frDoor: { art: ART.frDoor, pal: 'frDoor', flags: F.WARP },
    ...Object.fromEntries(['DeskW', 'Desk', 'DeskE'].map(n => ['fr' + n, { art: ART['fr' + n], pal: 'fr' + n, flags: F.SOLID, counter: true }])),
    // THE HOUSES (S215): Oracle of Seasons' own, every piece cut from its
    // tileset $2c, the indoors of Horon Village (rip-dungeon-themes.py,
    // `hw*`). A piece whose metatile mixes two palettes is two exact layers:
    // `hwX` over `hwXU`, so neither is squeezed into four colours. The shop
    // counter is a COUNTER, spoken across, as Farore's desk is.
    ...house(),
    ...cave(),
    // THE SUNKEN PALACE'S WATER AND ITS WHIRLPOOL (S161), all Oracle of Ages':
    // Mermaid's Cave's puddle, deep water and hole, and the Ages sea's
    // whirlpool as it is drawn under the sea. The whirlpool is a TIDE tile
    // (`6`): shallows at LOW, deep water at MID, and only at HIGH the
    // whirlpool, which takes whoever touches it to the floor below
    // (`F.WHIRL`, `Game.enterWhirlpool`). So the sea's height decides which
    // floor you are on: sound HIGH standing in the pool and you go down.
    dWaterPalaceS: { art: ART.uWaterS, pal: 'uWaterS', flags: F.WATER },
    dWaterPalaceD: { art: ART.uWaterD, pal: 'uWaterD', flags: F.DEEP },
    ...holeKit('dPitPalace', 'uPit', 'pitPalace', F.PIT),
    dWhirlPalace: {
      art: ART.uWhirl0, pal: 'uWhirl0', flags: F.DEEP | F.WHIRL,
      anim: ['uWhirl0', 'uWhirl1', 'uWhirl2', 'uWhirl3'], animRate: WHIRLPOOL_ANIM_RATE,
    },
    dWhirlpool: { tide: ['dWaterPalaceS', 'dWaterPalaceD', 'dWhirlPalace'] },
    // The Palace's own versions of the shared indoor tide digits, in its water.
    dSluicePalace: { tide: ['dFloorPalace', 'dWaterPalaceS', 'dWaterPalaceD'] },
    dWellPalace: { tide: ['dWaterPalaceS', 'dWaterPalaceD', 'dWaterPalaceD'] },
    dSumpPalace: { tide: ['dPitPalace', 'dWaterPalaceD', 'dWaterPalaceD'] },
    // A wall of the Palace's own stone that only HIGH covers (the Eyrie's
    // `dDrownEyrie`, the Keep's `dLintel`): swum over at HIGH, and at HIGH
    // the whirlpools are turning.
    dDrownPalace: { tide: ['dWallPalace', 'dWallPalace', 'dWaterPalaceD'] },

    // THE SIDE-VIEW KIT (S241, docs/briefs/SIDE-VIEW.md): Seasons' side-view
    // layout $32 in the Poison Moth's Lair's colours (tileset $58), for the
    // Bogwater Sanctum's passages. See `sideKit`.
    ...sideKit('Bog'),
    // ...and in the Dancing Dragon Dungeon's (tileset $59), for the Cliffside
    // Cistern's (S243).
    ...sideKit('Cis', 'Bog'),

    // d6 (map d6, theme "Abyss") Abyssal Keep.
    // S142: THE ABYSSAL KEEP IS AN ORACLE DUNGEON, and its kit is the Sword &
    // Shield Maze's (`k*` picks in rip-dungeon-themes.py) — Seasons' own last
    // dungeon for this game's last one: a rough red-brown rock ring round
    // bone and olive tiled floors, the blue block, the yellow pot, the green
    // sprout statue, and the maze's own key doors, shutters and horned boss
    // door. It draws jambs on all four sides of a doorway.
    dFloorAbyss: { art: ART.kFloor, pal: 'kFloor' },
    // S236: the Keep's own hole, pits and drains at LOW (they were the
    // shared hand-drawn `dPit`).
    ...holeKit('dPitAbyss', 'kHole', 'abyssPit', F.PIT),
    dSumpAbyss: { tide: ['dPitAbyss', 'dWaterD', 'dWaterD'] },
    dDrainAbyss: { tide: ['dPitAbyss', 'dWaterS', 'dWaterD'] },
    dFloorAbyssAlt: { art: ART.kFloorAlt, pal: 'kFloorAlt' },
    // The carpet (S256): a third floor, decoration only (rip-dungeon-themes.py).
    dFloorAbyssDeco: { art: ART.kFloorDeco, pal: 'kFloorDeco' },
    dWallAbyss: { art: ART.kFill, pal: 'kFill', flags: F.SOLID, ring: {
      TL: 'kRingTL', TR: 'kRingTR', BL: 'kRingBL', BR: 'kRingBR',
      N: 'kRingN', S: 'kRingS', W: 'kRingW', E: 'kRingE',
      jNW: 'kJambNW', jNE: 'kJambNE', jSW: 'kJambSW', jSE: 'kJambSE',
      jWN: 'kJambWN', jWS: 'kJambWS', jEN: 'kJambEN', jES: 'kJambES',
      lockN: 'kKeyN', lockS: 'kKeyS', lockE: 'kKeyE', lockW: 'kKeyW',
      shutN: 'kShutN', shutS: 'kShutS', shutE: 'kShutE', shutW: 'kShutW',
      bossN: 'kBossN', bossS: 'kShutS',
      // The maze walls its rock round every block that cuts into a room.
      faces: true,
    } },
    dWallAbyssX: { art: ART.dWallCracked, pal: 'kRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockAbyss: { art: ART.kBlock, pal: 'kBlock', flags: F.SOLID },
    dUrnAbyss: { art: ART.kStatue, pal: 'kStatue', flags: F.SOLID, underArt: 'dFloorAbyss' },
    // The way out: a gap in the ring you walk down through, carrying the warp.
    dExitAbyss: { art: ART.kFloor, pal: 'kFloor', flags: F.WARP },
    // THE KEEP'S SHAFTS (S189): the fire half's own hole ($f3-$f7) over the
    // Hold, a tide tile — a hole at LOW, flooded at MID and HIGH (a 1F shaft;
    // the sea rises through the Keep floor by floor). SEASONS' RULE, the
    // human's choice (S189): to Link a shaft is an ordinary pit — he falls,
    // is hurt and is set back on the edge, as he is at every hole of the
    // Sword & Shield Maze — and only an ice chunk goes through it, to the
    // same cell one floor down (`shaft`, read by Game.dropObjectThrough).
    // Flooded, the Dredge Line cast over it searches that cell beneath
    // (DredgeLine.dragBack). No F.DROP: that bit is the Sanctum's, Link's.
    dHoleAbyss: {
      art: ART.kHole, pal: 'kHole', flags: F.PIT, family: 'shaft', shaft: true,
      lip: { n: 'dHoleAbyssN', s: 'dHoleAbyssS', ns: 'dHoleAbyssNS', one: 'dHoleAbyssOne' },
    },
    dHoleAbyssN: { art: ART.kHoleN, pal: 'kHoleN', flags: F.PIT, family: 'shaft', shaft: true },
    dHoleAbyssS: { art: ART.kHoleS, pal: 'kHoleS', flags: F.PIT, family: 'shaft', shaft: true },
    dHoleAbyssNS: { art: ART.kHoleNS, pal: 'kHoleNS', flags: F.PIT, family: 'shaft', shaft: true },
    dHoleAbyssOne: { art: ART.kHoleOne, pal: 'kHoleOne', flags: F.PIT, family: 'shaft', shaft: true },
    dShaftWaterAbyss: {
      art: ART.waterD0, pal: 'deep', flags: F.DEEP, shaft: true,
      anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13,
    },
    dShaftAbyss: { tide: ['dHoleAbyss', 'dShaftWaterAbyss', 'dShaftWaterAbyss'] },
    // A 2F SHAFT (S190): the sea rises through the Keep floor by floor, and
    // reaches the upper floor only at HIGH — a hole at LOW and MID, flooded at
    // HIGH. The Crossed Shafts' two, over the Drowned Garden and the
    // Weighhouse: a chunk climbs the Keep one sea at a time.
    dShaftAbyssHigh: { tide: ['dHoleAbyss', 'dHoleAbyss', 'dShaftWaterAbyss'] },

    // THE HOLD (S189), B1 under the Keep: the Sword & Shield Maze's ICE half,
    // tileset $41 (`hold*` picks in rip-dungeon-themes.py) — blue cobble round
    // a ring of pale stone, the ice ($8c, TILETYPE_ICE: `F.ICE`, Link slides,
    // Player.updateIce), the darker cobble ring that marks the cell under a
    // shaft, the magenta block, its own doors and its own holes (plain pits:
    // there is no floor under the Hold).
    dFloorAbyssIce: { art: ART.holdFloor, pal: 'holdFloor' },
    dFloorAbyssIceAlt: { art: ART.holdFloorAlt, pal: 'holdFloorAlt' },
    dFloorAbyssIceDeco: { art: ART.holdFloorDeco, pal: 'holdFloorDeco' },
    dIceAbyss: { art: ART.holdIce, pal: 'holdIce', flags: F.ICE },
    dWallAbyssIce: { art: ART.holdFill, pal: 'holdFill', flags: F.SOLID, ring: {
      TL: 'holdRingTL', TR: 'holdRingTR', BL: 'holdRingBL', BR: 'holdRingBR',
      N: 'holdRingN', S: 'holdRingS', W: 'holdRingW', E: 'holdRingE',
      jNW: 'holdJambNW', jNE: 'holdJambNE', jSW: 'holdJambSW', jSE: 'holdJambSE',
      jWN: 'holdJambNW', jWS: 'holdJambSW', jEN: 'holdJambNE', jES: 'holdJambSE',
      lockN: 'holdKeyN', lockS: 'holdKeyS', lockE: 'holdKeyE', lockW: 'holdKeyW',
      shutN: 'holdShutN', shutS: 'holdShutS', shutE: 'holdShutE', shutW: 'holdShutW',
      faces: true,
    } },
    dWallAbyssIceX: { art: ART.dWallCracked, pal: 'holdRingN', flags: F.SOLID | F.BOMBABLE },
    dBlockAbyssIce: { art: ART.holdBlock, pal: 'holdBlock', flags: F.SOLID },
    dUrnAbyssIce: { art: ART.holdBlock, pal: 'holdBlock', flags: F.SOLID },
    dHoleAbyssIce: {
      art: ART.holdHole, pal: 'holdHole', flags: F.PIT, family: 'pitIce',
      lip: { n: 'dHoleAbyssIceN', s: 'dHoleAbyssIceS', ns: 'dHoleAbyssIceNS', one: 'dHoleAbyssIceOne' },
    },
    dHoleAbyssIceN: { art: ART.holdHoleN, pal: 'holdHoleN', flags: F.PIT, family: 'pitIce' },
    dHoleAbyssIceS: { art: ART.holdHoleS, pal: 'holdHoleS', flags: F.PIT, family: 'pitIce' },
    dHoleAbyssIceNS: { art: ART.holdHoleNS, pal: 'holdHoleNS', flags: F.PIT, family: 'pitIce' },
    dHoleAbyssIceOne: { art: ART.holdHoleOne, pal: 'holdHoleOne', flags: F.PIT, family: 'pitIce' },
    // The Hold's tide tiles (S209, the ice blocks' gauge): the shared ones
    // stand Keep flagstone or a black pit in the ice, so the Hold has its own —
    // ice where they are dry (the basin's dip is the Hold's cobble, so it
    // can be seen before the sea finds it), its own hole where they are open,
    // and Seasons' magenta stopper block ($1d) where the sea covers stone only
    // at HIGH.
    dSluiceIce: { tide: ['dIceAbyss', 'dWaterS', 'dWaterD'] },
    dBasinIce: { tide: ['dFloorAbyssIce', 'dFloorAbyssIce', 'dWaterS'] },
    dSumpIce: { tide: ['dHoleAbyssIce', 'dWaterD', 'dWaterD'] },
    dDrainIce: { tide: ['dHoleAbyssIce', 'dWaterS', 'dWaterD'] },
    dDrownIce: { tide: ['dBlockAbyssIce', 'dBlockAbyssIce', 'dWaterD'] },
    kRingTL: { art: ART.kRingTL, pal: 'kRingTL', flags: F.SOLID },
    kRingTR: { art: ART.kRingTR, pal: 'kRingTR', flags: F.SOLID },
    kRingBL: { art: ART.kRingBL, pal: 'kRingBL', flags: F.SOLID },
    kRingBR: { art: ART.kRingBR, pal: 'kRingBR', flags: F.SOLID },
    kRingN: { art: ART.kRingN, pal: 'kRingN', flags: F.SOLID },
    kRingS: { art: ART.kRingS, pal: 'kRingS', flags: F.SOLID },
    kRingW: { art: ART.kRingW, pal: 'kRingW', flags: F.SOLID },
    kRingE: { art: ART.kRingE, pal: 'kRingE', flags: F.SOLID },
    kJambNW: { art: ART.kJambNW, pal: 'kJambNW', flags: F.SOLID },
    kJambNE: { art: ART.kJambNE, pal: 'kJambNE', flags: F.SOLID },
    kJambSW: { art: ART.kJambSW, pal: 'kJambSW', flags: F.SOLID },
    kJambSE: { art: ART.kJambSE, pal: 'kJambSE', flags: F.SOLID },
    kJambWN: { art: ART.kJambWN, pal: 'kJambWN', flags: F.SOLID },
    kJambWS: { art: ART.kJambWS, pal: 'kJambWS', flags: F.SOLID },
    kJambEN: { art: ART.kJambEN, pal: 'kJambEN', flags: F.SOLID },
    kJambES: { art: ART.kJambES, pal: 'kJambES', flags: F.SOLID },
    kKeyN: { art: ART.kKeyN, pal: 'kKeyN', flags: F.SOLID | F.DOOR },
    kKeyS: { art: ART.kKeyS, pal: 'kKeyS', flags: F.SOLID | F.DOOR },
    kKeyE: { art: ART.kKeyE, pal: 'kKeyE', flags: F.SOLID | F.DOOR },
    kKeyW: { art: ART.kKeyW, pal: 'kKeyW', flags: F.SOLID | F.DOOR },
    kShutN: { art: ART.kShutN, pal: 'kShutN', flags: F.SOLID | F.DOOR },
    kShutS: { art: ART.kShutS, pal: 'kShutS', flags: F.SOLID | F.DOOR },
    kShutE: { art: ART.kShutE, pal: 'kShutE', flags: F.SOLID | F.DOOR },
    kShutW: { art: ART.kShutW, pal: 'kShutW', flags: F.SOLID | F.DOOR },
    kBossN: { art: ART.kBossN, pal: 'kBossN', flags: F.SOLID | F.DOOR },
    // The Hold's ring, jambs and doors (S189), the ice half's own.
    ...Object.fromEntries(['RingTL', 'RingTR', 'RingBL', 'RingBR', 'RingN', 'RingS', 'RingW', 'RingE',
      'JambNW', 'JambNE', 'JambSW', 'JambSE'].map(n => ['hold' + n, { art: ART['hold' + n], pal: 'hold' + n, flags: F.SOLID }])),
    ...Object.fromEntries(['KeyN', 'KeyS', 'KeyE', 'KeyW', 'ShutN', 'ShutS', 'ShutE', 'ShutW']
      .map(n => ['hold' + n, { art: ART['hold' + n], pal: 'hold' + n, flags: F.SOLID | F.DOOR }])),

    // THEMED SCENERY. `M` and `U` in the dungeon legend; the urn is themed per
    // dungeon just as the floor and wall are, so `U` in a Coral Spire room is a
    // urn standing on Coral Spire flagstones.
    //
    // Both are SOLID, so read the traps list in CLAUDE.md before putting one
    // anywhere: a solid tile can strand a room while rendering perfectly and
    // validating clean. Run walk-dungeons.mjs after placing one.
    //
    // THE URN NAMES AN `underArt` AND MUST. Its cell is an OBJECT, so the
    // ripper keys the floor the source drew behind it out to transparency
    // (KEY_BACKGROUND in rip-dungeon-themes.py) — without a floor drawn under
    // it, it is a hole. That is also why there is one per theme: `underArt` is
    // a fixed tile name, so the only way for an urn to stand on the right floor
    // is for each dungeon to have its own.
    //
    // The lion mask is NOT themed and needs no underArt: it is a wall feature
    // and its art fills the whole cell, so it reads as a decorated block in any
    // dungeon's masonry. Place it IN A WALL, not on a floor.
    dLionHead: { art: ART.lionHead, pal: 'lionHead', flags: F.SOLID },
    dUrn: { art: ART.urn, pal: 'urn', flags: F.SOLID, underArt: 'dFloor' },

    // --- dungeon ---
    // NO VARIANTS, DELIBERATELY. `dg 258,42` is the one tile on any sheet whose
    // tonal profile matches this one (34/50/14 against 27/53/18) and it was
    // extracted, wired and then reverted: it is a DIAGONAL STREAK against this
    // tile's SCALLOP, so scattered through a floor it read as random patches
    // rather than as masonry. Tone compatibility is necessary and not
    // sufficient — the motif has to match too. See docs/ART-BACKLOG.md.
    dFloor: { art: ART.dFloor, pal: 'brickf' },
    dFloorCrack: { art: ART.dFloorCrack, pal: 'brick' },
    dFloorWet: { art: ART.dFloor, pal: 'stonef' },
    dWall: { art: ART.dWall, pal: 'stonedk', flags: F.SOLID },
    dWallCracked: { art: ART.dWallCracked, pal: 'stonedk', flags: F.SOLID | F.BOMBABLE },
    dPit: { art: ART.dPit, pal: 'abyss', flags: F.PIT },
    dDoorClosed: { art: ART.dDoorClosed, pal: 'stonedk', flags: F.SOLID | F.DOOR },
    dDoorOpen: { art: ART.dDoorOpen, pal: 'stonedk', flags: F.WARP | F.DOOR },
    dDoorLocked: { art: ART.dDoorLocked, pal: 'gold', flags: F.SOLID | F.DOOR },
    dDoorBoss: { art: ART.dDoorBoss, pal: 'gold', flags: F.SOLID | F.DOOR },
    dStairs: { art: ART.dStairs, pal: 'stonedk', flags: F.WARP | F.STAIRS },
    // The two halves of a dungeon mouth. Exactly `dStairs`' flags — the width
    // is the whole change, and a mouth that walked differently from a stair
    // would be a second rule to prove.
    dPost: { art: ART.dPost, pal: 'stone', flags: F.SOLID | F.SNAG, underArt: 'dFloor' },
    // Seasons' stakes and soft soil (S238, `owStakes` $b9, `owSoil` $e6).
    post: { art: ART.owStakes, pal: 'wood', flags: F.SOLID | F.SNAG, underArt: 'grass' },
    postSand: { art: ART.owStakes, pal: 'wood', flags: F.SOLID | F.SNAG, underArt: 'sand' },
    digSpot: { art: ART.owSoil, pal: 'sand', flags: F.SLOW, underArt: 'sand' },
    dBlock: { art: ART.dBlock, pal: 'stone', flags: F.SOLID },
    dWaterS: { art: ART.waterP0, pal: 'water', flags: F.WATER, anim: ['waterP0', 'waterP1', 'waterP2', 'waterP3'], animRate: 13 },
    dWaterD: { art: ART.waterD0, pal: 'deep', flags: F.DEEP, anim: ['waterD0', 'waterD1', 'waterD2', 'waterD3'], animRate: 13 },

    // Dungeon tide tiles: the same three-state trick indoors.
    dSluice: { tide: ['dFloorWet', 'dWaterS', 'dWaterD'] },
    dBasin: { tide: ['dFloor', 'dFloorWet', 'dWaterS'] },
    dWell: { tide: ['dWaterS', 'dWaterD', 'dWaterD'] },
    dDrain: { tide: ['dPit', 'dWaterS', 'dWaterD'] },
    // A shaft that fills OVER YOUR HEAD. It exists to be indistinguishable
    // from `dDrain` — and from a plain `dPit` — at LOW, where all three ARE
    // the same tile, `dPit`, rather than three tiles that resemble each other.
    // One level up they are three different answers: wading depth, a drop you
    // cannot climb, and a hole that never fills at all. That is the whole of
    // dungeon 2: you cannot see the bottom of a dry shaft, and the Brineglass
    // Lens is the only thing in the game that shows you which one you are
    // standing over before you are standing in it.
    dSump: { tide: ['dPit', 'dWaterD', 'dWaterD'] },

    // A drowned tree, and the Drowned Wood Shrine is built on it.
    //
    // It is the only barrier in the game that a THROW cares about and a WALK
    // does not, because it is the only one that stops being solid when the sea
    // comes up. `room.solidAt` refuses a SOLID tile to everything — a jump, a
    // flying entity, a thrown Reefseed — so a bole standing at LOW and MID
    // stops a seed dead at its foot, and at HIGH the same tile is open water a
    // seed sails straight over. Nothing else about the room has changed; only
    // where the throw ends up has.
    //
    // The trunk is `treeDark`'s art, which is the extracted oak in the wood
    // palette, over the Shrine's own flagstones rather than over grass — an
    // indoor tile standing on outdoor ground draws a hole around its own feet.
    dBole: { art: ART.tree, pal: 'treeoakdk', flags: F.SOLID, underArt: 'dFloorWood' },
    dSnag: { tide: ['dBole', 'dBole', 'dWaterD'] },

    // A snarl of drowned kelp across a gap in a wall, and the ONLY thing that
    // opens it is a sword swing. That is not a flavour note, it is the whole
    // reason the Shrine's groves can be proved: `Player.startSwing` returns
    // early while `inDeep`, so a swimmer floating next to a snarl cannot touch
    // it, and the only transform below is `cut` — a bomb applies 'bomb' and
    // finds nothing, so there is no second answer. The one place a blade comes
    // out beside a snarl is a coral pillar, and a pillar is dry ground at LOW
    // and at LOW only.
    // THE SHRINE'S SNARL (S255, the human's pick): Ages' sea-floor seaweed
    // ($c5, tools/rip-dungeon-themes.py), its four steps at Ages' own rate,
    // in green — it used to be the bush, which says "a bomb opens this" and
    // a snarl opens to the sword alone.
    dSnarl: { art: ART.kelp0, pal: 'tree', flags: F.SOLID, underArt: 'dWaterD',
      anim: ['kelp0', 'kelp1', 'kelp2', 'kelp3'], animRate: SEAWEED_ANIM_RATE },

    // --- the Abyssal Keep -------------------------------------------------
    //
    // A mooring bollard on the Keep's own floor. The shared `dPost` is the
    // same art over `dFloor`, which is the BRICK floor — so a post placed in
    // an abyss room drew a square of somebody else's flagstones round its own
    // feet, exactly the way the urn did before P7.5 gave every theme its own.
    // `dungeonAbyss` repoints `q` at this one. Flags are `dPost`'s to the bit:
    // a theme may change the look and never the rules.
    dPostAbyss: { art: ART.dPost, pal: 'stone', flags: F.SOLID | F.SNAG, underArt: 'dFloorAbyss' },

    // The Keep's own kelp, and it exists for the reason the post above does.
    // `dSnarl` is this same bush art in `treeoakdk` — a ramp whose index 2 is
    // a BROWN TRUNK, built for the Drowned Wood's oaks — so a snarl placed in
    // an abyss room read as a forest shrub standing in a black stone hall.
    // `reef` is the sea-plant ramp the reef city already uses, and it puts the
    // kelp in the Keep's own cold register instead. Flags, `underArt` and the
    // `cut` transform are `dSnarl`'s to the bit: a theme may change the look
    // and never the rules, so check-reefseed proves the identical room.
    // Since S256 Ages' seaweed, as the Shrine's snarl is (the human's S255
    // pick, "Ages' seaweed in green"); the bush was the Shrine's old look.
    dSnarlAbyss: { art: ART.kelp0, pal: 'reef', flags: F.SOLID, underArt: 'dWaterD',
      anim: ['kelp0', 'kelp1', 'kelp2', 'kelp3'], animRate: SEAWEED_ANIM_RATE },

    // --- the Coral Spire --------------------------------------------------
    //
    // The Spire's own kelp and its own drowned bar, for the Reefseed grove in
    // the Whelk Hollow. Both exist for the reason the Keep's pair above does:
    // `dSnarl` is drawn in `treeoakdk`, a brown oak ramp built for the Drowned
    // Wood, and a bush in that ramp standing in a reef hall read as a shrub
    // somebody had carried in off the headland. `coral` is the Spire's own
    // second palette — `dFloorCoralAlt` is already drawn in it — so the kelp
    // sits in the register of the room around it. Flags, `underArt` and the
    // `cut` transform are `dSnarl`'s to the bit: a theme may change the look
    // and never the rules, so check-reefseed proves the identical room.
    // Since S256 Ages' seaweed too, in the sea-plant green `reef` rather than
    // the Spire's pink: the human chose the snarl's look as seaweed in green
    // (S255), and the pink bush in the Whelk Hollow read as a flower.
    dSnarlCoral: { art: ART.kelp0, pal: 'reef', flags: F.SOLID, underArt: 'dWaterD',
      anim: ['kelp0', 'kelp1', 'kelp2', 'kelp3'], animRate: SEAWEED_ANIM_RATE },

    // And the bar is not borrowed at all, the way the Keep's lintel is not.
    // The Shrine's `dSnag` is a drowned OAK over `dFloorWood`, so placing it
    // here would have dragged a square of the Wood's flagstones into a reef
    // hall on top of the palette; `drownWall` is an outdoor CLIFF. The Spire
    // already owns the material the tide shape wants — its own coral wall —
    // so a bar of it standing across the pool, covered at HIGH and at HIGH
    // only, needed no new art and reads as the room's own masonry going under.
    dCoralBar: { tide: ['dWallCoral', 'dWallCoral', 'dWaterD'] },

    // THE RED AND BLUE BLOCKS (S205), Oracle of Ages' toggle blocks, cut from
    // its Crown Dungeon by tools/rip-dungeon-themes.py. Raised, a block is a
    // wall; lowered, it is floor in its own colour — and floor no enemy will
    // walk onto (NOSPAWN, in every walker's avoid mask), so nothing is
    // standing on one when it comes up. Which colour stands is the tide's
    // `toggle` bit, and every tide change flips it: see `resolveTile`.
    // `a` and `b` in the Spire's legend. tools/check-toggles.mjs proves every
    // room that places them.
    dRedUp: { art: ART.tgRedUp, pal: 'tgRedUp', flags: F.SOLID },
    dRedDown: { art: ART.tgRedDown, pal: 'tgRedDown', flags: F.NOSPAWN },
    dBlueUp: { art: ART.tgBlueUp, pal: 'tgBlueUp', flags: F.SOLID },
    dBlueDown: { art: ART.tgBlueDown, pal: 'tgBlueDown', flags: F.NOSPAWN },
    dToggleRed: { toggle: ['dRedUp', 'dRedDown'] },
    dToggleBlue: { toggle: ['dBlueDown', 'dBlueUp'] },

    // The Cistern's drown-wall is its own grey stone going under, not the
    // outdoor `drownWall` cliff it drew for its whole life at 10x8: the same
    // argument as the Spire's bar and the Keep's lintel. Stone at LOW and MID,
    // deep at HIGH, and the flags of `drownWall` to the bit in every state.
    dDrownCistern: { tide: ['dWallCistern', 'dWallCistern', 'dWaterD'] },
    // And the Shrine's, for the same reason: its own stone, not a cliff.
    dDrownWood: { tide: ['dWallWood', 'dWallWood', 'dWaterD'] },
    dDrownAbyss: { tide: ['dWallAbyss', 'dWallAbyss', 'dWaterD'] },
    // And the Sanctum's (S206), for the Sunken Vestry's dais: the Lair's own
    // brick going under at HIGH.
    dDrownBog: { tide: ['dWallBog', 'dWallBog', 'dWaterD'] },

    // A silted cache: the ring a heavy thing leaves in the floor when it has
    // been lying there long enough to settle. Two palettes of ONE extracted
    // art, which is the whole trick — bleached on the dry pan, blue once the
    // sea is over it — so the marker is in the same place at every sea and
    // only its colour says whether the line can work.
    //
    // The flags are the entire mechanism and they are worth stating plainly.
    // `DredgeLine.dragBack` searches a tile it passed over ONLY if that tile
    // carries `F.WET | F.SLOW` at the level it is resolved at. `dSiltDry`
    // carries neither. So the floor gives up what it is holding while the sea
    // is on it and gives up nothing at all while the sea is off it, and that
    // is the one thing in this game that wants the water UP.
    dSiltDry: { art: ART.siltFloor, pal: 'stonedk' },
    dSiltWet: { art: ART.siltFloor, pal: 'siltwet', flags: F.WATER },
    dSilt: { tide: ['dSiltDry', 'dSiltWet', 'dSiltWet'] },

    // A lintel of the Keep's own stone, standing across a shaft, that the sea
    // covers at HIGH and only at HIGH. `drownWall` is the same three states and
    // is an outdoor CLIFF — it has been drawing a hillside inside four dungeons
    // for the whole life of the tile — so the Keep gets one in its own wall.
    //
    // It is the second half of the crossing, and the half that is legible: a
    // cast stops dead on F.SOLID, so a mooring behind a standing lintel cannot
    // be reached however well you are braced, and a whole tile of masonry going
    // under the water is what says the line will now go over it. The Drowned
    // Wood Shrine's bole is the argument for building it this way — when the
    // answer wants to be a shade of blue, reach for a whole tile instead.
    dLintel: { tide: ['dWallAbyss', 'dWallAbyss', 'dWaterD'] },
  };
  // A POT PER THEME. The shared `pot` names `dFloor` as the ground it stands
  // on and the ground it leaves behind, so in every themed dungeon a pot drew
  // a square of the generic brick floor under itself and left one behind when
  // it was lifted — 21 rooms across six dungeons, invisible to every checker
  // because the flags were right. Each theme's `p` is its own pot now, on its
  // own floor. The Grotto's is the Seasons pot out of its own kit.
  for (const T of THEME_NAMES) {
    TILE_DEFS['dPot' + T] = {
      art: T === 'Grotto' ? ART.gPot : T === 'Coral' ? ART.cPot : T === 'Bog' ? ART.bPot
        : T === 'Cistern' ? ART.xPot : T === 'Wood' ? ART.rPot : T === 'Abyss' ? ART.kPot
        : T === 'Salt' ? ART.hPot : T === 'Eyrie' ? ART.nPot : T === 'Palace' ? ART.uPot
        : T === 'AbyssIce' ? ART.holdPot : ART.pot,
      pal: T === 'Grotto' ? 'gPot' : T === 'Coral' ? 'cPot' : T === 'Bog' ? 'bPot'
        : T === 'Cistern' ? 'xPot' : T === 'Wood' ? 'rPot' : T === 'Abyss' ? 'kPot'
        : T === 'Salt' ? 'hPot' : T === 'Eyrie' ? 'nPot' : T === 'Palace' ? 'uPot'
        : T === 'AbyssIce' ? 'holdPot' : 'pot',
      // No `liftSprite`: lifted, a pot is drawn as the pot it was (S155).
      // It used to name `o_pot`, the hand-drawn stand-in, so every dungeon
      // pot turned into a different pot the moment Link picked it up.
      flags: F.SOLID | F.ROCK, underArt: 'dFloor' + T,
    };
  }
  // HORON'S GROUND (S157), for Tidewatch at Horon Village's size: its lawn,
  // the pale-yellow yard its houses and gardens stand in, the dirt of its paths
  // and square, and its flower beds, extracted by tools/rip-terrain.py
  // (SP_GROUND) with Horon's own palettes. A lawn cell beside a yard draws
  // Horon's scalloped edge on the lawn's side — the four `hLawnYard*` cells —
  // and a lawn cell at a yard's CORNER stays plain, because that is how Horon
  // draws it. No material: a fringe would composite a second, invented edge.
  for (const [name, pal] of Object.entries(HORON_GROUND)) TILE_DEFS[name] = { art: ART[name], pal };
  Object.assign(TILE_DEFS.hLawn, {
    family: 'lawn', edgeAgainst: 'yard',
    edgeArt: { up: 'hLawnYardN', down: 'hLawnYardS', left: 'hLawnYardW', right: 'hLawnYardE' },
    variants: ['hLawnTuft'], variantOdds: 3,
  });
  TILE_DEFS.hYard.family = 'yard';
  TILE_DEFS.hDirt.family = 'dirt';
  TILE_DEFS.hFlowers.family = 'yard';
  TILE_DEFS.hTallGrass.flags = F.TALLGRASS;
  // The things that stand on a lawn, naming the lawn as the ground under them
  // — the same art as everywhere else, the way `treeDark` names the Wood's.
  Object.assign(TILE_DEFS, {
    // Horon's own tree, not the countryside oak (the human's choice, S157).
    treeLawn: { ...TILE_DEFS.tree, underArt: 'hLawn',
      quad: 'treeHoron', quadPalTop: 'treeHoronTop', quadPalBot: 'treeHoronBot' },
    bushLawn: { ...TILE_DEFS.bush, underArt: 'hLawn' },
    rockLawn: { ...TILE_DEFS.rock, underArt: 'hLawn' },
  });
  installGroundFringes(TILE_DEFS);
  registerTiles(TILE_DEFS);
  // After the tiledefs, so a block cell can never be shadowed by one of them.
  const townDefs = installTownBlocks();
  Object.assign(TILE_DEFS, townDefs);
  Object.assign(TILE_DEFS, installMakuGrove());
  Object.assign(TILE_DEFS, installDungeonPortals());
  Object.assign(TILE_DEFS, installLighthouse());

  // Rooms draw a tile by its *tile* name, but the art above is keyed by art
  // name — so every palette-swap tile (grassDark reusing ART.grass, treeDark
  // reusing ART.tree, and the rest) had no entry to find and rendered as a
  // placeholder box. Alias each tile name to the art it declared.
  //
  // NOTE THE `!(name in ART)`: a tile whose NAME is already an art name draws
  // that art and CANNOT BE POINTED AT ANOTHER ONE. Repointing `digSpot.art`
  // changed nothing at all and the tile went on drawing the art it shares its
  // name with — no warning, no missing entry, just the old pixels. If a tile
  // needs different art, rename the ART, not the tiledef.
  // `node tools/validate.mjs` now FAILS on any such tile (S240: it found five,
  // the four outdoor ledges shadowed by the dungeon lip and the coral pillar's
  // wall), so a repoint that does nothing on screen no longer passes silently.
  const aliases = {};
  for (const [name, def] of Object.entries(TILE_DEFS)) {
    if (def && def.art && !(name in ART)) aliases[name] = def.art;
  }
  tileSheet.add(aliases, 'stone');

  // What each tile becomes when acted upon. `persist: true` survives leaving the
  // room, which is right for walls you blew open and wrong for bushes.
  registerTransforms({
    bush: { cut: 'grass', bomb: 'grass', fire: 'grass', fx: 'cut', drop: 'common', sfx: 'cut' },
    bushSand: { cut: 'sand', bomb: 'sand', fire: 'sand', fx: 'cut', drop: 'common', sfx: 'cut' },
    bushSandStairs: { cut: 'stairsDown', bomb: 'stairsDown', fire: 'stairsDown', fx: 'cut', sfx: 'cut', persist: true },
    hTallGrass: { cut: 'hLawn', fire: 'hLawn', fx: 'cut', drop: 'hearts', sfx: 'cut' },
    bushLawn: { cut: 'hLawn', bomb: 'hLawn', fire: 'hLawn', fx: 'cut', drop: 'common', sfx: 'cut' },
    tallgrass: { cut: 'grass', fire: 'grass', fx: 'cut', drop: 'hearts', sfx: 'cut' },
    // FIRE AND NOTHING ELSE. No `cut`, no `bomb`, no `lift`: the whole point of
    // the tile is that the tools the player already has do not answer it.
    driftTangle: { fire: 'grass', fx: 'cut', sfx: 'cut', persist: true },
    driftTangleDk: { fire: 'rockFloorDk', fx: 'cut', sfx: 'cut', persist: true },
    dTangleSalt: { fire: 'dFloorSalt', fx: 'cut', sfx: 'cut', persist: true },
    flowers: { cut: 'grass', fx: 'cut', sfx: 'cut' },
    flowersDark: { cut: 'grassDark', fx: 'cut', sfx: 'cut' },
    // `cut` and nothing else, on purpose: see the tiledef. It persists because
    // a snarl you have already cut through is a door you have already opened,
    // and a barrier that grows back across the only route out of a room is not
    // a puzzle, it is a trap.
    dSnarl: { cut: 'dWaterS', fx: 'cut', sfx: 'cut', persist: true },
    dSnarlAbyss: { cut: 'dWaterS', fx: 'cut', sfx: 'cut', persist: true },
    dSnarlCoral: { cut: 'dWaterS', fx: 'cut', sfx: 'cut', persist: true },
    seaSnarl: { cut: 'waterS', fx: 'cut', sfx: 'cut', persist: true },
    rock: { lift: 'grass', drop: 'common' },
    rockSand: { lift: 'sand', drop: 'common' },
    rockSandStairs: { lift: 'stairsDown', persist: true },
    rockLawn: { lift: 'hLawn', drop: 'common' },
    pot: { lift: 'dFloor', drop: 'common' },
    hwPot: { lift: 'hwFloor', drop: 'common' },
    cvPot: { lift: 'cvFloor', drop: 'common' },
    cvRock: { lift: 'cvFloor', drop: 'common' },
    rockCave: { lift: 'rockFloorDk', drop: 'common' },
    potCave: { lift: 'rockFloorDk', drop: 'common' },
    ...Object.fromEntries(THEME_NAMES.map(T => ['dPot' + T, { lift: 'dFloor' + T, drop: 'common' }])),
    sign: { cut: 'sign' },
    dWallCracked: { bomb: 'dFloor', fx: 'boom', persist: true, sfx: 'break' },
    cliffCracked: { bomb: 'sand', fx: 'boom', persist: true, sfx: 'break' },
    cliffCrackedCave: { bomb: 'caveMouth', fx: 'boom', persist: true, sfx: 'break' },
    cliffCrackedCaveDk: { bomb: 'caveMouth', fx: 'boom', persist: true, sfx: 'break' },
    cliffCrackedCaveMarble: { bomb: 'caveMouth', fx: 'boom', persist: true, sfx: 'break' },
    cliffCrackedCaveCoral: { bomb: 'caveMouthCoral', fx: 'boom', persist: true, sfx: 'break' },
    // The Power Bracelet is gone and lifting is base moveset, so a boulder
    // needs a reason to still be a boulder: `liftLevel: 2` puts it past bare
    // hands, and the Dredge Line drags it out of the way. That is the same
    // verb it uses on the abyss plug — a heavy fixed thing on a line — and it
    // keeps the Cliffs of Kell a real gate rather than losing 25 screens'
    // worth of gating to a removal. See docs/ITEMS.md.
    boulder: {
      lift: 'rockFloor', drop: 'none', persist: true,
      dredge: 'rockFloor', fx: 'puff', sfx: 'rumble',
      deny: 'Far too heavy to shift bare-handed.',
    },
    cliffCrackedDk: { bomb: 'mud', fx: 'boom', persist: true, sfx: 'break' },
    boulderCracked: { bomb: 'rockFloor', fx: 'boom', persist: true, sfx: 'break' },
    // The Magic Boomerang is gone. A vane is metal, and the thing in this game
    // with an opinion about metal is the Resonance Rod — which also means the
    // Salt Pans open to an item whose reach depends on the tide, so the vane a
    // player cannot quite ring at MID is one they can at HIGH. See
    // docs/ITEMS.md.
    saltVane: {
      ring: 'saltFlat', fx: 'spark', persist: true, sfx: 'break',
      deny: 'The vane is set too far to reach. Something must make it sing.',
    },
    // `keepSeal` HAS NO TRANSFORM AND MUST NOT GET ONE. It is a keyhole: the
    // Bell's Clapper, the Maku Tree's gift at five Essences, opens it, and an
    // item that also opened it would put the Keep back behind an item again.
    // Its refusal line lives on the tiledef as `openDeny`.
    dFloorCrack: { bomb: 'dPit', fx: 'boom', persist: true, sfx: 'break' },
    digSpot: { dredge: 'sand', drop: 'dredged', fx: 'puff', sfx: 'splash' },
    // The Rod retracts a grate. `persist: true` so a room stays open once it
    // has been opened, the way a bombed wall does.
    grate: { ring: 'grateOpen', fx: 'spark', persist: true, sfx: 'valve' },
    grateOw: { ring: 'grateOwOpen', fx: 'spark', persist: true, sfx: 'valve' },
  });
}

export { ART as CORE_TILE_ART };
