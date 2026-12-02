// The business scrubs (S256): Seasons' INTERAC_BUSINESS_SCRUB, the merchant
// who lives under a bush in a cave and sells one thing (businessScrub.s,
// interactionceAnimations; objects.js `Scrub`). Every `scrub` placed in the
// world is proved, first from the data and then in the real engine:
//
//   1. He sells something the game stocks (`SCRUB_STOCK`), a positive count
//      for a positive price, and every line he can say is written.
//   2. He stands on floor that can be walked up to from the way in, beside
//      floor Link can stand on to talk to him, and standing there does not
//      cut any of the cave off (his tile is solid, objectMakeTileSolid).
//   3. In the engine: under his bush when Link is far (no picture, the bush
//      on the floor); he pops up when |dx| + |dy| from Link drops under
//      SCRUB_NOTICE and not at it (objectCheckLinkWithinDistance's diamond);
//      up, he shows his first picture SCRUB_RISE_FRAMES and then sways every
//      SCRUB_SWAY_FRAMES with his bush SCRUB_BUSH_UP up; Link gone, he ducks
//      for SCRUB_SWAY_FRAMES and is a bush again; under his bush, talking to
//      him does nothing; his tile stops Link.
//   4. Talking, in the cartridge's order: with nothing to carry it in he says
//      so and does not ask; No sells nothing; too few Rupees sells nothing;
//      a bag already full sells nothing; Yes with the Rupees takes the price,
//      adds `count` up to the bag's size and plays SND_GETSEED. While he
//      talks his bush rides SCRUB_BUSH_TALK up and he talks every
//      SCRUB_TALK_FRAMES of the game's clock, and the sway comes back when
//      the box closes. With the Chandler's Eye he asks, and takes, the
//      shop's price for it.
//
//   node tools/check-scrubs.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { installRuntime } from './actor-runtime.mjs';
import { installData } from '../src/data/index.js';
import { MAPS } from '../src/world/maps.js';
import { DIALOGUE } from '../src/data/story.js';
import { screenRooms, floodScreens, doorCells, passableAt, DIRS, SCREEN_W, SCREEN_H } from './lib/screen-flood.mjs';
import {
  SCRUB_NOTICE, SCRUB_RISE_FRAMES, SCRUB_SWAY_FRAMES, SCRUB_TALK_FRAMES, SCRUB_BUSH_UP, SCRUB_BUSH_TALK,
} from '../src/data/feel.js';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
installData();
const { SCRUB_STOCK } = await import('../src/game/objects.js');

let passed = 0; const fail = [];
const check = (n, ok, d) => ok ? (passed++, console.log('  ok   ' + n))
  : (fail.push(n), console.log('  FAIL ' + n + (d ? ' — ' + d : '')));

const LINES = ['ask', 'need', 'decline', 'poor', 'full', 'thanks'];
const SCRUBS = [];
for (const [mapId, m] of MAPS) {
  for (const [key, def] of Object.entries(m.roomDefs || {})) {
    (def.entities || []).forEach((e, i) => {
      if (Array.isArray(e) && e[0] === 'scrub') SCRUBS.push({ mapId, key, x: e[1], y: e[2], o: e[3] || {}, i, name: m.name });
    });
  }
}
check('the world has business scrubs', SCRUBS.length > 0, String(SCRUBS.length));

