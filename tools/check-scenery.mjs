// The scenery that is a picture and nothing else, and the people who watch
// Link go by (S258), driven in the real engine.
//
//   node tools/check-scenery.mjs
//
// Cliffs, shorelines, dungeon mats and wall torches are drawn over the tiles
// by src/world/cliffs.js and src/world/dressing.js. No tile names them, so
// validate.mjs cannot see a missing piece, and no flood can see one drawn
// where it should not be.
//
// 1. EVERY ROOM IN THE WORLD, AT EVERY SEA, draws with no missing art.
// 2. THE MAT lies inside the way in of every dungeon, and in no other room.
// 3. WALL TORCHES hang in the dungeons whose source hangs them and in no
//    other, only on a plain ring wall with plain wall either side; each is
//    animated; and which rooms have them never changes between two builds.
// 4. SOMEONE STANDING STILL faces Link inside NPC_WATCH_DISTANCE (Seasons'
//    npcFaceLinkAndAnimate), faces front at it, and turns no oftener than
//    NPC_TURN_HOLD.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { installRuntime } from './actor-runtime.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const full = join(ROOT, normalize(p)); const s = await stat(full).catch(() => null);
  if (!s || !s.isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': extname(full) === '.html' ? 'text/html' : 'text/javascript' }); res.end(await readFile(full));
});
await new Promise(r => server.listen(0, r));
const browser = await chromium.launch().catch(() =>
  chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' }));
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto(`http://localhost:${server.address().port}/index.html?seed=20260806`);
await page.waitForFunction(() => !!window.__game && !!window.__harness);
await page.evaluate(installRuntime);
let passed = 0; const failures = [];
const check = (name, ok, detail = '') => {
  if (ok) { passed++; console.log(`  ok   ${name}`); }
  else { failures.push(name + (detail ? ' — ' + detail : '')); console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
};


// ------------------------------------------------------------- 1-3: pictures
const w = await page.evaluate(async () => {
  const { MAPS, getRoom } = await import('/src/world/maps.js');
  const art = await import('/src/gfx/art.js');
  const { DRESS } = await import('/src/data/tiles-dungeon-dress.js');
  // Every picture the sheet is asked for, by name, while one room is drawn.
  const drawn = [], orig = art.tiles.draw;
  art.tiles.draw = function (c, name, x, y, o) { drawn.push([name, x / 16, y / 16]); return orig.call(this, c, name, x, y, o); };
  // Cliffs and shores are drawn in halves, straight off the baked picture.
  let baked = [];
  const bake = art.tiles.bake;
  art.tiles.bake = function (name, ...r) { baked.push(name); return bake.call(this, name, ...r); };
  // drawWall leaves a piece out when the sheet has not got it, so `missing`
  // never hears of it: count what it asked for and was refused. (A lip is
  // not counted: the rows below a wall's top have a face and no lip.)
  const has = art.tiles.has, refused = new Set();
  art.tiles.has = function (name) { const y = has.call(this, name); if (!y && /^(clF|shF)_/.test(name)) refused.add(name); return y; };
  const out = { rooms: 0, mats: {}, torches: {}, bad: [], unsteady: [], entrances: [], walls: 0, shores: 0 };
  for (const [id, m] of MAPS) for (const key of Object.keys(m.roomDefs)) {
    const [f, rx, ry] = key.split(',').map(Number);
    const room = getRoom(id, f, rx, ry);
    if (!room) { out.bad.push(`${id} ${key} no room`); continue; }
    out.rooms++;
    const theme = (/^dungeon(\w+)$/.exec(room.legendName || '') || [])[1];
    if (theme && room.tw && /dExit/.test(Array.from({ length: room.tw }, (_, x) => room.tile(x, room.th - 1, 0).name).join())) out.entrances.push(id);
    let first = null;
    for (const tide of [0, 1, 2]) {
      drawn.length = 0; baked = [];
      room._cacheDirty = true;
      room.render(tide, 0);
      out.walls += baked.filter(n => /^clF_/.test(n)).length;
      out.shores += baked.filter(n => /^shF_/.test(n)).length;
      const mat = drawn.filter(d => /^dd[A-Z][a-z]+_e[0-5]_/.test(d[0]));
      const sockets = drawn.filter(d => /^dd[A-Z][a-z]+_b[c-f]$/.test(d[0]));
      if (mat.length) out.mats[id] = new Set(mat.map(d => `${d[1]},${d[2]}`)).size + (out.mats[id] && tide === 0 ? 100 : 0);
      for (const [, x, y] of sockets) {
        const d = room.tile(x, y, tide);
        const side = (y === 0 || y === room.th - 1) ? [1, 0] : [0, 1];
        if (!d.ring || [-1, 1].some(s => room.tile(x + side[0] * s, y + side[1] * s, tide) !== d)) out.bad.push(`${id} ${key} torch at ${x},${y} not on plain wall`);
        const c = room.animCells.find(a => a.x === x && a.y === y);
        if (!c || !c.artDef.animRate || c.artDef.anim.length < 6) out.bad.push(`${id} ${key} torch at ${x},${y} does not flicker`);
      }
      if (sockets.length) (out.torches[theme] = out.torches[theme] || new Set()).add(id + key);
      const sig = sockets.map(d => d.join()).join(' ');
      if (first === null) first = sig; else if (sig !== first) out.unsteady.push(`${id} ${key}`);
    }
  }
  art.tiles.draw = orig; art.tiles.bake = bake; art.tiles.has = has;
  out.missing = [...art.tiles.missing]; out.refused = [...refused];
  out.torches = Object.fromEntries(Object.entries(out.torches).map(([k, v]) => [k, v.size]));
  out.hangs = Object.keys(DRESS).filter(t => DRESS[t].sockets).sort();
  return out;
});
check(`all ${w.rooms} rooms draw at every sea with no missing piece`, w.rooms > 400 && !w.missing.length, w.missing.join(', '));
check('no rock face or shore piece is asked for that was never cut', !w.refused.length, w.refused.join(', '));
check('the overworld has cliff faces and shorelines', w.walls > 1000 && w.shores > 1000, `${w.walls}, ${w.shores}`);
check('every way into a dungeon has its mat, six squares of it, and nowhere else does',
  w.entrances.length >= 6 && w.entrances.every(id => w.mats[id] === 6) && Object.keys(w.mats).length === new Set(w.entrances).size, JSON.stringify([w.entrances, w.mats]));
check('torches hang in exactly the dungeons whose source hangs them', JSON.stringify(Object.keys(w.torches).sort()) === JSON.stringify(w.hangs), JSON.stringify(w.torches));
check('every torch is on plain wall, and flickers', !w.bad.length, w.bad.slice(0, 4).join('; '));
check('a room has the same torches at every sea', !w.unsteady.length, w.unsteady.join('; '));

// ------------------------------------------------------------------ 4: people
const n = await page.evaluate(async setup => {
  const feel = await import('/src/data/feel.js');
  window.__rp.beginRecord(setup, []);
  const g = window.__game, p = g.player, input = window.__rp._input;
  const who = g.entities.find(e => e.frames && e.frames.up && e.frames.side && !e.wander && e.faceOnTalk);
  if (!who) return null;
  const D = feel.NPC_WATCH_DISTANCE;
  const put = (dx, dy) => { p.x += who.cx + dx - p.cx; p.y += who.cy + dy - p.cy; };
  const look = (dx, dy) => { put(-200, 0); who._turned = 0; who.dir = 'down'; put(dx, dy); who.update(g); return who.dir; };
  const out = {
    left: look(-(D - 1), 0), right: look(D - 1, 0), up: look(0, -(D - 1)), down: look(0, D - 1),
    edge: look(D, 0), diagonal: look(D / 2, -(D / 2 - 1)), far: look(D / 2, -D / 2),
  };
  look(-20, 0); put(20, 0);
  let f = 0; while (who.dir !== 'right' && f < 200) { who.update(g); f++; }
  out.hold = f; out.want = feel.NPC_TURN_HOLD + 1;
  put(0, 200); for (let i = 0; i < 60; i++) who.update(g); out.front = who.dir === who.homeDir;
  return out;
}, { seed: 1, items: {}, maxHearts: 12, hearts: 12, tide: 0, enter: ['lighthouse', 0, 0, 0, 72, 90, 'up'] });
check('somebody standing still turns to face Link on every side of them', n && n.left === 'left' && n.right === 'right' && n.up === 'up' && n.down === 'down', JSON.stringify(n));
check('they notice him inside the cartridge\'s diamond and not on its edge', n && n.edge === 'down' && n.diagonal === 'right' && n.far === 'down', JSON.stringify(n));
check('they turn no oftener than the cartridge\'s counter allows, and face front when he goes', n && n.hold === n.want && n.front, JSON.stringify(n));

check('no page error', !errs.length, errs.join('; '));
await browser.close(); server.close();
console.log(failures.length ? `\ncheck-scenery: ${failures.length} FAILED, ${passed} passed\n  ` + failures.join('\n  ') : `\ncheck-scenery: OK, ${passed} assertions`);
process.exit(failures.length ? 1 : 0);
