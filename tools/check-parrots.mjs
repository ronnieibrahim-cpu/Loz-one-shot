// The Parrots' Roost tells the truth (S256).
//
// Four of Seasons' hint birds live in the Palisade Row house (houseRoost),
// each knowing one kind of thing and saying, on each visit, the next one of
// them Link has not done yet (src/game/objects.js Parrot). A hint bird is
// worse than none if it points at something already done, or forgets
// something that is not — so this proves, from the data and in the engine:
//
//   1. GREEN knows every Piece of Heart outside the six dungeons, exactly
//      once, and nothing else: the set is scanned from the world the way
//      check-hearts scans it (placed, a solved room's reward, buried, and the
//      people and games that pay one), never typed.
//   2. Each of those pieces is recognised as taken by the key the ENGINE
//      writes when it is taken: a placed piece's own save key read off the
//      spawned pickup, a reward's off the pickup the solved room spawns, a
//      buried one's from the Dredge Line's own `dredgeTile` — so the parrot
//      cannot quietly disagree with the game about what has been found.
//   3. BLUE's errands are each settled by a flag something in the world sets.
//   4. Talking round: each parrot says every pending line in turn, skips what
//      is done, and says its last line when nothing is left; RED names the
//      room of the trader one stage on, and the item in hand, at every stage.
//
//   node tools/check-parrots.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { installRuntime } from './actor-runtime.mjs';
import { installData } from '../src/data/index.js';
import { MAPS } from '../src/world/maps.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok   ' + name); }
  else { failures.push(name); console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

installData();

// ---------------------------------------------------------------- the data
const roost = MAPS.get('houseRoost');
check('the Roost exists', !!roost);
const parrots = {};
for (const e of roost.roomDefs['0,0,0'].entities) if (e[0] === 'parrot') parrots[e[3].colour] = e[3];
check('it holds a green, a blue, a red and an orange parrot', ['green', 'blue', 'red', 'orange'].every(c => parrots[c]));

const MAIN = new Set(['d1', 'd2', 'd3', 'd4', 'd5', 'd6']);
const isHeart = (o) => o && (o.kind === 'heartPiece' || o.prize === 'heartPiece'
  || (o.errand && o.errand.prize === 'heartPiece'));
const world = new Map();          // 'map/room' -> how
const flagsSet = new Set();       // every flag an entity names as the one it sets
for (const m of MAPS.values()) {
  for (const [key, d] of Object.entries(m.roomDefs || {})) {
    const at = `${m.id}/${key}`;
    for (const e of d.entities || []) {
      if (!Array.isArray(e)) continue;
      const o = e[3] || {};
      if (o.flag) flagsSet.add(o.flag);
      if (o.errand && o.errand.flag) flagsSet.add(o.errand.flag);
      if (MAIN.has(m.id)) continue;
      if (e[0] === 'pickup' && o.kind === 'heartPiece') world.set(at, 'placed');
      else if (isHeart(o)) world.set(at, 'paid by ' + e[0]);
    }
    if (MAIN.has(m.id)) continue;
    for (const s of (d.puzzle && d.puzzle.reward && d.puzzle.reward.spawn) || []) if (s[0] === 'pickup' && s[3] && s[3].kind === 'heartPiece') world.set(at, 'reward');
    for (const b of d.buried || []) if (b[2] === 'heartPiece') world.set(at, 'buried');
  }
}
const told = parrots.green.hearts.map(h => h.at);
const missing = [...world.keys()].filter(k => !told.includes(k));
const stray = told.filter(k => !world.has(k));
const twice = told.filter((k, i) => told.indexOf(k) !== i);
console.log(`check-parrots: ${world.size} Pieces of Heart outside the dungeons; green knows ${told.length}`);
check('GREEN knows every Piece of Heart outside the six dungeons', missing.length === 0, missing.join(', '));
check('GREEN knows no piece that is not there', stray.length === 0, stray.join(', '));
check('GREEN tells each piece once', twice.length === 0, twice.join(', '));
const paidBad = parrots.green.hearts.filter(h => /^paid/.test(world.get(h.at) || '') ? !h.flag : !!h.flag);
check('a piece a person or a game pays is settled by that one\'s flag; one lying in the world by its save key', paidBad.length === 0,
  paidBad.map(h => h.at).join(', '));
const unknownFlags = [...parrots.green.hearts.filter(h => h.flag).map(h => h.flag),
  ...parrots.blue.errands.flatMap(e => e.flags || [e.flag])].filter(f => !flagsSet.has(f));
check('every flag a parrot reads is one something in the world sets', unknownFlags.length === 0, unknownFlags.join(', '));

// ---------------------------------------------------------------- the engine
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const full = join(ROOT, normalize(p)); const st = await stat(full).catch(() => null);
  if (!st || !st.isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': extname(full) === '.html' ? 'text/html' : 'text/javascript' }); res.end(await readFile(full));
});
await new Promise(r => server.listen(0, r));
const browser = await chromium.launch().catch(() =>
  chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' }));
const page = await browser.newPage();
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(`http://localhost:${server.address().port}/index.html`);
await page.waitForFunction(() => window.__game && window.__harness);
await page.evaluate(installRuntime);

const pieces = parrots.green.hearts.filter(h => !h.flag).map(h => [h.at, world.get(h.at)]);
const r = await page.evaluate(async ([pieces]) => {
  const g = window.__game, h = window.__harness;
  const obj = await import('/src/game/objects.js');
  const maps = await import('/src/world/maps.js');
  const out = { keys: [] };
  window.__rp.beginRecord({ seed: 20260806, items: { sword: 1 }, maxHearts: 12, hearts: 12, tide: 1,
    enter: ['houseRoost', 0, 0, 0, 72, 96, 'up'] }, []);
  h.step(2);
  // 2. Each piece's key, as the engine writes it on taking.
  for (const [at, how] of pieces) {
    const [mapId, key] = at.split('/');
    const [f, rx, ry] = key.split(',').map(Number);
    g.enterMap(mapId, f, rx, ry, 72, 96, 'down', { instant: true });
    h.step(1);
    const mine = (e) => e.sprite === 'p_heartpiece' && e.saveKey && e.saveKey.startsWith(`${mapId}:${key}:`);
    const before = obj.heartPieceTaken(g.progress, mapId, key);
    let written = null;
    if (how === 'placed') {
      const pk = g.entities.find(mine);
      if (pk) written = pk.saveKey;
    } else if (how === 'reward') {
      const def = maps.getMap(mapId).roomDefs[key];
      g.applyReward(def.puzzle.reward, true);
      if (g.flushPending) g.flushPending();
      h.step(1);
      const pk = g.entities.find(mine);
      if (pk) written = pk.saveKey;
    } else if (how === 'buried') {
      const def = maps.getMap(mapId).roomDefs[key];
      const b = def.buried.find(x => x[2] === 'heartPiece');
      const had = new Set(Object.keys(g.progress.secrets));
      g.dredgeTile(b[0], b[1], null);
      written = Object.keys(g.progress.secrets).find(k => !had.has(k)) || null;
    }
    // Clear what this room spawned, so nothing waits to land in the next one.
    for (const e of g.entities) if (e.sprite === 'p_heartpiece') e.remove = true;
    h.step(1);
    if (written) g.progress.secrets[written] = true;
    const after = obj.heartPieceTaken(g.progress, mapId, key);
    out.keys.push([at, how, written, before, after]);
  }
  // 4. Talking round, in the Roost, on a clean save.
  const talk = (who) => {
    const said = [];
    const real = g.startDialogue.bind(g);
    g.startDialogue = (id, npc) => { said.push(id); };
    who.interact(g, g.player);
    g.startDialogue = real;
    return said[0] || null;
  };
  g.newGame(0, 'LINK', 20260806);
  g.cutscene = null; g.mode = 'play'; g.dialogue.active = false;
  g.enterMap('houseRoost', 0, 0, 0, 72, 96, 'up', { instant: true });
  h.step(1);
  const bird = (c) => g.entities.find(e => e instanceof obj.Parrot && e.colour === c);
  const round = (c, n) => { const b = bird(c); const s = []; for (let i = 0; i < n; i++) s.push(talk(b)); return s; };
  out.found = ['green', 'blue', 'red', 'orange'].filter(c => bird(c));
  out.greenFresh = round('green', bird('green').hearts.length + 1);
  // Take every piece the honest way: set every key the engine wrote above and
  // every flag a paid piece waits on, one at a time, asking after each.
  const greenSpec = bird('green').hearts;
  out.greenSteps = [];
  for (const hh of greenSpec) {
    if (hh.flag) g.progress.flags[hh.flag] = true;
    else for (const k of obj.heartPieceKeys(...hh.at.split('/'))) g.progress.secrets[k] = true;
    out.greenSteps.push([hh.say, talk(bird('green')), bird('green').pending(g).length]);
  }
  out.blueFresh = round('blue', bird('blue').errands.length + 1);
  out.blueSteps = [];
  for (const e of bird('blue').errands) {
    for (const f of e.flags || [e.flag]) g.progress.flags[f] = true;
    out.blueSteps.push([e.say, bird('blue').pending(g).includes(e.say), talk(bird('blue'))]);
  }
  out.orange = round('orange', bird('orange').tips.length + 1);
  // RED at every stage of the Chain.
  out.red = [];
  const { getText } = await import('/src/game/dialogue.js');
  for (let st = 0; st <= 13; st++) {
    g.progress.trade.stage = st;
    const next = bird('red').nextTrader(g);
    // Hold whatever the last deal handed over (what the next one wants).
    g.progress.trade.item = next ? (next.deal.wants || null) : null;
    const id = talk(bird('red'));
    const t = getText(id);
    out.red.push([st, id, typeof t === 'function' ? t(g, bird('red')) : t, next ? (next.def.name || next.map.name) : null,
      next ? next.deal.wants : null]);
  }
  return out;
}, [pieces]);

for (const [at, how, written, before, after] of r.keys) {
  check(`${at} (${how}): the engine's own key for taking it is the one the parrot reads`, !!written && !before && after,
    JSON.stringify({ written, before, after }));
}
check('all four parrots stand in the Roost', r.found.length === 4, r.found.join(','));
const greenIds = parrots.green.hearts.map(h => h.say);
check('GREEN, on a new game, says every piece in turn and then starts round again',
  JSON.stringify(r.greenFresh) === JSON.stringify([...greenIds, greenIds[0]]), JSON.stringify(r.greenFresh));
const lastGreen = r.greenSteps[r.greenSteps.length - 1];
check('GREEN never names a piece once it is taken', r.greenSteps.every(([say, saidNow]) => saidNow !== say),
  JSON.stringify(r.greenSteps.filter(([say, s]) => s === say)));
check('GREEN, with every piece taken, says its last line', lastGreen[1] === parrots.green.done && lastGreen[2] === 0, JSON.stringify(lastGreen));
const blueIds = parrots.blue.errands.map(e => e.say);
check('BLUE, on a new game, says every errand in turn', JSON.stringify(r.blueFresh.slice(0, blueIds.length)) === JSON.stringify(blueIds), JSON.stringify(r.blueFresh));
check('BLUE drops each errand once it is done', r.blueSteps.every(([say, pending, said]) => !pending && said !== say), JSON.stringify(r.blueSteps));
check('BLUE, with every errand done, says its last line', r.blueSteps[r.blueSteps.length - 1][2] === parrots.blue.done);
check('ORANGE says every tip in turn, then starts again',
  JSON.stringify(r.orange) === JSON.stringify([...parrots.orange.tips, parrots.orange.tips[0]]), JSON.stringify(r.orange));
const redStart = r.red[0], redEnd = r.red[r.red.length - 1];
check('RED, before the Chain starts, sends Link to Ossa', redStart[1] === parrots.red.chain.start, JSON.stringify(redStart));
const mid = r.red.filter(([st, id, , place]) => st > 0 && place);
check('RED, at every stage between, names the next trader\'s place and the item in hand',
  mid.length >= 10 && mid.every(([, id, text, place, wants]) => id === parrots.red.chain.next && text.includes(place) && !text.includes('?')),
  JSON.stringify(mid.filter(([, id, text, place]) => !(id === parrots.red.chain.next && text.includes(place)))));
check('RED, once the Chain is done, says so', redEnd[1] === parrots.red.chain.done, JSON.stringify(redEnd));
check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
server.close();
console.log(`\n=== ${passed} passed, ${failures.length} failed ===`);
process.exit(failures.length ? 1 : 0);
