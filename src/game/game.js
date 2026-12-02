// Game: owns the mode stack, the current map/room, the entity list, and every
// callback the player and world objects reach for.
//
// ROOM SCRIPTING
//   A room definition may carry either a declarative `puzzle` block or an
//   imperative `script`, or both:
//
//     puzzle: {
//       switches: 'all',                  // 'all' | count
//       torches: 'all',
//       enemies: true,                    // clear every enemy
//       tide: 2,                          // tide must be at this level
//       reward: {
//         openDoors: [[4, 0]],            // tiles to switch to their open form
//         tiles: [[3, 4, 'dFloor']],      // arbitrary tile swaps
//         spawn: [['chest', 5, 3, { item: 'feather' }]],
//         say: 'A door opens somewhere...',
//         flag: 'd1_bridge',              // persists the solve
//       },
//     },
//     script: {
//       onEnter(game, room) {},
//       onEvent(game, name, data) {},     // 'switch' | 'torch' | 'block' | 'cleared'
//                                         // 'tide' | 'valve' | 'puzzle'
//     }

import {
  Screen, SCREEN_W, SCREEN_H, HUD_H, VIEW_W, VIEW_H, TILE, offscreen, paletteFade,
} from '../core/screen.js';
import { Input } from '../core/input.js';
import { arriveSideView } from './sideview.js';
import { audio } from '../core/audio.js';
import { tiles as tileSheet, sprites } from '../gfx/art.js';
import { TINTS } from '../gfx/palettes.js';
import { drawText, textWidth } from '../gfx/font.js';
import { drawScreen, screenImage } from '../gfx/screens.js';
import { F, transformFor, getTileDef, resolveTile } from '../world/tileset.js';
import { getMap, getRoom, hasRoom, resetRooms, MAPS, cellBeneath, cellPixels } from '../world/maps.js';
import { Tide, TIDE_COUNT } from './tide.js';
import { Player } from './player.js';
import { spawnEntity, ENTITY_TYPES, Entity, findSafeTile, moveEntity, canOccupy, DIR_VEC } from './entity.js';
import { spawnEffectAt, Explosion, EFFECTS } from './effects.js';
import { Pickup, PICKUPS, CAPACITY_FOR, rollDropTable, PushBlock, Torch, FloorSwitch, Chest, ColourCube, cubeSpots, IceBlock } from './objects.js';
import { CUBE_TOP } from '../data/sprites-cube.js';
import { ThrownObject, ITEMS, itemName, itemIcon, REEFSEED_PLANT_BLOCK } from './items.js';
import { spawnRecordedChunks, chunkAtHome } from './chunk.js';
import {
  newProgress, saveSlot, loadSlot, giveItem, addRupees, addKey, useKey, keyCount,
  itemLevel, hasItem, HEART_UNITS, addBombs, addReefseeds, addBottles, setFlag, flag,
  OVERWORLD_RESPAWN_DISTANCE, reefseedBase,
} from './progress.js';
import { drawHud, drawAreaBanner } from './hud.js';
import { Dialogue, drawBox, drawPanel, getText } from './dialogue.js';
import { Menu, invalidateWorldMap } from './menu.js';
import { Camera } from './camera.js';
import { TRADE_ITEMS, tradeName, tradeIcon } from '../data/trade.js';
import { ERRANDS } from '../data/errands.js';
import { keyByFlag, keyFor, migrateKeys } from '../data/keys.js';
import { Scrimshaw, CHARMS, giveCharm, ownedCharms, openCharmCases } from './scrimshaw.js';
import { Title } from './title.js';
import { Credits } from './credits.js';
import { runCutscene, CUTSCENES } from './cutscene.js';
import { Stream, seedGlobal, roomStream, noise1, rng as rngGlobal } from '../core/rng.js';
import { sp } from '../core/fixed.js';

// Seasons' wInformativeTextsShown bits (interactableTiles.s
// showInfoTextForTile @data): a hint told once a screen per bit.
/** A pad holding one direction and nothing else, nothing newly pressed or
 *  let go: Link walking himself into a boss's room (S232). */
function forcedPad(dir) {
  const held = { up: false, down: false, left: false, right: false, a: false, b: false, start: false, select: false };
  held[dir] = true;
  return {
    held, prev: { ...held },
    down: (b) => !!held[b], pressed: () => false, released: () => false, anyDir: () => true,
    takeExtra: () => null,
  };
}

const INFO_BOSS_DOOR = 0x02, INFO_KEY_DOOR = 0x04, INFO_CRACKED_BLOCK = 0x10, INFO_ROCK = 0x20;
import {
  ROOM_TRANSITION_FRAMES_H, ROOM_TRANSITION_FRAMES_V, ROOM_EXIT_MARGIN, FADE_RATE, BANNER_FRAMES,
  STAIRS_FADE, DOOR_FADE, MENU_FADE_OPEN,
  DOOR_REVEAL_BLANK, DOOR_REVEAL_STEPS, DOOR_REVEAL_STEP_PX, DOOR_REVEAL_FROM, CHEST_ITEM_RISE, CHEST_TEXT_DELAY, CHEST_ITEM_DELAY,
  SHAKE_OFFSETS,
  HITSTOP_HIT_FRAMES, HITSTOP_HURT_FRAMES, HITSTOP_BOSS_DEATH_FRAMES,
  LOW_HEART_DIVISOR, LOW_HEART_EVERY,
  BOSS_MUSIC_RESUME_FRAMES, BOSS_ENTRY_WALK_FRAMES, ITEM_PRESENT_FRAMES, ITEM_HOLD_RISE, ITEM_HOLD_ONE_HAND_X, ESSENCE_FREEZE_FRAMES,
  DEATH_SPIN_STEP, DEATH_SPIN_LAPS, DEATH_COLLAPSE_FRAMES, DEATH_MUSIC_FADE_MASK, GAMEOVER_FADE_IN_FRAMES,
  GAMEOVER_PICK_FRAMES, THE_END_HOLD_FRAMES, CREDITS_FADE, ANCHOR_RADIUS_TILES, ANCHOR_SHAPE,
  DOORWAY_PULL_REACH_TILES, DOORWAY_PULL_SPEED, KEYHOLE_OPEN_FRAMES,
  DOOR_SLIDE_FRAMES, KEY_DOOR_HEIGHTS, BOSS_DOOR_OPEN_DELAY_FRAMES,
  LENS_FLICKER_L1, LENS_FLICKER_L2, COIN_SWAP_DELAY_FRAMES, BOTTLE_CAPACITY,
  CARVE_TIDE_TURNS, QUARTERMASTER_BONUS, CHANDLER_FACTOR, LANTERN_RADIUS,
  GULLS_TALLY_FACTOR, CARVE_PRICE, PICKUP_LIFE_FRAMES,
  WRECK_GLIMMER_PERIOD, SILT_GLINT_PERIOD, TWINKLE_HOLDS,
  COILBONE_INVULN_FRAMES,
  BRIDGE_PLANK_FRAMES, RUPEE_ROLL_FRAMES, HEART_FILL_FRAMES,
  LIFT_STRENGTH,
} from '../data/feel.js';

// The door reveal's blank field is the HUD's own parchment, as Seasons
// fills it with its status bar's cream (footage 3676-3681).
const REVEAL_BLANK = '#f0e0b0';

export class Game {
  constructor(screen, input) {
    this.screen = screen;
    this.ctx = screen.ctx;
    this.input = input;
    this.audio = audio;
    this.sprites = sprites;
    this.tiles = tileSheet;

    this.frame = 0;
    this.mode = 'title';
    // Set by main.js from ?seed= in the URL. A new game normally seeds itself
    // from the wall clock, which is right for play and wrong for any tool that
    // needs the same world twice — see tools/test.mjs.
    this.seedOverride = null;
    this.progress = newProgress();
    this.tide = new Tide(this);
    this.scrim = new Scrimshaw(this);
    this.dialogue = new Dialogue(this);
    this.menu = new Menu(this);
    this.title = new Title(this);
    this.player = null;
    this.entities = [];
    this.pendingAdd = [];
    this.map = null;
    this.room = null;
    this.mapId = null;
    this.boss = null;
    this.bossPayout = null;
    this.shakeTime = 0;
    this.hitstop = 0;
    this._enteringRoom = false;   // setRoom: the room's own tide pin is not a room event
    this.fadeAmount = 0; this.fadeDir = 0; this.fadeThen = null; this.fadeWhite = false;
    this.fadeTiming = null; this.fadeHold = 0;
    this.reveal = 0; this.revealNext = false;
    this.transition = null;
    this.entryWalk = 0; this.entryWalkDir = null;
    this.bannerText = null; this.bannerTime = 0;
    this.cutscene = null;
    this.slot = 0;
    this.lure = null;
    this.race = null;
    this.dive = null;
    this.linkPal = 'link';
    this.paused = false;
    this.debug = false;
    // null = use the feel.js constant. Debug-only overrides, see cycleAnchorRadius.
    this.anchorRadius = null;
    this.anchorShape = null;
    this.deathTime = 0;
    this.deathKnock = 0;
    this.tintKey = 'none';
    // Which window of the room is on screen. Clamps to 0 in a 1x1 room, which
    // is every room the game currently has; see camera.js.
    this.camera = new Camera();
    this.debugCam = false;
    // The OUTGOING SCREEN WINDOW during a scroll transition, not the outgoing
    // room: the camera offset is baked in when it is captured, so the slide is
    // one screen wide however large either room is.
    this.roomSnapshot = offscreen(VIEW_W, VIEW_H);
    // The per-room stream. Replaced on every room entry from the save seed and
    // the room's identity, so a room replays identically. Everything that
    // rolls during play reads this, never Math.random and never the global
    // stream. Before a room exists it runs on a fixed seed so the title screen
    // is reproducible too.
    this.rng = new Stream(1, 'preroom');
  }

  // ------------------------------------------------------------------ setup

  newGame(slot, name = 'LINK', seed) {
    this.slot = slot;
    const useSeed = seed != null ? seed : this.seedOverride;
    this.progress = useSeed != null ? newProgress(name, useSeed) : newProgress(name);
    seedGlobal(this.progress.seed);
    resetRooms();
    this.fallen = [];
    invalidateWorldMap();   // the map picture is built from Rooms, so it dies with them
    this.entities.length = 0;
    this.boss = null;
    this.bossPayout = null;
    this.race = null;
    this.dive = null;
    this.tide.clearOverrides();
    this.tide.level = this.progress.tide;
    this.tide.setToggle(this.progress.toggle | 0);
    const s = this.progress.pos;
    this.player = new Player(s.px, s.py);
    this.player.dir = s.dir;
    this.mode = 'play';
    this.enterMap(s.map, s.floor, s.rx, s.ry, s.px, s.py, s.dir, { instant: true });
    this.startCutscene('intro');
  }

  loadGame(slot) {
    const p = loadSlot(slot);
    if (!p) return false;
    this.slot = slot;
    this.progress = p;
    migrateKeys(p);
    seedGlobal(p.seed);
    resetRooms();
    this.fallen = [];
    invalidateWorldMap();   // the map picture is built from Rooms, so it dies with them
    this.entities.length = 0;
    this.boss = null;
    this.bossPayout = null;
    this.race = null;
    this.dive = null;
    // A placed anchor is run state, not save state: reloading returns it to
    // your pocket rather than restoring a frozen patch you cannot see the
    // reason for.
    this.tide.clearOverrides();
    // A LOADED GAME STARTS WHERE A DEATH WOULD (S256). Seasons' initializeGame
    // (code/bank1.s) puts Link at wDeathRespawnBuffer, the point his last
    // doorway or entrance set — a dungeon's mouth, a house's door — and never
    // where he stood when he saved; ours put him back on the very pixel. That
    // was the one way to make a file that cannot be played on: save inside a
    // pocket a one-way ledge drops into, or on a floor the sea has to be
    // somewhere else to leave, and every load came back to it. The sea comes
    // back as it stood at the point, as it does after a death (`respawn`).
    const s = p.respawn || p.pos;
    this.tide.level = (s === p.respawn && s.tide != null) ? s.tide : p.tide;
    this.tide.setToggle(p.toggle | 0);
    this.player = new Player(s.px, s.py);
    this.player.dir = s.dir || 'down';
    this.mode = 'play';
    // `keepRespawn`: see markRespawn. Loading a save is not walking into a
    // map, and the point a death sends you back to is part of what was saved.
    this.enterMap(s.map, s.floor, s.rx, s.ry, s.px, s.py, s.dir,
      { instant: true, keepRespawn: true });
    return true;
  }

  save() {
    const p = this.progress;
    p.tide = this.tide.level;
    if (this.player && this.room) {
      p.pos = {
        map: this.mapId, floor: this.room.floor, rx: this.room.rx, ry: this.room.ry,
        px: Math.round(this.player.x), py: Math.round(this.player.y), dir: this.player.dir,
      };
    }
    return saveSlot(this.slot, p);
  }

  // ------------------------------------------------------------- map / room

  enterMap(mapId, floor, rx, ry, px, py, dir, o = {}) {
    const m = getMap(mapId);
    if (!m) { console.error('[game] no such map', mapId); return; }
    const changedMap = this.mapId !== mapId;
    const fromMap = this.map, fromRoom = this.room;
    const fromAt = this.player ? [this.player.x, this.player.y] : [0, 0];
    this.map = m;
    this.mapId = mapId;
    this._warpLock = true;
    this.entryWalk = 0;
    this.setRoom(floor, rx, ry, { spawnEntities: true });
    if (this.player) {
      if (px != null) this.player.x = px;
      if (py != null) this.player.y = py;
      if (dir) this.player.dir = dir;
      this.player.z = 0; this.player.vz = 0; this.player.jumping = false;
      this.player.lastSafe.x = this.player.x; this.player.lastSafe.y = this.player.y;
      // Into a side-view passage (S242): on the ladder, climbing, and the
      // place the passage washes him back to.
      arriveSideView(this, this.player);
      this.player.reconcileWithTide(this);
    }
    this.markMinimap(fromMap, fromRoom, fromAt);
    // After the player is placed, never before: a room has no camera history to
    // deadzone against on the frame you arrive in it.
    this.camera.snap(this.room, this.player);
    // ...and after THAT, because the point a death sends you back to is a
    // position the player was actually standing in, reconciled with the sea.
    this.markRespawn(changedMap, o);
    if (changedMap || o.banner) {
      this.bannerText = m.kind === 'dungeon' ? m.name : (this.room && this.room.name) || m.name;
      this.bannerTime = BANNER_FRAMES;
    }
    if (!o.instant) this.fadeIn();
    this.updateMusic();
  }

  /**
   * WHERE THE DUNGEON MAP PUTS LINK WHILE HE IS IN A SIDE-VIEW PASSAGE (S246).
   * Seasons does not update the minimap position in a side-scrolling room
   * (bank1.s @setMinimapRoom returns for the side-view groups), so the map
   * opened in one shows him where he was last seen top-down: the room whose
   * stair he went down, on its floor (wMinimapDungeonFloor,
   * wMinimapDungeonMapPosition). A passage is not drawn on the map (S242), so
   * before this the marker stood on an empty square. Kept on `mapMark`: null
   * outside a passage; the room he came from going in; after a load inside
   * one, the room the passage's first way out leads to.
   */
  markMinimap(fromMap, fromRoom, fromAt) {
    const r = this.room;
    if (!r || !r.def.side) { this.mapMark = null; return; }
    if (fromRoom && fromMap === this.map && !fromRoom.def.side) {
      const [cw, ch] = cellPixels(this.map);
      this.mapMark = { mapId: this.mapId, floor: fromRoom.floor || 0,
        cell: [fromRoom.rx + Math.max(0, Math.floor(fromAt[0] / cw)), fromRoom.ry + Math.max(0, Math.floor(fromAt[1] / ch))] };
      return;
    }
    if (this.mapMark && this.mapMark.mapId === this.mapId) return;
    const to = (r.def.warps || []).map(w => w.to).find(t => t && t.map === this.mapId);
    if (!to) { this.mapMark = null; return; }
    const [cw, ch] = cellPixels(this.map);
    this.mapMark = { mapId: this.mapId, floor: to.floor || 0,
      cell: [to.rx + Math.floor((to.px || 0) / cw), to.ry + Math.floor((to.py || 0) / ch)] };
  }

  setRoom(floor, rx, ry, o = {}) {
    const r = getRoom(this.mapId, floor, rx, ry);
    if (!r) { console.warn('[game] missing room', this.mapId, floor, rx, ry); return; }
    // A STAKE THROWN THE ORDINARY WAY GOES WHEN YOU LEAVE THE ROOM (S186).
    // Rooms outlive a visit, so a coral pillar grown by hand used to stand
    // until the next load, and a stake grown in the wrong place could seal a
    // stake room for the rest of the session. A stake dropped from the Canopy
    // is written into the save (`plantFromAbove`) and `restoreRoomState`
    // puts it back on the way in.
    // A key door half slid open belongs to the room it is in; and Seasons
    // tells you a door is locked once per screen (wInformativeTextsShown).
    this.doorSlides = null;
    this._infoBits = 0;
    // A boss room's doors shut only while Link is in it (S233): the room
    // outlives the visit, so anything shut is opened again on the way out,
    // and it shuts again on the way back in if the boss is still there.
    this.releaseBossDoors();
    if (this.room && this.room !== r) { this.room.clearGrown(); this.room.mendCracks(); if (!this.room._puzzleDone) this.room.resetFloor(); }
    this.room = r;
    // The eye loop's count lives only while Link goes round it (S211): any
    // way into a room but the loop itself starts it over, a load included.
    this.eyePass = this._eyeLoop ? (this.eyePassNext | 0) : 0;
    this._eyeLoop = false;
    // A held bridge is up whenever its room is walked into (S211): the block
    // that held it is back where it started.
    if (r.def.bridgeRoom) {
      for (const [x, y] of r.def.bridgeRoom.planks) r.setTile(x, y, null);
      r._bridge = { laid: 0, t: BRIDGE_PLANK_FRAMES };
    }
    // The slate slots (S212) are as the save has them: a slate in every slot
    // the save says, and the dais open once all of them are.
    if (r.def.slateRoom) this.restoreSlates(r);
    // A freeze belongs to the hit that caused it and to the room it happened
    // in. Carrying one across a room change would spend it stalling a room the
    // player has only just walked into.
    this.hitstop = 0;
    // Rebuild the room's stream before anything in the room can roll: the room
    // script, the puzzle check and every entity spawned below all read it.
    this.rng = roomStream(this.progress.seed, this.mapId, r.key);
    r.visited = true;
    this.progress.secrets['seen:' + this.mapId + ':' + r.key] = true;
    // A room that pins the sea moves it on the way in, and that change used
    // to fire the tide room-event AT THE NEW ROOM WHILE THE OLD ROOM'S
    // ENTITIES WERE STILL LOADED: its script heard a tide turn nobody made,
    // and its puzzle was judged against a roster it does not have — an
    // enemies-clear puzzle read "no enemies" and paid out on the doorstep
    // (the Glass Cell's Piece of Heart, S138). The puzzle is checked below,
    // once the room's own entities exist; the entry itself is not an event.
    this._enteringRoom = true;
    this.tide.applyRoomRules(r);
    this._enteringRoom = false;
    // Barnacle Skin is "one free hit per room", so the shell regrows exactly
    // here and nowhere else. Doing it on tide change instead would make it a
    // charm about the conch, which is a different charm.
    if (this.player) this.player.barnacleUsed = false;
    this.applyTint(r.tint);
    if (o.spawnEntities !== false) this.spawnRoomEntities();
    this.respawnAnchor();
    this.restoreRoomState();
    this.applyStoryGates();
    this.checkPuzzle();
    if (r.def.script && r.def.script.onEnter) r.def.script.onEnter(this, r);
    this.camera.snap(r, this.player);
    this.updateMusic();
  }

  applyTint(name) {
    const key = name || 'none';
    if (this.tintKey === key) return;
    this.tintKey = key;
    const t = TINTS[key] || null;
    tileSheet.setTint(t, key);
    sprites.setTint(t, key);
    tileSheet.flush();
    sprites.flush();
    if (this.room) this.room.invalidate();
  }

  /** Wipe entities (except the player) and spawn the current room's list. */
  spawnRoomEntities() {
    // Mark what is being dropped as removed before dropping it. The player
    // holds direct references to some of its own projectiles (`player.dredge`
    // is the one that bit), and those guards read `.remove` to decide whether
    // the item is still in flight. Filtering the list without setting the flag
    // leaves a dangling reference that looks live forever — cast the line,
    // walk through a door, and you can never throw it again for the rest of the
    // run. Nothing validates that; it just quietly stops working.
    //
    // WHAT IS IN HIS HANDS COMES WITH HIM (S160), as it does in Seasons, where
    // a pot carried off the edge of a screen is still overhead on the next.
    // It used to be dropped from the list like everything else and left in
    // `player.carrying` as a reference to nothing — drawn nowhere, and thrown
    // into a room that did not hold it. The Salt Pan's lower vault is built on
    // carrying a lit Kilnshell from the one room dry enough to strike it.
    const held = this.player && this.player.carrying;
    for (const e of this.entities) if (e !== this.player && e !== held) e.remove = true;
    this.entities = this.entities.filter(e => e === this.player || e === held);
    this.boss = null;
    this.lure = null;
    this.dive = null;
    const room = this.room;
    if (!room) return;
    const list = room.def.entities || [];
    list.forEach((spec, i) => this.spawnSpec(room, spec, i));
    spawnRecordedChunks(this);
    this.spawnFallen();
    // Walked out inside a boss's smoke: the prize is here when he comes back.
    if (this.bossPayout) this.payBoss(this.bossPayout);
    this.flushPending();
  }

