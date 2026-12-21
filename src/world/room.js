// Room: one or more 10x8 tile screens. Owns its tile grid, collision queries, a
// cached render of its static layer, and its spawn lists.
//
// ROOM DEFINITION FORMAT (contract for map data files):
//
//   {
//     size: [2, 1],                 // OPTIONAL, in SCREENS. Default [1,1].
//     map: [                        // 8*sh rows of 10*sw characters
//       'TTTTTTTTTT',
//       'Tgggggggg T',              // (extra whitespace is stripped)
//       ...
//     ],
//     legend: 'coast',              // name from LEGENDS, or an inline {char:tile} object
//     entities: [                   // compact tuples: [type, tileX, tileY, opts?]
//       ['octorok', 3, 4],
//       ['chest', 5, 2, { item: 'bombs' }],
//     ],
//     warps: [                      // [tileX, tileY, mapId, floor, roomX, roomY, opts?]
//       [4, 7, 'd1', 0, 3, 7],
//     ],
//     music: 'overworld',           // optional music override
//     tint: 'cave',                 // optional palette tint key
//     dark: false,                  // unlit room (needs a lit torch / Light Ring)
//     name: 'Tidewatch Village',    // optional display name for the map screen
//   }
//
// Coordinates: tileX 0..room.tw-1, tileY 0..room.th-1. Pixel space within a
// room is tileX*16 .. tileX*16+15 and tileY*16 .. tileY*16+15.
//
// A ROOM'S SIZE IS IN SCREENS, AND ITS GRID IS ONE GRID.
//
// A 2x1 room's `map` is eight rows of TWENTY characters — not two 10-wide grids
// laid side by side. That is deliberate: the parser asserts the grid matches the
// declared size exactly, which is the thing that stops a 3x1 room being authored
// as three separate screens by accident and then silently read as one.
//
// The internal seams between screens are not boundaries. Nothing in the engine
// knows where they are; `checkRoomExit` fires on the room's own extent
// (`room.pw` / `room.ph`) and the camera slides across the seams. The screen
// grid survives only as the unit the size is counted in.

import { TILE, ROOM_W, ROOM_H, offscreen } from '../core/screen.js';
import { tiles as tileSheet } from '../gfx/art.js';
import { drawWall, drawShore, wallKit } from './cliffs.js';
import { drawDressing } from './dressing.js';
import { F, resolveTile, toggleState, getTileDef, artDef, tileArt, tileVariant, tileEdgeArt, blockRef, tileDefSolid } from './tileset.js';

export const LEGENDS = new Map();

/**
 * The sizes a room may declare, in screens.
 *
 * Closed on purpose. An unbounded room size is a different game: the render
 * cache, the minimap's cell spanning and the camera clamp are all sized against
 * this list, and "whatever the author typed" is not a size any of them were
 * designed for. A size outside the set THROWS at construction rather than
 * warning — a room that is silently the wrong shape strands the dungeon around
 * it and looks like a tile bug.
 */
export const ROOM_SIZES = ['1x1', '2x1', '1x2', '2x2', '3x1'];

/** Validate and normalise a `size` field. Returns [sw, sh]. Throws if illegal. */
export function normaliseSize(size, where = 'room') {
  if (!size) return [1, 1];
  const sw = size[0] | 0, sh = size[1] | 0;
  if (!ROOM_SIZES.includes(`${sw}x${sh}`)) {
    throw new Error(`${where}: illegal room size ${size[0]}x${size[1]}`
      + ` (allowed: ${ROOM_SIZES.join(', ')})`);
  }
  return [sw, sh];
}

/**
 * Tiles per map cell for a map: `[10, 8]` (one Game Boy screen) unless the
 * map declares `cell`. Only one other size is legal, the Oracle dungeon room,
 * for the same reason `ROOM_SIZES` is closed: the camera, the transition and
 * every checker's seam arithmetic were sized against these and nothing else.
 */
export const CELL_SIZES = ['10x8', '15x11'];
export function cellTiles(mapDef) {
  const c = mapDef && mapDef.cell;
  if (!c) return [ROOM_W, ROOM_H];
  if (!CELL_SIZES.includes(`${c[0]}x${c[1]}`)) {
    throw new Error(`${mapDef.id}: illegal cell ${c[0]}x${c[1]} (allowed: ${CELL_SIZES.join(', ')})`);
  }
  return [c[0], c[1]];
}

/** Register a char->tile legend. `base` names another legend to inherit from. */
export function registerLegend(name, mapping, base) {
  const parent = base ? (LEGENDS.get(base) || {}) : {};
  LEGENDS.set(name, { ...parent, ...mapping });
}

export function getLegend(nameOrObj) {
  if (!nameOrObj) return LEGENDS.get('base') || {};
  if (typeof nameOrObj === 'object') return nameOrObj;
  return LEGENDS.get(nameOrObj) || LEGENDS.get('base') || {};
}