// --- 1 and 2: the data ------------------------------------------------------
for (const s of SCRUBS) {
  const tag = `${s.mapId} (${s.name}) scrub at ${s.x},${s.y}`;
  check(`${tag}: sells something the game stocks, ${s.o.count} for ${s.o.price}`,
    !!SCRUB_STOCK[s.o.sells] && s.o.count > 0 && s.o.price > 0, String(s.o.sells));
  const missing = LINES.filter(f => !s.o[f] || !(s.o[f] in DIALOGUE));
  check(`${tag}: every line he can say is written`, missing.length === 0, missing.join(' '));

  const m = MAPS.get(s.mapId);
  const rooms = screenRooms(s.mapId);
  const room = rooms.get(s.key);
  const reached = floodScreens(s.mapId, doorCells(s.mapId, rooms), rooms);
  const sides = DIRS.map(([dx, dy]) => [s.x + dx, s.y + dy])
    .filter(([x, y]) => reached.has(`${s.key}:${x},${y}`));
  check(`${tag}: stands on floor, with floor beside him reached from the way in`,
    passableAt(room, s.x, s.y) && sides.length > 0, `${sides.length} sides`);
  // His tile is solid: nothing the cave had is cut off by it.
  const blocked = new Set([`${s.key}:${s.x},${s.y}`]);
  const seen = new Set(), q = [];
  for (const [rk, x, y] of doorCells(s.mapId, rooms)) {
    const k = `${rk}:${x},${y}`;
    if (!blocked.has(k) && passableAt(rooms.get(rk), x, y)) { seen.add(k); q.push([rk, x, y]); }
  }
  while (q.length) {
    const [rk, x, y] = q.pop();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= SCREEN_W || ny >= SCREEN_H) continue;
      const k = `${rk}:${nx},${ny}`;
      if (seen.has(k) || blocked.has(k) || !passableAt(rooms.get(rk), nx, ny)) continue;
      seen.add(k); q.push([rk, nx, ny]);
    }
  }
  const lost = [...reached].filter(k => !seen.has(k) && !blocked.has(k));
  check(`${tag}: his solid tile cuts nothing off`, lost.length === 0, lost.slice(0, 5).join(' '));
  void m;
}