  /**
   * WHAT GOES DOWN A HOLE COMES OUT BELOW (S182, the Bogwater Sanctum). The
   * cartridge takes anything that lands on a hole — a thrown pot, or what
   * Link was holding when he fell, which he lets go of as the fall begins
   * (link.s linkState02 @substate0, linkCancelAllItemUsage -> dropLinkHeldItem)
   * — and it is gone. Ours keeps the one thing worth keeping: a Kilnshell
   * over a drop hole falls to the same place one floor down, still burning,
   * and is there when the player comes down after it. Anything else is lost
   * as in Seasons. Returns true when the object went down.
   */
  dropObjectThrough(obj) {
    const room = this.room;
    if (!room || !this.map || !obj || !obj.fallsThrough) return false;
    const tx = Math.floor(obj.cx / TILE), ty = Math.floor(obj.cy / TILE);
    if (!room.inBounds(tx, ty)) return false;
    // A drop hole (the Sanctum's, Link's too) or a Keep shaft (S189, chunks only).
    const here = room.tile(tx, ty, this.tide);
    if (!(here.flags & F.DROP) && !(here.shaft && obj.downTo)) return false;
    // An ice chunk (S189) keeps its own place in the save, so it is there on
    // every visit and after every load, not only on the next one. It finds the
    // cell beneath by place on the map (S190): a wide room upstairs stands
    // over more than one room.
    if (obj.downTo) {
      const c = cellBeneath(this.mapId, room, tx, ty);
      if (!c || (c.room.flagsAt(c.tx, c.ty, this.tide) & (F.SOLID | F.PIT | F.VOID))) return false;
      obj.downTo(this, c);
      obj.remove = true;
      return true;
    }
    const below = room.floor - 1;
    if (below < 0 || !this.map.roomDefs[`${below},${room.rx},${room.ry}`]) return false;
    const r = getRoom(this.mapId, below, room.rx, room.ry);
    if (!r || !r.inBounds(tx, ty) || (r.flagsAt(tx, ty, this.tide) & (F.SOLID | F.PIT | F.VOID))) return false;
    if (!this.fallen) this.fallen = [];
    this.fallen.push({ map: this.mapId, floor: below, rx: room.rx, ry: room.ry, tx, ty, spec: obj.fallSpec() });
    obj.remove = true;
    return true;
  }

  /**
   * A STAKE FROM ABOVE (S186, the Drowned Wood Shrine's Canopy). A Reefseed
   * that goes down a knot-hole comes down in the room directly beneath, one
   * floor down at the same room coordinates, and takes root on the same cell
   * — if a pillar could grow there by the rule `Reefseed.canPlant` keeps
   * (REEFSEED_PLANT_BLOCK at every sea, no warp, no pillar already, and
   * nothing placed there but a plate that takes a stake). It is REMEMBERED,
   * one per knot-hole: written into the save like an opened door, so it is
   * standing when the player walks in and after every load. A seed thrown
   * the ordinary way is not. Returns true when the stake took root.
   */
  plantFromAbove(tx, ty) {
    const room = this.room;
    if (!room || !this.map) return false;
    const below = room.floor - 1;
    const key = `${below},${room.rx},${room.ry}`;
    const def = below >= 0 && this.map.roomDefs[key];
    if (!def) return false;
    const r = getRoom(this.mapId, below, room.rx, room.ry);
    if (!r || !r.inBounds(tx, ty) || r.baseName(tx, ty) === 'coralPillar' || r.warpAt(tx, ty)) return false;
    for (let lv = 0; lv < TIDE_COUNT; lv++) if (r.flagsAt(tx, ty, lv) & REEFSEED_PLANT_BLOCK) return false;
    for (const e of def.entities || []) {
      if (e[1] !== tx || e[2] !== ty) continue;
      if (!(e[0] === 'switch' && e[3] && e[3].stake)) return false;
    }
    r.setTile(tx, ty, 'coralPillar');
    this.progress.doors[`${this.mapId}:${r.key}:${tx},${ty}`] = 'coralPillar';
    this.roomEvent('stake', { floor: below, tx, ty });
    return true;
  }

  /** Bring in whatever fell into this room from the floor above. */
  spawnFallen() {
    const room = this.room;
    if (!room || !this.fallen || !this.fallen.length) return;
    const here = (f) => f.map === this.mapId && f.floor === room.floor && f.rx === room.rx && f.ry === room.ry;
    for (const f of this.fallen.filter(here)) {
      const e = spawnEntity(this, f.spec.type, f.tx, f.ty, f.spec.opts);
      if (e && e.fallIn) e.fallIn(this);
    }
    this.fallen = this.fallen.filter(f => !here(f));
  }

  /**
   * Spawn now what the room holds back until `flagName` is set (S155): the
   * salvage dive's cargo appears when Dov asks for it, not on the next visit.
   */
  spawnFlagged(flagName) {
    const room = this.room;
    if (!room) return;
    (room.def.entities || []).forEach((spec, i) => {
      const opts = Array.isArray(spec) ? spec[3] : spec;
      if (opts && opts.needFlag === flagName) this.spawnSpec(room, spec, i);
    });
    this.flushPending();
  }

  /** One entry of a room's `entities`, as spawnRoomEntities spawns it. */
  spawnSpec(room, spec, i) {
    {
      const [type, tx, ty, opts] = Array.isArray(spec) ? spec : [spec.t, spec.x, spec.y, spec];
      const saveKey = `${this.mapId}:${room.key}:${i}`;
      const o = { ...(opts || {}), saveKey };
      // One-shot pickups and chests stay taken.
      if (this.progress.chests[saveKey] && type === 'chest') o.openedAlready = true;
      if (this.progress.secrets[saveKey] && (type === 'pickup' || type === 'essence')) return;
      if (o.needFlag && !flag(this.progress, o.needFlag)) return;
      if (o.hideFlag && flag(this.progress, o.hideFlag)) return;
      // Shop stock by Essences held (S248): `stockAt` from that many on,
      // `until` before that many. Decided as the room is built, so stock that
      // is not on sale is never drawn, not even under the walk-in fade.
      const held = (this.progress.essences || []).length;
      if ((o.stockAt && held < o.stockAt) || (o.until && held >= o.until)) return;
      // An ice chunk the save has moved is spawned where the save says it is
      // (spawnRecordedChunks), not here (S189).
      if (type === 'icechunk' && !chunkAtHome(this, o.id)) return;
      // A killed enemy stays dead: permanently indoors, until the player has
      // put enough distance behind them on the overworld. Only ever set by
      // `onEnemyDefeated`, so a non-enemy sharing this saveKey never matches.
      const slain = this.progress.slain[saveKey];
      if (slain && (slain.perm || (this.progress.owVisits || 0) < slain.until)) return;
      const e = spawnEntity(this, type, tx, ty, o);
      if (e && o.openedAlready) e.opened = true;
      if (e && e.isBoss) {
        if (this.progress.beaten[this.mapId] && e.oncePerGame !== false) { e.remove = true; }
        else this.boss = e;
      }
    }
  }

  /**
   * Put the anchor's sprite back if one is held in the room being entered.
   *
   * `spawnRoomEntities` has just wiped every non-player entity, which is right:
   * the anchor's state does not live on the entity, it lives in the tide's
   * override list keyed to this map and room. This re-draws the picture. An
   * anchor still in flight when the room changed is simply gone, and no
   * override was ever registered for it — which is how a cancelled transition
   * mid-throw returns the item instead of stranding a frozen patch.
   */
  respawnAnchor() {
    const room = this.room;
    if (!room) return;
    const o = this.tide.overrides.find(
      v => v.src === 'anchor' && v.mapId === this.mapId && v.roomKey === room.key);
    if (!o) return;
    const a = spawnEntity(this, 'anchor', o.tx, o.ty, { state: 'held', overrideId: o.id });
    if (a && this.player) this.player.anchor = a;
  }

  /** Re-apply persisted tile changes (opened doors, bombed walls). */
  restoreRoomState() {
    const room = this.room;
    if (!room) return;
    const prefix = `${this.mapId}:${room.key}:`;
    for (const [k, v] of Object.entries(this.progress.doors)) {
      if (!k.startsWith(prefix)) continue;
      const [tx, ty] = k.slice(prefix.length).split(',').map(Number);
      if (!isNaN(tx)) room.setTile(tx, ty, v);
    }
  }

  /**
   * Open every story gate in the room the save has earned.
   *
   * A story gate is a tile with `openFlag` on its tiledef: it becomes `openTo`
   * once the save carries that flag, and NO ITEM opens it. See the contract in
   * src/world/tileset.js. This runs alongside `restoreRoomState` on every room
   * entry, so the road is open when you walk in rather than when you touch it —
   * a gate the story opened is not a thing the player is meant to go and find.
   *
   * It deliberately does NOT persist. The flag is the record; writing the open
   * tile into `progress.doors` as well would mean two sources of truth for one
   * fact, and the room cache is wiped on new game (`resetRooms`) while the
   * doors list is not.
   */
  applyStoryGates() {
    const room = this.room;
    if (!room) return;
    for (let ty = 0; ty < room.th; ty++) {
      for (let tx = 0; tx < room.tw; tx++) {
        const def = getTileDef(room.baseName(tx, ty));
        if (!def || !def.openFlag || !def.openTo) continue;
        if (flag(this.progress, def.openFlag)) room.setTile(tx, ty, def.openTo);
      }
    }
  }

  persistTile(tx, ty, tileName) {
    this.progress.doors[`${this.mapId}:${this.room.key}:${tx},${ty}`] = tileName;
  }

  /**
   * Open a door, and — in a room built at Oracle size — the same door seen
   * from the other side of the seam.
   *
   * An Oracle door is a gap in the wall ring, and a key door is ONE door that
   * both rooms draw: a `L` on this room's north ring and a `L` on the south
   * ring of the room above, at the same column. Opening only this side would
   * leave the player walking through the gap into a locked tile on arrival,
   * and would charge a second key for the same door from the far side.
   * `seamPartner` finds that tile from the map's own cell arithmetic.
   */
  openDoorAt(tx, ty, room = this.room) {
    room.setTile(tx, ty, 'dDoorOpen');
    this.progress.doors[`${this.mapId}:${room.key}:${tx},${ty}`] = 'dDoorOpen';
    const q = this.seamPartner(room, tx, ty);
    if (!q) return;
    const t = q.room.baseName(q.x, q.y);
    if (!getTileDef(t) || !(getTileDef(t).flags & F.DOOR)) return;
    q.room.setTile(q.x, q.y, 'dDoorOpen');
    this.progress.doors[`${this.mapId}:${q.room.key}:${q.x},${q.y}`] = 'dDoorOpen';
  }

  /** The tile on the far side of a ring cell's seam, or null. */
  seamPartner(room, tx, ty) {
    if (!room || room.cw !== 15) return null;
    const cw = room.cw, ch = room.ch;
    const gx = room.rx * cw + tx, gy = room.ry * ch + ty;
    let cx, cy;
    if (ty === 0) { cx = Math.floor(gx / cw); cy = room.ry - 1; }
    else if (ty === room.th - 1) { cx = Math.floor(gx / cw); cy = room.ry + room.sh; }
    else if (tx === 0) { cx = room.rx - 1; cy = Math.floor(gy / ch); }
    else if (tx === room.tw - 1) { cx = room.rx + room.sw; cy = Math.floor(gy / ch); }
    else return null;
    const other = getRoom(this.mapId, room.floor, cx, cy);
    if (!other) return null;
    const ox = ty === 0 || ty === room.th - 1 ? gx - other.rx * cw
      : tx === 0 ? other.tw - 1 : 0;
    const oy = tx === 0 || tx === room.tw - 1 ? gy - other.ry * ch
      : ty === 0 ? other.th - 1 : 0;
    if (!other.inBounds(ox, oy)) return null;
    return { room: other, x: ox, y: oy };
  }

  // ------------------------------------------------------------ transitions

  /** Walk off the edge into the neighbouring room. */
  checkRoomExit() {
    if (this.transition || this.veiled() || !this.player || this.dialogue.active) return;
    const p = this.player;
    const r = p.rect();
    const i = this.input;
    // One pixel. It was three, to catch a player who could step over the
    // boundary without ever landing on it; at 256 sp/f he advances a pixel at a
    // time and stops flush against the last legal column, so a one-pixel band
    // at the edge is enough. See ROOM_EXIT_MARGIN in feel.js.
    const M = ROOM_EXIT_MARGIN;
    let dir = null;
    // The ROOM's extent, not the screen's. An internal screen seam inside a
    // multi-screen room is not a boundary and never was — nothing here ever
    // looked for a seam, only for where the room stops.
    if (i.down('right') && r.x + r.w >= this.room.pw - M) dir = 'right';
    else if (i.down('left') && r.x <= M) dir = 'left';
    else if (i.down('down') && r.y + r.h >= this.room.ph - M) dir = 'down';
    else if (i.down('up') && r.y <= M) dir = 'up';
    if (!dir) return;

    // WHICH CELL YOU LEAVE FROM, on the map's grid of screens.
    //
    // A room's key is its top-left cell and it covers `sw x sh` of them, so a
    // 2x1 room's east neighbour is at `rx + 2` and its NORTH neighbour depends
    // on which of its two screens the player is standing in. For a 1x1 room
    // `sw`/`sh` are 1 and the sub-screen term is 0, so this is `rx + d[0]`
    // exactly as it always was.
    const room = this.room;
    const sub = (v, span, n) => Math.max(0, Math.min(n - 1, Math.floor(v / span)));
    const sx = sub(p.cx, room.cw * TILE, room.sw), sy = sub(p.cy, room.ch * TILE, room.sh);
    let nx, ny;
    if (dir === 'right') { nx = room.rx + room.sw; ny = room.ry + sy; }
    else if (dir === 'left') { nx = room.rx - 1; ny = room.ry + sy; }
    else if (dir === 'down') { nx = room.rx + sx; ny = room.ry + room.sh; }
    else { nx = room.rx + sx; ny = room.ry - 1; }
    // THE EYE LOOP (S211; Seasons' screenTransitionEyePuzzle, bank1.s): in a
    // room with an `eyeRoom`, every door but `back` brings Link into the same
    // room again. The pass's way on counts; any other door starts over; the
    // last pass's way on is the exit, and only then does it lead on.
    let loop = false;
    const eyes = room.def.eyeRoom;
    if (eyes) {
      const side = { right: 'E', left: 'W', down: 'S', up: 'N' }[dir];
      const n = eyes.passes.length, pass = Math.min(this.eyePass | 0, n - 1);
      if (side !== eyes.back && !(side === eyes.passes[pass].answer && pass === n - 1)) {
        this.eyePassNext = side === eyes.passes[pass].answer ? pass + 1 : 0;
        nx = room.rx; ny = room.ry; loop = true;
      }
    }
    if (!loop && !hasRoom(this.mapId, room.floor, nx, ny)) return;

    const next = getRoom(this.mapId, room.floor, nx, ny);
    const endPos = this.entryPos(dir, p, next);
    if (this.map.scroll === false) {
      this.warpTo(this.mapId, this.room.floor, nx, ny, endPos, dir);
      return;
    }
    // Where the camera will be standing once the slide lands. The transition is
    // drawn in SCREEN space — one screen out, one screen in — so both rooms'
    // camera offsets have to be known up front rather than discovered at the
    // end. In a 1x1 room both are 0 and every term below vanishes.
    const camTo = Camera.snapped(next, {
      cx: endPos.x + (p.cx - p.x), cy: endPos.y + (p.cy - p.y),
    });
    this.transition = {
      dir, t: 0, from: this.room, to: next, nx, ny, loop,
      fromCanvas: this.room.render(this.tide, this.frame),
      startFx: p.fx, startFy: p.fy,
      endPos,
      camFrom: { x: this.camera.x, y: this.camera.y },
      camTo: { x: camTo.x, y: camTo.y },
    };
    // Snapshot the outgoing room so animated tiles do not tick during the slide.
    const cox = -this.camera.x, coy = -this.camera.y;
    this.roomSnapshot.ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    this.roomSnapshot.ctx.drawImage(this.transition.fromCanvas, cox, coy);
    this.room.drawAnim(this.roomSnapshot.ctx, cox, coy, this.tide, this.frame);
    this.room.drawOver(this.roomSnapshot.ctx, cox, coy, this.tide, this.frame);
  }

  /**
   * Where the player lands in the room being entered.
   *
   * The coordinate ACROSS the seam is fixed by the direction; the one along it
   * is preserved in GLOBAL screen-grid space rather than in room space. A room
   * sits at `rx * VIEW_W` in that space, so walking north out of the right-hand
   * screen of a 2x1 room and into a 1x1 room above lands you at the same world
   * column you left from, not one screen west of it. When both rooms are keyed
   * to the same cell — every transition the game has today — the two origins
   * cancel and this is `p.y` untouched.
   *
   * The clamp then catches a neighbour that is genuinely shorter or narrower
   * than the room being left, where the preserved coordinate would land outside
   * its grid: every tile query there answers `void` and the player is wedged in
   * stone.
   */
  entryPos(dir, p, next) {
    const cur = this.room;
    // One map cell is one screen on the overworld and one Oracle room in a
    // dungeon built at that size; both rooms are on the same map.
    const CW = cur.cw * TILE, CH = cur.ch * TILE;
    const gx = cur.rx * CW + p.x, gy = cur.ry * CH + p.y;
    const rawX = gx - next.rx * CW, rawY = gy - next.ry * CH;
    // Clamped only where the neighbour is strictly the smaller room, so an
    // equal-sized pair — every transition in the game today — takes the raw
    // value through untouched and no existing replay can move.
    const x = next.pw < cur.pw ? Math.max(0, Math.min(rawX, next.pw - 16)) : rawX;
    const y = next.ph < cur.ph ? Math.max(0, Math.min(rawY, next.ph - 16)) : rawY;
    if (dir === 'right') return { x: -3, y };
    if (dir === 'left') return { x: next.pw - 13, y };
    if (dir === 'down') return { x, y: -8 };
    return { x, y: next.ph - 16 };
  }

  /** A scroll's length depends on its axis: Seasons moves the view 4 px a
   *  frame either way, so a 160 px sideways slide takes longer than a 128 px
   *  vertical one. See ROOM_TRANSITION_FRAMES_H/_V in feel.js. */
  transitionFrames(dir) {
    return dir === 'left' || dir === 'right' ? ROOM_TRANSITION_FRAMES_H : ROOM_TRANSITION_FRAMES_V;
  }

  updateTransition() {
    const t = this.transition;
    t.t++;
    const n = this.transitionFrames(t.dir);
    const k = t.t / n;
    const p = this.player;
    // Ease the player across the seam while the view slides. The whole slide
    // runs in subpixels: the incoming player sits at a negative x for a third
    // of it, which is exactly the case a truncating floor gets wrong.
    // The camera terms carry the player across the change of window as well as
    // the change of room: he is drawn relative to the OUTGOING window all the
    // way through the slide, so his room-space target has to absorb the
    // difference between the two cameras. Both are 0 in a 1x1 room.
    const dcx = t.camFrom.x - t.camTo.x, dcy = t.camFrom.y - t.camTo.y;
    const endFx = sp(t.endPos.x + (t.dir === 'right' ? VIEW_W : t.dir === 'left' ? -VIEW_W : 0) + dcx);
    const endFy = sp(t.endPos.y + (t.dir === 'down' ? VIEW_H : t.dir === 'up' ? -VIEW_H : 0) + dcy);
    p.fx = t.startFx + Math.round((endFx - t.startFx) * k);
    p.fy = t.startFy + Math.round((endFy - t.startFy) * k);
    p.animT++;
    if (t.t >= n) {
      this._eyeLoop = t.loop;
      this.setRoom(this.room.floor, t.nx, t.ny);
      if (t.loop) this._eyeLooped = true;
      p.x = t.endPos.x; p.y = t.endPos.y;
      p.lastSafe.x = p.x; p.lastSafe.y = p.y;
      p.reconcileWithTide(this);
      this.camera.snap(this.room, p);
      this.transition = null;
      this.markRespawn(false);
      // INTO A BOSS'S ROOM, LINK WALKS HIMSELF IN (S232; Seasons'
      // enemyBoss_initializeRoom, LINK_STATE_FORCE_MOVEMENT): the way he
      // came, at his own pace, the d-pad ignored. Only by a scroll, as there.
      this.entryWalk = !t.loop && this.bossWaiting() ? BOSS_ENTRY_WALK_FRAMES : 0;
      this.entryWalkDir = t.dir;
      if (this.entryWalk) p.dir = t.dir;
      // "Far enough away" for an overworld enemy's respawn clause (see
      // `onEnemyDefeated`) is measured in screens actually crossed, not
      // frames or wall-clock time — deterministic, and replay-safe.
      if (this.mapId === 'overworld') this.progress.owVisits = (this.progress.owVisits || 0) + 1;
    }
  }

