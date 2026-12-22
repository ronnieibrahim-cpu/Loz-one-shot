// Cliff walls and shorelines, the way Oracle of Seasons draws them.
//
// A PICTURE AND NOTHING ELSE. Nothing here says what is solid or wet: a wall
// is a cell whose tiledef names a `wall` kit, water is F.WET, and this only
// chooses which of the cartridge's own pieces (src/data/tiles-cliffs.js, cut
// by tools/rip-cliffs.py) to draw there. Collision never asks.
//
// HOW THE CARTRIDGE DRAWS A CLIFF. The ground north of a wall is the high
// ground. A coloured LIP runs along the wall's top edge, the rock FACE hangs
// below it, and wherever the wall stops the pieces are rounded off: the lip
// has a black cap, the face a curved side and a curved foot. Where the top
// edge steps down by a row the lip turns, runs down the side and turns back.
// Every one of those is a metatile whose left half says what the left side
// does and whose right half says what the right side does, so a cell here is
// two halves chosen separately.
//
// The room's edge is not an end. The next screen's grid is asked (`peer`), so
// a wall that stops at a screen boundary is capped there and one that carries
// on is not.

import { tiles as tileSheet } from '../gfx/art.js';
import { F, tileArt, tileVariant } from './tileset.js';

const TILE = 16;

/** Which two palettes a kit is drawn in: [face, lip]. */
export const WALL_KITS = {
  spring: ['clFaceSpring', 'clLipSpring'],
  tarm: ['clFaceTarm', 'clLipSpring'],
  talus: ['clFaceTalus', 'clLipAges'],
  ridge: ['clFaceRidge', 'clLipAges'],
  night: ['clFaceNight', 'clLipNight'],
  coral: ['clFaceCoral', 'clLipSpring'],
};

// A region's walls are one rock, whichever legend character laid them: the
// Cliffs of Kell place three of the old wall tiles side by side.
const LEGEND_KIT = {
  cliffs: 'talus', reef: 'talus', marsh: 'tarm', bogSteps: 'tarm', wood: 'tarm',
  salt: 'ridge', abyss: 'night', coral: 'coral', dunes: 'spring',
};

/** The kit a wall cell of this room is drawn in. */
export function wallKit(room, d) {
  const l = room.legendName && LEGEND_KIT[room.legendName];
  return WALL_KITS[l || d.wall] || WALL_KITS.spring;
}

/** The tile at (x, y), looking into the neighbouring screen past an edge. */
function at(room, x, y, tide) {
  if (room.inBounds(x, y)) return room.tile(x, y, tide);
  const p = room.peer ? room.peer(x, y) : null;
  // A plain level for the neighbour: an Anchor's bite is this room's own.
  const lv = typeof tide === 'number' ? tide : tide.level;
  return p ? p.room.tile(p.x, p.y, lv) : null;
}

// What a neighbour is to a wall: more wall, something the wall is cut flat
// for (a stair, a ledge, a gate, a fall), or open ground.
const WALL = 1, CUT = 2, OPEN = 0;
function kind(room, x, y, tide) {
  const d = at(room, x, y, tide);
  if (!d) return WALL;                       // the edge of the world carries on
  if (d.wall || d.family === 'cliff') return WALL;
  if (d.ledge || d.cutsWall || (d.flags & F.WARP)) return CUT;
  return OPEN;
}

/**
 * Is the open ground at (sx, y) beside wall column x HIGH ground — does it
 * stand on top of a wall a few rows further down, with column x wall all the
 * way there? Then the lip runs down between them; otherwise the wall ends.
 */
function high(room, x, sx, y, tide) {
  for (let k = 1; k <= 8; k++) {
    if (kind(room, x, y + k, tide) !== WALL) return false;
    if (kind(room, sx, y + k, tide) === WALL) return true;
  }
  return false;
}

