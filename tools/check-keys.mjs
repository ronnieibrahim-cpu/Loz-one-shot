// No order of spending small keys strands the player (S256).
//
// Every other dungeon tool floods with the whole dungeon's key supply in hand
// from the start (lib/dungeon-flood.mjs counts every key up front and spends
// one at each locked door it meets), which proves a dungeon CAN be finished
// and is blind to the classic Zelda soft-lock: a key spent on a door that
// leads to nothing needed, while the key the way on wanted lies behind another
// locked door. A player cannot get a key back. Capcom's dungeons never allow
// it — either every locked door is on the way, or there is a key to spare.
//
// So this searches the choices. A state is the set of doors a player has
// chosen to open. From it the dungeon flood (`openOnly`, the same flood with
// exactly those doors open and the boss door open once a Boss Key room is
// stood in) says which rooms he can stand in and which locked doors he is
// standing beside. The keys he holds are the key sources in rooms he has
// stood in, less the doors he has opened. With one to spare he may open any
// of the doors beside him: each is a branch. A state with no key to spare,
// the boss room not reached, and locked doors still shut is a dead end: the
// dungeon cannot be finished from there, and it FAILS.
//
// Key sources (room level, as the flood stands in rooms): a placed key, a
// chest holding one, a solved room's reward, a gust wheel's, a buried one; a
// key that waits on a flag counts once the room setting the flag is stood in.
//
//   node tools/check-keys.mjs [mapId]
import { installData } from '../src/data/index.js';
import { MAPS } from '../src/world/maps.js';
import { floodDungeon } from './lib/dungeon-flood.mjs';

installData();
const ONLY = process.argv[2] || null;
let passed = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok   ' + name); }
  else { failures.push(name); console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

const sillsOf = (def) => !def.bellowsRoom ? [] : (Array.isArray(def.bellowsRoom) ? def.bellowsRoom : [def.bellowsRoom]);
const isKey = (v) => String(v || '').toLowerCase() === 'key';

for (const m of MAPS.values()) {
  if (!m.dungeon || (ONLY && m.id !== ONLY)) continue;
  // Which room sets a flag: a puzzle's own flag.
  const flagRoom = new Map();
  for (const [rk, def] of Object.entries(m.roomDefs)) if (def.puzzle && def.puzzle.flag) flagRoom.set(def.puzzle.flag, rk);
  const sources = [];   // { room, need: room|null }
  for (const [rk, def] of Object.entries(m.roomDefs)) {
    for (const e of def.entities || []) {
      if (!Array.isArray(e)) continue;
      const o = e[3] || {};
      const need = o.needFlag ? (flagRoom.get(o.needFlag) || null) : null;
      if (e[0] === 'pickup' && isKey(o.kind)) sources.push({ room: rk, need, at: `${rk} ${e[1]},${e[2]}` });
      if (e[0] === 'chest' && (isKey(o.item) || isKey(o.pickup))) sources.push({ room: rk, need, at: `${rk} chest ${e[1]},${e[2]}` });
    }
    for (const sp of def.puzzle?.reward?.spawn || []) if (isKey((sp[3] || {}).kind)) sources.push({ room: rk, need: null, at: `${rk} reward` });
    for (const B of sillsOf(def)) if (isKey(B.gives)) sources.push({ room: rk, need: null, at: `${rk} wheel` });
    for (const b of def.buried || []) if (isKey(b[2])) sources.push({ room: rk, need: null, at: `${rk} buried` });
  }

  const memo = new Map();
  const dead = [];
  let states = 0, finished = 0;
  const visit = (opened) => {
    const id = [...opened].sort().join(';');
    if (memo.has(id)) return;
    memo.set(id, true);
    states++;
    const r = floodDungeon(m.id, { openOnly: opened });
    if (r.bossReached) { finished++; return; }
    const stood = r.roomsStood;
    const held = sources.filter(s => stood.has(s.room) && (!s.need || stood.has(s.need))).length - opened.size;
    if (held <= 0 || r.frontier.length === 0) {
      dead.push({ opened: [...opened], held, frontier: r.frontier.slice(), unreached: sources.filter(s => !stood.has(s.room)).map(s => s.at) });
      return;
    }
    for (const d of r.frontier) visit(new Set([...opened, d]));
  };
  visit(new Set());
  console.log(`check-keys: ${m.id}: ${sources.length} small keys, ${states} choice states, ${finished} reach the boss, ${dead.length} dead ends`);
  const show = dead.slice(0, 3).map(d => `opened [${d.opened.join(' ')}] holding ${d.held}, shut [${d.frontier.join(' ')}], keys out of reach [${d.unreached.join('; ')}]`);
  check(`${m.id}: no order of spending small keys strands the player short of the boss`, dead.length === 0, show.join(' || '));
}

console.log(`\n=== ${passed} passed, ${failures.length} failed ===`);
process.exit(failures.length ? 1 : 0);