  /** Hard cut with a fade: doors, stairs, cave mouths, whirlpools. */
  warpTo(mapId, floor, rx, ry, pos, dir, o = {}) {
    if (this.veiled()) return;
    // Seasons goes to WHITE for a door and for stairs, each at its own pace.
    const timing = o.fade || null;
    // Through a door or a cave mouth — into a dungeon, out of one, into a
    // house — Seasons cuts to white and then opens the new room from a strip
    // in the middle (DOOR_REVEAL_*). Stairs fade instead.
    const reveal = timing === DOOR_FADE;
    this.fadeOut(() => {
      this.revealNext = reveal;
      const px = pos ? pos.x : null, py = pos ? pos.y : null;
      this.enterMap(mapId, floor, rx, ry, px, py, dir || (this.player && this.player.dir), o);
    }, timing ? true : o.white, timing);
  }

  /**
   * Fade to black. `then` is a room transition's callback and its presence is
   * also what says "come back up again afterwards" — see `updateFade`.
   *
   * A CUTSCENE'S `fade: 'out'` PASSES NO CALLBACK AND MEANS IT. It used to get
   * a fade-out immediately followed by an automatic fade-in, so the ending's
   * `fade: 'out'` -> Tide Bell card -> `fade: 'in'` played as a blink, put the
   * game's last image over a fully lit village square, and made the fade-in
   * after it a no-op. The card was drawn, the caption was up, every assertion
   * passed, and the one thing the beat was for — the whole Bell alone on black
   * — had never once happened.
   */
  fadeOut(then, white = false, timing = null) {
    this.fadeDir = 1; this.fadeAmount = 0; this.fadeThen = then; this.fadeWhite = white;
    // `timing` is Seasons' [out, hold, in] in frames (STAIRS_FADE, DOOR_FADE);
    // without it the fade runs at FADE_RATE each way, as it always has.
    this.fadeTiming = timing;
    if (timing && timing[0] === 0) this.fadeAmount = 1;
  }
  fadeIn() { this.fadeDir = -1; this.fadeAmount = 1; }
  /** Black at once and held, with no fade down to it: the intro's cards
   *  stand on it before the beach fades in (S221). */
  blackOut() {
    this.fadeDir = 0; this.fadeAmount = 1; this.fadeThen = null; this.fadeTiming = null;
  }

  /** Anything is covering the world: a fade, a held white, the dungeon reveal. */
  veiled() { return !!(this.fadeDir || this.fadeHold > 0 || this.reveal > 0); }

  updateFade() {
    if (this.reveal > 0) {
      if (++this.reveal > DOOR_REVEAL_BLANK + DOOR_REVEAL_STEPS) this.reveal = 0;
      return;
    }
    if (this.fadeHold > 0) {
      if (--this.fadeHold === 0) {
        if (this.revealNext) {
          // The white lifts at once onto the HUD and a blank field.
          this.revealNext = false;
          this.fadeAmount = 0; this.fadeDir = 0; this.fadeTiming = null;
          this.reveal = 1;
        } else this.fadeIn();
      }
      return;
    }
    if (!this.fadeDir) return;
    const tm = this.fadeTiming;
    const rate = tm ? 1 / Math.max(1, this.fadeDir > 0 ? tm[0] : tm[2]) : FADE_RATE;
    if (!(tm && this.fadeDir > 0 && tm[0] === 0)) this.fadeAmount += this.fadeDir * rate;
    if (this.fadeDir > 0 && this.fadeAmount >= 1) {
      this.fadeAmount = 1;
      const t = this.fadeThen; this.fadeThen = null; this.fadeDir = 0;
      if (t) {
        t();
        // The new room asks to fade in (enterMap does); with a timing that
        // holds white first, the hold comes before it. A callback that chains
        // a fade OUT of its own keeps it.
        if (this.fadeDir <= 0 && tm && (tm[1] > 0 || this.revealNext)) {
          this.fadeDir = 0; this.fadeAmount = 1;
          this.fadeHold = Math.max(1, tm[1]);
        } else if (!this.fadeDir) this.fadeIn();
      }
      // No callback means nobody is going to put a new room on screen, so the
      // black is the point. Whoever asked for it says when it lifts.
    } else if (this.fadeDir < 0 && this.fadeAmount <= 0) {
      this.fadeAmount = 0; this.fadeDir = 0; this.fadeTiming = null;
    }
  }

  // ------------------------------------------------------------ tile actions