/** The metatile whose left (or right) half draws that side of a wall cell. */
function half(room, x, y, side, tide) {
  const sx = x + side, L = side < 0;
  const top = kind(room, x, y - 1, tide) !== WALL;
  const foot = kind(room, x, y + 1, tide) !== WALL;
  const n = kind(room, sx, y, tide);
  if (top) {
    if (n === WALL) return '40';
    if (n === CUT) return L ? '57' : '58';
    if (high(room, x, sx, y, tide)) return L ? '43' : '42';
    return foot ? (L ? '55' : '56') : (L ? '35' : '36');
  }
  if (n === WALL) {
    // The neighbour's lip starts here, a step below ours.
    const step = kind(room, sx, y - 1, tide) !== WALL && high(room, x, sx, y - 1, tide);
    return step ? (L ? '44' : '41') : '54';
  }
  if (n === CUT) return '54';
  if (high(room, x, sx, y, tide)) return L ? '53' : '52';
  return foot ? (L ? '50' : '51') : (L ? '45' : '46');
}

function blitHalf(ctx, name, pal, right, px, py) {
  if (!tileSheet.has(name)) return;
  ctx.drawImage(tileSheet.bake(name, pal), right ? 8 : 0, 0, 8, TILE, px + (right ? 8 : 0), py, 8, TILE);
}

/** The ground showing at a wall's rounded corners: what stands beside it. */
function groundBeside(room, x, y, tide) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
    const d = at(room, x + dx, y + dy, tide);
    if (!d || d.wall || d.underArt || d.over || d.quad || d.big) continue;
    if ((d.flags & (F.VOID | F.WARP)) || ((d.flags & F.SOLID) && !(d.flags & F.WET))) continue;
    return d;
  }
  return room.groundCensus(tide).dominant;
}

/** The two metatiles a wall cell is drawn from: [its left half, its right]. */
export function wallHalves(room, x, y, tide) {
  const l = half(room, x, y, -1, tide), r = half(room, x, y, 1, tide);
  // A face one tile wide has a metatile of its own.
  if (l === '45' && r === '46') return ['6b', '6b'];
  if (l === '50' && r === '51') return ['6c', '6c'];
  return [l, r];
}

/** Draw one wall cell. */
export function drawWall(ctx, room, d, x, y, tide) {
  const [face, lip] = wallKit(room, d);
  const px = x * TILE, py = y * TILE;
  const g = groundBeside(room, x, y, tide);
  if (g) tileSheet.draw(ctx, g.anim ? tileArt(g, 0) : tileVariant(g, room.key, x, y), px, py, { pal: g.pal });
  const [l, r] = wallHalves(room, x, y, tide);
  blitHalf(ctx, 'clF_' + l, face, false, px, py);
  blitHalf(ctx, 'clF_' + r, face, true, px, py);
  blitHalf(ctx, 'clL_' + l, lip, false, px, py);
  blitHalf(ctx, 'clL_' + r, lip, true, px, py);
}

/**
 * The scalloped edge of dry ground where it meets the sea, over a ground cell
 * already drawn in palette `pal`. The cartridge draws it on the LAND, one 8x8
 * quarter at a time, and so does this.
 */
export function drawShore(ctx, room, x, y, tide, pal) {
  const wet = (nx, ny) => {
    const d = at(room, nx, ny, tide);
    return !!d && !!(d.flags & F.WET) && !!d.anim;
  };
  const u = wet(x, y - 1), b = wet(x, y + 1), l = wet(x - 1, y), r = wet(x + 1, y);
  if (!(u || b || l || r)) return;
  const quarter = (v, h, corner, vert, side, qx, qy) => {
    const m = v && h ? corner : v ? vert : h ? side : null;
    if (!m) return;
    ctx.drawImage(tileSheet.bake('shF_' + m, pal), qx * 8, qy * 8, 8, 8,
      x * TILE + qx * 8, y * TILE + qy * 8, 8, 8);
  };
  quarter(u, l, '05', '06', '08', 0, 0);
  quarter(u, r, '07', '06', '09', 1, 0);
  quarter(b, l, '0a', '0b', '08', 0, 1);
  quarter(b, r, '0c', '0b', '09', 1, 1);
}
