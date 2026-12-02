// DRESS THE DUNGEON ROOMS (S256), the way their source Seasons dungeons are
// dressed. A one-shot authoring tool, kept for provenance and to re-run on a
// new dungeon; it asserts nothing and the checkers prove the result.
//
// Seasons' rooms are not plain rectangles of floor: Explorer's Crypt frames
// its entrance hall's corners in blue tile panels, the Moth's Lair lays a
// darker octagon carpet down a hall, the Ancient Ruins sets gold panels in a
// floor. Every dungeon kit here already carries its source dungeon's second
// floor as `,` (rip-dungeon-themes.py's *FloorAlt), and the rooms used it on
// 0-2% of their floor — but `,` is also a tide basin's damp floor, so the
// decoration is a THIRD floor, the carpet `:` (*FloorDeco, S256), laid in the
// source games' own motifs:
//
//   CORNERS   a 3x3 panel in each of a screen's four inner corners, framing
//             whatever prop stands there (Explorer's Crypt's entrance hall),
//             or 2x2 where 3x3 will not fit;
//   CARPET    a panel down the middle of an open screen, 5x3 or 3x3;
//   PLAIN     about a third of screens are left as they are.
// (A band round the whole room was tried and dropped: it read as a rug in
// every room, which no Seasons dungeon does.)
//
// It ONLY turns plain floor `.` into carpet `:` — the same flags (none),
// asserted by Room.floorSubFor and validate.mjs's SHARED pairs — so no cell
// becomes more or less walkable, no puzzle changes and nothing moves. A panel
// is laid whole or not at all (a half panel reads as damage), never touches a
// tide tile or sits beside one (a blue panel beside blue water must not read
// as water), and skips side-view passages. Which motif a screen tries first is
// a hash of its key, so the same room always dresses the same way.
//
//   node tools/oneshot/dress-dungeons.mjs [--dry] [mapId ...]
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { installData } = await import(join(ROOT, 'src/data/index.js'));
installData();
const { MAPS } = await import(join(ROOT, 'src/world/maps.js'));

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const ONLY = args.filter(a => !a.startsWith('--'));
const TARGETS = ONLY.length ? ONLY : ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'vault', 'eyrie', 'palace'];
const FILES = ['src/data/dungeons-a.js', 'src/data/dungeons-b.js', 'src/data/dungeons-optional.js'];
const SW = 15, SH = 11;
// Props a corner panel may frame: they stay, the floor round them is dressed.
const PROPS = new Set(['p', 'U', 'M', 'q']);

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const isDigit = (c) => c >= '0' && c <= '9';

function dressRoom(key, rows) {
  const g = rows.map(r => [...r]);
  const H = g.length, W = g[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? '#' : g[y][x];
  // A cell may be dressed: plain floor, and no tide tile in it or beside it.
  const ok = (x, y) => {
    if (at(x, y) !== '.') return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isDigit(at(x + dx, y + dy))) return false;
    return true;
  };
  // A panel: every cell dressable or a prop; laid whole or not at all.
  const fits = (cells) => cells.every(([x, y]) => ok(x, y) || PROPS.has(at(x, y)));
  const lay = (cells) => { for (const [x, y] of cells) if (at(x, y) === '.') g[y][x] = ':'; };
  const rect = (x0, y0, w, h) => { const c = []; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) c.push([x, y]); return c; };
  let laid = 0;
  for (let cy = 0; cy < H / SH; cy++) for (let cx = 0; cx < W / SW; cx++) {
    const ox = cx * SW, oy = cy * SH;
    const corners = [rect(ox + 1, oy + 1, 3, 3), rect(ox + 11, oy + 1, 3, 3), rect(ox + 1, oy + 7, 3, 3), rect(ox + 11, oy + 7, 3, 3)];
    const small = [rect(ox + 1, oy + 1, 2, 2), rect(ox + 12, oy + 1, 2, 2), rect(ox + 1, oy + 8, 2, 2), rect(ox + 12, oy + 8, 2, 2)];
    const carpet = [rect(ox + 5, oy + 4, 5, 3), rect(ox + 6, oy + 4, 3, 3)];
    // A third of screens stay plain, as a third of Seasons' rooms do.
    const motifs = [
      () => corners.every(fits) && (corners.forEach(lay), true),
      () => { const c = carpet.find(fits); return c && (lay(c), true); },
      () => 'plain',
      () => small.every(fits) && (small.forEach(lay), true),
      () => 'plain',
      () => { const c = carpet.find(fits); return c && (lay(c), true); },
    ];
    const start = hash(key + ':' + cx + ',' + cy) % motifs.length;
    for (let i = 0; i < motifs.length; i++) { const r = motifs[(start + i) % motifs.length](); if (r) { if (r !== 'plain') laid++; break; } }
  }
  return { rows: g.map(r => r.join('')), laid };
}

const texts = {};
for (const f of FILES) texts[f] = await readFile(join(ROOT, f), 'utf8');
let total = 0, screens = 0, skipped = [];
for (const id of TARGETS) {
  const m = MAPS.get(id);
  const file = FILES.find(f => texts[f].includes(`id: '${id}'`));
  if (!m || !file) { skipped.push(id + ': not found'); continue; }
  let text = texts[file];
  const start = text.indexOf(`id: '${id}'`);
  const nextId = text.slice(start + 8).search(/\n\s*id: '/);
  const end = nextId < 0 ? text.length : start + 8 + nextId;
  let block = text.slice(start, end);
  let dressed = 0;
  for (const [key, def] of Object.entries(m.roomDefs)) {
    // Side-view passages are air, and a painted tide floor is the puzzle.
    if (def.side || def.floorRoom) continue;
    const kpos = block.indexOf(`'${key}': {`);
    if (kpos < 0) { skipped.push(`${id} ${key}: no room literal`); continue; }
    const mpos = block.indexOf('map: [', kpos);
    const close = block.indexOf('],', mpos);
    const body = block.slice(mpos + 6, close);
    const lines = body.split('\n');
    const rowRe = /^(\s*)'([^']*)',?(.*)$/;
    const found = lines.map(l => l.match(rowRe)).filter(Boolean).map(mm => mm[2]);
    if (JSON.stringify(found) !== JSON.stringify(def.map)) { skipped.push(`${id} ${key}: map literal differs from the live room`); continue; }
    const { rows, laid } = dressRoom(`${id}:${key}`, def.map);
    screens += laid;
    if (!laid) continue;
    let i = 0;
    const newBody = lines.map(l => { const mm = l.match(rowRe); if (!mm) return l; return `${mm[1]}'${rows[i++]}',${mm[3]}`; }).join('\n');
    block = block.slice(0, mpos + 6) + newBody + block.slice(close);
    dressed++;
  }
  text = text.slice(0, start) + block + text.slice(end);
  texts[file] = text;
  total += dressed;
  console.log(`${id}: ${dressed} rooms dressed`);
}
if (!DRY) for (const f of FILES) await writeFile(join(ROOT, f), texts[f]);
console.log(`dress-dungeons: ${total} rooms, ${screens} screens${DRY ? ' (dry run, nothing written)' : ''}`);
for (const s of skipped) console.log('  skipped ' + s);