  /**
   * Apply an action ('cut','bomb','fire','dredge','ring') to the
   * tiles under a rect. `level` is the acting item's level; a transform that
   * asks for more is refused, which is how a gate names one specific item.
   */
  checkTileAction(rect, action, level = 99) {
    const room = this.room;
    if (!room) return false;
    let any = false;
    const x0 = Math.floor(rect.x / TILE), x1 = Math.floor((rect.x + rect.w - 1) / TILE);
    const y0 = Math.floor(rect.y / TILE), y1 = Math.floor((rect.y + rect.h - 1) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (!room.inBounds(tx, ty)) continue;
        if (this.applyTileAction(tx, ty, action, level)) any = true;
      }
    }
    // Torch entities respond to fire too.
    if (action === 'fire') {
      for (const e of this.entities) {
        if (e.flammable && !e.lit) {
          const r = e.rect();
          if (r.x < rect.x + rect.w && rect.x < r.x + r.w && r.y < rect.y + rect.h && rect.y < r.y + r.h) {
            e.ignite(this); any = true;
          }
        }
      }
    }
    return any;
  }

  breakTilesInRect(rect, action, level) { return this.checkTileAction(rect, action, level); }

  applyTileAction(tx, ty, action, level = 99) {
    const room = this.room;
    const name = room.baseName(tx, ty);
    // Resolve through tide variants so bombing a flooded crack still works.
    const concrete = resolveTile(name, this.tide.levelAt(tx, ty, room)).name;
    const tr = transformFor(name, action) || transformFor(concrete, action);
    if (!tr) return false;
    // A gate that names a specific item refuses the weaker one — and says so,
    // because a tile that simply ignores you reads as scenery, not as a lock.
    if (tr.level && level < tr.level) {
      if (tr.deny && !this.dialogue.active) this.say(tr.deny);
      return false;
    }
    room.setTile(tx, ty, tr.to);
    if (tr.persist) this.persistTile(tx, ty, tr.to);
    if (tr.fx) this.spawnEffect(tr.fx, tx * TILE, ty * TILE);
    if (tr.sfx) this.audio.sfx(tr.sfx);
    else this.audio.sfx(action === 'cut' ? 'cut' : 'break');
    if (tr.drop) this.rollDrop(tx * TILE, ty * TILE, tr.drop);
    this.roomEvent('tile', { tx, ty, action });
    return true;
  }

  liftTile(tx, ty, level, player) {
    const room = this.room;
    if (!room.inBounds(tx, ty)) return null;
    const name = room.baseName(tx, ty);
    const tr = transformFor(name, 'lift');
    if (!tr) return null;
    const def = getTileDef(name);
    if (def.liftLevel && level < def.liftLevel) { this.say('It\'s too heavy to lift!'); return null; }
    room.setTile(tx, ty, tr.to);
    if (tr.persist) this.persistTile(tx, ty, tr.to);
    const obj = new ThrownObject(tx * TILE, ty * TILE, {
      sprite: def.liftSprite || (name.startsWith('pot') ? 'o_pot' : 'rock16'),
      // Drawn as the tile it was, unless the tile names a sprite of its own.
      tileArt: def.liftSprite ? null : name,
      pal: def.pal, vx: 0, vy: 0, drops: tr.drop || 'none',
    });
    // Player.updateMovement already lifts the held sprite by CARRY_HEIGHT via
    // its y each frame (`this.carrying.y = this.y - CARRY_HEIGHT`).
    // Entity.draw ALSO subtracts `z`, so leaving a nonzero z here stacked a
    // second lift on top of the first and drew the object ~26px above Link
    // instead of 13 — visibly detached over his head. Held height has
    // exactly one owner: CARRY_HEIGHT. z comes back at throw time
    // (Player.throwCarried sets z: CARRY_HEIGHT explicitly), where it starts
    // the arc at carry height.
    obj.z = 0;
    obj.vz = 0;
    obj.carried = true;
    obj.update = function (game) {
      // While carried the object just follows Link; throwing restores normal flight.
      if (this.carried) { this.frame++; return; }
      ThrownObject.prototype.update.call(this, game);
    };
    this.addEntity(obj);
    return obj;
  }


  tryPushBlock(tx, ty, dx, dy) {
    for (const e of this.entities) {
      if (e instanceof PushBlock) {
        if (Math.floor(e.cx / TILE) === tx && Math.floor(e.cy / TILE) === ty) {
          return e.push(this, dx, dy);
        }
      }
    }
    // Leaning on a keyhole is how Seasons turns a key in it, and on a key
    // door how it opens one.
    const name = this.room && this.room.inBounds(tx, ty) ? this.room.baseName(tx, ty) : null;
    if (name === 'dDoorLocked' || name === 'dDoorBoss') return this.tryKeyDoor(tx, ty, true);
    return this.tryKeyhole(tx, ty) || this.leanHint(tx, ty);
  }

  /** Seasons' informative texts (wInformativeTextsShown): each kind of hint
   *  is told once a screen, and some kinds share a bit, so one stands for
   *  all of them (the rock, the cracked wall and the unlit torch are $20).
   *  True if it has not been told yet on this screen, and marks it told. */
  /** An unlit torch standing on (tx, ty), indoors — Seasons' $08, the only
   *  torch its interactable table names is a dungeon's. */
  unlitTorchAt(tx, ty) {
    if (this.mapId === 'overworld') return null;
    return this.entities.find(e => e instanceof Torch && !e.dead && !e.lit
      && Math.floor(e.cx / TILE) === tx && Math.floor(e.cy / TILE) === ty) || null;
  }

  infoOnce(bit) {
    if (this._infoBits & bit) return false;
    this._infoBits |= bit;
    return true;
  }

  /**
   * LEANING ON SOMETHING YOU CANNOT MOVE (S225; code/interactableTiles.s
   * nextToTileWithInfoText, data/seasons/tile_properties/interactableTiles.s).
   * After the same lean a block takes, Seasons says what the thing is, once a
   * screen: a rock too heavy to lift (TX_5104, the overworld's $96), and
   * indoors and in dungeons a cracked block (TX_5105), a cracked wall
   * (TX_5106) and an unlit torch (TX_5108). The overworld's cracked cliffs
   * say nothing in Seasons, and nor do ours. True if it was a hint tile, told
   * or not, which starts the lean over as resetPushingAgainstTileCounter does.
   */
  leanHint(tx, ty) {
    const room = this.room;
    if (!room || !room.inBounds(tx, ty)) return false;
    const indoors = this.mapId !== 'overworld';
    let text = null, bit = INFO_ROCK;
    if (this.unlitTorchAt(tx, ty)) text = 'This torch\nneeds lighting.';
    else {
      const name = room.baseName(tx, ty);
      const def = getTileDef(name);
      if (!def) return false;
      if (def.liftLevel && def.liftLevel > LIFT_STRENGTH) text = 'Oof! It\'s heavy,\nlike a rock!';
      else if (indoors && (def.flags & F.BOMBABLE)) {
        if (name.startsWith('boulder')) { text = 'This block has\ncracks in it.\nIt looks like it\ncould be broken!'; bit = INFO_CRACKED_BLOCK; }
        else text = 'This wall is\ncracked.\nIt looks like it\ncould be broken!';
      }
    }
    if (!text) return false;
    if (this.infoOnce(bit)) this.say(text);
    return true;
  }

  /**
   * A KEY DOOR, Oracle of Seasons' way (S223; code/interactableTiles.s
   * nextToKeyDoor). Lean on it PUSH_DELAY_FRAMES holding the key — or press
   * A at it, which Seasons does not do and we keep so nothing feels dead —
   * and the key is spent, the key appears over the door
   * (dungeonKeySprite.s, the `doorKey` effect, SND_GETSEED) and the door
   * slides into its wall: half open for DOOR_SLIDE_FRAMES, then open, with
   * SND_DOORCLOSE at each (doorController.s @state2). It is passable at once,
   * as the cartridge writes the open tile into the layout on the first
   * frame. No text box. Without the key, leaning says so once a screen; A
   * says so every time, as it always did.
   */
  tryKeyDoor(tx, ty, leaning) {
    const room = this.room;
    const boss = room.baseName(tx, ty) === 'dDoorBoss';
    const have = boss ? !!this.progress.bossKeys[this.mapId] : keyCount(this.progress, this.mapId) > 0;
    if (!have) {
      if (leaning && !this.infoOnce(boss ? INFO_BOSS_DOOR : INFO_KEY_DOOR)) return true;
      this.audio.sfx('deny');
      this.say(boss ? 'It\'s locked tight! You need the Boss Key.' : 'It\'s locked! You need a Small Key.');
      return true;
    }
    if (!boss) useKey(this.progress, this.mapId);
    // Into the wall: away from Link, who is facing it.
    this.slideDoorOpen(tx, ty, this.player ? DIR_VEC[this.player.dir] : null);
    this.spawnEffect(boss ? 'doorBossKey' : 'doorKey', tx * TILE, ty * TILE - KEY_DOOR_HEIGHTS[0]);
    this.audio.sfx('key');
    return true;
  }

  /**
   * Open a door in THIS room the way Seasons' door controller does
   * (doorController.s @state2): passable at once, drawn half slid into its
   * wall for DOOR_SLIDE_FRAMES, SND_DOORCLOSE as it starts and as it ends.
   * `dir` is the way it slides; by default a ring door goes into its own
   * wall and any other up.
   */
  slideDoorOpen(tx, ty, dir) {
    const room = this.room;
    const d = room.tile(tx, ty, this.tide);
    const art = room.artAt(d, tx, ty, this.tide);
    const pal = room.palFor(d, art);
    const [ux, uy] = dir || (ty === room.th - 1 ? [0, 1] : tx === 0 ? [-1, 0]
      : tx === room.tw - 1 ? [1, 0] : [0, -1]);
    this.openDoorAt(tx, ty);
    this.doorSlides = (this.doorSlides || []).filter(s => s.room === room && !(s.tx === tx && s.ty === ty));
    this.doorSlides.push({ room, tx, ty, art, pal, ux, uy, t: DOOR_SLIDE_FRAMES });
    this.audio.sfx('doorSlide');
  }

  /** Count down each half-open door; it ends fully open, with its sound. */
  updateDoorSlide() {
    if (!this.doorSlides || !this.doorSlides.length) return;
    let done = false;
    this.doorSlides = this.doorSlides.filter(s => {
      if (s.room !== this.room) return false;
      if (s.shutting) return true;    // `updateBossDoors` owns a closing door
      if (--s.t > 0) return true;
      done = true;
      return false;
    });
    if (done) this.audio.sfx('doorSlide');
  }

  /**
   * A BOSS ROOM SHUTS BEHIND LINK (S233, the human's choice: boss and
   * miniboss rooms only). Seasons' boss rooms carry door controllers
   * running doorController_shutUntilEnemiesDead: with enemies in the room,
   * each door waits until Link is not touching it, then closes the way a
   * key door opens backwards — half-shut for DOOR_SLIDE_FRAMES, still
   * passable, SND_DOORCLOSE at both ends — and stays shut until no enemy is
   * left, when SND_SOLVEPUZZLE plays and BOSS_DOOR_OPEN_DELAY_FRAMES later it
   * slides open. Ours shuts every opened door in the ring (`dDoorOpen`); the
   * shut tile is never saved, so a death, a load or leaving puts it back.
   * OURS: where the cartridge sends Link back to the room's start if he is
   * still on the door as it shuts (doorController @checkRespawnLink), ours
   * waits for him to step off.
   */
  updateBossDoors() {
    const room = this.room, p = this.player;
    if (!room || !p || this.transition) return;
    // What cannot be killed is not counted: Seasons places a beamos with the
    // enemy-data flag that leaves it out of wNumEnemies
    // (objectLoading.s decEnemyCounterIfApplicable), or its shutters would
    // never open. The Crossed Shafts keeps one beside the Brinehulk.
    const alive = (e) => e.isEnemy && !e.dead && !e.remove && !e.spec?.intangible;
    const fighting = () => this.entities.some(alive) || this.pendingAdd.some(alive);
    const onDoor = () => {
      const r = p.rect();
      return this.bossDoors.cells.some(([tx, ty]) =>
        r.x < (tx + 1) * TILE && r.x + r.w > tx * TILE && r.y < (ty + 1) * TILE && r.y + r.h > ty * TILE);
    };
    if (this._bossDoorsFor !== room) {
      const boss = (e) => e._bossClass && !e.dead && !e.remove;
      if (!(this.entities.some(boss) || this.pendingAdd.some(boss))) return;
      this._bossDoorsFor = room;
      // Every way in through the ring: a door that stands open, and a plain
      // gap in the wall (the Clawcrab's den, Bogmaw's hall), which Seasons
      // would have drawn as a shutter too. Each cell remembers what it was.
      const cells = [];
      if (room.cw === 15) {
        for (let y = 0; y < room.th; y++) for (let x = 0; x < room.tw; x++) {
          const ring = x === 0 || y === 0 || x === room.tw - 1 || y === room.th - 1;
          if (!ring) continue;
          const name = room.baseName(x, y), d = getTileDef(name);
          if (!d || d.ring || d.ringWall) continue;
          const gap = !(d.flags & (F.SOLID | F.DOOR | F.WARP));
          if (name === 'dDoorOpen' || gap) cells.push([x, y, name]);
        }
      }
      this.bossDoors = cells.length ? { room, cells, state: 'open', t: 0 } : null;
    }
    const b = this.bossDoors;
    if (!b || b.room !== room) return;
    if (b.state === 'open') {
      if (this.entryWalk > 0 || !fighting() || onDoor()) return;
      const shut = getTileDef('dDoorClosed');
      for (const [tx, ty] of b.cells) {
        const art = room.artAt(shut, tx, ty, this.tide);
        const pal = room.palFor(shut, art);
        const [ux, uy] = ty === room.th - 1 ? [0, 1] : tx === 0 ? [-1, 0] : tx === room.tw - 1 ? [1, 0] : [0, -1];
        this.doorSlides = (this.doorSlides || []).filter(s => !(s.room === room && s.tx === tx && s.ty === ty));
        this.doorSlides.push({ room, tx, ty, art, pal, ux, uy, t: DOOR_SLIDE_FRAMES, shutting: true });
      }
      this.audio.sfx('doorSlide');
      b.state = 'shutting'; b.t = DOOR_SLIDE_FRAMES;
    } else if (b.state === 'shutting') {
      if (b.t > 0) b.t--;
      if (b.t > 0 || onDoor()) return;
      for (const [tx, ty] of b.cells) room.setTile(tx, ty, 'dDoorClosed');
      if (this.doorSlides) this.doorSlides = this.doorSlides.filter(s => !(s.room === room && s.shutting));
      this.audio.sfx('doorSlide');
      b.state = 'shut';
    } else if (b.state === 'shut') {
      if (fighting() || this.entities.some(x => x.isEffect && x.onDone && !x.remove)) return;
      // The boss's own payout chimes SND_SOLVEPUZZLE as the Essence appears
      // (`payBoss`); the door's chime is the same sound, so it is not doubled.
      if (this._bossChimed !== this.frame) this.audio.sfx('puzzle');
      b.state = 'opening'; b.t = BOSS_DOOR_OPEN_DELAY_FRAMES;
    } else if (b.state === 'opening') {
      if (--b.t > 0) return;
      for (const [tx, ty, name] of b.cells) {
        if (name === 'dDoorOpen') { this.slideDoorOpen(tx, ty); continue; }
        // A gap was never a door: it slides open the same way and goes back
        // to the floor it was, with nothing written to the save.
        const d = room.tile(tx, ty, this.tide);
        const art = room.artAt(d, tx, ty, this.tide), pal = room.palFor(d, art);
        const [ux, uy] = ty === room.th - 1 ? [0, 1] : tx === 0 ? [-1, 0] : tx === room.tw - 1 ? [1, 0] : [0, -1];
        room.setTile(tx, ty, name);
        this.doorSlides = (this.doorSlides || []).filter(s => !(s.room === room && s.tx === tx && s.ty === ty));
        this.doorSlides.push({ room, tx, ty, art, pal, ux, uy, t: DOOR_SLIDE_FRAMES });
      }
      if (b.cells.some(c => c[2] !== 'dDoorOpen')) this.audio.sfx('doorSlide');
      this.bossDoors = null;
    }
  }

  /**
   * May this room's boss start yet? (S235.) Seasons' bosses wait for wcc93,
   * the count of shutters still closing, to read 0. Ours: once this room's
   * shutters are down — or, in a room with nothing to shut, once Link's walk
   * in is over. While he stands in the doorway the shutters wait, and so does
   * the boss, as in the cartridge.
   */
  bossMayStart() {
    const room = this.room;
    if (!room || this.transition || this._bossDoorsFor !== room) return false;
    const b = this.bossDoors;
    if (!b || b.room !== room) return this.entryWalk <= 0;
    return b.state === 'shut' || b.state === 'opening';
  }

  /** Leaving a boss room: whatever it shut is open again. */
  releaseBossDoors() {
    const b = this.bossDoors;
    if (b && (b.state === 'shut' || b.state === 'opening')) {
      for (const [tx, ty, name] of b.cells) b.room.setTile(tx, ty, name);
    }
    this.bossDoors = null;
    this._bossDoorsFor = null;
  }

  /** The half-open doors: each shut door slid half a tile into its wall. */
  drawDoorSlide(ctx, ox, oy) {
    if (!this.doorSlides) return;
    for (const s of this.doorSlides) {
      if (s.room !== this.room) continue;
      const x = ox + s.tx * TILE, y = oy + s.ty * TILE;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, TILE, TILE); ctx.clip();
      tileSheet.draw(ctx, s.art, x + s.ux * TILE / 2, y + s.uy * TILE / 2, { pal: s.pal });
      ctx.restore();
    }
  }

  /**
   * A DUNGEON KEYHOLE, Oracle of Seasons' way (S154). Lean on it — or press A
   * at it — holding its key, and the key leaves Link's hands, rises out of the
   * lock and hangs there, the ground rumbles, and the door opens for good.
   * Without the key it says what the lock is shaped for. The key is kept.
   *
   * The cartridge's version is code/interactableTiles.s nextToOverworldKeyhole:
   * the same twenty frames of pushing as a block (PUSH_DELAY_FRAMES), then
   * SND_OPENCHEST, then the key sprite (KEY_RISE_* in feel.js), then the
   * door's own opening scene. Opening sets the keyhole's `openFlag`, and
   * `applyStoryGates` does the rest — here and in every other room the same
   * key opens, the moment they are walked into.
   */
  tryKeyhole(tx, ty) {
    const room = this.room;
    if (!room || !room.inBounds(tx, ty)) return false;
    const def = getTileDef(room.baseName(tx, ty));
    if (!def || !def.keyFlag || !def.openFlag) return false;
    if (flag(this.progress, def.openFlag)) return false;
    const key = keyByFlag(def.keyFlag);
    if (!key || !flag(this.progress, key.flag)) {
      this.audio.sfx('deny');
      if (def.openDeny) this.say(def.openDeny);
      return true;
    }
    // The key rises over the middle of the lock: a keyhole drawn across two
    // cells (a dungeon door's) is centred on their seam.
    const same = (x) => room.inBounds(x, ty) && getTileDef(room.baseName(x, ty))?.keyFlag === def.keyFlag;
    const cx = same(tx - 1) ? tx * TILE : same(tx + 1) ? (tx + 1) * TILE : tx * TILE + TILE / 2;
    this.startCutscene([
      { sfx: 'chest' },
      { lift: { art: key.icon, x: cx - TILE / 2, y: ty * TILE } },
      { sfx: 'doorRumble', shake: KEYHOLE_OPEN_FRAMES, wait: KEYHOLE_OPEN_FRAMES },
      { flag: def.openFlag, do: (g) => g.applyStoryGates() },
      { jingle: 'secret' },
    ]);
    return true;
  }

  /** A-button interaction with a tile: locked doors, readable fixtures. */
  tileInteract(tx, ty, player) {
    const room = this.room;
    if (!room.inBounds(tx, ty)) return false;
    if (this.tryKeyhole(tx, ty)) return true;
    const name = room.baseName(tx, ty);
    const def = resolveTile(name, this.tide.levelAt(tx, ty, room));
    if (name === 'dDoorLocked' || name === 'dDoorBoss') return this.tryKeyDoor(tx, ty, false);
    // A story gate the save has not earned yet. `applyStoryGates` would have
    // opened it on entry if it had, so reaching here means it is still shut —
    // and a tile that simply ignores you reads as scenery, not as a lock.
    const gate = getTileDef(name);
    if (gate && gate.openFlag && gate.openDeny && !flag(this.progress, gate.openFlag)) {
      this.audio.sfx('deny');
      this.say(gate.openDeny);
      return true;
    }
    const readable = (room.def.readable || []).find(r => r[0] === tx && r[1] === ty);
    if (readable) { this.say(readable[2]); return true; }
    return false;
  }

  /** Step onto a warp tile (cave mouth, stairs, open door). */
  checkWarpTile() {
    if (this.transition || this.veiled() || !this.player) return;
    const p = this.player;
    if (p.z > 2) return;
    const tx = Math.floor(p.cx / TILE), ty = Math.floor((p.y + 12) / TILE);
    const f = this.room.flagsAt(tx, ty, this.tide);
    // Arriving on a warp tile must not bounce straight back through it: stay
    // locked until the player has stepped off any warp tile.
    if (!(f & F.WARP)) { this._warpLock = false; return; }
    if (this._warpLock) return;
    // NOTHING IS CARRIED UP OR DOWN A STAIR (S189). Seasons' checkTileWarps
    // (code/bank1.s), the routine every stair and doorway goes through, reads
    // wLinkGrabState and initiates no warp while Link holds anything: he
    // stands on the step holding it and the stair does nothing until he puts
    // it down. The Abyssal Keep's ice chunks lean on it: a chunk changes floor
    // only through a shaft.
    if (p.carrying) return;
    const w = this.room.warpAt(tx, ty);
    if (!w) return;
    if (w.needFlag && !flag(this.progress, w.needFlag)) return;
    this._warpLock = true;
    this.audio.sfx(w.sfx || 'stairs');
    // The name comes up on the way IN, not on every stair inside (S162): the
    // Oracles show a dungeon's name once, at its door, and a stair between two
    // of its floors says nothing. It used to re-title the screen on every
    // flight of steps, which in the Sunken Palace was most rooms.
    this.warpTo(w.to.map, w.to.floor || 0, w.to.rx, w.to.ry,
      { x: w.to.px != null ? w.to.px : p.x, y: w.to.py != null ? w.to.py : p.y },
      w.to.dir || p.dir, { banner: w.to.map !== this.mapId, fade: (f & F.STAIRS) ? STAIRS_FADE : DOOR_FADE });
  }

  /**
   * A WHIRLPOOL TAKES YOU DOWN (S161, the Sunken Palace). The tile carrying
   * F.WHIRL is only ever a whirlpool at one sea (a tide tile: shallows, deep
   * water, whirlpool), so it is the sea's height that decides whether this
   * room is the floor you stay on. It drops you to the same place in the room
   * directly under this one — one floor down, the same room coordinates, the
   * same pixel — so where you land is something you can read off the map.
   * A whirlpool with no room beneath it does nothing; tools/check-whirlpool.mjs
   * proves every one in the world has one, and somewhere to stand in it.
   */
  enterWhirlpool() {
    const room = this.room, p = this.player;
    if (!room || !p || this.transition || this.veiled() || !this.map) return false;
    const below = room.floor - 1;
    if (below < 0 || !this.map.roomDefs[`${below},${room.rx},${room.ry}`]) return false;
    this.audio.sfx('whirl');
    this.spawnEffect('splash', p.x, p.y);
    this.warpTo(this.mapId, below, room.rx, room.ry, { x: p.x, y: p.y }, p.dir,
      { fade: STAIRS_FADE });
    return true;
  }

  /**
   * THE ROOM UNDER A DROP HOLE (S181, the Bogwater Sanctum), and whether the
   * player standing where he is now could land in it: the room directly
   * beneath this one, one floor down at the same room coordinates, with the
   * player's own box free there (the engine's own `canOccupy`, asked of that
   * room at this sea) and no pit under his feet. Null when there is no room
   * or no landing — which is what makes a hole over a dry pit a pit.
   */
  holeLanding(x, y) {
    const room = this.room, p = this.player;
    if (!room || !p || !this.map) return null;
    const below = room.floor - 1;
    if (below < 0 || !this.map.roomDefs[`${below},${room.rx},${room.ry}`]) return null;
    const r = getRoom(this.mapId, below, room.rx, room.ry);
    if (!r) return null;
    const px = x == null ? p.x : x, py = y == null ? p.y : y;
    const view = { room: r, tide: this.tide, entities: [] };
    if (!canOccupy(view, p, px, py, p.caps)) return null;
    const fx = Math.floor((px + p.hb.x + p.hb.w / 2) / TILE);
    const fy = Math.floor((py + p.hb.y + p.hb.h - 2) / TILE);
    if (r.flagsAt(fx, fy, this.tide) & F.PIT) return null;
    return { floor: below, room: r };
  }

  /**
   * DOWN A DROP HOLE (S181). At the end of the fall (Player.updateFalling) or
   * the moment a player walking the bottom with the Cleats meets a flooded
   * one, take him to the same place one floor down — Seasons' warp hole, which
   * the Sanctum's shaft is at LOW. He falls into the new room from above the
   * top of the screen (Player.beginDropIn); sunk, he arrives on the bottom.
   * Returns false, and does nothing, when there is no landing: the caller's
   * fall then ends as a pit fall, and a sunk player simply stays where he is.
   */
  dropThroughHole(o = {}) {
    const room = this.room, p = this.player;
    if (!room || !p || this.transition || this.veiled()) return false;
    const land = this.holeLanding();
    if (!land) return false;
    const sunk = !!o.sunk;
    this.fadeOut(() => {
      this.enterMap(this.mapId, land.floor, room.rx, room.ry, p.x, p.y, sunk ? p.dir : 'down', {});
      if (!sunk) p.beginDropIn(this);
    }, true, STAIRS_FADE);
    if (sunk) this.audio.sfx('dive');
    return true;
  }

  /**
   * A CRACKED FLOOR GIVES WAY (S181): the tile becomes what its `crack` names,
   * for good (persisted, like a bombed wall), with Seasons' SND_RUMBLE
   * (bank0.s breakCrackedFloor). The player standing on it is then standing
   * on a hole, and Player.updateHazards takes it from there.
   */
  breakCrack(tx, ty) {
    const room = this.room;
    const def = room.tile(tx, ty, this.tide);
    if (!def || !def.crack) return false;
    room.setTile(tx, ty, def.crack);
    // A cube room's cracks mend when the room is left (S207), so it can
    // always be tried again; the Sanctum's stay broken for good.
    if (def.crackResets) (room.broken = room.broken || []).push([tx, ty]);
    else this.persistTile(tx, ty, def.crack);
    // The cartridge's own SND_RUMBLE, as the keyhole's door uses it.
    this.audio.sfx('doorRumble');
    this.roomEvent('tile', { tx, ty, action: 'crack' });
    return true;
  }

  /**
   * THE DOORWAY PULL — walking into the wall beside a door slides you into it.
   *
   * A person got stuck inside Tidewash Grotto and could not find the way out.
   * A dungeon mouth was one 16px tile and the player's hitbox is 10px, so of a
   * hundred-and-sixty-pixel room exactly nine pixels of it left the dungeon:
   * hold DOWN anywhere else along that wall and Link stopped dead against
   * blank blue brick with no way to tell he was two pixels off. The source
   * games do not make you find a stairwell by pixel; they take you in.
   *
   * THIS LIVES HERE, NEXT TO `checkWarpTile`, AND NOT IN THE PLAYER, because
   * the two have to agree about what a doorway is. The pull aims at exactly
   * the tile the warp fires on — same foot cell, same `warpAt`, same
   * `needFlag` — so a door the player is drawn toward is always a door that
   * opens. A second, private idea of "a doorway" in the movement code is how
   * a pull that slides you helpfully into a sealed gate gets written.
   *
   * It is ONE RULE for every warp in the game, not a fix at six dungeon
   * mouths: the four caves and five house interiors all had the same one-tile
   * door, and so will the seventh dungeon.
   *
   * @param p    the player
   * @param dx   pressed x, -1..1
   * @param dy   pressed y, -1..1
   * @param res  what `moveEntity` said about the step just taken
   */
  doorwayPull(p, dx, dy, res) {
    if (!this.room || this.transition || this.veiled() || this._warpLock) return;
    if (p.z > 2) return;
    // Only a cardinal press into something solid pulls. A diagonal already has
    // a free axis to find the door with, and pulling one would fight the
    // player's own correction.
    let ax = 0, ay = 0;
    if (res.hitY && dy !== 0 && dx === 0) ay = dy;
    else if (res.hitX && dx !== 0 && dy === 0) ax = dx;
    else return;
    // The foot cell, asked exactly the way `checkWarpTile` asks it, and the
    // cell the player is walking into.
    const tx = Math.floor(p.cx / TILE), ty = Math.floor((p.y + 12) / TILE);
    const gx = tx + ax, gy = ty + ay;
    // Look along the wall for a doorway that will actually fire — the cell
    // being walked into first, then outward a tile at a time. `warpAt` and
    // `needFlag` are the same two questions `checkWarpTile` asks, so a sealed
    // door does not tug.
    //
    // THE CELL STRAIGHT AHEAD IS A CANDIDATE, NOT A REASON TO STOP. Standing
    // with the foot probe already over the door is not the same as fitting
    // through it: the probe is one point and the hitbox is ten pixels wide, so
    // at x=71 in the Grotto the probe read the stairs while the right third of
    // Link was still against the brick beside them. Bailing there left him
    // stuck one pixel off, which is the original bug with a smaller number.
    let target = null;
    for (let k = 0; k <= DOORWAY_PULL_REACH_TILES && !target; k++) {
      for (const s of (k === 0 ? [0] : [-1, 1])) {
        const nx = gx + (ax ? 0 : s * k), ny = gy + (ay ? 0 : s * k);
        if (!(this.room.flagsAt(nx, ny, this.tide) & F.WARP)) continue;
        const w = this.room.warpAt(nx, ny);
        if (!w) continue;
        if (w.needFlag && !flag(this.progress, w.needFlag)) continue;
        target = [nx, ny];
        break;
      }
    }
    if (!target) return;
    // Slide along the wall toward the doorway's own centre — the centre of the
    // cell, in the same coordinate the probe above reads, so arriving means
    // the next frame's `checkWarpTile` lands on it.
    const want = (ay ? target[0] : target[1]) * TILE + TILE / 2;
    const here = ay ? p.cx : p.y + 12;
    const step = Math.max(-DOORWAY_PULL_SPEED,
      Math.min(DOORWAY_PULL_SPEED, sp(want - here)));
    if (step === 0) return;
    moveEntity(this, p, ay ? step : 0, ay ? 0 : step);
  }

  // ---------------------------------------------------------------- puzzles

  roomEvent(name, data) {
    const room = this.room;
    if (!room || this._enteringRoom) return;
    if (room.def.script && room.def.script.onEvent) room.def.script.onEvent(this, name, data);
    this.checkPuzzle();
  }

  onSwitchChanged(sw) { this.roomEvent('switch', sw); }
  onTorchLit(t) { this.roomEvent('torch', t); }
  onBlockLanded(b) { this.roomEvent('block', b); }
  onValveToggled(v) { this.room.invalidate(); this.roomEvent('valve', v); }

  onTideChanged(next, prev) {
    if (this.player) this.player.reconcileWithTide(this);
    // The Coilbone (S161): a moment's safety each time the tide changes.
    if (this.player && this.charm('coilbone')) {
      this.player.invuln = Math.max(this.player.invuln || 0, COILBONE_INVULN_FRAMES);
    }
    if (this.room) this.room.invalidate();
    // THE TIDE FLOOR (S208): the conch's sea turns every tile it newly covers.
    // Only a real tide change — `instant` is a load or a boss pinning the sea.
    if (this.room && this.tide.sweep === 1) this.floodFloor(next, prev);
    // The Ferryman's Coin fires on the turn of the tide, not on a button. The
    // swap is DEFERRED rather than done here: this runs while the wave front
    // is still crossing the screen, and warping the player mid-sweep leaves
    // the sweep drawing a room nobody is standing in.
    if (this.progress.coin) this.coinSwapPending = COIN_SWAP_DELAY_FRAMES;
    // A carving takes a tide cycle, and this is the only place the tide is
    // known to have turned. Counting frames instead would let a player who
    // never sounds the conch collect one anyway, which is the opposite of
    // what the scrimshander is for.
    this.tickCarving();
    this.roomEvent('tide', { next, prev });
  }

  /**
   * THE TIDE FLOOR (S208, docs/briefs/PUZZLE-PASS.md kind C; Ages' red and
   * blue floor): every floor tile the sea covered when the base went from
   * `prev` to `next` — deep there now and not before, read through the field
   * so the Anchor's held water is left alone — changes colour, unless a block
   * (or a statue) stands on it: the sea cannot get under it. A solved floor
   * stays as it is. tools/check-tidefloor.mjs proves the rooms.
   */
  floodFloor(next, prev) {
    const room = this.room;
    if (!room || room._puzzleDone) return;
    const t = this.tide, was = t.level;
    const blocks = [...this.entities, ...this.pendingAdd].filter(e => e instanceof PushBlock && !e.dead && !e.remove);
    const flips = [];
    for (let ty = 0; ty < room.th; ty++) for (let tx = 0; tx < room.tw; tx++) {
      const d = getTileDef(room.baseName(tx, ty));
      if (!d || !d.floorFlip) continue;
      if (blocks.some(b => Math.round(b.x / TILE) === tx && Math.round(b.y / TILE) === ty)) continue;
      t.level = prev; const before = room.flagsAt(tx, ty, t.levelAt(tx, ty, room)) & F.DEEP;
      t.level = next; const after = room.flagsAt(tx, ty, t.levelAt(tx, ty, room)) & F.DEEP;
      if (!before && after) flips.push([tx, ty, d.floorFlip]);
    }
    t.level = was;
    for (const [tx, ty, name] of flips) room.setTile(tx, ty, name);
  }

  /**
   * Trade places with the Ferryman's Coin. Works across rooms and across maps,
   * which is the whole point — a coin that only worked inside one screen would
   * be a shorter walk rather than a teleport.
   */
  runCoinSwap() {
    const c = this.progress.coin;
    const p = this.player;
    if (!c || !p) { this.progress.coin = null; return; }
    const from = {
      map: this.mapId, floor: this.room ? this.room.floor : 0,
      rx: this.room ? this.room.rx : 0, ry: this.room ? this.room.ry : 0,
      px: p.x, py: p.y,
    };
    for (const e of this.entities) if (e.sprite === 'i_coin') e.remove = true;
    this.audio.jingle('secret');
    const sameRoom = from.map === c.map && from.floor === c.floor
      && from.rx === c.rx && from.ry === c.ry;
    // A white fade, the same one a whirlpool uses: the swap is a hard cut, and
    // dressing it as one costs nothing and stops it reading as a glitch.
    this.fadeOut(() => {
      if (sameRoom) {
        p.x = c.px; p.y = c.py;
        p.lastSafe.x = p.x; p.lastSafe.y = p.y;
        p.reconcileWithTide(this);
      } else {
        this.enterMap(c.map, c.floor, c.rx, c.ry, c.px, c.py, p.dir, { instant: true });
      }
      // The coin lands where Link was standing, so the trade is a trade.
      this.progress.coin = from;
      this.pendingCoinDrop = true;
      this.placeCoinIfHere();
    }, true);
  }

  /** Put the coin back on the board after a swap, in whatever room it is in. */
  placeCoinIfHere() {
    if (!this.pendingCoinDrop) return;
    const c = this.progress.coin;
    if (!c) { this.pendingCoinDrop = false; return; }
    if (this.mapId !== c.map || !this.room) return;
    if (this.room.floor !== c.floor || this.room.rx !== c.rx || this.room.ry !== c.ry) return;
    this.pendingCoinDrop = false;
    const e = spawnEntity(this, 'coin', 0, 0, { placed: true });
    if (e) { e.x = c.px; e.y = c.py; }
  }

  onConchPlayed() {
    this.spawnEffect('sparkle', this.player.x, this.player.y - 8);
  }

  onEnemyDefeated(e, puffing) {
    this.progress.kills++;
    if (e.isBoss) {
      this.progress.beaten[this.mapId] = true;
      this.boss = null;
      this.onBossDefeated(e);
      return;
    }
    // The miniboss is gone: the dungeon's own theme takes the room back.
    if (e._bossClass) this.updateMusic();
    // Record the kill so this enemy does not come back on a room reload.
    // Bosses are exempt — `progress.beaten` above already owns their
    // persistence, and they are not respawned by `spawnRoomEntities` at all.
    const saveKey = e.opts && e.opts.saveKey;
    if (saveKey) {
      this.progress.slain[saveKey] = this.mapId === 'overworld'
        ? { until: (this.progress.owVisits || 0) + OVERWORLD_RESPAWN_DISTANCE }
        : { perm: true };
    }
    // An ordinary enemy's room is clear when its PUFF ends, not when it is
    // struck (PART_ENEMY_DESTROYED calls decNumEnemies at the end of its
    // animation): `onKillPuffDone` asks then.
    if (puffing) return;
    this.checkCleared(e);
  }

  /** The last enemy's last puff has gone: the room is clear. */
  onKillPuffDone() { this.checkCleared(null); }

  checkCleared(e) {
    if (this.entities.some(x => x.isEnemy && !x.dead && x !== e)) return;
    // Another enemy's puff still in the air counts it as still in the room.
    if (this.entities.some(x => x.isEffect && x.onDone && !x.remove)) return;
    this.room.cleared = true;
    this.roomEvent('cleared', null);
  }

  onBossDefeated(e) {
    const d = this.map && this.map.dungeon;
    this.audio.stop();
    // THE BOSS TAKES ITS COURT WITH IT. Whatever it summoned — Gohmaraq's
    // crabs, Nereth's knights — used to outlive it, and went on fighting a
    // player standing in a won room waiting for the Essence: the test run
    // died to two crabs after beating the first boss, and walked through
    // THE END with a darknut still swinging. In the source games the room
    // goes quiet when the boss falls.
    for (const x of this.entities) {
      if (x === e || !x.isEnemy || x.dead || x.remove) continue;
      this.spawnEffect('puff', x.cx - 8, x.cy - 8);
      x.remove = true;
    }
    // The boss track was stopped, so nothing would resume once the jingle ends.
    this.frameLater(BOSS_MUSIC_RESUME_FRAMES, () => this.updateMusic());
  }

  /**
   * A boss's explosion has begun: note what the room owes, to be paid when
   * the smoke clears (`payBoss`, S233; Seasons' bossDeathExplosion.s ->
   * decNumEnemies -> dungeonScript_bossDeath). Keyed on the room, so that if
   * Link walks out inside the smoke the prize waits for him there, as
   * Seasons' room flag $80 spawns the Heart Container again on re-entry.
   */
  holdBossPayout(e) {
    const r = this.room;
    const pay = { boss: e, mapId: this.mapId, floor: r.floor, rx: r.rx, ry: r.ry, paid: false };
    this.bossPayout = pay;
    return pay;
  }

  /** The smoke has cleared: the Essence and the room's own prize appear. */
  payBoss(pay) {
    if (!pay || pay.paid) return;
    const room = this.room;
    if (!room || this.mapId !== pay.mapId || room.floor !== pay.floor || room.rx !== pay.rx || room.ry !== pay.ry) return;
    pay.paid = true;
    if (this.bossPayout === pay) this.bossPayout = null;
    const d = this.map && this.map.dungeon;
    // Boss death opens the way to the essence.
    if (d && d.essence != null) {
      this.audio.jingle('bossClear');
      this._bossChimed = this.frame;
      // The middle of the arena: tile 4,3 in a Game Boy screen, 7,4 in an
      // Oracle room. It was 4,3 everywhere, which in a 15x11 room is up in
      // the north-west corner.
      const ex = room.cw === 15 ? Math.floor(room.tw / 2) : 4;
      const ey = room.cw === 15 ? 4 : 3;
      spawnEntity(this, 'essence', ex, ey, { index: d.index });
    }
    if (room.def.script && room.def.script.onEvent) room.def.script.onEvent(this, 'bossDead', pay.boss);
  }

  checkPuzzle() {
    const room = this.room;
    if (!room || !room.def.puzzle || room._puzzleDone) return;
    const pz = room.def.puzzle;
    if (pz.flag && flag(this.progress, pz.flag)) {
      room._puzzleDone = true;
      // A SOLVED TORCH ROOM COMES BACK LIT (S162), as it does in the Oracles.
      // The flag and the door were remembered and the flames were not, so a
      // player walked back into a dark room whose door their fire had opened.
      // Lit in place, without `ignite`: no crackle, and no second solve.
      if (pz.torches != null) for (const t of this.entities) if (t instanceof Torch) { t.lit = true; t.burn = false; }
      // A solved tide floor comes back blue (S208).
      if (pz.floor) paintFloorBlue(room);
      // A solved cube room comes back with the cube on its spot (S207).
      if (pz.cube) {
        const spot = cubeSpots(room)[0], c = this.entities.find(e => e instanceof ColourCube);
        if (spot && c) { c.fx = sp(spot.x * TILE); c.fy = sp(spot.y * TILE); c.o = CUBE_TOP.indexOf(spot.colour); }
      }
      // A solved ice block room comes back with its blocks on the plates (S209).
      if (pz.blocks) {
        const ice = this.entities.filter(e => e instanceof IceBlock);
        pz.blocks.forEach(([tx, ty], i) => { if (ice[i]) { ice[i].fx = sp(tx * TILE); ice[i].fy = sp(ty * TILE); } });
      }
      this.applyReward(pz.reward, true);
      return;
    }

    if (pz.switches != null) {
      const sws = this.entities.filter(e => e instanceof FloorSwitch);
      const need = pz.switches === 'all' ? sws.length : pz.switches;
      if (!sws.length || sws.filter(s => s.pressed).length < need) return;
    }
    if (pz.torches != null) {
      const ts = this.entities.filter(e => e instanceof Torch);
      const need = pz.torches === 'all' ? ts.length : pz.torches;
      if (!ts.length || ts.filter(t => t.lit).length < need) return;
    }
    if (pz.enemies) {
      if (this.entities.some(e => e.isEnemy && !e.dead)) return;
    }
    // A room-level tide clause has no single tile to ask about, so it reads the
    // BASE — what the conch was last set to. A puzzle that wants the local
    // level (stand in the held water and the door opens) names the tile it
    // means with `tideAt: [tx, ty]`.
    if (pz.tide != null) {
      const lvl = pz.tideAt
        ? this.tide.levelAt(pz.tideAt[0], pz.tideAt[1], room)
        : this.tide.level;
      if (lvl !== pz.tide) return;
    }
    if (pz.blocks) {
      // An ice block still sliding is not on anything yet (S210: one
      // crossing a plate on its way past paid the Drowned Garden out). A
      // stone block's one-tile slide always ends where it is going.
      const bs = this.entities.filter(e => e instanceof PushBlock && !(e instanceof IceBlock && e.slide));
      const ok = pz.blocks.every(([tx, ty]) =>
        bs.some(b => Math.round(b.x / TILE) === tx && Math.round(b.y / TILE) === ty));
      if (!ok) return;
    }
    // THE COLOUR CUBE (S207): every spot has a cube at rest on it showing the
    // spot's colour on top.
    if (pz.cube) {
      const cubes = this.entities.filter(e => e instanceof ColourCube);
      if (!cubeSpots(room).every(s => cubes.some(c => c.restsOn(s.x, s.y, s.colour)))) return;
    }
    // THE TIDE FLOOR (S208): every tile blue.
    if (pz.floor && !floorIsBlue(room)) return;
    if (pz.condition && !pz.condition(this, room)) return;

    room._puzzleDone = true;
    // Torches that burn out burn on once they have answered (S206), as a
    // solved torch room comes back lit.
    if (pz.torches != null) for (const t of this.entities) if (t instanceof Torch) t.burn = false;
    // Anything in the room waiting on this puzzle's flag (`needFlag`) comes
    // out now, as a chest rises in Seasons when the last torch is lit — and,
    // being one of the room's own entities, it is remembered opened.
    if (pz.flag) { setFlag(this.progress, pz.flag); this.spawnFlagged(pz.flag); }
    this.applyReward(pz.reward, false);
    this.roomEvent('puzzle', pz);
  }

  applyReward(reward, silent) {
    if (!reward) return;
    const room = this.room;
    if (reward.openDoors) {
      // Seen (not a silent re-pay on load), they slide open as Seasons'
      // shutters do; otherwise they are simply open.
      for (const [tx, ty] of reward.openDoors) {
        const d = room.inBounds(tx, ty) && getTileDef(room.baseName(tx, ty));
        if (!silent && d && (d.flags & F.DOOR) && d.name !== 'dDoorOpen') this.slideDoorOpen(tx, ty);
        else this.openDoorAt(tx, ty);
      }
    }
    // A DOOR IN ANOTHER ROOM (S182, the Bogwater Sanctum's Sump): a plate on
    // the cellar's bottom opens a door upstairs — Ages' switch here, gate
    // there. Named by room key on this map; persisted like any opened door,
    // so the far room is open when the player walks in.
    if (reward.openDoorsIn) {
      for (const [rk, tx, ty] of reward.openDoorsIn) {
        const [f, rx, ry] = rk.split(',').map(Number);
        const other = getRoom(this.mapId, f, rx, ry);
        if (other) this.openDoorAt(tx, ty, other);
      }
    }
    if (reward.tiles) {
      for (const [tx, ty, name] of reward.tiles) {
        room.setTile(tx, ty, name);
        this.persistTile(tx, ty, name);
      }
    }
    if (reward.spawn) {
      // A PRIZE TAKEN STAYS TAKEN (S206). A solved room pays its reward again,
      // silently, the first time it is built in a session — after the game is
      // reloaded — and a key it handed out used to lie there again, one more
      // per reload. A pickup a reward spawns carries a save key of its own, as
      // a room's placed pickups do (spawnSpec), and is not spawned once taken.
      reward.spawn.forEach((s, i) => {
        const o = { ...(s[3] || {}) };
        if (s[0] === 'pickup') {
          o.saveKey = `${this.mapId}:${room.key}:reward${i}`;
          if (this.progress.secrets[o.saveKey]) return;
        }
        spawnEntity(this, s[0], s[1], s[2], o);
      });
    }
    // A key from above (S206): seen falling once, on the solve; the key
    // itself is the room beneath's to hold (objects.js FallingKey).
    if (reward.fallKey && !silent) spawnEntity(this, 'fallingKey', reward.fallKey[0], reward.fallKey[1], {});
    if (!silent) {
      // A reward that changes the room — a door opened, a tile swapped, a prize
      // released — is the discovery moment `secret` was written for. A reward
      // that only talks keeps the short sfx, and one that names its own wins.
      const opened = (reward.openDoors && reward.openDoors.length)
        || (reward.openDoorsIn && reward.openDoorsIn.length) || reward.reveal
        || (reward.tiles && reward.tiles.length)
        || (reward.spawn && reward.spawn.length) || reward.fallKey;
      if (reward.sfx) this.audio.sfx(reward.sfx);
      else if (opened) this.audio.jingle('secret');
      else this.audio.sfx('puzzle');
      if (reward.say) this.say(reward.say);
    }
  }

  // ------------------------------------------------------------- item grants

  openChest(chest) {
    const p = this.progress;
    if (chest.item) {
      const id = chest.item, lv = chest.level || 1;
      giveItem(p, id, lv);
      this.autoEquip(id);
      if (id === 'bombs') { p.maxBombs = Math.max(p.maxBombs, 10); addBombs(p, 10); }
      if (id === 'reefseed') {
        p.maxReefseeds = Math.max(p.maxReefseeds, reefseedBase(p));
        addReefseeds(p, this.reefseedCap(), this.reefseedCap());
      }
      if (id === 'bottle') {
        p.maxBottles = Math.max(p.maxBottles, BOTTLE_CAPACITY);
        addBottles(p, BOTTLE_CAPACITY);
      }
      this.presentItem(id, lv, chest);
    } else if (chest.charm) {
      // Charms in the world came only out of the shop and the scrimshander's
      // random carve until P8 started placing them by hand, and a chest is the
      // natural fixture for that. Granted outright rather than dropped: a charm
      // is not in PICKUPS and a pickup that fell onto the wrong tile would lose
      // it (see docs/HANDOFF.md on the Compass that landed on a pot).
      giveCharm(p, chest.charm);
      this.chestShow(chest, { sprite: 'i_charm', pal: (CHARMS[chest.charm] || {}).color },
        'A carved charm! Slot it on the CHARM screen.');
    } else if (chest.pickup && PICKUPS[chest.pickup] && PICKUPS[chest.pickup].grant) {
      // THE MAP AND THE CHARTSTONE COME UP OUT OF THEIR CHEST (S179), as
      // Seasons' map and compass do: given the moment the lid opens, rising
      // out of the chest with the item jingle (SND_GETITEM), not popped out
      // onto the floor to be walked over. Since S224 so do the Small Key,
      // the Boss Key and the blank (spawn mode 3, FROM_CHEST_A): a key used
      // to land on the chest's lid and be walked round to.
      const spec = PICKUPS[chest.pickup];
      spec.grant(this);
      this.chestShow(chest, { sprite: spec.sprite, pal: spec.pal }, spec.line);
    } else if (chest.rupees || (PICKUPS[chest.pickup] || {}).worth) {
      // A chest of rupees, however it is written, rises out with its line
      // (S224: a `pickup: 'rupee100'` chest used to pop the rupee out).
      const n = chest.rupees || PICKUPS[chest.pickup].worth;
      addRupees(p, n);   // the status bar ticks them in
      this.chestShow(chest, { sprite: n >= 100 ? 'p_rupee100' : 'p_rupee20' },
        `You got ${n} Rupees!`);
    } else if (chest.pickup) {
      this.spawnPickup(chest.x, chest.y - 12, chest.pickup, { grabDelay: 10 });
    } else {
      this.say('Nothing but sand.');
    }
  }

  /** One frame of an item held up (or rising out of a chest). Play mode ticks
   *  it, and so does a cutscene — a person in a scene can hand something over
   *  mid-scene (`present`), and the scene waits for the pose to finish. */
  tickItemShow() {
    const s = this.itemShow;
    if (!s) return;
    s.t--; s.age = (s.age || 0) + 1;
    // Out of a chest the item jingle sounds when the prize has finished
    // rising, with its text (treasure.s @m3State1: SND_GETITEM after the
    // climb), not with the lid (S224).
    if (s.text && s.age === CHEST_TEXT_DELAY) { this.audio.jingle('itemGet'); this.say(s.text); s.text = null; }
    // The item stays up until its text is read, then goes with it.
    if (s.chest && !s.text && !this.dialogue.active && s.age > CHEST_TEXT_DELAY) this.itemShow = null;
    // Held up, it goes when its text is read (Seasons deletes the treasure
    // the frame the box closes) and not before the pose's own minimum.
    else if (!s.chest && s.t <= 0 && !this.dialogue.active) this.itemShow = null;
    if (this.itemShow === null && this.player) this.player.frozen = 0;
  }

  /** Freeze, hold the item overhead, and describe it. */
  presentItem(id, lv, chest = null) {
    const def = ITEMS[id];
    // `itemGet` is the rising arpeggio composed for exactly this beat — the
    // item held overhead. `fanfare` is the longer piece, kept for the moments
    // that earn it (heart container, essence, dungeon cleared).
    const name = itemName(id, lv);
    const text = `You got the ${name}!\n${def ? def.desc : ''}`;
    if (chest) { this.chestShow(chest, { id, lv }, text); return; }
    this.audio.jingle('itemGet');
    this.holdUp({ id, lv }, id === 'sword' ? 1 : 2);
    this.say(text);
  }

  /**
   * LINK HOLDS IT UP (S155), Seasons' way: he takes the "Pick up item" pose
   * (`link_get_1` one hand, `link_get_2` both), the thing sits ITEM_HOLD_RISE
   * above him — nudged ITEM_HOLD_ONE_HAND_X toward the raised hand when it is
   * one — and it stays up until its text box is closed, never less than
   * ITEM_PRESENT_FRAMES. Which hands: Seasons' own grab modes
   * (data/seasons/treasureObjectData.s) — two for nearly everything a person
   * hands over or you pick up off the ground (a Piece of Heart, a trade item,
   * a shield, a satchel), one for a sword and for a key. Out of a CHEST there
   * is no pose at all: the item rises out of the chest (chestShow).
   */
  holdUp(show, hands) {
    // Both hands are up: whatever he was working stops, and the Bellows'
    // wind goes with it (its puffs would otherwise hang frozen on his head
    // for as long as the text is open, since nothing updates under a box).
    // No Link is a scene played on its own (check-credits plays the ending,
    // which holds the Bell up since S221, with no game started).
    const p = this.player;
    if (p && p.stopBellows) p.stopBellows(this);
    for (const e of this.entities) if (e.isEffect && e.spec === EFFECTS.foam) e.remove = true;
    if (p) p.frozen = ITEM_PRESENT_FRAMES;
    this.itemShow = Object.assign({ t: ITEM_PRESENT_FRAMES, hands }, show);
  }

  /**
   * Out of a chest it is Seasons' beat, whatever is in it: the prize comes up
   * out of the chest CHEST_ITEM_DELAY frames after the lid, rises
   * CHEST_ITEM_RISE, and the text box opens CHEST_TEXT_DELAY frames after the
   * lid. `show` is `{ id, lv }` for an item or `{ sprite, pal }` for anything.
   */
  chestShow(chest, show, text) {
    if (this.player) this.player.frozen = ITEM_PRESENT_FRAMES + CHEST_TEXT_DELAY;
    this.itemShow = Object.assign({ t: ITEM_PRESENT_FRAMES + CHEST_TEXT_DELAY,
      chest: { x: chest.x, y: chest.y }, age: 0, text }, show);
  }

  /**
   * The same beat as presentItem, for a thing that is not an item.
   *
   * A trade item has no entry in ITEMS and no level, so it cannot go through
   * presentItem — but the flourish is the whole of what tells the player that
   * what they are carrying has CHANGED, and a chain of eleven silent swaps is a
   * chain nobody can follow. `itemShow` takes an explicit sprite for this.
   */
  presentTrade(id) {
    const def = TRADE_ITEMS[id];
    this.audio.jingle('itemGet');
    this.holdUp({ sprite: tradeIcon(id) }, 2);
    this.say(`You got the ${tradeName(id)}!\n${def ? def.got : ''}`);
  }

  /**
   * A prize handed over by a person (S155 side content): any PICKUPS kind,
   * held overhead the way a gift is, then collected — a Piece of Heart says
   * its own line; rupees are counted aloud here because their pickup is silent.
   */
  presentPrize(kind) {
    const spec = PICKUPS[kind];
    if (!spec) return;
    this.holdUp({ sprite: spec.sprite, pal: spec.pal }, 2);
    spec.get(this, null);
    if (spec.worth) {
      this.audio.jingle('itemGet');
      this.say(`You got ${spec.worth} Rupees!`);
    } else if (spec.line && !this.dialogue.active) {
      this.say(spec.line);
    }
  }

  // ------------------------------------------------------------------ races
  //
  // A race (S155 side content) is a clock and a finish: a `racer` starts it,
  // its `raceGoal` ends it when the player reaches them, and running out of
  // clock ends it the other way. `race` lives on the game, not in the save —
  // a race does not survive a death, a reload or a new game.

  startRace(def) {
    this.race = { id: def.id, t: def.frames, frames: def.frames, prize: def.prize,
      flag: def.flag, again: def.again, lose: def.lose, win: def.win, record: def.record };
    for (const e of this.entities) if (e.onRaceStart) e.onRaceStart(this, def.id);
    this.audio.sfx('confirm');
    this.updateMusic();
  }

  finishRace() {
    const r = this.race;
    if (!r) return;
    this.race = null;
    this.updateMusic();
    const first = !flag(this.progress, r.flag);
    setFlag(this.progress, r.flag);
    // THE BEST TIME (S247): the clock counts down, so the run took what it
    // has used; tenths of a second, as the clock is drawn. A record is said
    // aloud; a slower run gets the ordinary line.
    const tenths = Math.floor((r.frames - Math.max(0, r.t)) * 10 / 60);
    const best = this.progress.raceBest || (this.progress.raceBest = {});
    const record = best[r.id] == null || tenths < best[r.id];
    if (record) best[r.id] = tenths;
    this.raceResult = { id: r.id, tenths, record };
    this.startDialogue(record && r.record ? r.record : r.win);
    const pay = () => this.presentPrize(first ? r.prize : r.again);
    if (this.dialogue.active) this.dialogue.onClose = pay; else pay();
  }

  loseRace() {
    const r = this.race;
    this.race = null;
    this.updateMusic();
    this.audio.sfx('deny');
    if (r && r.lose) this.startDialogue(r.lose);
  }

  /** The clock, seconds and tenths, top right of the playfield. */
  drawRaceClock(ctx) {
    const s = Math.max(0, this.race.t) / 60;
    const text = `${Math.floor(s)}.${Math.floor(s * 10) % 10}`;
    const w = textWidth(text) + 6;
    ctx.fillStyle = '#000000';
    ctx.fillRect(SCREEN_W - w - 2, HUD_H + 2, w, 11);
    drawText(ctx, text, SCREEN_W - w + 1, HUD_H + 4, this.race.t < 120 ? '#f86050' : '#f8f8e8');
  }

  // ----------------------------------------------------------- salvage dive
  //
  // Dov's cargo (S155): every `salvage` piece the room places on the floor of
  // the Wrecked Hull's lagoon, to be brought up in one breath. Each is counted as it is
  // picked up; surface with fewer than all of them and the ones you carried
  // sink back to where they lay. `dive` is run state, like `race`.

  salvage(e) {
    if (!this.dive) this.dive = { taken: [] };
    this.dive.taken.push(e);
    const n = this.dive.taken.length;
    const all = (this.room.def.entities || []).filter(s => Array.isArray(s)
      && s[0] === 'pickup' && s[3] && s[3].kind === 'salvage').length;
    if (n >= all) {
      this.dive = null;
      setFlag(this.progress, 'salvageDone');
      this.audio.jingle('secret');
      this.say('That\'s all of Dov\'s cargo! Take it up to him.');
    } else {
      this.audio.sfx('rupee');
    }
  }

  /** Called every frame: a dive that surfaces short of the whole cargo loses it. */
  updateDive() {
    const d = this.dive;
    if (!d) return;
    if (this.player && this.player.underwater) return;
    this.dive = null;
    // Back where they lay. (Leaving the room drops the dive — see
    // spawnRoomEntities — and the pieces are simply there again next visit,
    // because a piece of salvage is never recorded as taken.)
    for (const e of d.taken) {
      e.remove = false;
      e.grabDelay = 0;
      this.addEntity(e);
    }
    this.audio.sfx('splash');
    this.say('The cargo slips out of your arms and sinks! Bring it all up in one breath.');
  }

  /** An errand's object found (S155): the same beat as presentTrade. */
  presentErrand(id) {
    const def = ERRANDS[id];
    if (!def) return;
    this.audio.jingle('itemGet');
    this.holdUp({ sprite: def.icon }, 2);
    this.say(`You found the ${def.name}!\n${def.got}`);
  }

  /**
   * A dungeon key handed over (S154): it goes into the save and is held
   * overhead with the item jingle, the same beat as presentItem. A key is not
   * an item — it is never on a button — so it is a flag, read by its keyhole
   * and drawn on the quest screen.
   */
  presentKey(map) {
    const key = keyFor(map);
    if (!key) return;
    setFlag(this.progress, key.flag);
    this.audio.jingle('itemGet');
    this.holdUp({ sprite: key.icon }, 1);
    this.say(`You got the ${key.name}!\n${key.desc}`);
  }

  autoEquip(id) {
    const p = this.progress;
    const def = ITEMS[id];
    if (!def || !def.equippable) return;
    if (!p.equipB) p.equipB = id;
    else if (!p.equipA) p.equipA = id;
  }

  claimEssence(index) {
    const p = this.progress;
    if (!p.essences.includes(index)) p.essences.push(index);
    p.essences.sort((a, b) => a - b);
    // The shard opens the case, not the walk back to Tidewatch. See
    // openCharmCases. The line is held until the essence scene is over, so it
    // arrives as the last beat of the moment rather than on top of it.
    this._charmLine = openCharmCases(p);
    this.audio.jingle('essence');
    this.player.frozen = ESSENCE_FREEZE_FRAMES;
    // The sixth Essence is the last one there is. `ending` was written into
    // story.js to follow it directly, but nothing ever queued it — nothing in
    // the whole game ever called `startCutscene('ending')`, so a player who
    // beat Nereth and picked up his shard got the essence6 scene and then
    // simply kept playing, with no THE END and no `finishedGame` flag ever
    // set. Queued here rather than started directly: this fires from inside
    // the OLD cutscene's own `.update()` call, and the switch in the main
    // loop unconditionally nulls `this.cutscene` the moment that call reports
    // done, which would stomp a cutscene started right now. `_pendingCutscene`
    // is read and started from that same block, once the current scene (and
    // any charm-case line queued behind it) has actually let go.
    if (p.essences.length === 6) this._pendingCutscene = 'ending';
    this.startCutscene('essence' + index, { fallback: 'essenceGeneric', data: { index } });
  }

  spawnPickup(x, y, kind, o = {}) {
    const e = new Pickup(x, y, { kind, pop: true, ...o });
    this.addEntity(e);
    return e;
  }

  /**
   * An enemy's loot. Two charms land here rather than on the Pickup itself,
   * because both are about what the DROP was worth at the moment it fell: a
   * rupee found on the floor is not made bigger by putting a charm on.
   */
  rollDrop(x, y, table) {
    const kind = rollDropTable(table, this.rng);
    if (!kind) return null;
    // Seasons drops nothing at all when the roll lands on something Link
    // cannot carry yet — bombs before the bag (treasureAndDrops.s
    // checkItemDropAvailable: the drop becomes $ff, not a re-roll).
    const cap = CAPACITY_FOR[kind];
    if (cap && !(this.progress[cap.field] > 0)) return null;
    const spec = PICKUPS[kind];
    const o = {};
    if (spec && spec.worth != null && this.charm('beachcomber')) o.worth = spec.worth * 2;
    if (this.charm('gullsTally')) o.life = Math.round(PICKUP_LIFE_FRAMES * GULLS_TALLY_FACTOR);
    return this.spawnPickup(x, y, kind, o);
  }

  // -------------------------------------------------------------- utilities

  addEntity(e) { this.pendingAdd.push(e); return e; }
  flushPending() {
    if (!this.pendingAdd.length) return;
    for (const e of this.pendingAdd) this.entities.push(e);
    this.pendingAdd.length = 0;
  }

  spawnEffect(name, x, y, opts) { return spawnEffectAt(this, name, x, y, opts); }

  /** Shake the view for `frames` frames, Seasons' way (SHAKE_OFFSETS). */
  shake(frames) { this.shakeTime = Math.max(this.shakeTime, frames); }

  /**
   * Hitstop: freeze the ENTITY SIMULATION for `frames` frames.
   *
   * This is not a frame halt and must never become one. Both source games
   * freeze the world on a connecting hit while everything that is not the
   * world keeps going, and the difference is audible: a hitstop that stopped
   * `audio.update()` would stutter the music on every single sword swing, a
   * hundred times a dungeon. What keeps running during a freeze, and why:
   *
   *   - `audio.update()` — the music and the hit's own sfx. Non-negotiable.
   *   - `this.frame` — animated water, torches, the item shimmer and the
   *     shake's own noise are all pure functions of it. Stopping it would
   *     freeze the picture as well as the simulation.
   *   - `shakeTime` — the shake starts UNDER the freeze and outlives it, which
   *     is the whole reason the freeze reads as impact rather than as a hitch.
   *   - `tide.update()` — the sweep is a scripted world event, not an entity.
   *     A hit landing mid-sweep must not stall the wave front.
   *   - `progress.frames`, the HUD, the banner and the fade.
   *
   * What stops is exactly `player.update`, the entity loop, the camera and the
   * room-exit/warp/puzzle checks — the same block a tide sweep already pauses.
   *
   * Longest wins, like `shake`: a bomb catching four enemies is one impact,
   * not four stacked ones.
   */
  freeze(frames) { this.hitstop = Math.max(this.hitstop, frames); }

  say(text, opts) { if (text) this.dialogue.show(text, opts); }

  /** Show a named dialogue script. Falls back to the id so gaps are visible. */
  startDialogue(id, npc) {
    const t = getText(id);
    if (t == null) { console.warn('[dialogue] missing text:', id); this.say('...'); return; }
    this.say(typeof t === 'function' ? t(this, npc) : t);
  }

  ask(text, options, onPick) { this.dialogue.show(text, { choices: options, onPick }); }

  /** A named line that ends in a choice (S247): a mini-game's "want to play?". */
  askDialogue(id, npc, options, onPick) {
    const t = getText(id);
    if (t == null) { console.warn('[dialogue] missing text:', id); onPick(0); return; }
    this.ask(typeof t === 'function' ? t(this, npc) : t, options, onPick);
  }

  /**
   * Is this charm working right now? The one question the rest of the engine
   * asks the scrimshaw system, and the successor to `hasRing`.
   *
   * It is a pure read of state computed once per frame, so it is safe from a
   * draw path — see `drawDarkness`, which asks it at display rate.
   */
  charm(id) { return this.scrim.has(id); }

  /**
   * Commission a carving. The blank and the rupees go now; the charm arrives
   * after CARVE_TIDE_TURNS changes of the tide, which is one full turn of the
   * conch. Which charm it will be is decided HERE rather than on collection,
   * off the global stream — the scrimshander is reading the bone, not taking
   * an order, and a run that reloads before collecting must get the same charm
   * back or the save would be a re-roll button.
   */
  commissionCarving() {
    const p = this.progress;
    const pool = Object.keys(CHARMS).filter(id => !p.charms[id] && !CHARMS[id].found);
    if (!pool.length) return null;
    const id = pool[Math.floor(rngGlobal.float() * pool.length) % pool.length];
    p.carve = { id, turns: CARVE_TIDE_TURNS };
    return id;
  }

  /**
   * How many Reefseeds the satchel holds right now. The Quartermaster's Mark
   * raises the CEILING, so taking the charm off does not destroy seeds you are
   * already carrying — `addReefseeds` clamps on collection, not per frame.
   */
  reefseedCap() {
    const base = this.progress.maxReefseeds || 0;
    if (base <= 0) return 0;
    return base + (this.charm('quartermaster') ? QUARTERMASTER_BONUS : 0);
  }

  /** What a shopkeeper actually asks, after the Chandler's Eye. */
  shopPrice(base) {
    return this.charm('chandlersEye') ? Math.ceil(base * CHANDLER_FACTOR) : base;
  }

  /** One tide change gone by. Called from the Tide's own listener list. */
  tickCarving() {
    const p = this.progress;
    if (p.carve && p.carve.turns > 0) p.carve.turns--;
  }

  /** Hand over a finished carving, if there is one. */
  collectCarving() {
    const p = this.progress;
    if (!p.carve || p.carve.turns > 0) return null;
    const id = p.carve.id;
    p.carve = null;
    giveCharm(p, id);
    return id;
  }

  /** Run a callback after n frames (used for beats in scripted moments). */
  frameLater(n, fn) {
    (this._timers = this._timers || []).push({ n, fn });
  }

  updateTimers() {
    if (!this._timers || !this._timers.length) return;
    for (const t of this._timers) t.n--;
    const due = this._timers.filter(t => t.n <= 0);
    this._timers = this._timers.filter(t => t.n > 0);
    for (const t of due) t.fn();
  }

  /** A boss or a miniboss in this room that has not started yet (its
   *  entrance pose is still running). */
  bossWaiting() {
    const w = (e) => e._bossClass && !e.dead && !e.remove && e.intro > 0;
    return this.entities.some(w) || this.pendingAdd.some(w);
  }

  updateMusic() {
    // A BOSS'S ROOM IS SILENT UNTIL THE BOSS STARTS (S232): Seasons stops the
    // music on the way in (enemyBoss_initializeRoom, SNDCTRL_STOPMUSIC) and
    // each boss plays its own theme when its fight begins (Aquamentus on
    // landing, Manhandla once the shutters are down). Ours: when its
    // entrance pose ends (Boss.update calls this again then).
    if (this.bossWaiting()) { this.audio.stop(); return; }
    const want = this.room && this.room.music ? this.room.music
      : (this.map && this.map.music) || 'overworld';
    // A MINIBOSS HAS ITS OWN TUNE (S199), as Seasons stops a dungeon's theme
    // for one: the room's own music comes back once it is gone. A miniboss is
    // a `Boss` that has cleared `isBoss`, so it never sets `this.boss`.
    // A room's entities wait in `pendingAdd` until the next frame, and this
    // runs on the way into a room, so both lists are asked.
    const isMini = (e) => e._bossClass && !e.isBoss && !e.dead && !e.remove;
    const mini = !this.boss && (this.entities.some(isMini) || this.pendingAdd.some(isMini));
    // A GAME HAS THE MINI-GAME THEME (S247), as both cartridges play
    // MUS_MINIGAME for theirs: while a race's clock runs, or while someone
    // in the room is running a game of their own (`gameOn`, the buoy keeper).
    const playing = !!this.race || this.entities.some(e => e.gameOn && !e.remove);
    const track = this.boss ? (this.map.dungeon && this.map.dungeon.bossMusic || 'boss')
      : mini ? 'miniboss' : playing ? 'minigame' : want;
    if (track) this.audio.play(track);
  }

  startCutscene(id, o = {}) {
    // A scene is a name in CUTSCENES, or a list of steps built on the spot
    // (the keyhole's, which depends on where the keyhole is).
    const cs = Array.isArray(id) ? id : CUTSCENES[id] || (o.fallback ? CUTSCENES[o.fallback] : null);
    if (!cs) return false;
    this.cutscene = runCutscene(this, cs, o.data || {});
    this.mode = 'cutscene';
    return true;
  }

  /**
   * THE END, held. The run is saved with `finishedGame` set — the flag the
   * ending's last step writes — and the world stops: nothing summoned in the
   * throne room gets another frame. A button after a short hold goes back to
   * the title screen, where the save is waiting.
   */
  enterTheEnd() {
    this.mode = 'theend';
    this.endTime = 0;
    this.dialogue.active = false;
    this.save();
  }

  /**
   * THE CREDITS (S213), between the ending's last line and THE END: Seasons'
   * staff roll with our places and names (src/game/credits.js). The run is
   * saved as it starts, so a player who switches off during the roll has
   * still finished the game; the roll then hands over to THE END.
   */
  enterCredits() {
    this.mode = 'credits';
    this.credits = new Credits(this);
    this.dialogue.active = false;
    this.save();
  }

  startGaleWarp() {
    const spots = [{ name: 'Tidewatch Village', map: 'overworld', floor: 0, rx: 4, ry: 7, px: 72, py: 64 }];
    for (const m of MAPS.values()) {
      // The optional dungeons (S160) are not on the list: they are reached
      // through a cave or a cliff, and the gale's list is the route's.
      if (m.kind === 'dungeon' && m.dungeon && m.dungeon.entrance && !m.dungeon.optional
        && this.progress.secrets['seen:' + m.id + ':' + (m.dungeon.startRoom.split(',').length === 3 ? '' : '0,') + m.dungeon.startRoom]) {
        spots.push({ name: m.name, ...m.dungeon.entrance });
      }
    }
    if (spots.length === 1) {
      this.warpTo(spots[0].map, spots[0].floor, spots[0].rx, spots[0].ry, { x: spots[0].px, y: spots[0].py }, 'down', { banner: true, white: true });
      return;
    }
    this.ask('Where should the wind take you?', spots.map(s => s.name), (i) => {
      const s = spots[i];
      this.warpTo(s.map, s.floor, s.rx, s.ry, { x: s.px, y: s.py }, 'down', { banner: true, white: true });
    });
  }

  // `enterWhirlpool` was once here with nothing able to call it — no tile
  // carried F.WHIRL — and its only branch sent the player to his last respawn
  // point, a death he did not die. It was deleted for that. The one above
  // (S161) exists because the Sunken Palace's whirlpool tile carries the flag,
  // and its destination is a room, never a respawn. Thalassor's whirlpool is a
  // boss behaviour and does not go through either.

  /**
   * DEATH, AS SEASONS PLAYS IT (S169): the world stops, the music goes, Link
   * spins where he fell and collapses (`deathPose`), and then the save screen
   * comes up as GAME OVER — CONTINUE, SAVE & CONT., SAVE & QUIT — fading in
   * from white with the Game Over theme. Was a darkened field and our own
   * "YOU DIED".
   */
  onPlayerDied() {
    if (this.mode === 'gameover') return;
    this.mode = 'gameover';
    this.deathTime = 0;
    this.deathCursor = 0;          // Seasons opens on CONTINUE
    this.deathPicked = -1;
    this.deathPickT = 0;
    this.progress.deaths++;
    // A HIT THAT KILLS STILL KNOCKS HIM BACK FIRST (S170): linkState03's
    // substate0 runs linkUpdateKnockback until knockbackCounter is spent, still
    // flashing, and only then starts the spin and plays SND_LINK_DEAD.
    this.deathKnock = this.player ? Math.max(0, this.player.knockTime) : 0;
    if (!this.deathKnock) this.startDeathSpin();
    // Seasons' music does not stop for a death: the frame after, the game asks
    // for a SLOW fade (standardGameState), and the death sound ends any fade
    // it finds (Audio.fadeOut). Killed by a hit, the sound comes after the
    // knockback, long before the fade's first step, so the music plays on at
    // full volume under the spin; killed with no knockback, the sound came
    // first and the music fades away under him.
    this.audio.fadeOut(DEATH_MUSIC_FADE_MASK);
  }

  /** The spin begins: Seasons ends his invincibility here
   *  (resetLinkInvincibility), so it is not drawn in the hit palette. */
  startDeathSpin() {
    this.deathKnock = 0;
    if (this.player) this.player.flicker = 0;
    this.audio.sfx('linkDead');
  }

  /** The frame the game over screen starts to fade in. */
  gameOverMenuAt() {
    return DEATH_SPIN_STEP * (1 + 4 * DEATH_SPIN_LAPS) + DEATH_COLLAPSE_FRAMES;
  }

  /** Link's pose while he dies: a facing, or null once he has collapsed. */
  deathPose() {
    const t = this.deathTime;
    if (t < DEATH_SPIN_STEP) return 'down';
    const spin = DEATH_SPIN_STEP * (1 + 4 * DEATH_SPIN_LAPS);
    if (t >= spin) return null;
    return ['right', 'up', 'left', 'down'][Math.floor((t - DEATH_SPIN_STEP) / DEATH_SPIN_STEP) % 4];
  }

  /**
   * Record where a death sends the player back to.
   *
   * THIS USED TO BE WRITTEN ONCE, BY `newProgress`, AND NEVER AGAIN. Every
   * death in the game — the sixth dungeon's boss room, a cave on the far rim,
   * the Abyss — put the player back on the tile outside the Maku Tree in
   * Tidewatch Village, with the whole world to walk again. Nothing was lost
   * except the walk, which is worse than it sounds: the run's items, keys,
   * doors and Essences were all still there, so the punishment was purely a
   * journey, and a journey is the one thing a player has already done.
   *
   * The rule now is the source games' rule:
   *
   *   OUTDOORS the point is the screen you are standing on, re-taken at every
   *   seam. Die in the dunes, start again in the dunes.
   *
   *   INSIDE ANYTHING — a dungeon, a cave, a shop, a house — it is taken ONCE,
   *   on the way IN, and it is the door you came in by. Stairs between a
   *   dungeon's floors do not move it, so dying on floor 3 puts you at the
   *   dungeon's mouth rather than back in the room that killed you, which is
   *   the difference between a setback and a death loop in a boss room.
   *
   * Nothing here touches what has been DONE. Keys, opened doors, chests,
   * Essences, charms and the map live in `progress` and in the Rooms, and a
   * respawn rebuilds neither — `resetRooms()` is a NEW GAME, not a death.
   */
  markRespawn(arrival, o = {}) {
    if (!this.player || !this.room || !this.progress) return;
    // RESTORING A SAVE IS NOT ARRIVING SOMEWHERE. `loadGame` comes in through
    // `enterMap` with `this.mapId` still unset, so `changedMap` is true and
    // this used to stamp a new point over the one the save was carrying — the
    // room the save was made in. A player who saved four rooms into a dungeon
    // and came back the next day therefore respawned four rooms into that
    // dungeon on every death for the rest of the run, instead of at its
    // mouth, and it looked random because it was wherever they had stopped.
    // The point is save state; a load restores it rather than replacing it.
    if (o.keepRespawn && this.progress.respawn) return;
    if (!arrival && this.mapId !== 'overworld') return;
    const r = this.room, p = this.player;
    const clamp = (v, hi) => Math.max(0, Math.min(Math.round(v), hi));
    this.progress.respawn = {
      map: this.mapId, floor: r.floor, rx: r.rx, ry: r.ry,
      // CLAMPED INTO THE ROOM. `entryPos` hands a player walking east across a
      // seam an x of -3 — three pixels outside the room he is entering, which
      // is right for the slide and wrong as a place to be put back.
      px: clamp(p.x, r.pw - 16), py: clamp(p.y, r.ph - 16), dir: p.dir,
      // AND THE SEA AS IT STOOD. Forcing MID on every death drowns the point
      // in any room whose floor is only above water at LOW — the seafloor
      // rooms of D6 are exactly that, and they are where the player dies.
      tide: this.tide.level,
    };
  }

  respawn({ save = true } = {}) {
    const p = this.progress;
    p.hearts = p.maxHearts;
    this.shown = null;
    const s = p.respawn;
    this.mode = 'play';
    this.deathKnock = 0;
    this.entities.length = 0;
    // THE ROOM HE DIED IN IS LET GO OF FIRST (S160). The sea is reset below
    // before the respawn room is entered, and a tide change is a room event —
    // which asked the DEAD room whether its puzzle was solved, with every
    // entity just cleared out of it. A miniboss room (`puzzle: { enemies:
    // true }`) said yes: dying to the Saltwraith paid out its Piece of Heart,
    // spawned into whichever room the player woke up in, and set its flag so
    // the fight was over for good. The same was true of every enemies-puzzle
    // room in the game. Nothing may be asked of a room nobody is in, so the
    // room events are held off (`_enteringRoom`, the flag `enterMap` already
    // holds them off with) until the new room is entered below.
    this._enteringRoom = true;
    // The boss died with the room. Leaving the handle behind lets the HUD draw
    // a health bar for something that is not in the world any more.
    this.boss = null;
    // AND `mode = 'play'` IS A CLAIM ABOUT WHAT THE GAME IS DOING, so
    // everything that owns the mode has to be torn down with it. Each of these
    // was left standing by a death:
    //
    //   a CUTSCENE keeps running the moment anything sets the mode back, so a
    //   scene the player died in the middle of would resume over the room he
    //   was put back in;
    //   a DIALOGUE box returns out of `update` before the player moves, so the
    //   respawn room opens with a text box from before the death across it and
    //   nothing able to walk. `reset`, not `close`: closing fires the
    //   conversation's `onClose` and pulls the next queued page up, and nothing
    //   was read;
    //   a TRANSITION is a slide back toward the room that killed him;
    //   a FADE-OUT'S CALLBACK is a room change that has not happened yet, and
    //   it is holding the destination the death interrupted;
    //   an ITEM BANNER, a room banner and a lure are all things drawn over a
    //   place that is not there any more.
    this.cutscene = null;
    this.dialogue.reset();
    this.transition = null;
    this.fadeThen = null;
    this.itemShow = null;
    this.race = null;
    this.dive = null;
    this.bannerText = null; this.bannerTime = 0;
    this.lure = null;
    this.paused = false;
    this.player = new Player(s.px, s.py);
    this.player.dir = s.dir || 'down';
    this.tide.clearOverrides();
    this.tide.setLevel(s.tide != null ? s.tide : 1, { instant: true });
    p.tide = this.tide.level;
    this._enteringRoom = false;
    this.enterMap(s.map, s.floor, s.rx, s.ry, s.px, s.py, s.dir, { instant: true });
    this.fadeIn();
    // DEATH IS NOT A WAY TO LOSE AN HOUR. Everything the run has earned is
    // already in `progress`; writing it here is what makes it survive the tab
    // being closed on the game-over screen, which is when a player closes it.
    if (save && this.slot != null) this.save();
  }

  // ------------------------------------------------------------------ frame

  /**
   * WHAT THE STATUS BAR SHOWS (S222): Seasons' bar does not jump to Link's
   * money and health, it counts to them (bank2.s updateStatusBar_body): the
   * money a rupee at a time with SND_RUPEE each step, the hearts a quarter
   * every HEART_FILL_FRAMES with SND_GAINHEART at each whole heart, and down a
   * quarter a frame. Drawing only: nothing in play reads `shown`. A new run,
   * a load or a respawn shows the true numbers at once, as a file loaded does.
   */
  updateStatusCounters() {
    const p = this.progress;
    if (!p || this.mode === 'title') return;
    const s = this.shown;
    if (!s || s.of !== p) { this.shown = { of: p, rupees: p.rupees, hearts: p.hearts }; return; }
    if (s.rupees !== p.rupees && this.frame % RUPEE_ROLL_FRAMES === 0) {
      s.rupees += s.rupees < p.rupees ? 1 : -1;
      this.audio.sfx('rupee');
    }
    if (s.hearts > p.hearts) s.hearts--;
    else if (s.hearts < p.hearts && this.frame % HEART_FILL_FRAMES === 0) {
      s.hearts++;
      if (s.hearts % HEART_UNITS === 0) this.audio.sfx('heart');
    }
  }

  update() {
    this.frame++;
    this.input.update();
    this.audio.update();
    this.audio.tickFade();
    this.progress.frames++;
    this.updateTimers();
    this.updateFade();
    this.updateStatusCounters();
    if (this.shakeTime > 0) this.shakeTime--;

    const extra = this.input.takeExtra();
    if (extra === 'KeyP') { this.audio.toggleMute(); }
    if (extra === 'KeyO') { this.debug = !this.debug; }
    if (extra === 'KeyU') { this.cycleAnchorRadius(); }
    if (extra === 'KeyY') { this.cycleAnchorShape(); }
    if (extra === 'KeyI') { this.debugCam = !this.debugCam; }

    switch (this.mode) {
      case 'title': this.title.update(); return;
      case 'credits':
        if (this.credits.update()) { this.credits = null; this.enterTheEnd(); }
        return;
      case 'theend':
        this.endTime++;
        if (this.endTime > THE_END_HOLD_FRAMES
          && (this.input.pressed('a') || this.input.pressed('start'))) {
          this.mode = 'title';
          this.title.reset();
          this.audio.play('title');
        }
        return;
      case 'cutscene':
        this.dialogue.update();
        this.tickItemShow();
        // THE SEA KEEPS MOVING UNDER A CUTSCENE. A `tide` beat starts a sweep
        // and then waits for it to finish (`stepDone`), and the sweep only
        // advanced in play mode — so a beat that actually moved the water
        // waited for ever. The ending's `{ tide: 1 }` froze the game on the
        // last scene for anyone who killed Nereth at LOW or HIGH (S138); the
        // test run only ever got through because it happened to win at MID.
        this.tide.update();
        if (this.cutscene) {
          const done = this.cutscene.update();
          if (done && this._theEnd) {
            this._theEnd = false; this.cutscene = null; this.enterCredits();
            return;
          }
          if (done) {
            this.cutscene = null; this.mode = 'play'; this.updateMusic();
            const next = this._pendingCutscene; this._pendingCutscene = null;
            // A case opened by the shard says so as the scene lets go.
            if (this._charmLine) {
              const l = this._charmLine; this._charmLine = null; this.audio.jingle('fanfareShort');
              this.say(l, next ? { onClose: () => this.startCutscene(next) } : undefined);
            } else if (next) this.startCutscene(next);
          }
        } else this.mode = 'play';
        return;
      case 'menu': this.menu.update(); return;
      case 'gameover': this.updateGameOver(); return;
    }

    // --- play mode ---
    // THE LOW-HEALTH PULSE. Above the dialogue and hitstop returns on purpose:
    // a player who is one hit from death is still one hit from death while a
    // text box is open, and a freeze is exactly when they most want telling.
    // Off `this.frame` rather than a countdown so it cannot drift, and gated on
    // being alive so the game-over screen is not scored by it.
    if (this.player && this.progress.hearts > 0
        && (this.progress.hearts - 1) * LOW_HEART_DIVISOR < this.progress.maxHearts
        && this.frame % LOW_HEART_EVERY === 0) {
      this.audio.sfx('lowHeart');
    }
    this.tide.update();
    // Before anything reads a charm this frame. It has to run above the
    // dialogue early-return too: a charm going dark while a text box is open
    // would be a rule the player never sees applied.
    this.scrim.update();
    if (this.bannerTime > 0 && !this.veiled() && this.fadeAmount < 1) this.bannerTime--;
    this.tickItemShow();
    if (this.lure) { if (--this.lure.life <= 0) this.lure = null; }

    if (this.dialogue.active) { this.dialogue.update(); this.flushPending(); return; }

    if (this.entryWalk <= 0 && (this.input.pressed('start') || this.input.pressed('select')) && !this.veiled() && !this.transition) {
      // START is the item menu and SELECT the map; Seasons goes to white
      // before either comes up (MENU_FADE_OPEN), and if both are held when
      // the white is reached it is the save screen instead (bank2.s
      // b2_updateMenus, menuStateFadeIntoMenu).
      const kind = this.input.pressed('start') ? 'inventory' : 'map';
      this.fadeOut(() => {
        const both = this.input.down('start') && this.input.down('select');
        this.menu.open(both ? 'save' : kind);
      }, true, MENU_FADE_OPEN);
      return;
    }

    if (this.transition) { this.updateTransition(); this.flushPending(); return; }
    // A race's clock (S155): stopped by a screen scroll and a text box, both
    // above; running through a conch sweep, below — changing the sea costs time.
    if (this.race && --this.race.t <= 0) this.loseRace();
    this.updateDive();
    // The sweep was already stepped at the top of play mode. Stepping it again
    // here ran the wave front at double speed and made TIDE_SWEEP_FRAMES mean
    // half what it said; it also stretched the conch lock-out, because nothing
    // below this line runs during a sweep, so the player's own timers stall
    // for its whole length.
    if (this.tide.busy) return;
    if (this.veiled()) return;

    // Hitstop. Everything above this line has already run for the frame —
    // audio, the tide sweep, the shake, the HUD timers — and everything below
    // it is the entity simulation. That is the whole of the mechanism; see
    // `freeze`.
    if (this.hitstop > 0) { this.hitstop--; return; }

    // The coin's swap waits for the sweep to finish; see onTideChanged.
    if (this.coinSwapPending > 0 && --this.coinSwapPending === 0) this.runCoinSwap();
    this.placeCoinIfHere();

    this.updatePhaseShift();

    // The walk into a boss's room holds the d-pad the way he came and
    // nothing else (no menu above, no sword) until it is done.
    if (this.entryWalk > 0 && this.player) {
      this.entryWalk--;
      const real = this.input;
      this.input = forcedPad(this.entryWalkDir);
      try { this.player.update(this); } finally { this.input = real; }
    } else if (this.player) this.player.update(this);
    for (const e of this.entities) {
      if (e === this.player || e.remove) continue;
      if (e.update) e.update(this);
    }
    this.flushPending();
    this.entities = this.entities.filter(e => !e.remove);

    // AFTER the player has moved and before anything draws. Not during a
    // transition or a tide sweep — both return above this line, and a camera
    // moving under the sweep's snapshot would smear the wipe.
    this.camera.update(this.room, this.player);

    this.updateBridge();
    this.updateDoorSlide();
    this.updateBossDoors();
    this.checkRoomExit();
    this.checkWarpTile();
    this.checkPuzzle();
  }

  // ------------------------------------------------------------ slate slots
  //
  // THE SLATE SLOTS (S212; Ages' INTERAC_SLATE_SLOT, slateSlot.s and
  // scriptHelper.s slateSlot_placeSlate, the Ancient Tomb's room $58a). A
  // room's `slateRoom` names its slots, each cut at a height in a wall: Link
  // leans on one for SLATE_PUSH_FRAMES holding a slate (Player.tryPush) and it
  // goes in, SND_DOORCLOSE and the filled-slate tile, as the cartridge does.
  // OURS: he reaches a `low` slot standing dry, a `mid` one wading and a
  // `high` one swimming, so the sea decides which slot he can fill. The last
  // slate sinks the dais walls round `opens` and stands the stair up there.
  // Each slot is remembered in the save (`<map>:<room>:slot<i>`).

  /** The save key of slot `i` of `room`. */
  slotKey(room, i) { return `${this.mapId}:${room.key}:slot${i}`; }

  /** Is tx,ty a slate slot of this room (filled or not)? */
  isSlot(tx, ty) {
    const k = this.room && this.room.def.slateRoom;
    return !!(k && k.slots.some(s => s.at[0] === tx && s.at[1] === ty));
  }

  /** How high the sea has Link: 'low' dry, 'mid' wading, 'high' swimming. */
  linkHeight() {
    const p = this.player;
    if (!p) return 'low';
    return p.inDeep ? 'high' : p.inShallow ? 'mid' : 'low';
  }

  /** Leaned on long enough: put a slate in, or say why not. */
  trySlot(tx, ty) {
    const room = this.room, k = room && room.def.slateRoom;
    if (!k) return false;
    const i = k.slots.findIndex(s => s.at[0] === tx && s.at[1] === ty);
    if (i < 0 || this.progress.secrets[this.slotKey(room, i)]) return false;
    const s = k.slots[i];
    if (this.dialogue.active) return true;
    if (!(this.progress.slates > 0)) {
      // TX_5111, the cartridge's own words.
      this.say('It looks like something fits in this hole.');
      return true;
    }
    const H = ['low', 'mid', 'high'];
    const have = H.indexOf(this.linkHeight()), want = H.indexOf(s.height);
    if (this.player && this.player.underwater) { this.say('It\'s up above you, out of the water.'); return true; }
    if (want > have) { this.audio.sfx('deny'); this.say('Too high to reach!'); return true; }
    if (want < have) { this.audio.sfx('deny'); this.say('It\'s under the water, below you!'); return true; }
    this.progress.slates--;
    this.progress.secrets[this.slotKey(room, i)] = true;
    room.setTile(tx, ty, getTileDef(room.baseName(tx, ty)).slotFilled);
    this.audio.sfx('plank');
    if (k.slots.every((_, j) => this.progress.secrets[this.slotKey(room, j)])) this.openDais(room, true);
    return true;
  }

  /** The dais round `opens` sinks and the stair stands up (S212). */
  openDais(room, live) {
    const k = room.def.slateRoom;
    const [x0, y0, x1, y1] = k.dais;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x !== x0 && x !== x1 && y !== y0 && y !== y1) continue;
      if (k.slots.some(s => s.at[0] === x && s.at[1] === y)) continue;
      room.setTile(x, y, k.floor);
      if (live) this.spawnEffect('puff', x * TILE, y * TILE);
    }
    room.setTile(k.opens[0], k.opens[1], k.stair);
    if (live) { this.audio.jingle('secret'); this.say(k.say || 'The dais sinks into the floor.'); }
  }

  /** On the way in: the slots and the dais as the save has them. */
  restoreSlates(room) {
    const k = room.def.slateRoom;
    const [x0, y0, x1, y1] = k.dais;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) room.setTile(x, y, null);
    let all = true;
    k.slots.forEach((s, i) => {
      if (this.progress.secrets[this.slotKey(room, i)]) {
        room.setTile(s.at[0], s.at[1], getTileDef(room.baseName(s.at[0], s.at[1])).slotFilled);
      } else all = false;
    });
    if (all) this.openDais(room, false);
  }

  /**
   * THE HELD BRIDGE (S211; Ages' INTERAC_EXTENDABLE_BRIDGE). A room's
   * `bridgeRoom` names a plate and the planks over a hole, near end first.
   * While the plate is down a plank goes down every BRIDGE_PLANK_FRAMES from
   * the near end; while it is up they come up again from the far end, each
   * with SND_DOORCLOSE, as extendableBridge.s lays and lifts them. A plank
   * coming up under Link leaves him over the hole, and he falls.
   */
  updateBridge() {
    const k = this.room && this.room.def.bridgeRoom;
    if (!k) return;
    const r = this.room, b = r._bridge;
    const held = this.entities.some(e => e instanceof FloorSwitch && e.pressed
      && Math.floor(e.cx / TILE) === k.plate[0] && Math.floor(e.cy / TILE) === k.plate[1]);
    const want = held ? k.planks.length : 0;
    if (b.laid === want) { b.t = BRIDGE_PLANK_FRAMES; return; }
    if (--b.t > 0) return;
    b.t = BRIDGE_PLANK_FRAMES;
    if (held) {
      const [x, y] = k.planks[b.laid++];
      r.setTile(x, y, getTileDef(r.baseName(x, y)).bridge[k.dir || 'H']);
    } else {
      const [x, y] = k.planks[--b.laid];
      r.setTile(x, y, null);
    }
    this.audio.sfx('plank');
  }

  // ------------------------------------------------------- phase-shifted foes
  //
  // An entity authored with `phase: n` only genuinely exists while the tide is
  // at level n. At any other level it is somewhere adjacent to the room rather
  // than in it: not drawn, not dangerous, and — this is the part that matters —
  // NOT HITTABLE, so a sword swing into an empty-looking room does not
  // silently connect with something the player cannot see.
  //
  // The Brineglass Lens is what changes that. While it is up, a phased-out
  // enemy is drawn as a ghost and can be hit. It still cannot hurt you: it is
  // not in your tide level, and a preview that could kill you would make the
  // Lens a risk rather than the thing that removes one.
  //
  // Note this pass runs BEFORE the entity updates, so an enemy's own update
  // sees the flags this sets on the same frame.

  updatePhaseShift() {
    const lensUp = this.player ? this.player.lensT > 0 : false;
    for (const e of this.entities) {
      // `Boss.phase` is that class's own combat-phase index (0, 1, 2 as the
      // fight escalates), not a Lens tide-affinity marker — but it lands in
      // the same `.phase` field a phased enemy's spawn option sets
      // (`Entity`'s constructor), and phase indices alias the tide-level
      // enum (LOW=0/MID=1/HIGH=2) closely enough that nothing here ever
      // threw. The result: the instant any boss's fight advanced to a phase
      // index that didn't equal the room's own tide level, this loop treated
      // it as phased out — hidden, harmless, and with `invuln` re-armed to
      // at least 2 every frame, one frame before `Boss.update` could ever
      // decrement it to 0. That pins `hurt()`'s `if (this.invuln > 0) return
      // false` open forever: every boss in the game became unkillable the
      // moment its second combat phase began, unless that phase's index
      // happened to match its fight's tide level by coincidence. Minibosses
      // share `Boss`, so the exclusion reads a permanent instance marker
      // (`_bossClass`, set once in the `Boss` constructor) rather than the
      // `isBoss` flag, which minibosses deliberately clear (see
      // `gridLocked`'s comment) — and rather than an `instanceof Boss` check,
      // which would need importing the class here for no other reason this
      // loop needs.
      if (e.phase == null || e.dead || e._bossClass) continue;
      // The BASE level, deliberately: a phased enemy belongs to a tide state
      // of the world, not to the patch of floor it happens to stand on. An
      // anchor holding one corner of the room at MID must not summon half a
      // creature into it.
      const here = this.tide.level === e.phase;
      e.phasedOut = !here;
      if (here) {
        if (e._phaseWas) { e.hidden = false; e.harmless = !!e._phaseHarmless; e.lensGhost = false; }
        e._phaseWas = false;
        continue;
      }
      if (!e._phaseWas) { e._phaseWas = true; e._phaseHarmless = !!e.harmless; }
      // Never a threat from the other level, Lens or no Lens.
      e.harmless = true;
      e.hidden = !lensUp;
      // Seen through the Lens it flickers with the other tide's room (S220;
      // it was drawn see-through, which the Game Boy cannot do).
      e.lensGhost = lensUp;
      // `Entity.hurt` early-returns on invuln, which is how "not hittable" is
      // expressed without every damage source needing to learn about phases.
      // Re-armed every frame so it lapses the instant the Lens comes up.
      if (!lensUp) e.invuln = Math.max(e.invuln, 2);
    }
  }

  /** The Bottled Tide's one step. Kept here so bosses can watch for it. */
  forceTideStep() {
    if (!this.tide.force()) return false;
    this.roomEvent('bottle', { level: this.tide.level });
    return true;
  }

  /**
   * Move an entity to the nearest tile it can legally stand on. Used when
   * terrain appears underneath something — a Reefseed pillar growing on an
   * occupied tile is the case it exists for. `findSafeTile` already knows how
   * to search; this is the one-line policy on top of it.
   */
  /**
   * Search the floor at a tile with the Dredge Line. Reads the room's own
   * `buried` list — the same one the shovel read, because a world of water
   * should be searched by dredging it rather than by digging a hole in the
   * sea. One find per tile, recorded in `secrets` so it stays found.
   */
  dredgeTile(tx, ty, line) {
    const room = this.room;
    if (!room) return false;
    const buried = (room.def.buried || []).find(b => b[0] === tx && b[1] === ty);
    if (!buried) return false;
    const key = `${this.mapId}:${room.key}:dredge:${tx},${ty}`;
    if (this.progress.secrets[key]) return false;
    this.progress.secrets[key] = true;
    this.spawnPickup(tx * TILE, ty * TILE, buried[2], { grabDelay: 14 });
    this.audio.jingle('secret');
    this.roomEvent('dredge', { tx, ty });
    return true;
  }

  shoveOffTile(e) {
    const safe = findSafeTile(this, e);
    if (!safe) return false;
    e.x = safe.x; e.y = safe.y;
    this.spawnEffect('puff', e.x, e.y);
    return true;
  }

  // --------------------------------------------------------- anchor tuning
  //
  // ANCHOR_RADIUS_TILES and ANCHOR_SHAPE are `guessed` and are meant to be
  // settled by throwing the thing, not by arithmetic — so both are tunable in
  // the hand. KeyU cycles the radius 1-4 and back to the constant; KeyY swaps
  // the footprint between a square and a disc.
  //
  // Both re-apply to an anchor ALREADY DOWN, so the water changes shape under
  // the key press and two radii can be compared without re-throwing.
  //
  // NEITHER TOUCHES DETERMINISM. The default is null — meaning "use the
  // constant" — no replay or checker ever sets them, and the value is read once
  // at placement into the override's own `r`, so a recorded replay carries the
  // radius it was recorded with whatever the key was last left on.

  cycleAnchorRadius() {
    const cur = this.anchorRadius;
    this.anchorRadius = cur == null ? 1 : (cur >= 4 ? null : cur + 1);
    this.retuneAnchor();
    const shown = this.anchorRadius == null ? ANCHOR_RADIUS_TILES + ' (default)' : this.anchorRadius;
    this.bannerText = 'anchor radius ' + shown;
    this.bannerTime = BANNER_FRAMES;
  }

  cycleAnchorShape() {
    const cur = this.anchorShape || ANCHOR_SHAPE;
    this.anchorShape = cur === 'square' ? 'disc' : 'square';
    this.retuneAnchor();
    this.bannerText = 'anchor ' + this.anchorShape;
    this.bannerTime = BANNER_FRAMES;
  }

  retuneAnchor() {
    for (const o of this.tide.overrides) {
      if (o.src !== 'anchor') continue;
      o.r = this.anchorRadius != null ? this.anchorRadius : ANCHOR_RADIUS_TILES;
      o.shape = this.anchorShape || ANCHOR_SHAPE;
    }
    this.tide.touch();
    if (this.player) this.player.reconcileWithTide(this);
  }

  /** The local tide under Link, shown in the debug overlay when it differs. */
  debugTideHere() {
    if (!this.player || !this.room) return '';
    const tx = Math.floor(this.player.cx / TILE), ty = Math.floor(this.player.cy / TILE);
    const here = this.tide.levelAt(tx, ty, this.room);
    const r = this.anchorRadius != null ? this.anchorRadius : ANCHOR_RADIUS_TILES;
    const tail = ` r=${r}${this.anchorRadius == null ? '*' : ''}/${this.anchorShape || ANCHOR_SHAPE}`;
    return (here === this.tide.level ? '' : ` here=${here}`) + tail;
  }

  /**
   * Outline the held patch. Debug-only: in normal play the frozen edge has to
   * read from the water itself, and drawing a ring over the room would be a
   * confession that it does not.
   */
  drawAnchorField(ctx, ox, oy) {
    const room = this.room;
    if (!room) return;
    for (const o of this.tide.overrides) {
      if (o.mapId !== this.mapId || o.roomKey !== room.key) continue;
      ctx.fillStyle = 'rgba(120, 220, 255, 0.85)';
      for (let ty = 0; ty < room.th; ty++) {
        for (let tx = 0; tx < room.tw; tx++) {
          if (!this.tide.covers(o, tx, ty)) continue;
          // Only the boundary: a tile inside the patch whose neighbour is not.
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (this.tide.covers(o, tx + dx, ty + dy)) continue;
            const x = ox + tx * TILE, y = oy + ty * TILE;
            if (dx) ctx.fillRect(dx > 0 ? x + TILE - 1 : x, y, 1, TILE);
            else ctx.fillRect(x, dy > 0 ? y + TILE - 1 : y, TILE, 1);
          }
        }
      }
    }
  }

  /**
   * KeyI: the middle of the view (where the camera is taking Link) and where
   * the camera is in the room. Drawn in SCREEN space — this is the one thing on
   * the playfield that is about the window rather than about the room.
   */
  drawCameraDebug(ctx) {
    const room = this.room;
    if (!room) return;
    ctx.fillStyle = 'rgba(255, 216, 96, 0.9)';
    ctx.fillRect(VIEW_W / 2 - 3, HUD_H + VIEW_H / 2, 7, 1);
    ctx.fillRect(VIEW_W / 2, HUD_H + VIEW_H / 2 - 3, 1, 7);
    // The room, drawn as a bar, with the camera window inside it. A 1x1 room
    // shows a full bar and a window that fills it, which is the picture of the
    // camera being a no-op there.
    const bw = 60, bx = SCREEN_W - bw - 2, by = HUD_H + 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx, by, bw, 6);
    ctx.fillStyle = 'rgba(140, 240, 255, 0.9)';
    ctx.fillRect(bx + Math.round(this.camera.x / room.pw * bw), by,
      Math.max(2, Math.round(VIEW_W / room.pw * bw)), 6);
    drawText(ctx, `cam ${this.camera.x},${this.camera.y} ${room.sw}x${room.sh}`,
      2, HUD_H + 2, '#ffd860');
  }

  updateGameOver() {
    if (this.deathKnock > 0) {
      // The killing hit's knockback, as it runs in play: the freeze first,
      // then the shove a frame at a time.
      if (this.hitstop > 0) { this.hitstop--; return; }
      const p = this.player;
      if (p.flicker > 0) p.flicker--;
      moveEntity(this, p, p.knockX, p.knockY);
      p.knockTime = Math.max(0, p.knockTime - 1);
      if (--this.deathKnock <= 0) this.startDeathSpin();
      return;
    }
    this.deathTime++;
    const menuAt = this.gameOverMenuAt();
    // runSaveAndQuitMenu: restartSound, then MUS_GAMEOVER — whatever was
    // still playing stops, and is not picked up again after.
    if (this.deathTime === menuAt) { this.audio.stop(); this.audio.jingle('gameOver'); }
    if (this.deathTime < menuAt + GAMEOVER_FADE_IN_FRAMES) return;
    if (this.deathPicked >= 0) {
      if (--this.deathPickT <= 0) this.gameOverChoose(this.deathPicked);
      return;
    }
    const i = this.input;
    // The cursor stops at either end; it does not wrap (saveQuitMenu_state1).
    if (i.pressed('up') && this.deathCursor > 0) { this.deathCursor--; this.audio.sfx('cursor'); }
    if (i.pressed('down') && this.deathCursor < 2) { this.deathCursor++; this.audio.sfx('cursor'); }
    if (i.pressed('a') || i.pressed('start')) {
      this.deathPicked = this.deathCursor;
      this.deathPickT = GAMEOVER_PICK_FRAMES;
      this.audio.sfx('confirm');
    }
  }

  /** CONTINUE goes on without saving; SAVE & CONT. saves and goes on; SAVE &
   *  QUIT saves and goes back to the title. All three come back on a full
   *  bar at the respawn point, as Seasons' do. */
  gameOverChoose(i) {
    this.deathPicked = -1;
    this.respawn({ save: i > 0 });
    if (i === 2) {
      this.audio.stop();
      this.mode = 'title';
      this.title.reset();
      this.audio.play('title');
    }
  }

  // ------------------------------------------------------------------- draw

  draw() {
    const ctx = this.ctx;
    if (this.mode === 'title') { this.title.draw(ctx); return; }
    if (this.mode === 'credits') {
      this.credits.draw(ctx);
      const w = this.credits.whiteness();
      if (w > 0) this.screen.fade(w, true);
      return;
    }
    if (this.mode === 'theend') {
      // Seasons' own sunset (GFXH_CREDITS_THE_END), coming in from the
      // credits' white (stage3 state0, fadeinFromWhiteWithDelay).
      drawScreen(ctx, 'creditsTheEnd', 0, 0);
      const fin = CREDITS_FADE[2];
      if (this.endTime < fin) this.screen.fade(1 - this.endTime / fin, true);
      return;
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    let ox = 0, oy = HUD_H;
    if (this.shakeTime > 0) {
      // draw() runs at display rate, not at the fixed 60 Hz step, so this must
      // not touch a stream — a slow machine would draw a different number of
      // times per update and silently advance the run's randomness. noise1 is
      // a pure hash of the frame counter: same shake, no state consumed.
      // Each axis jumps by one of SHAKE_OFFSETS, picked afresh every frame.
      ox += SHAKE_OFFSETS[Math.floor((noise1(this.frame * 2) + 1) * 2) & 3];
      oy += SHAKE_OFFSETS[Math.floor((noise1(this.frame * 2 + 1) + 1) * 2) & 3];
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HUD_H, VIEW_W, VIEW_H);
    ctx.clip();

    if (this.transition) this.drawTransition(ctx, ox, oy);
    else this.drawScene(ctx, ox - this.camera.x, oy - this.camera.y);
    if (this.debugCam && !this.transition) this.drawCameraDebug(ctx);

    ctx.restore();
    // Under the HUD and the banner, over the world: the blank IS the field.
    if (this.reveal > 0) this.drawReveal(ctx);

    drawHud(ctx, this);
    // Nor on a held black (the intro's cards): it waits for the room.
    if (!this.veiled() && this.fadeAmount < 1) drawAreaBanner(ctx, this);
    // No boss health bar (S215): Seasons never shows one; a boss tells you
    // it is hurt by flashing and by how it fights.
    if (this.race) this.drawRaceClock(ctx);
    this.dialogue.draw(ctx);

    if (this.mode === 'menu') this.menu.draw(ctx);
    if (this.mode === 'gameover') this.drawGameOver(ctx);

    // THE FADE IS A VEIL OVER THE WORLD, NOT OVER THE PRESENTATION. A cutscene
    // that fades to black and then holds a card is asking for the card to be
    // ON the black — which is what the ending's last beat and the Keep's
    // entrance were both written to do. Drawn under the fade, the card was
    // painted and then painted over: `shownArt()` returned its name, the
    // caption's hold ran its full length, and the screen was empty.
    if (this.fadeAmount > 0) this.screen.fade(this.fadeAmount, this.fadeWhite);
    if (this.mode === 'cutscene' && this.cutscene) this.cutscene.draw(ctx);
    if (this.debug) this.drawDebug(ctx);
  }

  /**
   * Seasons' door: the HUD over a blank field for
   * DOOR_REVEAL_BLANK frames, then the room uncovered one 8 px column a
   * frame, right then left, out from DOOR_REVEAL_FROM (footage 3676-3701,
   * 8615-8639, 14188-14211).
   */
  drawReveal(ctx) {
    const k = Math.max(0, this.reveal - DOOR_REVEAL_BLANK);
    const W = DOOR_REVEAL_STEP_PX;
    let l = DOOR_REVEAL_FROM, r = DOOR_REVEAL_FROM;
    if (k > 0) {
      l = DOOR_REVEAL_FROM - W * Math.floor((k - 1) / 2);
      r = DOOR_REVEAL_FROM + W + W * Math.floor(k / 2);
    }
    ctx.fillStyle = REVEAL_BLANK;
    if (l > 0) ctx.fillRect(0, HUD_H, l, VIEW_H);
    if (r < VIEW_W) ctx.fillRect(r, HUD_H, VIEW_W - r, VIEW_H);
  }

  drawScene(ctx, ox, oy) {
    const room = this.room;
    if (!room) return;
    // The Brineglass Lens (S220): on its frames the other tide's room is
    // drawn INSTEAD of this one, the Game Boy's way of showing two things in
    // one place (the shadow's flicker), under everything standing in it.
    const ghost = this.lensGhostLevel();
    const base = ghost == null ? room.render(this.tide, this.frame)
      : room.renderAt(this.tide.viewAt(ghost), this.frame);

    if (this.tide.busy) {
      this.tide.drawSweep(ctx, ox, oy, base, () => {
        room.drawAnim(ctx, ox, oy, this.tide, this.frame);
        room.drawOver(ctx, ox, oy, this.tide, this.frame);
      });
      // Link keeps standing there while the water changes around him.
      if (this.player) this.player.draw(ctx, this, ox, oy);
      return;
    }

    ctx.drawImage(base, ox, oy);
    // `renderAt` is the whole room, water and all, in one still.
    if (ghost == null) room.drawAnim(ctx, ox, oy, this.tide, this.frame);
    this.drawDoorSlide(ctx, ox, oy);

    const list = this.entities.slice();
    if (this.player && !list.includes(this.player)) list.push(this.player);
    list.sort((a, b) => (a.depth * 1000 + a.y + a.h) - (b.depth * 1000 + b.y + b.h));
    for (const e of list) { if (e.drawShadow) e.drawShadow(ctx, this, ox, oy); }
    for (const e of list) {
      if (e.hidden || (e.lensGhost && ghost == null)) continue;
      e.draw(ctx, this, ox, oy);
      if (e.wades) e.drawPuddle(ctx, this, ox, oy);
    }

    room.drawOver(ctx, ox, oy, this.tide, this.frame);

    this.drawSiltGlints(ctx, ox, oy);
    if (this.charm('wreckersEye')) this.drawWrecksGlimmer(ctx, ox, oy);
    if (this.debug && this.tide.overrides.length) this.drawAnchorField(ctx, ox, oy);
    if (room.dark && !flag(this.progress, 'lantern')) this.drawDarkness(ctx, ox, oy);
    if (this.itemShow) this.drawItemShow(ctx, ox, oy);
  }

  /**
   * The Wrecker's Eye: unopened chests and dredgeable ground wink through the
   * terrain. A glimmer, not an outline — it says "there is something here"
   * without saying what, which is the difference between a hint and a map.
   *
   * NOTHING HERE CONSUMES RANDOMNESS. This is a draw path, and draw runs at
   * display rate while update runs at a fixed step, so a draw from a stream
   * would desync the run on a slow machine. The twinkle is a pure function of
   * `frame` and the tile's own coordinates — the same rule the screen shake
   * and the Lens shimmer follow.
   */
  drawWrecksGlimmer(ctx, ox, oy) {
    const room = this.room;
    if (!room) return;
    for (const e of this.entities) {
      if (!(e instanceof Chest) || e.opened) continue;
      this.glimmerAt(ctx, ox + e.x + 8, oy + e.y + 8, e.x + e.y);
    }
    for (let ty = 0; ty < room.th; ty++) {
      for (let tx = 0; tx < room.tw; tx++) {
        const name = room.baseName(tx, ty);
        if (!transformFor(name, 'dredge')) continue;
        this.glimmerAt(ctx, ox + tx * TILE + 8, oy + ty * TILE + 8, tx * 7 + ty * 13);
      }
    }
  }

  /**
   * SILT THE SEA IS COVERING GLINTS (S255, the human's pick): two of Seasons'
   * twinkles, out of step, on every wet silt cache, so it is the wet cache,
   * where the Dredge Line works, that catches the eye, not the dry one. A
   * pure function of `frame` and the cell, like every glimmer here.
   */
  drawSiltGlints(ctx, ox, oy) {
    const room = this.room;
    if (!room || !this.mapId || this.mapId[0] !== 'd') return;
    for (let ty = 0; ty < room.th; ty++) {
      for (let tx = 0; tx < room.tw; tx++) {
        if (room.baseName(tx, ty) !== 'dSilt') continue;
        if (room.tile(tx, ty, this.tide).name !== 'dSiltWet') continue;
        const x = ox + tx * TILE, y = oy + ty * TILE, k = tx * 7 + ty * 13;
        this.glimmerAt(ctx, x + 5, y + 4, k, SILT_GLINT_PERIOD);
        this.glimmerAt(ctx, x + 11, y + 11, k + Math.floor(SILT_GLINT_PERIOD / 18), SILT_GLINT_PERIOD);
      }
    }
  }

  // Seasons' own twinkle (INTERAC_SPARKLE, S220), played through once every
  // WRECK_GLIMMER_PERIOD frames; it was a hand-drawn cross faded in and out,
  // which the Game Boy cannot draw. Drawn straight off the frame counter, not
  // spawned, so it adds nothing to the effect count.
  glimmerAt(ctx, cx, cy, phase, period = WRECK_GLIMMER_PERIOD) {
    let t = (this.frame + phase * 9) % period;
    for (let i = 0; i < TWINKLE_HOLDS.length; i++) {
      if (t < TWINKLE_HOLDS[i]) {
        sprites.draw(ctx, 'fx_twinkle' + i, cx - 16, cy - 16);
        return;
      }
      t -= TWINKLE_HOLDS[i];
    }
  }

  /**
   * The Brineglass Lens: the tide level the room is drawn at THIS frame, or
   * null for the level actually played. L1 shows the next level on every
   * other frame; L2 shows both other levels, the next one twice as often, so
   * the two are told apart by how solid they look (LENS_FLICKER_L2). Drawn
   * as the room itself, under the entities, on its own frames: the Game Boy
   * shows two things in one place by flickering them (S220). It was a
   * see-through copy laid over the screen with a tint.
   *
   * The FIELD at that base, not the bare level (see Tide.viewAt): an anchored
   * patch is the one part of the room that will not change, and the preview
   * has to say so. A plain function of `frame`, consuming nothing.
   */
  lensGhostLevel() {
    const p = this.player;
    if (!p || p.lensT <= 0 || !this.room) return null;
    const cycle = itemLevel(this.progress, 'lens') >= 2 ? LENS_FLICKER_L2 : LENS_FLICKER_L1;
    const ahead = cycle[this.frame % cycle.length];
    return ahead ? (this.tide.level + ahead) % TIDE_COUNT : null;
  }

  drawTransition(ctx, ox, oy) {
    const t = this.transition;
    const k = t.t / this.transitionFrames(t.dir);
    const d = { right: [-1, 0], left: [1, 0], down: [0, -1], up: [0, 1] }[t.dir];
    const sx = Math.round(d[0] * VIEW_W * k), sy = Math.round(d[1] * VIEW_H * k);
    ctx.drawImage(this.roomSnapshot.canvas, ox + sx, oy + sy);
    const nb = t.to.render(this.tide, this.frame);
    // The snapshot is already a screen window; the incoming room is a whole
    // room canvas, so it is blitted back by the camera it will arrive under.
    const nx = ox + sx - d[0] * VIEW_W - t.camTo.x, ny = oy + sy - d[1] * VIEW_H - t.camTo.y;
    ctx.drawImage(nb, nx, ny);
    t.to.drawAnim(ctx, nx, ny, this.tide, this.frame);
    t.to.drawOver(ctx, nx, ny, this.tide, this.frame);
    if (this.player) this.player.draw(ctx, this, ox + sx - t.camFrom.x, oy + sy - t.camFrom.y);
  }

  drawDarkness(ctx, ox, oy) {
    const p = this.player;
    const cx = ox + (p ? p.cx : VIEW_W / 2), cy = oy + (p ? p.cy : VIEW_H / 2);
    // Two charms carry a light, one in the MID case and one in the HIGH: the
    // Lamplighter's Wick and the Drowned Lantern do the same thing at
    // different tides, on purpose. A dark room you can cross at MID and not at
    // HIGH is a room the tide has made darker, which is the point.
    const lit = this.charm('lamplighter') || this.charm('drownedLantern');
    const r = lit ? LANTERN_RADIUS : 54;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.7, lit ? 'rgba(0,0,0,0.30)' : 'rgba(0,0,0,0.55)');
    g.addColorStop(1, lit ? 'rgba(0,0,0,0.60)' : 'rgba(0,0,0,0.88)');
    ctx.fillStyle = g;
    ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H);
  }

  drawItemShow(ctx, ox, oy) {
    const p = this.player;
    if (!p) return;
    const s = this.itemShow;
    // Through the scene's own offset, which carries the camera: in a room
    // bigger than the screen the prize used to float wherever Link would have
    // been had the view never scrolled.
    let x = ox + p.x + (s.hands === 1 ? ITEM_HOLD_ONE_HAND_X : 0), y = oy + p.y - ITEM_HOLD_RISE;
    if (s.chest) {
      // Rising out of the chest, as Seasons draws it.
      const a = (s.age || 0) - CHEST_ITEM_DELAY;
      if (a < 0) return;
      let rise = 0;
      for (let i = 0; i < Math.min(a, CHEST_ITEM_RISE.length); i++) rise += CHEST_ITEM_RISE[i];
      x = ox + s.chest.x; y = oy + s.chest.y - 4 - rise;
    }
    // A trade item carries its own sprite and its own palette; an inventory
    // item is looked up. Both are held in the same place, over Link's head.
    if (s.sprite) { sprites.draw(ctx, s.sprite, x, y, s.pal ? { pal: s.pal } : undefined); return; }
    sprites.draw(ctx, itemIcon(s.id, s.lv), x, y,
      { pal: ITEMS[s.id] && ITEMS[s.id].pal });
  }

  /** The game over screen, once Link has collapsed: Seasons' own, off the
   *  cartridge (tools/rip-save.py), the acorn on the choice. */
  drawGameOver(ctx) {
    const k = this.deathTime - this.gameOverMenuAt();
    if (k < 0) return;
    drawScreen(ctx, 'gameOverMenu');
    const flicker = this.deathPicked >= 0 && (this.deathPickT & 4);
    if (!flicker) {
      const a = screenImage('saveAcorn');
      drawScreen(ctx, 'saveAcorn', a.ax, a.ay + 24 * this.deathCursor);
    }
    // In from white, as Seasons' palette thread brings it in.
    paletteFade(ctx, 1 - k / GAMEOVER_FADE_IN_FRAMES, true);
  }

  drawDebug(ctx) {
    const p = this.player;
    const lines = [
      `${this.mapId} ${this.room ? this.room.key : '-'} tide=${this.tide.level}${this.debugTideHere()}`,
      p ? `x=${p.x.toFixed(0)} y=${p.y.toFixed(0)} z=${p.z.toFixed(1)} ${p.dir}` : '',
      `ents=${this.entities.length} fps~${this.fps || 0}`,
    ];
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, SCREEN_H - 28, SCREEN_W, 28);
    lines.forEach((l, i) => drawText(ctx, l, 2, SCREEN_H - 27 + i * 9, '#8fa'));
  }
}

/** The room's tide floor, every tile of it blue (S208)? */
export function floorIsBlue(room) {
  let any = false;
  for (let ty = 0; ty < room.th; ty++) for (let tx = 0; tx < room.tw; tx++) {
    const d = getTileDef(room.baseName(tx, ty));
    if (!d || d.floorColour == null) continue;
    any = true;
    if (d.floorColour !== 2) return false;
  }
  return any;
}
function paintFloorBlue(room) {
  for (let ty = 0; ty < room.th; ty++) for (let tx = 0; tx < room.tw; tx++) {
    const d = getTileDef(room.baseName(tx, ty));
    if (d && d.floorColour === 0) room.setTile(tx, ty, d.floorFlip);
  }
}
