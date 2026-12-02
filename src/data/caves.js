// Small standalone maps: caves, grottos, house interiors.
// Each is a one-room (or few-room) map warped into from the overworld.
//
// Every cave is drawn in Seasons' own cave set (S216, legend `cave`): spiked
// rock round a speckled floor, the way out (`C`) set in the south wall below
// where the overworld's warp stands Link, as Seasons' $36 is.

import { registerMap } from '../world/maps.js';

export function installCaves() {
  registerMap({
    id: 'cave1',
    kind: 'cave',
    name: 'Bluff Grotto',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#........#',
          '#..o..o..#',
          '#........#',
          '#..p..p..#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { rupees: 30 }],
          // BOTH of these landed on 7,2 from opposite branches, and both stay.
          //
          // The sword keeps the tile. It is not the senior claim by date, it is
          // the senior claim by geography: the readable at 6,3 below is the
          // sword's own inscription — "Come back with four Essences, and this blade is
          // yours" — and a signpost has to stand next to the thing it is about.
          // Move the sword and the bluff is lecturing an empty tile.
          //
          // The Piece of Heart moves to 2,2, which is 7,2 reflected through the
          // room's centre line. This grotto is drawn symmetrically (rubble at 3
          // and 6, pots at 3 and 6), so the mirror tile is the one placement
          // that does not read as the second prize being squeezed in beside the
          // first: you come up the middle from the warp and the room offers one
          // to each hand.
          //
          // NOTHING IS REPINNED IN check-hearts.mjs, deliberately. That tool
          // pins the piece COUNT (24 -> cap 15), the divide-by-four, and the
          // per-map split of two to a dungeon. A piece that moves from one tile
          // of the Bluff Grotto to another tile of the Bluff Grotto changes no
          // count, no map and no split — it is still the caves' piece. Editing a
          // pin here would have been changing a number so a number agreed.
          ['pickup', 2, 2, { kind: 'heartPiece' }],
          // THE NOBLE SWORD. docs/GAME-PLAN.md has named its home — a secret
          // cave, four Essences — since the plan was written, and nothing ever
          // placed it: the level-2 sword existed as a damage tier, three HUD
          // icons and a swing sound with no chest in the world that granted it.
          //
          // It is a chest rather than a giver because a sword in a grotto is a
          // sword in a grotto, and it refuses rather than hides because a
          // player who finds this room at two Essences should learn that it is
          // worth the walk back.
          ['chest', 7, 2, {
            big: true, item: 'sword', level: 2, needEssences: 4,
            needText: 'The blade won\'t come out of the stone! Carved below it: "Four Essences."',
          }],
        ],
        readable: [[6, 3, 'Cut into the bluff: "Come back with four Essences, and this blade is yours."']],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 3, ry: 7, px: 48, py: 48, dir: 'down' } }],
      },
    },
  });

  // THE SHIPWRIGHT'S HOLLOW (S158), under the bluff at Gull Sands: the first
  // blade, and the first thing the game teaches — a block is pushed by
  // walking into it. Seasons' Hero's Cave opens the same way. One wall across
  // the room with a single gap, and a block just behind the gap; lean on it
  // and it slides back one tile (a block moves once, as Seasons' do), which
  // opens the back room, where the chest is.
  registerMap({
    id: 'caveShipwright',
    kind: 'cave',
    name: "Shipwright's Hollow",
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '#p......p#',
          '#........#',
          '####.#####',
          '#........#',
          '#o......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['block', 4, 2],
          ['chest', 6, 1, { big: true, item: 'sword', level: 1 }],
        ],
        readable: [[6, 3, 'Cut into the wall: "Lean on it."']],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 6, ry: 9, px: 64, py: 40, dir: 'down' } }],
      },
    },
  });

  registerMap({
    id: 'cave2',
    kind: 'cave',
    name: 'Reef Hollow',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '#.....#..#',
          '#.4444#TT#',
          '#.4444..o#',
          '#.4444...#',
          '#.222....#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['pickup', 3, 3, { kind: 'rupee20' }],
          // THE KILNSHELL, and the niche that shows what it is for.
          //
          // The chest sits in the open; the rupees behind the drift-tangle do
          // not. Tangle is the one obstacle a blade does nothing to, so the
          // niche is the item's movement verb stated in one screen: the sea
          // lights the shell in the seafloor patch two tiles away, you carry
          // it burning, and the weed goes. Nothing else in the room needs it,
          // which is the point of putting it HERE — the verb is taught where
          // failing to work it out costs twenty rupees, not a dungeon.
          ['chest', 7, 5, { big: true, item: 'kilnshell', level: 1 }],
          ['pickup', 7, 1, { kind: 'rupee20' }],
          // Deeper into the seafloor patch than the rupee, and the room already
          // explains itself: `4` is seafloor, walkable at LOW and nowhere else,
          // so the wall carving IS the puzzle. No flag, no gate, no checker
          // clause — just a tide the player has to be holding when they walk in.
          ['pickup', 2, 2, { kind: 'heartPiece' }],
        ],
        readable: [
          [8, 3, 'Scratched into the rock: "At LOW tide, walk where the fish used to swim."'],
          // The tide pool at 2..4,5 is the shell's classroom: dry at LOW to set
          // it down on, shallow at MID to light it, and deep at HIGH to lose it
          // in. All three states of one tile, which is the item in miniature.
          [1, 5, 'Older, and lower down: "A splash of sea lights the lime shell. Too much puts it out."'],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 9, ry: 7, px: 64, py: 64, dir: 'down' } }],
      },
    },
  });

  // The two rooms the six-dungeon consolidation left behind.
  //
  // `docs/EXECUTION-PLAN.md` plans six dungeons and the data carried eight: the
  // Salt Pan Vault and the Reef Palace were pre-P8 dungeons whose items the
  // roster gives to other places. Their best rooms folded into the Abyssal Keep
  // — the Keep's Three Heights is the Vault's tide-vocabulary room and its
  // Tideshade Hall is the Palace's phased fight — and the two mouths on the
  // overworld stayed where they were, because a region with a sealed door on it
  // is a place and a region with a door to nowhere is a bug.
  //
  // Each one keeps the thing its dungeon used to hand over, so nothing in
  // docs/ITEMS.md lost its home in the fold.
  registerMap({
    id: 'cave3',
    kind: 'cave',
    name: 'Salt Pan Vault',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '#....../.#',
          '#.2222...#',
          '#.2222.o.#',
          '#.2222...#',
          '#........#',
          '#........#',
          '#####C####',
        ],
        entities: [
          // The Bottled Tide's CASE. The bottle forces one tide step in a room
          // carrying `noTide`, so what the case buys is the right to argue with
          // a boss arena — and a salt pan that has been drinking the sea for a
          // thousand years is where a swallow of it would be kept.
          ['chest', 4, 3, { big: true, item: 'bottle', level: 1 }],
        ],
        readable: [[7, 3, 'Salt-etched: "A bottle of the sea, kept where the sea can\'t reach it."']],
        warps: [
          { x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 9, ry: 1, px: 48, py: 48, dir: 'down' } },
          // THE LOWER VAULT (S160), an optional dungeon: the Kilnshell's.
          // See src/data/dungeons-optional.js.
          { x: 7, y: 1, to: { map: 'vault', floor: 0, rx: 1, ry: 2, px: 112, py: 128, dir: 'up' } },
        ],
      },
    },
  });

  registerMap({
    id: 'cave4',
    kind: 'cave',
    name: 'Palace Porch',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '#..q..q..#',
          '#.5555...#',
          '#.5555.p.#',
          '#.5555.H.#',
          '#..q..q..#',
          '#........#',
          '#####C####',
        ],
        entities: [
          // Its Piece of Heart moved to the Wind Shelf's sea cave (S155, side
          // content); a rupee keeps the spot.
          ['pickup', 4, 1, { kind: 'rupee20' }],
          // A business scrub (S256): a Bottled Tide by the salt pans that
          // keep its case, cheaper than the shop's. (The Palace below has no
          // sealed sea; a bottle is for the dungeons' boss rooms and the
          // rooms that pin the tide.)
          ['scrub', 8, 6, { sells: 'bottle', count: 1, price: 30, ask: 'scrubTideAsk', need: 'scrubTideNeed',
            decline: 'scrubDecline', poor: 'scrubPoor', full: 'scrubFull', thanks: 'scrubThanks' }],
        ],
        readable: [[7, 2, 'A palace notice, half finished: "The rest of the palace is underwater. Don\'t go looking!"']],
        warps: [
          { x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 15, ry: 1, px: 64, py: 32, dir: 'down' } },
          // THE SUNKEN PALACE (S161), an optional dungeon, under a hatch the
          // Bell's Clapper unbolts. See src/data/dungeons-optional.js.
          { x: 7, y: 4, to: { map: 'palace', floor: 1, rx: 1, ry: 2, px: 112, py: 144, dir: 'up' } },
        ],
      },
    },
  });
  // THE HOLLOW DEN (S155 side content): behind the cracked wall in Bluff
  // Hollow, opened with a bomb. Its Piece of Heart is the one that used to lie
  // in the open on the Palace Wall — moved, not added, so the heart count is
  // unchanged (check-hearts.mjs).
  registerMap({
    id: 'cave5',
    kind: 'cave',
    name: 'Hollow Den',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#.o....o.#',
          '#........#',
          '#..p..p..#',
          '#........#',
          '#........#',
          '#####C####',
        ],
        entities: [
          // Its Piece of Heart moved to the Root Cellar (cave19, S248); a
          // rupee keeps the bomb worth carrying.
          ['pickup', 4, 2, { kind: 'rupee100' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 3, ry: 6, px: 64, py: 32, dir: 'down' } }],
      },
    },
  });
  // THE SLACKWATER CAVE (S155 side content): in the cliff over the Wind
  // Shelf's channel, and its mouth is only above the sea at LOW. The tide is
  // held inside (`noTide`), so the sea cannot be raised behind the player and
  // the way out is always the way in. Its Piece of Heart is the one that lay
  // in the Palace cave — moved, not added (check-hearts.mjs).
  registerMap({
    id: 'cave6',
    kind: 'cave',
    name: 'Slackwater Cave',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        noTide: true,
        map: [
          '##########',
          '##########',
          '#..2222..#',
          '#..2222..#',
          '#o.......#',
          '#.......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['pickup', 4, 4, { kind: 'heartPiece' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 1, ry: 2, px: 48, py: 32, dir: 'down' } }],
      },
    },
  });
  // THE DROWNED WOOD'S TWO SECRETS (S191). The Oakroot Hollow is behind a
  // crack in the dark bluff on Hollow Oaks (0,6,3), opened by a bomb; the
  // Stump Cellar is under the islet in Stump Pool (0,7,5), whose mouth is
  // only above the water at LOW and is walked to along the sandbar. The
  // cellar holds its tide like the Slackwater Cave, so the way out is always
  // the way in.
  registerMap({
    id: 'cave7',
    kind: 'cave',
    name: 'Oakroot Hollow',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#o......o#',
          '#..p..p..#',
          '#........#',
          '#.o......#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 2, { charm: 'quartermaster' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 6, ry: 3, px: 80, py: 32, dir: 'down' } }],
      },
    },
  });
  registerMap({
    id: 'cave8',
    kind: 'cave',
    name: 'Stump Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        noTide: true,
        map: [
          '##########',
          '##########',
          '#.22..22.#',
          '#.22..22.#',
          '#........#',
          '#o......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { rupees: 50 }],
          // A business scrub (S256) under the bush at the back: the only
          // place in the world that sells Reefseeds, a short walk from the
          // Drowned Wood Shrine that teaches them.
          ['scrub', 5, 2, { sells: 'seeds', count: 10, price: 20, ask: 'scrubSeedsAsk', need: 'scrubSeedsNeed',
            decline: 'scrubDecline', poor: 'scrubPoor', full: 'scrubFull', thanks: 'scrubThanks' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 7, ry: 5, px: 80, py: 64, dir: 'down' } }],
      },
    },
  });
  // THE SALT PANS' SECRET (S191): behind a crack in the marble terrace on
  // Brine Steps (0,8,1), opened by a bomb.
  registerMap({
    id: 'cave9',
    kind: 'cave',
    name: 'Brine Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#..o..o..#',
          '#........#',
          '#.p....p.#',
          '#........#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'dryKindling' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 8, ry: 1, px: 96, py: 32, dir: 'down' } }],
      },
    },
  });
  // THE REEF APPROACH'S SECRET (S192): behind a crack in the south cliff of
  // Palm Bank (0,13,3), opened by a bomb. A sea cave half full of the reef.
  registerMap({
    id: 'cave10',
    kind: 'cave',
    name: 'Spray Grotto',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '########N#',
          '#.555555.#',
          '#.55..55.#',
          '#.55..55.#',
          '#........#',
          '#........#',
          '##########',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'brineSkin' }],
        ],
        warps: [{ x: 8, y: 1, to: { map: 'overworld', floor: 0, rx: 13, ry: 3, px: 64, py: 80, dir: 'up' } }],
      },
    },
  });
  // THE CORAL REEF'S SECRET (S192): behind a crack in the pink cliff on
  // Pink Shallows (0,14,4), opened by a bomb. A chandler's old store.
  registerMap({
    id: 'cave11',
    kind: 'cave',
    name: "Chandler's Hold",
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#o.q..q.o#',
          '#........#',
          '#.p....p.#',
          '#o......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'chandlersEye' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 14, ry: 4, px: 64, py: 32, dir: 'down' } }],
      },
    },
  });
  // THE DUNES' SECRET (S192): a stair under one of the rocks on Dune Crest
  // (0,14,6), found by lifting it, as Seasons hides its stairs.
  registerMap({
    id: 'cave12',
    kind: 'cave',
    name: 'Sandglass Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#.o....o.#',
          '#........#',
          '#.q....q.#',
          '#........#',
          '#....U...#',
          '##########',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'beachcomber' }],
        ],
        warps: [{ x: 5, y: 6, to: { map: 'overworld', floor: 0, rx: 14, ry: 6, px: 112, py: 96, dir: 'down' } }],
      },
    },
  });
  // THE FAR SHORE'S SECRET (S192): a stair under one of the bushes on Pale
  // Strand (0,14,9). Cut it and the stair is there for good.
  registerMap({
    id: 'cave13',
    kind: 'cave',
    name: 'Driftwood Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#o......o#',
          '#..p..p..#',
          '#........#',
          '#.o....o.#',
          '#....U...#',
          '##########',
        ],
        entities: [
          ['chest', 4, 3, { rupees: 100 }],
          // A business scrub (S256): bombs on the far shore, ten for less
          // than the shop asks, for whoever finds the stair under the bush.
          ['scrub', 7, 2, { sells: 'bombs', count: 10, price: 30, ask: 'scrubBombsAsk', need: 'scrubBombsNeed',
            decline: 'scrubDecline', poor: 'scrubPoor', full: 'scrubFull', thanks: 'scrubThanks' }],
        ],
        warps: [{ x: 5, y: 6, to: { map: 'overworld', floor: 0, rx: 14, ry: 9, px: 64, py: 48, dir: 'down' } }],
      },
    },
  });
  // THE SOUTH SHORE'S SECRET (S192): a sea rock off Shell Bank (0,7,9) whose
  // mouth is only above water at LOW, walked to over the seafloor.
  registerMap({
    id: 'cave14',
    kind: 'cave',
    name: 'Netmender\'s Rock',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        noTide: true,
        map: [
          '##########',
          '##########',
          '#.q....q.#',
          '#..2..2..#',
          '#........#',
          '#o......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'fishermansRegret' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 7, ry: 9, px: 112, py: 96, dir: 'down' } }],
      },
    },
  });
  // THE WEST REEF'S SECRET (S193): behind a crack in the foot of the reef
  // cliff on Reef Foot (0,11,3), opened by a bomb. Where the reef's
  // potters stacked what the tide brought in.
  registerMap({
    id: 'cave15',
    kind: 'cave',
    name: 'Pot Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '#####N####',
          '#p.p..p.p#',
          '#........#',
          '#.o....o.#',
          '#........#',
          '#........#',
          '##########',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'potHauler' }],
        ],
        warps: [{ x: 5, y: 1, to: { map: 'overworld', floor: 0, rx: 11, ry: 3, px: 96, py: 80, dir: 'up' } }],
      },
    },
  });
  // THE CLIFFS' SECRET (S195): behind a crack in the cliff on Kell Spur
  // (0,3,5), opened by a bomb. A quarryman lives in the hole he blasted, and
  // hands over a bag that holds twice the bombs.
  registerMap({
    id: 'cave17',
    kind: 'cave',
    name: 'Quarry Hollow',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        map: [
          '##########',
          '##########',
          '#o......o#',
          '#........#',
          '#.o......#',
          '#.......o#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['giver', 4, 3, {
            sprite: 'npc_salter_d', frames: { down: ['npc_salter_d'], up: ['npc_salter_u'], side: ['npc_salter_s'] },
            dialogue: 'quarryman', after: 'quarrymanAfter', flag: 'gotBombBag', pickup: 'bombBag',
          }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 3, ry: 5, px: 112, py: 32, dir: 'down' } }],
      },
    },
  });
  // THE EAST REEF'S SECRET (S193): a sea rock off Outer Reef (0,16,2) whose
  // mouth is only out of the water at LOW, walked to over the seafloor. The
  // conch is not heard inside, so the way out is still dry.
  registerMap({
    id: 'cave16',
    kind: 'cave',
    name: 'Lantern Rock',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        noTide: true,
        map: [
          '##########',
          '##########',
          '#.2....2.#',
          '#........#',
          '#q......q#',
          '#..2..2..#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 4, 3, { charm: 'drownedLantern' }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 16, ry: 2, px: 112, py: 80, dir: 'down' } }],
      },
    },
  });
  // THE LIGHTHOUSE COVE (S200): the cave the lit lamp shows in the cliff of
  // Sunless Flat (0,0,1), the dark lighthouse quest's prize. Its mouth is a
  // story gate (`cliffAbyssCove`), so the room is only reachable once the
  // keeper's lamp burns.
  registerMap({
    id: 'cave18',
    kind: 'cave',
    name: "Lightkeeper's Cove",
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        noTide: true,
        map: [
          '##########',
          '##########',
          '#........#',
          '#.o....o.#',
          '#........#',
          '#..p..p..#',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['chest', 3, 3, { charm: 'lamplighter' }],
          ['chest', 6, 3, { rupees: 100 }],
        ],
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 0, ry: 1, px: 128, py: 16, dir: 'down' } }],
      },
    },
  });
  // THE ROOT CELLAR (S248): a bomb-cracked bluff in the Drowned Wood's Rootwater
  // (0,8,4). One block waits at the west end of a walled channel (one gap in its roof, to get back behind the block) with a
  // seafloor patch (`4`, walkable at LOW only) and then a sinkhole (`$`, a pit
  // at LOW, wadeable at MID) in its way. Push it over the seafloor and past at
  // LOW, sound the conch, push it over the sinkhole at MID onto the plate. The
  // Piece of Heart is the one that lay in the Hollow Den, moved, not added
  // (check-hearts.mjs). tools/check-blocks.mjs searches it in the engine.
  registerMap({
    id: 'cave19',
    kind: 'cave',
    name: 'Root Cellar',
    w: 1, h: 1, floors: 1,
    legend: 'cave',
    music: 'cave',
    scroll: false,
    rooms: {
      '0,0,0': {
        name: 'Root Cellar',
        map: [
          '##########',
          '##########',
          '#........#',
          '#.##.#####',
          '#..4..$..#',
          '#.#####.##',
          '#........#',
          '#####C####',
        ],
        entities: [
          ['switch', 8, 4],
          ['block', 2, 4, { once: false }],
        ],
        readable: [[3, 1, 'Root-scratched: "Over the seafloor at LOW, over the sinkhole at MID!"']],
        blockRoom: { pockets: [[8, 4]], seas: [0, 1], door: [5, 6] },
        puzzle: {
          switches: 'all',
          blocks: [[8, 4]],
          flag: 'cave19_cellar',
          reward: {
            spawn: [['pickup', 6, 2, { kind: 'heartPiece' }]],
          },
        },
        warps: [{ x: 5, y: 7, to: { map: 'overworld', floor: 0, rx: 8, ry: 4, px: 48, py: 64, dir: 'down' } }],
      },
    },
  });
}
