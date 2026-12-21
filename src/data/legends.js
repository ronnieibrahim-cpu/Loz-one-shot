// Legends: the character vocabulary map authors write rooms in.
//
// Convention that runs through every legend:
//   DIGITS 0-9 ARE ALWAYS TIDE TILES. If a character is a digit, that cell
//   changes with the tide. Everything else is fixed terrain. This makes a room's
//   tide behaviour readable at a glance from its text grid.
//
// Rooms are 8 rows of exactly 10 characters.

import { registerLegend } from '../world/room.js';

export function installLegends() {
  // ---- base: shared by every outdoor region ------------------------------
  registerLegend('base', {
    ' ': 'void',
    // fixed ground
    'g': 'grass', 'G': 'grassTuft', 'f': 'flowers', 'v': 'tallgrass',
    '.': 'sand', ',': 'sandWet', ':': 'sandRipple', 'd': 'sandDeep',
    'm': 'mud', 'R': 'rockFloor', 'r': 'rockFloorDk',
    '~': 'waterS', '=': 'waterD',
    '*': 'openSea',   // the sea past the last screen: drawn as water, solid to a swimmer
    // barriers and props
    '#': 'cliff', '^': 'cliffTop', '%': 'cliffDk', 'X': 'cliffCracked',
    'Z': 'cliffCrackedCave',   // bombs open to a cave mouth (S155)
    '&': 'seaCaveMouth',       // a cave mouth only above water at LOW (S155)
    'T': 'tree', 'Y': 'treeSand', 'P': 'palm',
    'b': 'bush', 'B': 'bushSand', 'o': 'rock', 'O': 'rockSand',
    'q': 'post', 'Q': 'postSand', 'x': 'digSpot',
    // transitions
    // region gates. In `base` rather than per region: a region's boundary
    // screen frequently belongs to the NEIGHBOURING region's legend, so a gate
    // char scoped to one region is undefined precisely where it must be placed.
    'K': 'grateOw',      // metal: only the Resonance Rod retracts it
    'J': 'chasm',        // Roc's Feather   — 1 tile, clearable at 2.27 tiles
    'M': 'boulder',      // Dredge Line     — drag it out of the way
    'k': 'seaSnarl',     // Reefseed        — a snarl only a pillar puts a blade beside
    // `C` IS A CAVE AND `D` IS A DUNGEON, and they are different objects
    // because they are different promises. A dungeon door is a 2x2 BLOCK — a
    // carved gate with its own emblem — declared per region below, because
    // each region holds exactly one dungeon and each gate says which.
    'C': 'caveMouth', 'c': 'caveMouthSolid', '/': 'stairsDown', '_': 'ledgeS',
    '"': 'ledgeN', '>': 'ledgeE', '<': 'ledgeW',
    // TIDE TILES (digits)
    '1': 'sandbar',    // dry at low, wadeable at mid, deep at high
    '2': 'tidePool',   // wet sand at low, wadeable, then deep
    '3': 'shoal',      // dry until high tide covers it
    '4': 'seafloor',   // walkable only at low tide
    '5': 'channel',    // wadeable only at low tide
    '6': 'reefFlat',   // reef exposed at low
    '7': 'reefDeep',   // reef channel: wadeable at low, deep above
    '8': 'tideRock',   // stepping stone that only drowns at high tide
    '9': 'drownWall',  // a low wall you can swim over at high tide
    '0': 'tideGrass',  // meadow that floods at high tide
    '!': 'mudflat',
    '?': 'abyssHole',
    '$': 'seaDrain',   // a sinkhole: a drop at low, wadeable at mid, deep above
    // Riptides: deep water that carries a swimmer. Sink mode ignores them.
    'N': 'riptideN', 'S': 'riptideS', 'E': 'riptideE', 'W': 'riptideW',
  });

  // ---- coast: the default overworld look ---------------------------------
  registerLegend('coast', {}, 'base');

  // ---- reef: bright shallow-sea region -----------------------------------
  registerLegend('reef', {
    'g': 'rockFloor', 'G': 'rockFloor', 'f': 'rockFloor', '_': 'ledgeRock',
    '"': 'ledgeRockN', '>': 'ledgeRockE', '<': 'ledgeRockW',
    '~': 'waterSReef', '=': 'waterDReef',
    'T': 'palm', 'b': 'bushSand',
  }, 'base');

  // ---- marsh: sunken, muddy region ---------------------------------------
  registerLegend('marsh', {
    'g': 'grassDark', 'G': 'grassDark', 'f': 'flowersDark', '.': 'mud', ',': 'mud', '_': 'ledgeDk',
    '"': 'ledgeDkN', '>': 'ledgeDkE', '<': 'ledgeDkW',
    'T': 'tree', '#': 'cliffDk', 'X': 'cliffCrackedDk',
    'D': 'block:portalD3',  // the Bogwater Sanctum's gate
    '9': 'drownWallSand',   // a coastal bar sits on the shared sandy shore
                             // fringe, not marsh's own dark ground — see
                             // `cliffSandTop`'s tiledef comment
  }, 'base');

  // ---- bogSteps: the marsh with the sinking steps' pool (S249, Reedbank).
  // Digits stay tide tiles: these four are the pool's own.
  registerLegend('bogSteps', {
    '5': 'sinkStone',    // short stone: dry only at LOW
    '6': 'sinkPillar',   // tall stone: dry at LOW and MID
    '7': 'sinkRaft',     // raft: a pit at LOW, afloat at MID and HIGH
    '8': 'sinkGap',      // the pool: a pit at LOW, deep water above
  }, 'marsh');

  // ---- dunes: the sandbar flats ------------------------------------------
  registerLegend('dunes', {
    'g': 'sandRipple', 'G': 'sand', 'f': 'sand', 'v': 'sandDeep',
    'T': 'palm', 'b': 'bushSand', 'o': 'rockSand', 'q': 'postSand',
    '#': 'cliffSand', '^': 'cliffSand', '_': 'ledgeSand',
    'C': 'caveMouthSand',   // cut into a sand cliff, so it wears the sand ramp
    'L': 'rockSandStairs',  // a rock with a stair under it (S192)
    'A': 'bushSandStairs',  // a bush with a stair under it (S192)
    'D': 'block:portalD1',  // the Tidewash Grotto's gate
    '"': 'ledgeSandN', '>': 'ledgeSandE', '<': 'ledgeSandW',
    '9': 'drownWallSand',   // the base drownWall's grey cliff read as a
                             // stray box on sand — see its tiledef comment
  }, 'base');

  // ---- cliffs: high stone shelves over deep water ------------------------
  // `.` AND `,` ARE STONE UP HERE, NOT SAND. Every legend that overrides the
  // ground overrides `g`/`G`/`f` and most of them forget `.`, which falls
  // through to the base legend's beach `sand` — so nineteen tiles of seaside
  // sand were sitting in the middle of a high stone shelf on Kell Ledges, with
  // a hard straight edge all the way round because there are no transition
  // tiles between two grounds. A hundred and ninety-one such cells across the
  // cliffs.
  registerLegend('cliffs', {
    // Ages' waterfall (S253, the human's spots): F its top under the water
    // it falls from, I its body. Tidal: plain cliff at LOW, when the pool
    // above has gone, and running at MID and HIGH. Solid at every sea.
    'F': 'fallTopDk', 'I': 'fallDk',
    'g': 'rockFloor', 'G': 'rockFloorDk', 'f': 'rockFloor',
    '.': 'rockFloorDk', ',': 'rockFloorDk',
    'T': 'treeDead', 'b': 'bush', 'o': 'rock',
    'X': 'boulderCracked',  // region gate: a boulder already split, bombs open it
    'V': 'keepSeal',        // story gate: the seal's upper course, on Upper Kell
    '#': 'cliffDk', '^': 'cliffTop', '%': 'cliffDk', '_': 'ledgeRock',
    '"': 'ledgeRockN', '>': 'ledgeRockE', '<': 'ledgeRockW',
    'D': 'block:portalD4',  // the Cliffside Cistern's gate
    'Z': 'cliffCrackedCaveDk',  // the quarryman's door (S195), bombs open it
    '1': 'rockPool',        // a rock pool: stone at LOW, not a beach (S195)
  }, 'base');

  // ---- drowned wood: sunken forest --------------------------------------
  // `.` IS MUD HERE. Same fall-through as the cliffs: a drowned forest had a
  // seventeen-tile beach in the middle of it. A wood that floods has a mud
  // floor, which is what the marsh legend already says.
  registerLegend('wood', {
    'g': 'grassDark', 'G': 'grassTuftDk', 'f': 'flowersDark',
    '.': 'mud', ',': 'mud',
    'T': 'treeDark', 'P': 'treeDark',
    'b': 'bush', '#': 'cliffDk', '_': 'ledgeDk',
    '"': 'ledgeDkN', '>': 'ledgeDkE', '<': 'ledgeDkW',
    'D': 'block:portalD5',  // the Drowned Wood Shrine's gate
    'Z': 'cliffCrackedCaveDk',  // a bombable crack with a cave behind it (S191)
    '1': 'woodPool', '0': 'tideGrassDk',  // dry to dark grass at LOW (S197)
  }, 'base');

  // ---- salt flats: bleached pans that flood ------------------------------
  registerLegend('salt', {
    'g': 'saltFlat', 'G': 'saltCrust', 'f': 'saltFlat', '.': 'saltCrust', ',': 'saltFlat',
    'T': 'treeDead', 'b': 'bushSand', 'o': 'rockSand',
    '#': 'cliffMarble', '^': 'cliffMarble', '_': 'ledgeSalt',
    'V': 'saltVane',        // region gate: only the Resonance Rod rings it
    'Z': 'cliffCrackedCaveMarble',  // a bombable crack with a cave behind it (S191)
    '9': 'drownWallSalt',   // a pan wall the high sea covers (S166)
    '1': 'saltPool', '2': 'saltPool',  // pans that dry to salt crust at LOW (S203)
    '3': 'saltShoal',       // salt flat that floods only at HIGH (S203)
    '"': 'ledgeSaltN', '>': 'ledgeSaltE', '<': 'ledgeSaltW',
  }, 'base');

  // ---- abyss: the deepest water, endgame region -------------------------
  registerLegend('abyss', {
    'F': 'fallTopAbyss', 'I': 'fallAbyss',   // Ages' waterfall, as in `cliffs`
    'g': 'rockFloorDk', 'G': 'rockFloorRust', 'f': 'rockFloorDk',
    '.': 'sandRust', ',': 'sandRust',
    '~': 'waterD', '=': 'waterAbyss',
    'T': 'treeDead', 'o': 'rock', '#': 'cliffAbyss', '^': 'cliffAbyss',
    'C': 'caveMouthAbyss',
    'D': 'block:portalD6',  // the Abyssal Keep's gate
    'V': 'keepSeal',        // story gate: the Maku Tree opens it at five Essences
    'L': 'block:lighthouse', // the lighthouse on the Drowned Shore (S200)
    'u': 'cliffAbyssCove',  // cliff until the lighthouse is lit, then a cave mouth
    '_': 'ledgeAbyss',
    '"': 'ledgeAbyssN', '>': 'ledgeAbyssE', '<': 'ledgeAbyssW',
    '1': 'rockPool',        // a rock pool: dark stone at LOW, not a beach (S203)
    '9': 'drownWallAbyss',  // a low wall the high sea covers, in the shore's stone (S203)
  }, 'base');

  // ---- coral: the reef city ---------------------------------------------
  registerLegend('coral', {
    'g': 'rockFloorCoral', 'G': 'sandCoral', 'f': 'rockFloorCoral',
    '.': 'sandCoral', ',': 'sandCoral',
    '~': 'waterSReef', '=': 'waterDReef',
    'T': 'palm', 'b': 'bushSand', 'o': 'rock', '#': 'cliffCoral', '^': 'cliffCoral',
    'C': 'caveMouthCoral',
    'Z': 'cliffCrackedCaveCoral',  // a bombable crack with a cave behind it (S192)
    'D': 'block:portalD2',  // the Coral Spire's gate
    '_': 'ledgeCoral',
    '"': 'ledgeCoralN', '>': 'ledgeCoralE', '<': 'ledgeCoralW',
  }, 'base');

  // ---- towns -------------------------------------------------------------
  //
  // A BUILDING IS ONE CHARACTER, DRAWN AS ITS FOOTPRINT. The shop is three
  // cells wide and three tall, so it is nine H's in a 3x3 rectangle and the
  // loader resolves which cell each one is (see `expandBlocks` in
  // src/world/room.js). Two shops side by side are six H's in a row and are
  // two shops; a footprint that is not exactly the block's size THROWS, naming
  // the room, which is the whole reason a building is not nine loose tiles.
  //
  //     'ggghhhggg'       a house, with grass either side
  //     'ggghhhggg'
  //     'gggwwhhhg'       ...and a well tucked against it
  //
  // EVERY BUILDING IS SOLID except its doorway, so read the traps list in
  // CLAUDE.md before laying one out and run check-overworld.mjs after: a solid
  // tile can strand a screen while rendering perfectly and validating clean.
  // A town is a maze of solid tiles and is the worst case for it.
  //
  // The same characters mean the same buildings in both legends. The only
  // difference is what shows through the transparent pixels at a roof's
  // rounded corner — grass in the village, sand on the dunes — which is why
  // there are two sets of tiles for one set of art. Every character here is a
  // BLOCK reference: `tools/validate.mjs` fails on a registered block no
  // legend names, which is the check that `lionHead` and `urn` did not have.
  const townKit = (grass) => ({
    'H': 'block:bShop' + grass,          // the blue SHOP front. Enter at its middle.
    'h': 'block:bHouseGreen' + grass,    // green roof, window / doorway / window
    'j': 'block:bHouseRed' + grass,      // red roof, the same plan
    'k': 'block:bHouseShut' + grass,     // a house whose door is shut: no interior
    'w': 'block:bWell' + grass,          // 2x2 stone well
    'u': 'block:bStump' + grass,         // 3x2 stump, the size of a table
    'n': 'block:bFence' + grass,         // 1x2 paling fence; a run is a row of them
    'i': 'block:bBarrels' + grass,
    'e': 'block:bCrate' + grass,
    'z': 'block:bCrates' + grass,
    // Horon's plaza and yards (S157): fountain 2x2, stool, log palisade.
    'F': 'block:bFountain' + grass,
    's': 'block:bStool' + grass,
    'l': 'block:bLogFence' + grass,
  });
  // The village's one non-building doorway. `C` is the cave arch everywhere
  // else in the world; in a town it is the hollow at the top of the square that
  // the Maku Tree is reached through, and a grey cave mouth standing in a row
  // of oaks was the tell that the two had been sharing a tile.
  registerLegend('town', { ...townKit(''), 'C': 'treeHollow' }, 'coast');
  registerLegend('townDunes', townKit('Sand'), 'dunes');
  // TIDEWATCH AT HORON VILLAGE'S SIZE (S157). Horon's own ground — its lawn,
  // the pale-yellow yard its houses and gardens stand in, the dirt of its
  // paths and square, its flower beds — and its fountain, stools and log
  // palisade, all extracted (tools/rip-terrain.py, SP_GROUND and SP_TOWN).
  // The town kit's buildings and props stand on the lawn here, and so do the
  // trees, rocks and bushes: each names `hLawn` as the ground under it.
  registerLegend('horon', {
    ...townKit('Lawn'), 'C': 'treeHollow',
    'g': 'hLawn', 'G': 'hLawnTuft', 'y': 'hYard', '.': 'hDirt', 'f': 'hFlowers',
    'T': 'treeLawn', 'b': 'bushLawn', 'o': 'rockLawn', 'v': 'hTallGrass',
  }, 'coast');

  // ---- dungeon: shared indoor vocabulary ---------------------------------
  registerLegend('dungeon', {
    ' ': 'void',
    '.': 'dFloor', ',': 'dFloorCrack', 'w': 'dWaterS', 'W': 'dWaterD',
    '#': 'dWall', 'X': 'dWallCracked', '=': 'dBlock', 'q': 'dPost',
    'O': 'dPit', '^': 'spikes', 'p': 'pot',
    'D': 'dDoorClosed', 'o': 'dDoorOpen', 'L': 'dDoorLocked', 'B': 'dDoorBoss',
    'G': 'grate',      // metal: only the Resonance Rod retracts it
    '/': 'dStairs',
    // Themed scenery, extracted by tools/rip-dungeon-themes.py. These had
    // tiledefs and a comment saying "for P8 to place" from the moment P7.5
    // step 8 landed, and no legend character — so no room grid could name
    // them and the art sat in the build unreachable. BOTH ARE SOLID: read the
    // traps list in CLAUDE.md before placing one, and re-run
    // walk-dungeons.mjs, because a solid tile can strand a room while
    // rendering perfectly and validating clean.
    'M': 'dLionHead',  // a gilded lion mask
    'U': 'dUrn',       // a wide-bellied urn
    'R': 'rockFloor', 'r': 'rockFloorDk', '_': 'dLedge',
    '"': 'dLedgeN', '>': 'dLedgeE', '<': 'dLedgeW',
    // TIDE TILES (digits) — the indoor versions
    // Riptides. `W` is already dWaterD indoors, so the indoor set is the three
    // that were free; a westward drain wants `riptideW` written as an inline
    // legend override on the room that needs it.
    'N': 'riptideN', 'S': 'riptideS', 'E': 'riptideE',
    // Torrents: the same water running harder than a swimmer can. NOT digits,
    // because a digit means a tide tile and a torrent is deep at every level —
    // its whole job is to be the same barrier whatever the conch says, so that
    // the only answer to it is the Cleats' floor mode.
    'T': 'dTorrentE', 't': 'dTorrentW', 'V': 'dTorrentS', 'A': 'dTorrentN',
    '0': 'dSump',      // an open pit at low tide, and OVER YOUR HEAD above it
    '1': 'dSluice',    // dry floor -> shallow -> deep
    '2': 'dBasin',     // dry -> damp -> shallow
    '3': 'dWell',      // shallow -> deep -> deep
    '4': 'dDrain',     // an open pit at low tide, water above it
    '5': 'channel',
    '6': 'dRaceE', '7': 'dRaceW',   // wadeable at LOW, a current above it
    '8': 'tideRock',
    '9': 'drownWall',
  });

  // ---- dungeon THEMES ----------------------------------------------------
  //
  // Each of these is the shared `dungeon` legend with SIX characters pointed
  // at a themed tile: floor, cracked floor, wall, bombable wall, block and urn.
  // Everything else — doors, stairs, pits, spikes, ledges, the lion mask, and
  // every tide digit — is inherited unchanged, which is the entire point of
  // doing it this way: A DUNGEON CHANGES ITS LOOK BY CHANGING ONE `legend:`
  // FIELD, and not one character of one room grid moves.
  //
  // That also means a theme cannot alter passability by accident. The six
  // tiles below carry exactly the flags their shared counterparts carry —
  // floors none, walls SOLID, the cracked wall SOLID|BOMBABLE, the block and
  // the urn SOLID — so walk-dungeons and solve-switches see the identical
  // world before and after.
  //
  // ADDING A SEVENTH CHARACTER, since the sixth is now the worked example:
  // give every theme a tiledef for it in tiles-core.js, add the parameter
  // here, and add the pair to SHARED in tools/validate.mjs so the flags are
  // checked. Miss the last step and a theme is free to change the rules.
  //
  // Tiles and palettes come from tools/rip-dungeon-themes.py, off the Seasons
  // dungeon map. See src/data/tiles-dungeon-themes.js.
  // `p` is the theme's own pot, named after its floor (`dPotGrotto` stands
  // on `dFloorGrotto`); see the pot loop in tiles-core.js.
  const theme = (name, floor, alt, wall, cracked, block, urn) => registerLegend(name, {
    // `:` the carpet (S256): decoration only, a third floor, so `,` keeps
    // meaning a tide basin's damp floor (Room.floorSubFor).
    '.': floor, ',': alt, ':': floor + 'Deco', '#': wall, 'X': cracked, '=': block, 'U': urn,
    'p': floor.replace('dFloor', 'dPot'),
  }, 'dungeon');

  theme('dungeonGrotto',  'dFloorGrotto',  'dFloorGrottoAlt',  'dWallGrotto',  'dWallGrottoX',  'dBlockGrotto',  'dUrnGrotto');
  // The Grotto is built at Oracle size, and its way out is a gap in the ring.
  registerLegend('dungeonGrotto', { 'C': 'dExitGrotto' }, 'dungeonGrotto');
  // The held bridge's hole (S211): the Grotto's own, black, not the shared navy `dPit`.
  registerLegend('dungeonGrotto', { 'O': 'dHoleGrotto' }, 'dungeonGrotto');
  theme('dungeonCoral',   'dFloorCoral',   'dFloorCoralAlt',   'dWallCoral',   'dWallCoralX',   'dBlockCoral',   'dUrnCoral');
  theme('dungeonBog',     'dFloorBog',     'dFloorBogAlt',     'dWallBog',     'dWallBogX',     'dBlockBog',     'dUrnBog');
  // The Sanctum is built at Oracle size (S139): its way out is the Moth's
  // Lair's lit step between two green pillars in the south wall, `(C)`.
  registerLegend('dungeonBog', { 'C': 'dExitBog', '(': 'dPillarBogW', ')': 'dPillarBogE', '9': 'dDrownBog' }, 'dungeonBog');
  // Its drop hole and cracked floor (S181). `5` is the SHAFT — a hole at LOW,
  // flooded above it — and a digit because it is a tide tile; `5` is the
  // outdoor `channel`, which no indoor room places (the Spire's and the
  // Shrine's argument). `K` is the cracked floor on dry ground and `8` the
  // cracked floor in the bottom of a sluice pool; `8` is the outdoor
  // `tideRock`, which no Sanctum room places, and `K` is free in the shared
  // legend.
  registerLegend('dungeonBog', { '5': 'dShaftBog', 'K': 'dCrackBog', '8': 'dCrackPoolBog', '4': 'dDrainBog' }, 'dungeonBog');
  // Its ledges are the Lair's own wall runs (S181; see `dLedgeBogS`).
  registerLegend('dungeonBog', { '_': 'dLedgeBogS', '>': 'dLedgeBogE', '<': 'dLedgeBogW', '"': 'dLedgeBogN' }, 'dungeonBog');
  // The Coral Spire needs two tiles no other dungeon has, for the Reefseed
  // grove in the Whelk Hollow, and every digit in the shared vocabulary is
  // already spoken for. `5` (`channel`) is an OUTDOOR tile that no indoor room
  // has ever placed, and the Drowned Wood Shrine already points it at its own
  // drowned bole on its own legend — so pointing it at the Spire's drowned bar
  // here moves nothing outside this one dungeon. It stays a DIGIT because it
  // stays a tide tile, which is the rule the digits carry.
  //
  // `k` is the kelp snarl the grove is gated on, pointed at `dSnarlCoral` and
  // NOT at the Shrine's shared `dSnarl` — the same argument the Keep's `k`
  // makes, and for the same reason: the shared one is a brown oak ramp.
  registerLegend('dungeonCoral', { '5': 'dCoralBar', 'k': 'dSnarlCoral' }, 'dungeonCoral');
  // The red and blue blocks (S205): `a` red, `b` blue. Letters, not digits:
  // they follow the tide's CHANGES, not its level.
  registerLegend('dungeonCoral', { 'a': 'dToggleRed', 'b': 'dToggleBlue' }, 'dungeonCoral');
  // The Spire is built at Oracle size (S137): its way out is the crypt's lit
  // step between two pillars in the south wall, `(C)`.
  registerLegend('dungeonCoral', { 'C': 'dExitCoral', '(': 'dPillarCoralW', ')': 'dPillarCoralE' }, 'dungeonCoral');
  theme('dungeonCistern', 'dFloorCistern', 'dFloorCisternAlt', 'dWallCistern', 'dWallCisternX', 'dBlockCistern', 'dUrnCistern');
  // The Cistern is built at Oracle size (S140): its way out is the Dancing
  // Dragon's lit step between two green pillars in the south wall, `(C)`.
  registerLegend('dungeonCistern', {
    'C': 'dExitCistern', '(': 'dPillarCisternW', ')': 'dPillarCisternE', '9': 'dDrownCistern',
  }, 'dungeonCistern');
  // S183: the Dragon's spikes and black holes (and its sump and drain, which
  // are that hole at LOW). `5` is the spike pool — a tide tile, so a digit;
  // `5` is the outdoor `channel`, which no indoor room places (the Spire's,
  // the Sanctum's and the Shrine's argument).
  registerLegend('dungeonCistern', {
    '^': 'dSpikeCistern', 'O': 'dHoleCistern', '0': 'dSumpCistern', '4': 'dDrainCistern',
    '5': 'dSpikePoolCistern',
  }, 'dungeonCistern');
  // S207: the floor that gives way into the sea (`dCrackCistern`). `K` is free
  // in the shared legend; the Sanctum's own `K` is on its own legend.
  registerLegend('dungeonCistern', { 'K': 'dCrackCistern' }, 'dungeonCistern');
  // S207: the colour cube's spots, red `a`, yellow `y`, blue `b` — letters
  // the shared legend does not name (the Spire's `a`/`b` are its own).
  registerLegend('dungeonCistern', { 'a': 'dSpotRed', 'y': 'dSpotYellow', 'b': 'dSpotBlue' }, 'dungeonCistern');
  // S184: the three sluice gates in the Sealed Cistern's tank walls, one per
  // tank (`H` west, `J` float, `Q` east), each opened by its own wheel on 3F.
  // None of the three is in the shared legend.
  registerLegend('dungeonCistern', {
    'H': 'dGateCisternW', 'J': 'dGateCisternF', 'Q': 'dGateCisternE',
  }, 'dungeonCistern');
  theme('dungeonWood',    'dFloorWood',    'dFloorWoodAlt',    'dWallWood',    'dWallWoodX',    'dBlockWood',    'dUrnWood');
  // The Drowned Wood Shrine needs one tide tile no other dungeon has, and every
  // digit in the shared vocabulary is already spoken for. `5` (`channel`) is an
  // OUTDOOR tile that no indoor room has ever placed — d7 and d8 use the
  // character, but they are on their own legends, so pointing it at the drowned
  // bole here moves nothing outside this one dungeon. It stays a DIGIT because
  // it stays a tide tile, which is the rule the digits carry.
  //
  // `k` is the kelp snarl the groves are gated on, and `0` (`dSump`) does a
  // second job here that it never did in the Cistern: it is the only tile in
  // the Shrine's vocabulary that is neither standable NOR plantable at any sea,
  // so it is what a grove is lined with to stop a stray seed growing a pillar
  // somewhere that would open the room from the wrong side.
  //
  // `Y` is the STANDING bole — `dBole` itself, the tile `5`/`dSnag` already
  // resolves to below HIGH, given a character of its own so a room can put a
  // drowned oak beside a live one and have them draw the same trunk until the
  // flood covers one of them. That pair is the Shrine's Lens fork (the Hollow
  // Three), and it is the Shrine's own material doing what `7`/`dLintel` does
  // in the Keep. `Y` is `treeSand` in the OUTDOOR legend and in no dungeon
  // one, so naming it here moves nothing outside this dungeon — the same
  // argument every override above makes.
  registerLegend('dungeonWood', { '5': 'dSnag', 'k': 'dSnarl', 'Y': 'dBole' }, 'dungeonWood');
  // THE TIDE FLOOR (S208): red and blue, `a`/`b` never under the sea,
  // `c`/`d` under it at MID and HIGH, `f`/`g` under it at HIGH. Letters, not
  // digits: the colour is the room's to change, as the Spire's `a`/`b` are.
  registerLegend('dungeonWood', {
    'a': 'dTileRed', 'b': 'dTileBlue', 'c': 'dTileRedLow', 'd': 'dTileBlueLow',
    'f': 'dTileRedMid', 'g': 'dTileBlueMid',
  }, 'dungeonWood');
  // The Shrine is built at Oracle size (S140): its way out is the Ancient
  // Ruins' lit step between two pillars in the south wall, `(C)`.
  registerLegend('dungeonWood', {
    'C': 'dExitWood', '(': 'dPillarWoodW', ')': 'dPillarWoodE', '9': 'dDrownWood',
  }, 'dungeonWood');
  // THE CANOPY (S186): the Ruins' belts, as tide tiles that stop when the
  // sea drowns them, and the knot-hole a seed falls through. A HIGH bough's
  // belt is a bracket — `}` east, `{` west, `[` north, `]` south — and runs
  // at LOW and MID; a LOW bough's is a letter — `e` east, `x` west, `n`
  // north, `s` south — and runs at LOW alone. `K` is the knot-hole. None of
  // the nine is placed by any other Shrine room or named by the shared
  // legend's indoor vocabulary.
  registerLegend('dungeonWood', {
    '}': 'dBeltHighE', '{': 'dBeltHighW', '[': 'dBeltHighN', ']': 'dBeltHighS',
    'e': 'dBeltLowE', 'x': 'dBeltLowW', 'n': 'dBeltLowN', 's': 'dBeltLowS',
    'K': 'dKnotHole',
    // S187: two CROSSINGS, which carry the low bough's way at LOW and the
    // high bough's at MID — `j` west then east, `v` south then north.
    'j': 'dBeltCrossWE', 'v': 'dBeltCrossSN',
  }, 'dungeonWood');
  // THE THREE OPTIONAL DUNGEONS (S160), each an Oracle dungeon in the kit of
  // a Seasons dungeon no main one had taken (see `optionalKit` in
  // tiles-core.js): the Salt Pan's lower vault, the Gullwind Eyrie and the
  // Sunken Palace. Each leaves by the lit step between two pillars, `(C)`.
  for (const T of ['Salt', 'Eyrie', 'Palace']) {
    theme('dungeon' + T, 'dFloor' + T, 'dFloor' + T + 'Alt', 'dWall' + T, 'dWall' + T + 'X', 'dBlock' + T, 'dUrn' + T);
    registerLegend('dungeon' + T, {
      'C': 'dExit' + T, '(': 'dPillar' + T + 'W', ')': 'dPillar' + T + 'E',
    }, 'dungeon' + T);
  }
  // The lower vault's drift-tangle `&`, and its kelp `5` — a tide tile, so
  // a digit: dry and burnable at LOW, sodden above it. `5` is the outdoor
  // `channel`, which no indoor room places, so repointing it moves nothing
  // outside this dungeon (the Shrine's and the Spire's argument).
  registerLegend('dungeonSalt', { '&': 'dTangleSalt', '5': 'dKelpSalt' }, 'dungeonSalt');
  // The Eyrie's chasm `O` is Snake's Remains' own black drop, and its `9` is a
  // wall of its own stone that the sea covers only at HIGH (`dDrownEyrie`).
  registerLegend('dungeonEyrie', { 'O': 'dPitEyrie', '9': 'dDrownEyrie' }, 'dungeonEyrie');
  // The Sunken Palace (S161) is drawn in Oracle of Ages' Mermaid's Cave, and
  // its water is that cave's own. `6` is the WHIRLPOOL — shallows, deep, and a
  // whirlpool only at HIGH — and `0`/`1`/`3`/`9` are the shared indoor digits
  // (sump, sluice, well, drowned wall) in the Palace's water and stone. `6` is
  // the Sanctum's `dRaceE` in the shared legend, which no room outside d3
  // places, so repointing it here moves nothing outside this dungeon.
  registerLegend('dungeonPalace', {
    '6': 'dWhirlpool', '0': 'dSumpPalace', '1': 'dSluicePalace', '3': 'dWellPalace',
    '9': 'dDrownPalace', 'O': 'dPitPalace', 'w': 'dWaterPalaceS', 'W': 'dWaterPalaceD',
    // Its own stairs (S162): `/` goes down, `S` goes up, as Ages draws them.
    '/': 'dStairsDownPalace', 'S': 'dStairsUpPalace',
    // The tide floor (S256, Under the Court), Mermaid's Cave's own puzzle:
    // `c`/`d` red and blue under the sea at MID and HIGH, `f`/`g` at HIGH
    // only, as the Shrine's.
    'c': 'dTileRedLowPalace', 'd': 'dTileBlueLowPalace',
    'f': 'dTileRedMidPalace', 'g': 'dTileBlueMidPalace',
  }, 'dungeonPalace');
  theme('dungeonAbyss',   'dFloorAbyss',   'dFloorAbyssAlt',   'dWallAbyss',   'dWallAbyssX',   'dBlockAbyss',   'dUrnAbyss');
  // The Abyssal Keep needs one tile no other dungeon has, and every digit in
  // the shared vocabulary is already spoken for. `6` is `dRaceE`, one of the
  // Bogwater Sanctum's current races; no room outside d3 has ever placed it,
  // and repointing it inside this legend moves nothing outside this dungeon.
  // It stays a DIGIT because it stays a tide tile, which is the rule the
  // digits carry.
  //
  // `q` is the shared mooring post repointed at the Keep's own floor. The post
  // is transparent art over an `underArt` floor, and the shared one names the
  // BRICK floor — the same defect the urn had before every theme got its own.
  // `7` is `dRaceW`, the Sanctum's westward race, and the same argument applies.
  //
  // `k` is the Keep's kelp snarl, for the Reefseed grove on floor 0. It points
  // at `dSnarlAbyss`, NOT at the Shrine's shared `dSnarl`: that one is drawn in
  // `treeoakdk`, an oak ramp with a brown TRUNK at index 2, and in a black
  // stone hall it read as a forest shrub somebody had carried indoors. Exactly
  // the argument `q` makes above — and it was caught the way that one should
  // have been, by screenshotting the room instead of assuming the tile was
  // neutral because its name did not say "wood".
  //
  // THE BOLE IS NOT BORROWED AT ALL, and that is the better half of this. The
  // Shrine's `dSnag` is a drowned oak over `dFloorWood`, so it would have
  // dragged a square of another dungeon's flagstones in with it on top of the
  // palette. The Keep already owns a tile with the identical tide shape:
  // `7`/`dLintel`, `['dWallAbyss', 'dWallAbyss', 'dWaterD']` — its own masonry,
  // standing until the flood covers it, which the Sunken Bar on floor 1
  // already teaches the player to read. The grove uses that, so there is no
  // `5` override here and the fixture needed no new art at all.
  registerLegend('dungeonAbyss', { '6': 'dSilt', '7': 'dLintel', 'q': 'dPostAbyss', 'k': 'dSnarlAbyss' }, 'dungeonAbyss');
  // The Keep is built at Oracle size (S142): its way out is a gap in the ring,
  // as the Grotto's is — the Sword & Shield Maze has no lit step to cut.
  registerLegend('dungeonAbyss', { 'C': 'dExitAbyss', '9': 'dDrownAbyss' }, 'dungeonAbyss');
  // The slate chamber's four slots (S211), named by the face they are leaned
  // on from: `n` north, `u` south, `[` west, `]` east.
  registerLegend('dungeonAbyss', { 'n': 'dSlotN', 'u': 'dSlotS', '[': 'dSlotW', ']': 'dSlotE' }, 'dungeonAbyss');
  // THE KEEP'S SHAFTS (S189): `5` is a 1F shaft, a hole at LOW and flooded
  // above (`dShaftAbyss`); a digit because it is a tide tile, and the outdoor
  // `channel` no room of the Keep places.
  // `8` (S190) is a 2F shaft, a hole at LOW and MID and flooded only at HIGH
  // (`dShaftAbyssHigh`); the shared `tideRock`, which no room of the Keep places.
  registerLegend('dungeonAbyss', { '5': 'dShaftAbyss', '8': 'dShaftAbyssHigh' }, 'dungeonAbyss');
  // THE HOLD (S189), the Keep's floor beneath: the Sword & Shield Maze's ice
  // half. Its own floor, wall, block and pot; `i` is the ice, `,` the dark
  // ring that marks the cell under a shaft, `O` its own hole.
  theme('dungeonAbyssIce', 'dFloorAbyssIce', 'dFloorAbyssIceAlt', 'dWallAbyssIce', 'dWallAbyssIceX', 'dBlockAbyssIce', 'dUrnAbyssIce');
  registerLegend('dungeonAbyssIce', { 'i': 'dIceAbyss', 'O': 'dHoleAbyssIce' }, 'dungeonAbyssIce');
  // The Hold's own tide digits (S209): `1` and `2` are ice when dry, `0` and
  // `4` its own hole when open, `9` the magenta stopper the sea covers at HIGH.
  // `3` (shallow, deep, deep) is the shared well: it is water at every sea.
  registerLegend('dungeonAbyssIce', {
    '0': 'dSumpIce', '1': 'dSluiceIce', '2': 'dBasinIce', '4': 'dDrainIce', '9': 'dDrownIce',
  }, 'dungeonAbyssIce');
  // Each main dungeon's own stairs (S164), as the Palace's: `/` goes down
  // (or back along the same floor), `S` goes up. `S` is the shared legend's
  // `riptideS`, which no main dungeon room places.
  for (const T of ['Grotto', 'Coral', 'Bog', 'Cistern', 'Wood', 'Abyss', 'AbyssIce']) {
    registerLegend('dungeon' + T, { '/': 'dStairsDown' + T, 'S': 'dStairsUp' + T }, 'dungeon' + T);
  }
  // Each dungeon's own hole (S236): a pit `O`, and the sump `0` and drain `4`
  // that are that hole at LOW, in the dungeon's own $f3-$f7 rather than the
  // shared hand-drawn navy `dPit`. The Cistern, the Hold and the optional
  // Eyrie and Palace already name theirs.
  registerLegend('dungeonGrotto', { '0': 'dSumpGrotto', '4': 'dDrainGrotto' }, 'dungeonGrotto');
  registerLegend('dungeonBog', { 'O': 'dPitBog', '0': 'dSumpBog' }, 'dungeonBog');
  for (const T of ['Coral', 'Wood', 'Abyss', 'Salt']) {
    registerLegend('dungeon' + T, { 'O': 'dPit' + T, '0': 'dSump' + T, '4': 'dDrain' + T }, 'dungeon' + T);
  }
  // Their one-way ledges (S237): the wall ring's own runs, as the Sanctum's
  // (S181; see `dLedgeBogS`), not the shared grey outdoor lip.
  for (const T of ['Coral', 'Wood', 'Abyss']) {
    registerLegend('dungeon' + T, { '_': 'dLedge' + T + 'S', '>': 'dLedge' + T + 'E', '<': 'dLedge' + T + 'W', '"': 'dLedge' + T + 'N' }, 'dungeon' + T);
  }

  // ---- cave / interior ---------------------------------------------------
  // A SIDE-VIEW PASSAGE (S241, docs/briefs/SIDE-VIEW.md), the Bogwater
  // Sanctum's, in the Poison Moth's Lair's own side-view colours. The digits
  // are the waterline, tide tiles as everywhere: 0 the LOW line, 1 between
  // LOW and MID, 2 the MID line, 3 between MID and HIGH, 4 the HIGH line;
  // 5-9 the same five for a ladder.
  registerLegend('sideBog', {
    ' ': 'svBogAir', '.': 'svBogAir', '#': 'svBogBrick', ']': 'svBogBrickEnd',
    '=': 'svBogPlatform', '_': 'svBogLedge', '>': 'svBogLedgeEnd',
    '[': 'svBogWallW', '|': 'svBogWallE', '^': 'svBogCeiling', 'v': 'svBogCeilingLip',
    'r': 'svBogRock', 'b': 'svBogBed', 'H': 'svBogLadder', 'T': 'svBogLadderTop',
    'U': 'svBogLadderOut', '~': 'svBogWater', 's': 'svBogSurface', 'k': 'svBogWeed',
    'x': 'svBogSpike',
    '0': 'svBog0', '1': 'svBog1', '2': 'svBog2', '3': 'svBog3', '4': 'svBog4',
    '5': 'svBogL0', '6': 'svBogL1', '7': 'svBogL2', '8': 'svBogL3', '9': 'svBogL4',
  });

  // The Cliffside Cistern's (S243), in the Dancing Dragon Dungeon's side-view
  // colours, the same pieces and digits, and its wall lamp in c d e / f g h /
  // i j l.
  registerLegend('sideCis', {
    ' ': 'svCisAir', '.': 'svCisAir', '#': 'svCisBrick', ']': 'svCisBrickEnd',
    '=': 'svCisPlatform', '_': 'svCisLedge', '>': 'svCisLedgeEnd',
    '[': 'svCisWallW', '|': 'svCisWallE', '^': 'svCisCeiling', 'v': 'svCisCeilingLip',
    'r': 'svCisRock', 'b': 'svCisBed', 'H': 'svCisLadder', 'T': 'svCisLadderTop',
    'U': 'svCisLadderOut', '~': 'svCisWater', 's': 'svCisSurface', 'k': 'svCisWeed',
    'x': 'svCisSpike',
    'c': 'svCisLamp0', 'd': 'svCisLamp1', 'e': 'svCisLamp2', 'f': 'svCisLamp3', 'g': 'svCisLamp4',
    'h': 'svCisLamp5', 'i': 'svCisLamp6', 'j': 'svCisLamp7', 'l': 'svCisLamp8',
    '0': 'svCis0', '1': 'svCis1', '2': 'svCis2', '3': 'svCis3', '4': 'svCis4',
    '5': 'svCisL0', '6': 'svCisL1', '7': 'svCisL2', '8': 'svCisL3', '9': 'svCisL4',
  });

  registerLegend('cave', {
    ' ': 'void',
    // Seasons' own caves (S216): tileset $31, the `cv*` kit (tiles-core.js
    // cave()). The way out, `C`, is set in the south wall.
    '.': 'cvFloor', 'g': 'cvFloorB', '#': 'cvWall', '%': 'cvWall',
    '~': 'waterS', '=': 'waterD', 'O': 'dPit', 'p': 'cvPot', 'o': 'cvRock',
    '/': 'cvStairsDown', 'C': 'cvDoor', 'N': 'cvDoorN', 'U': 'cvStairsUp', 'q': 'cvPost', '_': 'ledgeRockDk',
    '"': 'ledgeRockDkN', '>': 'ledgeRockDkE', '<': 'ledgeRockDkW',
    '1': 'sandbar', '2': 'tidePool', '3': 'shoal', '4': 'seafloor',
    '5': 'channel', '8': 'tideRock', '9': 'drownWall',
    '$': 'seaDrain',  // a sinkhole at LOW, wadeable at MID, deep at HIGH (S248, the Root Cellar)
    // Drift-tangle: burns, and burns only. See tiles-core.js.
    'T': 'driftTangleDk',
    // The Palace Porch's hatch down to the Sunken Palace (S161).
    'H': 'palaceSeal',
  });

  // The Maku Tree's grove: one extracted Seasons screen, placed whole.
  registerLegend('makuGrove', { 'M': 'block:makuGrove' });
  // Farore's room, Oracle of Seasons' own (S168): see tiles-core.js `fr*`.
  registerLegend('faroreRoom', {
    'A': 'frRingTL', 'N': 'frRingN', 'B': 'frRingTR', 'W': 'frRingW', 'E': 'frRingE',
    'C': 'frRingBL', 'S': 'frRingS', 'D': 'frRingBR', '[': 'frJambSW', 'o': 'frDoor', ']': 'frJambSE',
    '.': 'frFloor', 'c': 'frCarpet', 'r': 'frRug', 'P': 'frPillarT', 'p': 'frPillarB',
    '(': 'frDeskW', '=': 'frDesk', ')': 'frDeskE',
  });
  // Seasons' houses (S215): see tiles-core.js `house()`.
  registerLegend('houseWood', {
    'A': 'hwTL', 'N': 'hwN', 'B': 'hwTR', 'W': 'hwW', 'E': 'hwE', 'C': 'hwBL', 'S': 'hwS', 'D': 'hwBR',
    '[': 'hwDoorW', ']': 'hwDoorE', 'k': 'hwClock',
    '.': 'hwFloor', 'r': 'hwRug', 'i': 'hwRugEdge', ',': 'hwBack', '=': 'hwCounter',
    'b': 'hwBedT', 'd': 'hwBedB', 'w': 'hwWardT', 'v': 'hwWardB', 'h': 'hwShelfT', 'j': 'hwShelfB',
    '(': 'hwTableW', ')': 'hwTableE', 's': 'hwStool', 'p': 'hwSeat', 'c': 'hwChair', 'x': 'hwBox', 'o': 'hwPot',
    'g': 'hwJar', 'm': 'hwCabinet', 'q': 'hwCrate', 't': 'hwCupboard', 'y': 'hwMat',
    'f': 'hwHearthT', 'F': 'hwHearthTM', 'l': 'hwHearthB', 'L': 'hwHearthBM',
    'u': 'hwStairsUp', 'n': 'hwStairsDown',
  });
  registerLegend('house', {
    ' ': 'void',
    '.': 'dFloor', '#': 'dWall', 'p': 'pot', '/': 'dStairs',
    'o': 'dDoorOpen', 'D': 'dDoorClosed',
  });
}