// --- 3 and 4: the engine ----------------------------------------------------
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const full = join(ROOT, normalize(p)); const s = await stat(full).catch(() => null);
  if (!s || !s.isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': extname(full) === '.html' ? 'text/html' : 'text/javascript' }); res.end(await readFile(full));
});
const PORT = 30000 + (process.pid % 20000);
await new Promise(r => server.listen(PORT, r));
const browser = await chromium.launch().catch(() =>
  chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' }));
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto(`http://localhost:${PORT}/index.html`);
await page.waitForFunction(() => window.__game && window.__harness);
await page.evaluate(installRuntime);

// Enter the scrub's cave with Link in a corner far from him.
async function enter(s, setup = {}) {
  const [f, rx, ry] = s.key.split(',').map(Number);
  // The way in, which is as far from the scrub as the cave goes.
  await page.evaluate(([setup]) => window.__rp.beginRecord(setup, [['wait', 2]]), [{
    seed: 20261202, items: { sword: 1, ...(setup.items || {}) }, equipA: 'sword',
    maxHearts: 12, hearts: 12, tide: 1, rupees: setup.rupees != null ? setup.rupees : 99,
    flags: setup.flags || [], enter: [s.mapId, f, rx, ry, 8 + 16, 8 + 16, 'down'],
  }]);
  await page.evaluate(() => window.__rp.pump(4));
}

const PAGE = `{
  scrub: (x, y) => window.__game.entities.find(e => e.constructor.name === 'Scrub' && e.x === x * 16 && e.y === y * 16),
  // Link's middle on (cx, cy), as both the cartridge and Scrub.linkNear measure.
  put: (cx, cy) => { const p = window.__game.player; p.x = cx - (p.cx - p.x); p.y = cy - (p.cy - p.y); },
  // Stand Link \`dist\` px off the scrub's middle on the first side the
  // engine lets him stand (canOccupy), and say which side.
  beside: async (g, sc, dist) => {
    const { canOccupy } = await import('/src/game/entity.js');
    const p = g.player;
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const x = sc.cx + dx * dist - (p.cx - p.x), y = sc.cy + dy * dist - (p.cy - p.y);
      if (canOccupy(g, p, x, y)) { p.x = x; p.y = y; return [dx, dy]; }
    }
    return null;
  },
  read: (g, pick) => { let n = 0; const said = []; while (g.dialogue.active && n++ < 20) { const c = g.dialogue.choices; said.push(g.dialogue.pages.flat().join(' ')); g.dialogue.close(); if (c && c.onPick) c.onPick(pick); } return said; },
}`;

for (const s of SCRUBS) {
  const tag = `${s.mapId} (${s.name}) scrub`;
  const stock = s.o.sells;
  // A bag of every kind, so `need` is only ever about the one he sells.
  const bags = { reefseed: 1, bombs: 1, bottle: 1 };
  await enter(s, { items: bags });

  // 3. Hidden, the diamond, the rise, the sway, the duck.
  const life = await page.evaluate(`(async ([sx, sy, NOTICE, RISE, SWAY, UP]) => {
    const T = ${PAGE}, g = window.__game, H = window.__harness, sc = T.scrub(sx, sy);
    if (!sc) return { missing: true };
    const out = { hidden: sc.state === 'hidden' && sc.picture(g) === null && sc.bushLift() === 0 };
    // Under his bush, speaking does nothing.
    sc.interact(g, g.player); out.hiddenMute = !g.dialogue.active;
    // The diamond: at |dx| + |dy| == NOTICE he stays down, one pixel in he
    // comes up. His own update, asked with Link's middle set there, so a
    // probe point inside a wall is not moved before he looks.
    const probes = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    out.edge = []; out.inside = [];
    const home = [g.player.x, g.player.y];
    for (const [ux, uy] of probes) {
      for (const [d, list] of [[NOTICE, out.edge], [NOTICE - 1, out.inside]]) {
        sc.near = false; sc.state = 'hidden'; sc.t = 0;
        // Split the reach over the two axes for a diagonal probe.
        const ax = ux && uy ? Math.floor(d / 2) : (ux ? d : 0), ay = ux && uy ? d - Math.floor(d / 2) : (uy ? d : 0);
        T.put(sc.cx + ux * ax, sc.cy + uy * ay);
        sc.update(g);
        list.push(sc.near);
      }
    }
    g.player.x = home[0]; g.player.y = home[1];
    sc.update(g);
    // Come up and stay near: the pictures, frame by frame, in the engine.
    sc.near = false; sc.state = 'hidden'; sc.t = 0;
    out.side = await T.beside(g, sc, 22);
    const seq = [], lifts = new Set();
    for (let i = 0; i < RISE + SWAY * 4; i++) { H.step(1); seq.push(sc.picture(g)); lifts.add(sc.bushLift()); }
    out.seq = seq; out.upLifts = [...lifts];
    // Go away: he ducks, then he is a bush.
    g.player.x = home[0]; g.player.y = home[1];
    const duck = [];
    for (let i = 0; i < SWAY + 4; i++) { H.step(1); duck.push([sc.picture(g), sc.bushLift()]); }
    out.duck = duck;
    return out;
  })(${JSON.stringify([s.x, s.y, SCRUB_NOTICE, SCRUB_RISE_FRAMES, SCRUB_SWAY_FRAMES, SCRUB_BUSH_UP])})`);
  if (life.missing || !life.side) { check(`${tag}: is in the room, with floor beside him`, false, JSON.stringify(life)); continue; }
  check(`${tag}: far off, he is only his bush, on the floor`, life.hidden);
  check(`${tag}: under his bush, talking to him does nothing`, life.hiddenMute);
  check(`${tag}: at |dx| + |dy| = ${SCRUB_NOTICE} from Link he stays down, every way round`, life.edge.every(v => !v), JSON.stringify(life.edge));
  check(`${tag}: one pixel nearer he comes up, every way round`, life.inside.every(v => v), JSON.stringify(life.inside));
  const want = [];
  for (let i = 1; i <= SCRUB_RISE_FRAMES + SCRUB_SWAY_FRAMES * 4; i++) {
    want.push(i <= SCRUB_RISE_FRAMES ? 'npc_scrub_up_0'
      : Math.floor((i - SCRUB_RISE_FRAMES - 1) / SCRUB_SWAY_FRAMES) % 2 ? 'npc_scrub_up_0' : 'npc_scrub_up_1');
  }
  const firstBad = life.seq.findIndex((p, i) => p !== want[i]);
  check(`${tag}: up, his first picture holds ${SCRUB_RISE_FRAMES} frames and then he sways every ${SCRUB_SWAY_FRAMES}`,
    firstBad < 0, firstBad < 0 ? '' : `frame ${firstBad + 1}: ${life.seq[firstBad]}, wanted ${want[firstBad]}`);
  check(`${tag}: up, his bush rides ${SCRUB_BUSH_UP} px up his head`,
    life.upLifts.length === 1 && life.upLifts[0] === SCRUB_BUSH_UP, JSON.stringify(life.upLifts));
  const duckOk = life.duck.every(([p, l], i) => i < SCRUB_SWAY_FRAMES
    ? p === 'npc_scrub_up_0' && l === SCRUB_BUSH_UP : p === null && l === 0);
  check(`${tag}: Link gone, he ducks for ${SCRUB_SWAY_FRAMES} frames and is a bush again`, duckOk, JSON.stringify(life.duck));

  // His tile stops Link walking into it from below.
  const solid = await page.evaluate(`(async ([sx, sy]) => {
    const T = ${PAGE}, g = window.__game, H = window.__harness, sc = T.scrub(sx, sy);
    const { canOccupy } = await import('/src/game/entity.js');
    const p = g.player;
    const into = canOccupy(g, p, sc.x + (p.x - p.cx) + 8, sc.y + (p.y - p.cy) + 8);
    return { into };
  })(${JSON.stringify([s.x, s.y])})`);
  check(`${tag}: Link cannot stand in his tile`, solid.into === false, JSON.stringify(solid));

  // 4. Talking. `talk` stands Link beside him, sets the purse and the bag,
  // speaks, answers `pick` and returns what changed.
  const talk = async (o) => page.evaluate(`(async ([sx, sy, o, TALK, BUSH_TALK]) => {
    const T = ${PAGE}, g = window.__game, H = window.__harness, sc = T.scrub(sx, sy), p = g.progress;
    g.dialogue.reset();
    // The charm itself is check-charms.mjs's; here it is only worn.
    if (o.charm) { const real = Object.getPrototypeOf(g).charm.bind(g); g.charm = (id) => id === o.charm || real(id); }
    Object.assign(p, o.prog);
    await T.beside(g, sc, 20);
    sc.near = false; sc.state = 'hidden';
    H.step(1);
    const played = [];
    const sfx = g.audio.sfx.bind(g.audio);
    g.audio.sfx = (n, ...a) => { played.push(n); return sfx(n, ...a); };
    const before = { rupees: p.rupees, seeds: p.reefseeds, bombs: p.bombs, bottles: p.bottles };
    sc.interact(g, g.player);
    const asked = !!(g.dialogue.choices);
    // While he talks: his bush and his two pictures on the game's clock.
    const pics = [];
    const lift = sc.bushLift();
    for (let i = 0; i < TALK * 3; i++) { g.frame++; pics.push(sc.picture(g)); }
    const cost = sc.cost(g);
    const said = T.read(g, o.pick);
    H.step(1);
    g.audio.sfx = sfx;
    delete g.charm;
    const after = { rupees: p.rupees, seeds: p.reefseeds, bombs: p.bombs, bottles: p.bottles };
    const talkOk = lift === BUSH_TALK && pics.every((q, i) => q === (Math.floor((i + 1) / TALK) % 2 ? 'npc_scrub_talk_1' : 'npc_scrub_talk_0'));
    return { asked, said, played, before, after, talkOk, state: sc.state, cost };
  })(${JSON.stringify([s.x, s.y, o, SCRUB_TALK_FRAMES, SCRUB_BUSH_TALK])})`);

  const F = { seeds: ['reefseeds', 'maxReefseeds'], bombs: ['bombs', 'maxBombs'], bottle: ['bottles', 'maxBottles'] }[stock];
  const KEY = { seeds: 'seeds', bombs: 'bombs', bottle: 'bottles' }[stock];
  // What the box showed, against what story.js says, word for word (the box
  // wraps lines where it likes).
  const words = (t) => String(t).replace(/\s+/g, ' ').trim();
  const text = (id) => { const t = DIALOGUE[id]; return typeof t === 'function' ? null : words(t); };
  const saidIs = (r, k, id) => r.said[k] != null && words(r.said[k]) === text(id);
  const same = (r) => JSON.stringify(r.before) === JSON.stringify(r.after);
  const cap = 3 + s.o.count;   // a bag with room for one whole sale and more

  // No bag: he says so and does not ask.
  const none = await talk({ pick: 0, prog: { [F[0]]: 0, [F[1]]: 0, rupees: 99 } });
  check(`${tag}: with nothing to carry it in he says so, asks nothing and sells nothing`,
    !none.asked && same(none) && none.said.length === 1 && saidIs(none, 0, s.o.need), JSON.stringify(none.said));

  // No: nothing.
  const no = await talk({ pick: 1, prog: { [F[0]]: 1, [F[1]]: cap, rupees: 99 } });
  check(`${tag}: No sells nothing`, no.asked && same(no) && saidIs(no, 1, s.o.decline), JSON.stringify(no.said));

  // Too few Rupees.
  const poor = await talk({ pick: 0, prog: { [F[0]]: 1, [F[1]]: cap, rupees: s.o.price - 1 } });
  check(`${tag}: one Rupee short, Yes sells nothing and says so`,
    poor.asked && same(poor) && saidIs(poor, 1, s.o.poor) && poor.played.includes('deny'), JSON.stringify(poor.said));

  // Full.
  const full = await talk({ pick: 0, prog: { [F[0]]: cap, [F[1]]: cap, rupees: 99 } });
  check(`${tag}: with the bag full, Yes sells nothing and says so`,
    full.asked && same(full) && saidIs(full, 1, s.o.full), JSON.stringify(full.said));

  // The sale.
  const sale = await talk({ pick: 0, prog: { [F[0]]: 1, [F[1]]: cap, rupees: 99 } });
  check(`${tag}: Yes takes ${s.o.price} Rupees, adds ${s.o.count} and plays the seed jingle (gotAmmo, SND_GETSEED)`,
    sale.asked && sale.after.rupees === 99 - s.o.price && sale.after[KEY] === 1 + s.o.count
      && sale.played.includes('gotAmmo') && saidIs(sale, 1, s.o.thanks),
    JSON.stringify({ before: sale.before, after: sale.after, played: sale.played }));
  check(`${tag}: talking, his bush rides ${SCRUB_BUSH_TALK} px up and he talks every ${SCRUB_TALK_FRAMES} frames`, sale.talkOk);
  check(`${tag}: the box closed, he sways again`, sale.state === 'idle', sale.state);
  // A sale into a bag with less room than he sells fills it, no further.
  const brim = await talk({ pick: 0, prog: { [F[0]]: cap - 1, [F[1]]: cap, rupees: 99 } });
  check(`${tag}: a sale fills the bag and no further`, brim.after[KEY] === cap && brim.after.rupees === 99 - s.o.price,
    JSON.stringify(brim.after));

  // The Chandler's Eye: asked and taken at the shop's price.
  const eye = await talk({ pick: 0, charm: 'chandlersEye', prog: { [F[0]]: 1, [F[1]]: cap, rupees: 99 } });
  check(`${tag}: with the Chandler's Eye he asks, and takes, ${eye.cost} (not ${s.o.price})`,
    eye.cost < s.o.price && words(eye.said[0]).includes(' ' + eye.cost + ' Rupees') && eye.after.rupees === 99 - eye.cost,
    JSON.stringify({ cost: eye.cost, said: eye.said[0], rupees: eye.after.rupees }));
}

check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
await browser.close(); server.close();
console.log(`\n=== ${passed} passed, ${fail.length} failed ===`);
if (fail.length) { console.log('\nFailures:'); for (const f of fail) console.log('  - ' + f); process.exit(1); }