export class Room {
  constructor(def, key, mapDef) {
    this.def = def;
    this.key = key;                       // "floor,x,y"
    this.mapId = mapDef ? mapDef.id : '?';
    this.floor = 0; this.rx = 0; this.ry = 0;
    if (key) {
      const p = key.split(',').map(Number);
      this.floor = p[0]; this.rx = p[1]; this.ry = p[2];
    }
    const legend = getLegend(def.legend || (mapDef && mapDef.legend));
    this.legend = legend;
    const ln = def.legend || (mapDef && mapDef.legend);
    this.legendName = typeof ln === 'string' ? ln : null;
    // A map drawn as one country rather than as separate rooms: its walls and
    // shores look across the seam into the next screen. See cliffs.js.
    this.outdoor = !!(mapDef && mapDef.kind === 'overworld');
    this.peer = null;
    this._floorSub = Room.floorSubFor(legend);

    // Size in screens, and the four derived extents everything else asks for.
    // A room with no `size` is 1x1 and every one of these is the old constant,
    // which is how an existing grid parses byte-identically.
    const [sw, sh] = normaliseSize(def.size, `${this.mapId}/${key}`);
    this.sw = sw; this.sh = sh;
    // TILES PER MAP CELL, which is the map's and not the room's. The overworld
    // and every map that says nothing is the Game Boy screen, 10x8. A map
    // declaring `cell: [15, 11]` is an ORACLE DUNGEON: one cell of its map is
    // one 15x11 room with a one-tile wall ring, bigger than the screen, and
    // the camera scrolls inside it — which is how Seasons and Ages build every
    // dungeon room they have, and what a 10x8 room cannot look like.
    const [cw, ch] = cellTiles(mapDef);
    this.cw = cw; this.ch = ch;
    this.tw = sw * cw; this.th = sh * ch;              // tiles
    this.pw = this.tw * TILE; this.ph = this.th * TILE; // pixels

    // Base grid of tile *names* as authored (may be virtual tide tiles).
    this.base = new Array(this.tw * this.th);
    const rows = (def.map || []);
    const chars = new Array(this.tw * this.th);
    for (let y = 0; y < this.th; y++) {
      const row = (rows[y] || '').replace(/\s+$/, '');
      for (let x = 0; x < this.tw; x++) {
        const ch = row[x] !== undefined ? row[x] : ' ';
        const t = legend[ch];
        chars[y * this.tw + x] = ch;
        this.base[y * this.tw + x] = t || legend[' '] || 'void';
      }
    }
    this.expandBlocks(chars, `${this.mapId}/${key}`);
    // Runtime overrides (opened doors, smashed bushes, lifted rocks).
    this.override = new Array(this.tw * this.th).fill(null);

    this.music = def.music || null;
    this.tint = def.tint || null;
    this.dark = !!def.dark;
    this.name = def.name || null;

    this.warps = (def.warps || []).map(w => Array.isArray(w)
      ? { x: w[0], y: w[1], to: { map: w[2], floor: w[3] | 0, rx: w[4], ry: w[5] }, ...(w[6] || {}) }
      : w);

    this._cache = null;
    this._cacheTide = -1;
    this._cacheDirty = true;
    this._alt = new Map();        // parallel caches, keyed like `render`'s
    this.animCells = [];      // [{x,y,artDef,pal}] refreshed with the cache; see `animArtAt`
    // Quadrants of 32x32 objects that overhang an ANIMATED cell. They cannot go
    // into the static canvas — the water is repainted over that cell every
    // frame — so `drawAnim` puts them down straight after it.
    this.animQuads = [];      // [{x,y,art,pal}] refreshed with the cache
    this.overCells = [];      // tiles drawn above entities
    this.visited = false;
    this.cleared = false;     // all enemies defeated at least once (for locked rooms)
  }

  /**
   * Resolve every block footprint in the grid to its cells.
   *
   * A block character marks the FOOTPRINT of one object, so a 3x3 shop is nine
   * of the same character and the loader decides which cell each one is. The
   * scan runs in reading order and CLAIMS a whole w x h rectangle the first
   * time it meets an unclaimed cell of that character, which is what makes two
   * shops side by side — six characters in a row — two shops rather than an
   * ambiguity. Anything that does not fit throws, naming the room: a building
   * one row short renders as a roof with no front, strands whatever was behind
   * it, and validates perfectly.
   */
  expandBlocks(chars, where) {
    const claimed = new Uint8Array(this.tw * this.th);
    for (let y = 0; y < this.th; y++) {
      for (let x = 0; x < this.tw; x++) {
        const i = y * this.tw + x;
        if (claimed[i]) continue;
        const b = blockRef(this.base[i]);
        if (!b) continue;
        const ch = chars[i];
        for (let dy = 0; dy < b.h; dy++) {
          for (let dx = 0; dx < b.w; dx++) {
            const jx = x + dx, jy = y + dy, j = jy * this.tw + jx;
            if (jx >= this.tw || jy >= this.th || chars[j] !== ch || claimed[j]) {
              throw new Error(`${where}: block '${b.name}' at ${x},${y} needs a `
                + `${b.w}x${b.h} footprint of '${ch}' and does not have one`
                + ` (fails at ${jx},${jy})`);
            }
            claimed[j] = 1;
            this.base[j] = b.tiles[dy][dx];
          }
        }
      }
    }
  }

  inBounds(tx, ty) { return tx >= 0 && ty >= 0 && tx < this.tw && ty < this.th; }

  /** Authored (possibly virtual) tile name. */
  baseName(tx, ty) {
    if (!this.inBounds(tx, ty)) return 'void';
    return this.override[ty * this.tw + tx] || this.base[ty * this.tw + tx];
  }

  /**
   * The tide level to resolve one tile against.
   *
   * Every query below takes a `tide` that is EITHER a plain 0/1/2 or the Tide
   * field itself. The field is what the running game passes, and it answers per
   * tile, which is what makes a room able to be dry in one half and flooded in
   * the other. The plain number is what the offline checkers and the
   * level-by-level probes in the harnesses pass, and it stays supported on
   * purpose — "what would this room be at HIGH everywhere" is a question worth
   * being able to ask.
   *
   * `this` is handed to the field so it resolves against THIS room's overrides.
   * A room being drawn during a transition must not pick up the overrides of
   * the room sliding in beside it.
   */
  levelAt(tide, tx, ty) {
    return typeof tide === 'number' ? tide : tide.levelAt(tx, ty, this);
  }

  /** Concrete tile definition at the given tide level or field. */
  tile(tx, ty, tide) {
    if (!this.inBounds(tx, ty)) return getTileDef('void');
    const d = resolveTile(this.baseName(tx, ty), this.levelAt(tide, tx, ty),
      tide && typeof tide === 'object' && tide.toggle != null ? tide.toggle : toggleState());
    const s = this._floorSub;
    return s && s[d.name] ? s[d.name] : d;
  }

  /**
   * THE DUNGEON'S OWN FLOOR, wherever a shared tile names the generic one.
   *
   * The tide tiles (`1`, `2`, `4`...) are shared by every dungeon, and their
   * dry states are the generic `dFloor` and `dFloorWet` — so in every themed
   * dungeon the water went out and left a square of somebody else's floor:
   * brown brick in the Grotto, grey flagstone in the Keep, 1,200-odd cell-
   * states across the six. A theme names its floor as `.` and its worn floor
   * as `,`, so the substitution is read straight off the legend and needs no
   * per-dungeon copy of every tide tile. Both sides carry no flags, which is
   * what makes this a picture change and nothing else — asserted here, so a
   * floor that ever gains one cannot be swapped in silently.
   */
  static floorSubFor(legend) {
    const pairs = [['dFloor', legend['.']], ['dFloorWet', legend[',']], ['dFloorCrack', legend[',']]];
    let sub = null;
    for (const [from, to] of pairs) {
      if (!to || to === from) continue;
      const a = getTileDef(from), b = getTileDef(to);
      if (!a || !b || b.name !== to || a.flags !== b.flags) continue;
      (sub = sub || {})[from] = b;
    }
    return sub;
  }

