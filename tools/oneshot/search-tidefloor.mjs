// SEARCH FOR A TIDE-FLOOR PUZZLE (S256): random symmetric red/blue patches
// and one or two blocks in a room grid, kept only when the tide-floor model
// (tools/lib/tidefloor-flood.mjs) says the floor is solvable from the way in,
// needs both rises of the sea, cannot be done at one sea held, with the
// block never moved, or with the sea under the block. How the Sunken
// Palace's Under the Court was found. A one-shot authoring tool: it asserts
// nothing; check-tidefloor.mjs proves what is placed.
//   node tools/oneshot/search-tidefloor.mjs <seed> <tries>
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { installData } = await import(ROOT+'/src/data/index.js'); installData();
const { getRoom, registerMap } = await import(ROOT+'/src/world/maps.js');
const { getTileDef } = await import(ROOT+'/src/world/tileset.js');
const { capsForDungeonIndex } = await import(ROOT+'/tools/lib/collision.mjs');
const { makeFloorModel } = await import(ROOT+'/tools/lib/tidefloor-flood.mjs');

const BASE = ['###########L###','#.00..........#','#.00..........#','#.00..........#','#.00..........#','L.00........S.#','#.00..........#','#.00..........#','#.00..........#','#.00..........#','###############'];
let seed = +process.argv[2] || 1; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const caps = capsForDungeonIndex(5);
const tilesOf = (room) => { const out=[]; for (let y=0;y<room.th;y++) for (let x=0;x<room.tw;x++){ const d=getTileDef(room.baseName(x,y)); if (d&&d.floorColour!=null) out.push({x,y,blue:d.floorColour===2}); } return out; };
let n = 0; const good = []; const why = {}; const bump = k => why[k] = (why[k]||0)+1;
const t0=Date.now(); for (let it = 0; it < (+process.argv[3] || 0); it++) { if (it % 10 === 0) console.log('it', it, Math.round((Date.now()-t0)/1000)+'s', JSON.stringify(why));
  // symmetric patch: width 4 or 6 centred on x 6..9, rows 4..6
  const g = BASE.map(r => [...r]);
  const w = rnd() < 0.5 ? 4 : 6, x0 = w === 4 ? 6 : 5, h = rnd() < 0.5 ? 2 : 3, y0 = h === 2 ? 4 : 4;
  for (let y = y0; y < y0 + h; y++) for (let i = 0; i < w / 2; i++) {
    const c = 'cdfg'[Math.floor(rnd() * 4)];
    g[y][x0 + i] = c; g[y][x0 + w - 1 - i] = c;
  }
  const nb = rnd() < 0.5 ? 1 : 2; const blocks = [];
  while (blocks.length < nb) { const bx = 4 + Math.floor(rnd() * 8), by = 2 + Math.floor(rnd() * 7); if (g[by][bx] === '.' && !(bx === 12 && by === 5) && !blocks.some(b => b[0] === bx && b[1] === by)) blocks.push([bx, by]); }
  const id = 'srch' + it;
  registerMap({ id, kind: 'dungeon', name: 'S', w: 3, h: 3, floors: 1, cell: [15, 11], legend: 'dungeonPalace', dungeon: { index: 5 }, rooms: { '0,0,0': { name: 'S', map: g.map(r => r.join('')) } } });
  const room = getRoom(id, 0, 0, 0); const tiles = tilesOf(room);
  if (tiles.every(t => t.blue) ) continue;
  const run = (o, sea, lim) => makeFloorModel(room, tiles, blocks, { caps, ...o }).solve([11, 1], sea, lim || 8000);
  const best = run({}, 0); if (!best || best.gaveUp) { bump('unsolved'); continue; }
  const seas = [...new Set([0, ...best.steps.filter(s => s.conch != null).map(s => s.conch)])].sort().join();
  if (seas !== '0,1,2') { bump('seas '+seas); continue; }
  if ([0,1,2].some(sea => run({ fixedSea: sea }, sea))) { bump('onesea'); continue; }
  if (run({ still: true }, 0)) { bump('still'); continue; }
  if (run({ noShield: true }, 0)) { bump('noshield'); continue; }
  if ([1,2].some(sea => { const r = run({}, sea); return !r || r.gaveUp; })) continue;
  const score = best.presses * 2 + best.moves; console.log('HIT', it, score, JSON.stringify(blocks), g.map(r=>r.join('')).slice(3,8).join('|'));
  good.push({ score, presses: best.presses, moves: best.moves, grid: g.map(r => r.join('')), blocks, steps: best.steps.map(s => s.conch != null ? 'conch ' + s.conch : 'push ' + s.push + '@' + s.from).join('; ') });
}
good.sort((a, b) => b.score - a.score);
for (const r of good.slice(0, 4)) { console.log('score', r.score, 'presses', r.presses, 'moves', r.moves, 'blocks', JSON.stringify(r.blocks)); r.grid.slice(1, 10).forEach(l => console.log('   ' + l)); console.log('   ' + r.steps); }
console.log('found', good.length, JSON.stringify(why));
