// What both Oracles dress a dungeon with: the mat inside its way in, and
// torches on its walls.
//
// A PICTURE AND NOTHING ELSE, as cliffs.js is. The mat is laid over plain
// floor and the torches over plain wall; no tile changes, nothing asks for
// them, and a room whose cells are anything else there goes without.

import { tiles as tileSheet } from '../gfx/art.js';
import { F } from './tileset.js';
import { DRESS, TORCH_FLAMES } from '../data/tiles-dungeon-dress.js';
import { WALL_TORCH_ANIM_RATE } from '../data/feel.js';

const TILE = 16;
const SW = 15, SH = 11;      // one Oracle room

// WHERE THE CARTRIDGE HANGS THEM, counted off its own rooms
// (rooms/seasons/large/): the columns its north and south walls use, the rows
// its side walls use, and how many rooms of the dungeon have any at all —
// 5 of 28 in the Poison Moth's Lair, 16 of 38 in the Dancing Dragon, 18 of 45
// in the Ancient Ruins, 18 of 27 in Snake's Remains, 1 of 8 in the Hero's Cave.
const TORCHES = {
  Bog: { share: 5 / 28, cols: [5, 9], rows: [3, 7] },
  Cistern: { share: 16 / 38, cols: [3, 11], rows: [3, 7] },
  Wood: { share: 18 / 45, cols: [5, 9], rows: [3, 7] },
  Eyrie: { share: 18 / 27, cols: [4, 10], rows: [3, 7] },
  Salt: { share: 1 / 8, cols: [5, 9], rows: [3, 7] },
};

/** This room's theme name ('Bog'), or null when it is no themed dungeon room. */
function theme(room) {
  if (room.cw !== SW || room.side || !room.legendName) return null;
  const m = /^dungeon(\w+)$/.exec(room.legendName);
  return m && DRESS[m[1]] ? m[1] : null;
}

/** 0..1 for a room, the same every time: which rooms have torches is a fact
 *  about the place, so it never touches the game's random stream. */
function roll(key) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

function lay(ctx, layers, x, y) {
  for (const [art, pal] of layers) tileSheet.draw(ctx, art, x * TILE, y * TILE, { pal });
}

/** The column of the way out in this room's bottom wall, or -1. */
function wayOut(room, tide) {
  if (room._wayOut === undefined) {
    room._wayOut = -1;
    for (let x = 1; x < room.tw - 1; x++) {
      if (/^dExit/.test(room.tile(x, room.th - 1, tide).name)) { room._wayOut = x; break; }
    }
  }
  return room._wayOut;
}

/** Which wall a torch hangs on at (x, y), or null. */
function torchSide(room, T, d, x, y, tide) {
  const W = room.tw - 1, H = room.th - 1;
  if (!d.ring) return null;
  const along = (y === 0 || y === H) ? T.cols.includes(x % SW) && [1, 0]
    : (x === 0 || x === W) ? T.rows.includes(y % SH) && [0, 1] : null;
  if (!along) return null;
  // Only in the middle of a plain run of wall, never beside a doorway.
  for (const s of [-1, 1]) if (room.tile(x + along[0] * s, y + along[1] * s, tide) !== d) return null;
  return y === 0 ? 'N' : y === H ? 'S' : x === 0 ? 'W' : 'E';
}

/**
 * Draw what hangs or lies at (x, y), over the cell already drawn there. Each
 * flame is handed to `flames` as an animated cell, or drawn still without one.
 */
export function drawDressing(ctx, room, d, x, y, tide, flames) {
  const name = theme(room);
  if (!name) return;
  const kit = DRESS[name];
  const out = wayOut(room, tide);
  if (out > 0 && Math.abs(x - out) <= 1 && y >= room.th - 3) {
    const row = y - (room.th - 3);
    // The mat lies on plain floor; the bottom row is the doorway in its wall.
    if (row < 2 && (d.flags || d.underArt || d.anim)) return;
    lay(ctx, kit.mat[row][x - out + 1], x, y);
    return;
  }
  const T = kit.sockets && TORCHES[name];
  if (!T || roll(room.key + name) >= T.share) return;
  const side = torchSide(room, T, d, x, y, tide);
  if (!side) return;
  lay(ctx, [kit.sockets[side], [TORCH_FLAMES[side][0], 'ddFlame']], x, y);
  if (flames) flames.push({ x, y, artDef: FLAME_DEFS[side], pal: 'ddFlame' });
}

const FLAME_DEFS = Object.fromEntries(Object.entries(TORCH_FLAMES).map(([side, anim]) =>
  [side, { name: anim[0], pal: 'ddFlame', anim, animRate: WALL_TORCH_ANIM_RATE }]));