  flagsAt(tx, ty, tide) { return this.tile(tx, ty, tide).flags; }

  setTile(tx, ty, name) {
    if (!this.inBounds(tx, ty)) return;
    this.override[ty * this.tw + tx] = name;
    this.invalidate();
  }

  /** Take away every coral pillar grown in this room (Game.setRoom). */
  clearGrown() {
    let any = false;
    for (let i = 0; i < this.override.length; i++) {
      if (this.override[i] === 'coralPillar') { this.override[i] = null; any = true; }
    }
    if (any) this.invalidate();
  }

  /**
   * Put the tide floor back the way the room was drawn (S208, kind C): an
   * unsolved floor comes back as it started, as a cube room does in Ages.
   */
  resetFloor() {
    let any = false;
    for (let i = 0; i < this.override.length; i++) {
      const d = this.override[i] && getTileDef(this.base[i]);
      if (d && d.floorColour != null) { this.override[i] = null; any = true; }
    }
    if (any) this.invalidate();
  }

  /** Mend the cracks a visit broke that come back (S207, `crackResets`). */
  mendCracks() {
    if (!this.broken || !this.broken.length) return;
    for (const [tx, ty] of this.broken) this.override[ty * this.tw + tx] = null;
    this.broken = [];
    this.invalidate();
  }

  clearTile(tx, ty) {
    if (!this.inBounds(tx, ty)) return;
    this.override[ty * this.tw + tx] = null;
    this.invalidate();
  }

  warpAt(tx, ty) {
    for (const w of this.warps) if (w.x === tx && w.y === ty) return w;
    return null;
  }

  invalidate() {
    this._cacheDirty = true;
    for (const a of this._alt.values()) a.dirty = true;
  }

  /**
   * The cache key for a tide argument.
   *
   * For a plain level it is the level. For the field it is the field's stamp,
   * which bumps on every change to the base OR to the override list — so an
   * anchor thrown, recalled or resized re-renders the room. Getting this wrong
   * is silent: the room keeps drawing the old water while collision uses the
   * new one, which looks like an art bug and fails no test.
   */
  cacheKeyFor(tide) {
    return typeof tide === 'number' ? tide : 'f' + tide.stamp;
  }

  /**
   * The art to draw for the cell at (x, y): its edge piece if it is on the
   * boundary of its own mass, otherwise one of its ground variants.
   *
   * The neighbour lookup is HERE rather than in `tileset.js` because the room
   * owns the grid — the same reason `solidAt` lives here. Off the edge of the
   * room reports the tile's OWN family, so a cliff running along a screen
   * boundary does not sprout a lip on cliff that carries on into the next
   * screen; see `tileEdgeArt`.
   */
  artAt(d, x, y, tide) {
    if (this.cw === 15) {
      if (d.ring) {
        const r = this.ringArt(d, x, y, tide);
        if (r) return r;
        if (d.ring.faces) {
          const f = this.faceArt(d, x, y, tide);
          if (f) return f;
        }
      }
      const onRing = x === 0 || y === 0 || x === this.tw - 1 || y === this.th - 1;
      // AN OPENED DOOR IN THE RING IS A GAP IN THE WALL, not the old door
      // frame: the ring's jambs already frame it, so it draws as this room's
      // own floor.
      if (d.name === 'dDoorOpen' && onRing) {
        const floor = this.legend['.'];
        if (floor && getTileDef(floor)) return floor;
      }
      // A SHUT DOOR IN THE RING is the source's door for that wall: the
      // keyhole or the portcullis drawn facing into this room.
      if (onRing && (d.flags & F.DOOR)) {
        const w = getTileDef(this.legend['#']);
        const R = w && w.ring;
        const side = y === 0 ? 'N' : y === this.th - 1 ? 'S' : x === 0 ? 'W' : 'E';
        const kind = d.name === 'dDoorLocked' ? 'lock' : d.name === 'dDoorClosed' ? 'shut'
          : d.name === 'dDoorBoss' ? 'boss' : null;
        if (R && kind && R[kind + side]) return R[kind + side];
      }
      // A SHUT DOOR IN A FACED INTERIOR WALL is the same source door, drawn
      // as if the wall were the far wall of the half of the room it faces:
      // in a wall running north-south it is an east-wall door when it stands
      // in the room's west half (seen from the west), and so on. Only where
      // the ring declares `faces` — the flat interior walls of D1 and D2 are
      // an approved look and keep their own door.
      if (!onRing && (d.flags & F.DOOR)) {
        const w = getTileDef(this.legend['#']);
        const R = w && w.ring;
        const kind = d.name === 'dDoorLocked' ? 'lock' : d.name === 'dDoorClosed' ? 'shut'
          : d.name === 'dDoorBoss' ? 'boss' : null;
        if (R && R.faces && kind) {
          const solid = (nx, ny) => this.inBounds(nx, ny) && !!(this.tile(nx, ny, tide).flags & F.SOLID);
          const upright = solid(x, y - 1) && solid(x, y + 1);
          const side = upright ? (x < this.tw / 2 ? 'E' : 'W') : (y < this.th / 2 ? 'S' : 'N');
          if (R[kind + side]) return R[kind + side];
        }
      }
    }
    // A FREE RING (S216, Seasons' caves) is drawn by neighbourhood alone in
    // a room of any size: every cell of the wall mass asks `faceArt`, the
    // room's edge counting as more wall, and a cell no floor can see draws the
    // tile's own art (the plain rock behind the walls).
    if (d.ring && d.ring.free && this.cw !== 15) {
      const f = this.faceArt(d, x, y, tide);
      if (f) return f;
    }
    if (d.lip) {
      // The lip is the FLOOR's edge (S236): the cartridge's rooms put $f5/$f6
      // only where floor meets the run from above or below, and a hole under
      // a wall is plain $f4 (rooms/seasons/large/room0527.bin's top row). So
      // a wall — the ring or a block of masonry — does not count.
      const other = (ny) => {
        if (ny < 0 || ny >= this.th) return false;
        const o = this.tile(x, ny, tide);
        return o.family !== d.family && !o.ring && !o.ringWall;
      };
      const n = other(y - 1), s = other(y + 1);
      // A hole alone in the floor (S189): the cartridge's rimmed $f3, when
      // the cells either side are not hole either.
      const side = (nx) => nx >= 0 && nx < this.tw && this.tile(nx, y, tide).family !== d.family;
      const one = d.lip.one && n && s && side(x - 1) && side(x + 1);
      const art = one ? d.lip.one : n && s ? d.lip.ns : n ? d.lip.n : s ? d.lip.s : null;
      if (art) return art;
    }
    if (d.edgeArt || d.edgePairs) {
      const edge = tileEdgeArt(d, (dir) => {
        const nx = x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
        const ny = y + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
        if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) return d.family;
        return this.tile(nx, ny, tide).family;
      }, (dir) => {
        const nx = x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
        const ny = y + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
        if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) return null;
        return this.tile(nx, ny, tide).material || null;
      });
      if (edge) return edge;
    }
    return tileVariant(d, this.key, x, y);
  }

  /**
   * The piece of an Oracle wall ring to draw at (x, y), or null when the cell
   * is not on the room's outer ring.
   *
   * POSITION, NOT NEIGHBOURHOOD. The ring is the room's frame: its corners are
   * where the room's corners are, whatever tiles surround them, so asking the
   * neighbours (the way `edgeArt` does) would find wall on both sides of a
   * corner and draw a run. The only neighbour question is along the ring
   * itself — is the next cell of the ring still wall — because that is where
   * a run stops and a jamb finishes it beside a doorway. A bombable crack, a
   * shutter or an open floor tile in the ring all count as the doorway: the
   * wall visibly ends at each side of it, the way the source frames a door.
   */
  ringArt(d, x, y, tide) {
    const R = d.ring, W = this.tw - 1, H = this.th - 1;
    const top = y === 0, bot = y === H, left = x === 0, right = x === W;
    if (!(top || bot || left || right)) return null;
    if (top && left) return R.TL;
    if (top && right) return R.TR;
    if (bot && left) return R.BL;
    if (bot && right) return R.BR;
    // A SHUT door counts as wall: the source runs its wall straight up to a
    // key door with no jamb. Once it opens it is a gap, and the jambs come.
    const wall = (nx, ny) => {
      if (!this.inBounds(nx, ny)) return false;
      const n = this.tile(nx, ny, tide);
      return n.ring === R || n.ringWall || ((n.flags & F.DOOR) && n.name !== 'dDoorOpen');
    };
    if (top || bot) {
      const k = top ? 'N' : 'S';
      if (!wall(x + 1, y)) return R['j' + k + 'W'] || R[k];
      if (!wall(x - 1, y)) return R['j' + k + 'E'] || R[k];
      return R[k];
    }
    const k = left ? 'W' : 'E';
    if (!wall(x, y + 1)) return R['j' + k + 'N'] || R[k];
    if (!wall(x, y - 1)) return R['j' + k + 'S'] || R[k];
    return R[k];
  }

  /**
   * The piece of wall to draw for a cell of an INTERIOR wall mass, in a
   * dungeon whose ring declares `faces` — or null to draw its fill.
   *
   * The Poison Moth's Lair draws a thick wall inside a room exactly as it
   * draws the room's own frame: a bevelled slate face toward every floor it
   * borders, and the flat masonry only where no floor can see it. So a wall
   * cell with floor below it is drawn as the ring's north run, floor above as
   * the south run, and so on; a cell with wall on all four sides but floor on
   * one diagonal is an inside corner, which is the ring's own corner piece.
   * Water counts as floor: anything that is not the wall is something the
   * wall has a face toward.
   */
  faceArt(d, x, y, tide) {
    const R = d.ring;
    const wall = (nx, ny) => {
      if (!this.inBounds(nx, ny)) return true;
      const n = this.tile(nx, ny, tide);
      return n.ring === R || n.ringWall || !!(n.flags & F.DOOR);
    };
    const n = wall(x, y - 1), s = wall(x, y + 1), w = wall(x - 1, y), e = wall(x + 1, y);
    // Where a wall ENDS, it is drawn with the block's own corner rather than
    // running the face to the edge.
    // The dungeons' own corners are the pieces their doorways are beveled with
    // ($b4-$b7: Ancient Ruins room $539's two raised alcoves), so a kit with
    // jambs has them already.
    const cSW = R.cSW || R.jNE, cSE = R.cSE || R.jNW, cNW = R.cNW || R.jSE, cNE = R.cNE || R.jSW;
    if (!s) return (cSW && !w && e) ? cSW : (cSE && !e && w) ? cSE : R.N;
    if (!n) return (cNW && !w && e) ? cNW : (cNE && !e && w) ? cNE : R.S;
    if (!e) return R.W;
    if (!w) return R.E;
    if (!wall(x + 1, y + 1)) return R.TL;
    if (!wall(x - 1, y + 1)) return R.TR;
    if (!wall(x + 1, y - 1)) return R.BL;
    if (!wall(x - 1, y - 1)) return R.BR;
    return null;
  }

  /**
   * The palette to draw `art` in, when `art` is what `artAt` returned for a
   * cell whose own tiledef is `d`. `edgeArt` and `variants` both substitute a
   * DIFFERENT tile's art by name, and that tile can bind a different palette
   * than `d` does — a bank tile's blue rim is not the grass's green. Drawing
   * every substitution in `d.pal` regardless was invisible for as long as
   * every edge/variant art happened to share its base tile's palette (every
   * `cliffTop` user binds `pal: 'stone'`, every grass variant binds
   * `pal: 'grass'`); the bank tiles do not, and rendered as a green stripe
   * shaped like a bank until this looked the substituted tile's own palette
   * up instead of assuming it matched.
   */
  palFor(d, art) {
    // A cave mouth, a crack and a ledge are cut out of the region's own rock,
    // so out of doors they are drawn in the same colours as the wall they are
    // cut from (cliffs.js).
    if (this.outdoor && ((d.family === 'cliff' && !d.wall) || d.ledge)) return wallKit(this, d)[0];
    if (art === d.name) return d.pal;
    // A scatter variant is the SAME ground with a tuft on it. Looking up the
    // variant tile's own palette put squares of daylight lawn in the dark wood.
    if (d.variants && d.variants.includes(art)) return d.pal;
    const sub = artDef(art);
    return sub ? sub.pal : d.pal;
  }

  /**
   * The tiledef and palette to draw an ANIMATED cell with.
   *
   * `artAt`'s edge substitution may name another tile, and that tile's own
   * `anim` and palette are the ones to draw with, not this cell's.
   *
   * Called once per cache rebuild (`render`/`renderAt` refresh `animCells`
   * only when the cache is dirty), never per frame — the neighbour lookup
   * `artAt` performs is exactly as cheap here as it already is on the static
   * path; nothing new happens at display rate.
   */
  animArtAt(d, x, y, tide) {
    const name = this.artAt(d, x, y, tide);
    const artTile = name === d.name ? d : (artDef(name) || d);
    return { artDef: artTile, pal: this.palFor(d, name) };
  }

  /**
   * Lay whole 32x32 objects over the cells that asked for one.
   *
   * The room is divided into fixed 2x2 blocks. Every block holding at least one
   * cell of a given quad set draws that set's four quadrants, whether or not
   * all four cells are trees — which is the whole point: a tree at the bottom
   * edge of a mass gets its trunks and root mound drawn on the ground below it
   * instead of being cut off flat, and one at the end of a row gets its far
   * half instead of a hard vertical edge down the middle of the canopy.
   *
   * The lattice is fixed to the room rather than walked out from each mass, and
   * that is deliberate: two cells of the same tree must never disagree about
   * which half of it they are, and a per-row or per-run parity lets exactly
   * that happen wherever a mass is ragged — which is how a left-half root mound
   * ended up under a right-half canopy.
   *
   * A block is keyed by quad set, so a palm standing against an oak draws both
   * trees rather than one hybrid. Palette comes from the first cell found for
   * that set, so a block straddling `tree` and `treeDark` picks one wood and
   * stays one object rather than changing colour down its own middle.
   */
  drawQuads(ctx, cells, tide) {
    if (!cells.length) return;
    const blocks = new Map();
    for (const c of cells) {
      const q = c.def.quad || c.def.big;
      const bx = c.x & ~1, by = c.y & ~1;
      const key = `${bx},${by},${q}`;
      if (!blocks.has(key)) blocks.set(key, { bx, by, q, def: c.def });
    }
    for (const b of blocks.values()) {
      const top = b.def.quadPalTop, bot = b.def.quadPalBot;
      const put = (qx, qy, ox, oy) => {
        const x = b.bx + ox, y = b.by + oy;
        if (!this.quadMayCover(x, y, tide, b.q)) return;
        // A quadrant that lands on an ANIMATED cell cannot go into the static
        // canvas: the water is drawn over that cell every frame and would erase
        // it. It goes on the list `drawAnim` paints straight after the water,
        // so a tree at the edge of a stream keeps the half of itself that
        // overhangs the stream.
        if (this.tile(x, y, tide).anim) {
          this.animQuads.push({ x, y, art: b.q + qy + qx, pal: oy ? bot : top });
          return;
        }
        tileSheet.draw(ctx, b.q + qy + qx, x * TILE, y * TILE,
          { pal: oy ? bot : top });
      };
      put('L', 'T', 0, 0); put('R', 'T', 1, 0);
      put('L', 'B', 0, 1); put('R', 'B', 1, 1);
    }
  }

  /**
   * May a tree overhang this cell?
   *
   * A tree's own cells always may. Beyond them the answer is PLAIN GROUND ONLY,
   * and the village is the reason: the Maku Tree's hollow sits in the tree line
   * at the top of the square, so the block holding it drew a whole oak straight
   * over the doorway and the way in vanished — art covering a warp, which
   * nothing in the checker table can see because the tile is still there and
   * still warps. Anything a player has to be able to SEE — a doorway, a prop, a
   * cliff, water, an animated cell — keeps its pixels, and the tree is cut
   * against it instead. That trade is the right way round: a tree with a flat
   * side is a blemish, a door nobody can find is a dead end.
   */
  quadMayCover(x, y, tide, q) {
    if (x < 0 || y < 0 || x >= this.tw || y >= this.th) return false;
    const d = this.tile(x, y, tide);
    if ((d.quad || d.big) === q) return true;
    // DECIDED ACROSS ALL THREE LEVELS, so a canopy cannot change size with the
    // sea. A tide tile is one thing at LOW and another at HIGH — `sandbar` is
    // plain sand and then water, `drownWall` is a wall and then something you
    // swim over — and asking about the level being drawn made 66 cells overhung
    // at one level and bare at another. Sounding the conch changed the size of
    // the trees.
    //
    // ANIMATION IS NOT ON THIS LIST any more, and that is the other half. It
    // used to be, for a real reason — this is the static layer and the animated
    // cells are painted over it afterwards, so an overhang there is scrubbed
    // off — but the consequence was that a tree beside a stream lost the
    // quadrant nearest the water and ended in a dead straight vertical edge.
    // 146 of the game's 536 tree blocks were drawn incomplete. The quadrant is
    // deferred to `animQuads` and painted after the water instead, which is
    // both what the source does with a tree at the water's edge and the thing
    // the whole 32x32 tree system exists to avoid: a sliced tree.
    const name = this.baseName(x, y);
    for (const lv of [0, 1, 2]) {
      const t = resolveTile(name, lv);
      if (t.flags & (F.VOID | F.WARP)) return false;
      // SOLID BECAUSE IT IS A WALL, not solid because it is the edge of the
      // world. `openSea` carries F.SOLID to stop a swimmer leaving the map and
      // is, to look at, the sea — a tree on the rim leaning over it is what the
      // source draws, and refusing it cut 18 blocks in half along the coast.
      // Anything solid and DRY is something the player can walk into and must
      // be able to see.
      if ((t.flags & F.SOLID) && !(t.flags & F.WET)) return false;
      // A PROP WITH NO FLAGS IS DECORATION. Flowers are a transparent tile over
      // grass and nothing else; refusing them took a quadrant off 53 blocks,
      // which is a sliced tree to save a flower that the canopy would have been
      // sitting on anyway. Anything with a flag — a dig spot, spikes, a snarl —
      // is something the player has to READ, and keeps its cell.
      if (t.underArt && t.flags !== 0) return false;
      if (t.over || t.quad || t.big) return false;
    }
    return true;
  }

  /**
   * True if (x,y) is painted with the CANOPY half of a tree/32x32 object
   * whose own footprint is elsewhere in this fixed 2x2 block — the case
   * `quadMayCover` exists to allow, and the one `solidAt` has to close.
   *
   * This game places 41% of its trees one row thick (see the note above
   * `quadMayCover`), so the crown is completed by overhanging a real,
   * ordinarily-walkable neighbour cell — and that neighbour's own tiledef is
   * still plain grass or sand, with none of the tree's flags. Nothing made
   * it solid, so a player could walk onto a cell painted with a full,
   * leafy, seen-from-above canopy — indistinguishable on screen from a real
   * tree cell — and stand there. `check-ground.mjs` already asserts a tree
   * may never be cut short to avoid this, so the fix is not to stop drawing
   * the canopy; it is to make the cell it lands on solid, the way the rest
   * of the tree already is.
   *
   * ONLY THE TOP (canopy) HALF. `drawQuads`'s block is always `y & ~1`
   * rows [by, by+1], so the top row is always even-`y` — this needs no
   * parameter to know which half it is looking at. The BOTTOM (root) half
   * stays walkable on purpose: a root mound is a thin decal at ground
   * level, not a shape a player would read as "the tree is here", and
   * roots overhanging a path are how the source draws a tree standing
   * near — not blocking — a walkable verge.
   *
   * WATER KEEPS ITS OVERHANG PASSABLE, AT EVERY TIDE THE CELL IS EVER WET —
   * not just the level being asked about. A canopy over a stream is a
   * branch reaching over the water, and swimming under it is what the
   * source draws (see `quadMayCover`'s own note on `openSea` and streams);
   * it does not read as standing on the tree the way dry ground does. A
   * tide-virtual cell (`mudflat`, `sandbar`, ...) is dry at some levels and
   * wet at others, and the world's routing already depends on some of those
   * being crossable at the tide where they dry out — solidifying one only
   * at its dry levels would silently seal a route the tide field already
   * proved open. Decided ACROSS ALL THREE LEVELS for exactly that reason,
   * the same way `quadMayCover` decides overhang eligibility itself.
   */
  quadCanopySolid(x, y, tide) {
    if (y % 2 !== 0) return false;
    const d = this.tile(x, y, tide);
    if (d.quad || d.big) return false; // a real tree/object cell: the ordinary rule already covers it
    const name = this.baseName(x, y);
    for (const lv of [0, 1, 2]) {
      if (resolveTile(name, lv).flags & F.WET) return false;
    }
    const by = y, bx = x & ~1;
    let q = null;
    for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const nx = bx + ox, ny = by + oy;
      if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) continue;
      const nd = this.tile(nx, ny, tide);
      if (nd.quad || nd.big) { q = nd.quad || nd.big; break; }
    }
    if (!q) return false;
    return this.quadMayCover(x, y, tide, q);
  }

  /**
   * True if (x,y) is painted with the ROOT (bottom) half of a 32x32 object
   * whose own footprint is elsewhere in this fixed 2x2 block — the half
   * `quadCanopySolid` leaves walkable on purpose. Link may cross a root mound;
   * a townsperson may not stand in one (S168): a shopkeeper drawn waist deep
   * in a trunk reads as a person inside a tree, and a wanderer strolled into
   * the roots of whatever tree was nearest. `canOccupy` asks this for an
   * entity carrying `avoidRoots`.
   */
  quadRootCover(x, y, tide) {
    if (y % 2 !== 1) return false;
    const d = this.tile(x, y, tide);
    if (d.quad || d.big) return false;
    const bx = x & ~1, by = y - 1;
    let q = null;
    for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const nx = bx + ox, ny = by + oy;
      if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) continue;
      const nd = this.tile(nx, ny, tide);
      if (nd.quad || nd.big) { q = nd.quad || nd.big; break; }
    }
    if (!q) return false;
    return this.quadMayCover(x, y, tide, q);
  }

  /**
   * The ground to draw under a prop.
   *
   * A prop names one — `rock` stands on grass, `rockSand` on sand — and where
   * the room disagrees with the name, the prop brings its own ground with it
   * and lands as a HARD GREEN SQUARE in the middle of a beach. The Bluff
   * Hollow had a boulder doing exactly that, and it is the same class of fault
   * as a cave mouth with no rock round it: art that does not know what it is
   * standing on.
   *
   * The declared ground is kept unless the room OUTVOTES it, and the bar is
   * deliberately high: two or more plain-ground neighbours, all of them the
   * same ground, and not one neighbour of any kind carrying the declared one.
   * A single dissenting neighbour is not evidence — the Drowned Wood's snarl
   * stands in a channel with walls on three sides and one plank floor on the
   * fourth, and a one-vote rule walked it out of the water and onto the
   * floorboards. Water and other props never get a vote for the substitute
   * (this canvas is the static layer; animated cells are drawn over it later),
   * but they do count for the match, or a prop standing in water could never
   * find its own ground beside it.
   *
   * AND WHERE THE DECLARED GROUND IS NOWHERE ON THE SCREEN AT ALL, keeping it
   * is not caution, it is the bug. The vote above needs two neighbours that
   * AGREE, and a tree in a treeline has trees either side (which never vote,
   * being 32x32 objects) while a rock in a row of rocks has rocks — so the
   * commonest prop arrangements in this world reach `declared` by default. In
   * the marsh that meant every oak stood on a square of bright Holodrum grass
   * in the middle of `grassDark` and `mud`; on the reef, four posts and four
   * boulders each carried a hard green rectangle across a rust-and-sand floor.
   * 274 cells did it, and each one is the boulder-on-a-beach fault the
   * paragraph above is about, arrived at from the other direction.
   *
   * So the last resort is the screen's OWN commonest ground rather than the
   * tile table's idea of one. It fires only when the declaration is dry (a
   * prop that stands in water keeps its water — see the snarl) and the screen
   * has no ground of that palette anywhere, which is exactly the case where
   * the declaration cannot be describing this place.
   */
  underGround(d, x, y, tide) {
    const declared = (this._floorSub && this._floorSub[d.underArt]) || getTileDef(d.underArt);
    if (d.underExact) return declared;
    let cand = null, agree = 0, disagree = false;
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) continue;
      const n = this.tile(nx, ny, tide);
      if (n.name === d.underArt || n === declared) return declared;
      if (n.underArt || n.over || n.anim || n.quad || n.big) continue;
      if (n.flags & (F.VOID | F.SOLID | F.WARP)) continue;
      // A DISAGREEMENT NO LONGER SHORT-CIRCUITS. It used to return `declared`
      // on the spot, and that is the path most of this world's props take: a
      // tree on the edge of a wood has mud on one side and dark grass on the
      // other, which is a disagreement about WHICH ground and not evidence
      // that the declared one is right. It still refuses to pick a winner —
      // `agree` stays below two and `cand` is discarded — but it now falls
      // through to the screen-wide test below, which is the only one that can
      // tell "these two grounds disagree" from "neither of them is grass".
      if (!cand) { cand = n; agree = 1; } else if (n.name === cand.name) agree++;
      else { disagree = true; }
    }
    if (agree >= 2 && !disagree) return cand;
    if (declared.flags & F.WET) return declared;
    const g = this.groundCensus(tide);
    if (!g.dominant || g.pals.has(declared.pal)) return declared;
    // A NEIGHBOUR BEATS THE SCREEN. Once the declaration is disqualified the
    // question is no longer "is one vote enough" — it is "which of the grounds
    // that ARE here", and the one touching this cell is the right answer. The
    // screen's commonest ground is only the fallback for a prop with no plain
    // ground beside it at all: the Bog Causeway's tree line is `grassDark` on
    // the outside and the screen's commonest ground is the `mud` band through
    // its middle, so taking the screen's answer planted every oak in a beach.
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= this.tw || ny >= this.th) continue;
      const n = this.tile(nx, ny, tide);
      if (n.underArt || n.over || n.anim || n.quad || n.big) continue;
      if (n.flags & (F.VOID | F.SOLID | F.WARP | F.WET)) continue;
      return n;
    }
    return g.dominant;
  }

  /**
   * What ground this screen is actually made of: the set of palettes its plain
   * ground uses, and the commonest ground tile.
   *
   * PALETTE, NOT NAME, IS THE TEST. `sand` and `sandRipple` are one material in
   * two dressings and read identically under a boulder; `grass` on a screen of
   * `grassDark` does not. Counting names would call the first pair a fault and
   * would keep re-substituting between them for ever.
   *
   * Memoised on the same key the render cache uses (`cacheKeyFor`), because the
   * answer moves with the tide — a screen that is sand at LOW and seafloor at
   * HIGH is two different grounds — and because `render` asks it once per prop.
   */
  groundCensus(tide) {
    const key = this.cacheKeyFor(tide);
    if (this._groundKey === key && this._groundCensus) return this._groundCensus;
    const pals = new Set();
    const n = new Map();
    for (let y = 0; y < this.th; y++) {
      for (let x = 0; x < this.tw; x++) {
        const d = this.tile(x, y, tide);
        if (d.underArt || d.over || d.anim || d.quad || d.big) continue;
        if (d.flags & (F.VOID | F.SOLID | F.WARP | F.WET)) continue;
        pals.add(d.pal);
        n.set(d.name, (n.get(d.name) || 0) + 1);
      }
    }
    let dominant = null, best = 0;
    // Ties break on the name, so a screen with two grounds in equal measure
    // draws the same one every time it is rendered.
    for (const [name, c] of [...n].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
      if (c > best) { best = c; dominant = getTileDef(name); }
    }
    this._groundKey = key;
    this._groundCensus = { pals, dominant };
    return this._groundCensus;
  }

  /** Plain dry ground out of doors, which has a scalloped edge at the water. */
  shoreGround(d) {
    return this.outdoor && !d.anim && !d.over
      && !(d.flags & (F.VOID | F.SOLID | F.WARP | F.WET | F.PIT | F.GAP));
  }

  /** Render (and cache) the static tile layer for a tide level or field. */
  render(tide, frame) {
    if (!this._cache) this._cache = offscreen(this.pw, this.ph);
    const key = this.cacheKeyFor(tide);
    if (this._cacheDirty || this._cacheTide !== key) {
      const ctx = this._cache.ctx;
      ctx.clearRect(0, 0, this.pw, this.ph);
      this.animCells.length = 0;
      this.animQuads.length = 0;
      this.overCells.length = 0;
      // Trees are drawn AFTER every ground cell, not in step with them. They
      // overhang their own cells, and a ground tile painted afterwards would
      // scrub the overhang off again — silently, and only at the edges.
      const quadCells = [];
      for (let y = 0; y < this.th; y++) {
        for (let x = 0; x < this.tw; x++) {
          const d = this.tile(x, y, tide);
          if (d.flags & F.VOID) {
            ctx.fillStyle = '#000';
            ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
            continue;
          }
          // Tiles with transparent pixels sit on top of a base tile.
          if (d.underArt) {
            const u = this.underGround(d, x, y, tide);
            // The ground under a tree or a bush varies too, or every prop in
            // the game would stand on the one unvaried cell and re-draw the
            // grid this exists to remove.
            tileSheet.draw(ctx, tileVariant(u, this.key, x, y), x * TILE, y * TILE, { pal: u.pal });
            if (this.shoreGround(u)) drawShore(ctx, this, x, y, tide, u.pal);
          }
          if (d.wall) { drawWall(ctx, this, d, x, y, tide); continue; }
          if (d.over) { this.overCells.push({ x, y, def: d }); continue; }
          if (d.anim) {
            const a = this.animArtAt(d, x, y, tide);
            this.animCells.push({ x, y, artDef: a.artDef, pal: a.pal });
            continue;
          }
          // ONE CELL OF A TREE. A tree is 32x32 in every Oracle sheet and there
          // is no 16x16 tree to find, so a tree cell is one QUADRANT of one —
          // but WHICH quadrant is not a question about this cell, and asking it
          // per cell is what put jagged edges on half the woods in the game.
          //
          // The source draws whole trees. Look at any Holodrum screen: the
          // canopies of a wood overlap, every one of them shows its own root
          // mound, and not one is cut off flat. This engine was instead
          // choosing a quadrant from the neighbours of each cell, so a tree
          // whose mass did not happen to be an even 2x2 came out sliced: a
          // canopy over open sand ended in a dead-straight horizontal line
          // because there was no cell below it to draw the trunks in, and a
          // root row one tile shorter than its canopy drew half a mound with a
          // hard vertical edge — sometimes the LEFT half under the RIGHT half
          // of the canopy, because the two rows voted separately.
          //
          // So the quadrants are not picked here at all. Tree cells are
          // collected, and `drawQuads` below lays whole 32x32 trees on a fixed
          // 2x2 lattice over the room: a block with any tree cell in it draws
          // ALL FOUR quadrants, overhanging onto the ground beside or below it
          // where the mass runs out. Overhang is what the source does with a
          // 32x32 object and it is why every tree there has roots.
          if (d.big || d.quad) { quadCells.push({ x, y, def: d }); continue; }
          // A ground tile may declare interchangeable art. The choice is a pure
          // hash of this room and this cell, so it is stable across every cache
          // rebuild and consumes nothing — see `tileVariant` and `T2`.
          {
            const art = this.artAt(d, x, y, tide);
            tileSheet.draw(ctx, art, x * TILE, y * TILE, { pal: this.palFor(d, art) });
            if (!d.underArt && this.shoreGround(d)) drawShore(ctx, this, x, y, tide, d.pal);
            drawDressing(ctx, this, d, x, y, tide, this.animCells);
          }
        }
      }
      this.drawQuads(ctx, quadCells, tide);
      this._cacheTide = key;
      this._cacheDirty = false;
    }
    return this._cache.canvas;
  }

  /**
   * Render the room at a tide level OTHER than the one it is currently being
   * played at, into a cache of its own.
   *
   * The Brineglass Lens needs a second version of the same room on screen at
   * the same time as the real one. Asking `render()` for it would work exactly
   * once and then thrash: it holds ONE canvas keyed on the tide argument, so
   * two arguments alternating every frame re-render the whole grid twice a
   * frame and throw the animated-cell lists away in between.
   *
   * KEYED THE SAME WAY `render` IS, via `cacheKeyFor`, so it takes a plain
   * level or the field and a field entry re-renders when the field's stamp
   * moves. Keying this on the raw argument instead would cache a field render
   * forever under the key "[object Object]" and draw water that stopped being
   * true several anchors ago — silently, because a stale canvas throws nothing.
   *
   * It deliberately does NOT touch `animCells` or `overCells`: the preview is a
   * still, and the room's own animation belongs to the level actually played.
   */
  renderAt(tide, frame) {
    const key = this.cacheKeyFor(tide);
    let a = this._alt.get(key);
    if (!a) { a = offscreen(this.pw, this.ph); a.dirty = true; this._alt.set(key, a); }
    if (a.dirty) {
      const ctx = a.ctx;
      ctx.clearRect(0, 0, this.pw, this.ph);
      // The same deferred pass `render` uses. Without it this canvas drew every
      // tree as the 16x16 fallback art the tiledef keeps for previews and the
      // map screen's colour sampler — so holding the Lens up in a wood put a
      // row of lollipops on sticks over the real trees, at every tide, for as
      // long as the trees have been 32x32.
      const quadCells = [];
      for (let y = 0; y < this.th; y++) {
        for (let x = 0; x < this.tw; x++) {
          const d = this.tile(x, y, tide);
          if (d.flags & F.VOID) continue;
          if (d.underArt) {
            const u = this.underGround(d, x, y, tide);
            tileSheet.draw(ctx, tileVariant(u, this.key, x, y), x * TILE, y * TILE, { pal: u.pal });
            if (this.shoreGround(u)) drawShore(ctx, this, x, y, tide, u.pal);
          }
          if (d.wall) { drawWall(ctx, this, d, x, y, tide); continue; }
          if (d.big || d.quad) { quadCells.push({ x, y, def: d }); continue; }
          // Same hash as `render`, or the Lens's preview of the room would
          // draw a DIFFERENT field of grass from the room behind it. Routed
          // through `animArtAt` for animated cells too, the same as `render`
          // — otherwise the Lens's still preview would show a hard-edged
          // shoreline next to the real view's rimmed one.
          {
            if (d.anim) {
              const a = this.animArtAt(d, x, y, tide);
              tileSheet.draw(ctx, tileArt(a.artDef, frame), x * TILE, y * TILE, { pal: a.pal });
            } else {
              const art = this.artAt(d, x, y, tide);
              tileSheet.draw(ctx, art, x * TILE, y * TILE, { pal: this.palFor(d, art) });
              if (!d.underArt && this.shoreGround(d)) drawShore(ctx, this, x, y, tide, d.pal);
              drawDressing(ctx, this, d, x, y, tide, null);
            }
          }
        }
      }
      this.drawQuads(ctx, quadCells, tide);
      a.dirty = false;
    }
    return a.canvas;
  }

  /** Draw animated tiles (water, lava, torches) that sit below entities. */
  drawAnim(ctx, ox, oy, tide, frame) {
    for (const c of this.animCells) {
      tileSheet.draw(ctx, tileArt(c.artDef, frame), ox + c.x * TILE, oy + c.y * TILE, { pal: c.pal });
    }
    // ...and then the pieces of 32x32 objects that overhang them. These are in
    // this pass rather than in `drawOver` on purpose: `drawOver` is above the
    // entities and is for things that OCCLUDE the player, and a tree canopy in
    // this game does not — Link walks in front of one, as he does in the source.
    // This is the same layer the canopy would have been in had the cell under it
    // not been animated.
    for (const q of this.animQuads) {
      tileSheet.draw(ctx, q.art, ox + q.x * TILE, oy + q.y * TILE, { pal: q.pal });
    }
  }

  /** Draw tiles that occlude entities (treetops, arches, pillars). */
  drawOver(ctx, ox, oy, tide, frame) {
    for (const c of this.overCells) {
      tileSheet.draw(ctx, tileArt(c.def, frame), ox + c.x * TILE, oy + c.y * TILE, { pal: c.def.pal });
    }
  }

  /**
   * Solidity of a single pixel, honouring sub-tile quadrant masks.
   * `caps` describes what the player can currently traverse.
   */
  solidAt(px, py, tide, caps) {
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    if (tx < 0 || ty < 0 || tx >= this.tw || ty >= this.th) return true;
    // The tile is resolved at ITS OWN tide level, so a hitbox spanning the edge
    // of a frozen patch is solid on one side and wadeable on the other.
    const d = this.tile(tx, ty, tide);
    let quadSolid;
    if (d.mask === 15) quadSolid = true;
    else if (d.mask === 0) quadSolid = false;
    else {
      const qx = (px % TILE) >= 8 ? 1 : 0;
      const qy = (py % TILE) >= 8 ? 1 : 0;
      const bit = 1 << (qy * 2 + qx);
      quadSolid = (d.mask & bit) !== 0;
    }
    // A canopy painted over this cell by a NEIGHBOURING tree's overhang is
    // solid regardless of what this cell's own tiledef says — see
    // `quadCanopySolid`. Checked before the cell's own rule so it cannot be
    // walked, swum, or hopped through by any capability.
    if (this.quadCanopySolid(tx, ty, tide)) return true;
    return tileDefSolid(d, caps, quadSolid);
  }
}
