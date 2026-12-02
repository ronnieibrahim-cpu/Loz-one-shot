// check-sword — the sword hits where Oracle of Seasons' sword hits.
//
// "Swinging next to an enemy often results in a miss that doesn't match the
// source games" (the human, S149). It did not match because the blade was a
// box straight out in front, live only in the middle of the swing. On the
// cartridge the blade is live on EVERY frame of the swing and its hit area
// travels: out to Link's side, then the diagonal, then full reach, then drawn
// back (SWORD_ARC in src/data/feel.js, read from the oracles-disasm
// disassembly). An enemy's hit area is 12x12 on the middle of its sprite.
//
// Each case parks Link on open ground, stands one frozen octorok at a place
// relative to him, taps the sword once, runs the whole swing in the real
// engine and asks whether the octorok was hurt. The expected answers are
// what the cartridge's own arc gives for that place — including the misses:
// a foe on the side the swing ENDS on, or behind him, is not struck.
//
// Since S172 it also checks the SPIN (Link stands still; the blade hits from
// eight positions out where it is, SPIN_ARC), WHAT THE BLADE CUTS (one tile
// under one point per animation frame, SWORD_CUT_POINTS — a swing used to cut
// four tufts), and that a charged blade FLASHES in the cartridge's palette 5
// on 4-frame beats instead of throwing out sparkles; and the POKE (the held
// blade pushed into a wall or walked into an enemy) and the spin's double
// damage.
//
//   node tools/check-sword.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
};
function serve(port) {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const full = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ''));
      const s = await stat(full).catch(() => null);
      if (!s || !s.isFile()) { res.writeHead(404).end('nf'); return; }
      res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(await readFile(full));
    } catch (e) { res.writeHead(500).end(String(e)); }
  });
  return new Promise(r => server.listen(port, () => r(server)));
}

async function loadPlaywright() {
  let mod;
  try {
    mod = await import('playwright');
  } catch (e) {
    const { execSync } = await import('node:child_process');
    const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
    mod = await import(join(root, 'playwright', 'index.js'));
  }
  return mod.chromium ? mod : mod.default;
}

let passed = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok   ' + name); }
  else { failures.push(name); console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function section(s) { console.log('\n--- ' + s + ' ---'); }

const { chromium } = await loadPlaywright();
const PORT = 20000 + Math.floor(Math.random() * 20000);
const server = await serve(PORT);
// Fall back to a system Chromium when the installed browser build does not
// match the installed playwright package (see test.mjs / solve-switches.mjs).
const browser = await chromium.launch({ headless: true }).catch(async (err) => {
  const { existsSync } = await import('node:fs');
  const fallback = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';
  if (!existsSync(fallback)) throw err;
  return chromium.launch({ headless: true, executablePath: fallback });
});
const page = await browser.newPage({ viewport: { width: 800, height: 720 } });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR: ' + (e.stack || e.message)));
page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

await page.goto(`http://localhost:${PORT}/index.html?seed=20260806`, { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__game && !!window.__harness, { timeout: 15000 });
await page.evaluate(() => window.__harness.takeOver());

/**
 * Park the player somewhere with an item, holding no buttons.
 *
 * `input` is stubbed rather than driven with real key events, because every
 * assertion here is about what an item DOES and none is about input plumbing —
 * and a stub makes "hold B for 40 frames" exact instead of approximate.
 */
await page.evaluate(async () => {
  const prog = await import('/src/game/progress.js');
  const ent = await import('/src/game/entity.js');
  window.__P = prog; window.__E = ent;
  window.__hold = (keys) => {
    const g = window.__game;
    const set = new Set(keys);
    g.input.down = (k) => set.has(k);
    g.input.pressed = (k) => false;
    g.input.released = (k) => false;
    g.input.anyDir = () => set.has('up') || set.has('down') || set.has('left') || set.has('right');
    g.input.takeExtra = () => null;
  };
  window.__tap = (k) => {
    const g = window.__game;
    let fired = false;
    g.input.down = () => false;
    g.input.pressed = (q) => (q === k && !fired) ? (fired = true) : false;
    g.input.released = () => false;
    g.input.anyDir = () => false;
    g.input.takeExtra = () => null;
  };
  window.__park = (o) => {
    const g = window.__game;
    g.newGame(0, 'PROBE');
    g.mode = 'play';
    g.enterMap(o.map, o.floor | 0, o.rx, o.ry, o.tx * 16, o.ty * 16, o.dir || 'down', { instant: true });
    g.mode = 'play';
    if (g.dialogue) g.dialogue.active = false;
    g.entities = g.entities.filter(e => { if (e === g.player) return true; e.remove = true; return false; });
    g.tide.clearOverrides();   // no override from a previous probe survives
    g.progress.hearts = g.progress.maxHearts = 40;
    g.player.x = o.tx * 16; g.player.y = o.ty * 16;
    g.player.z = 0; g.player.dir = o.dir || 'down';
    g.player.lastSafe.x = g.player.x; g.player.lastSafe.y = g.player.y;
    g.player.invuln = 100000;
    for (const [id, lv] of Object.entries(o.items || {})) window.__P.giveItem(g.progress, id, lv);
    g.progress.equipB = o.equipB || null;
    g.progress.equipA = o.equipA || 'sword';
    if (o.tide != null) g.tide.setLevel(o.tide, { instant: true });
    window.__hold([]);
  };
  window.__standable = (tx, ty) => window.__E.canOccupy(
    window.__game, window.__game.player, tx * 16, ty * 16,
    { jumping: false, swim: false, cutting: false });

});

const park = (o) => page.evaluate(o => window.__park(o), o);

async function swingAt(dir, dx, dy, splitFang) {
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir, items: { sword: 1 } });
  return page.evaluate(async ([dir, dx, dy]) => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const e = ent.spawnEntity(g, 'octorok', 0, 0, {});
    e.x = p.x + dx; e.y = p.y + dy;
    e.update = () => {};          // frozen: the question is the blade, not the AI
    g.entities.push(e);
    const hp0 = e.hp;
    p.dir = dir;
    window.__tap('a');
    window.__harness.step(1);
    window.__hold([]);
    window.__harness.step(24);
    return { hurt: e.hp < hp0 || e.dead, hp0, hp: e.hp };
  }, [dir, dx, dy]);
}

// [facing, enemy dx, enemy dy (px, sprite to sprite), expected, why]
const CASES = [
  ['down', 0, 16, true, 'in front'],
  ['down', 0, 32, true, 'two tiles in front: full reach'],
  ['down', -16, 0, true, 'beside him on the side the swing STARTS'],
  ['down', -16, 16, true, 'on the diagonal the swing passes through'],
  ['down', 16, 0, false, 'beside him on the side the swing ends on'],
  ['down', 0, -16, false, 'behind him'],
  ['up', 0, -16, true, 'in front'],
  ['up', 16, 0, true, 'beside him on the side the swing starts'],
  ['up', 16, -16, true, 'on the diagonal'],
  ['up', 0, 16, false, 'behind him'],
  ['right', 16, 0, true, 'in front'],
  ['right', 0, -16, true, 'above him, where the swing starts'],
  ['right', 16, -16, true, 'on the diagonal'],
  ['right', 0, 16, false, 'below him, where no part of the swing goes'],
  ['right', -16, 0, false, 'behind him'],
  ['left', -16, 0, true, 'in front'],
  ['left', 0, -16, true, 'above him, where the swing starts'],
  ['left', -16, -16, true, 'on the diagonal'],
  ['left', 16, 0, false, 'behind him'],
];

section('where one swing lands');
for (const [dir, dx, dy, want, why] of CASES) {
  const r = await swingAt(dir, dx, dy);
  check(`facing ${dir}, a foe ${why} (${dx},${dy}) is ${want ? 'hit' : 'missed'}`, r.hurt === want, JSON.stringify(r));
}

section('the blade is live from the first frame');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  const r = await page.evaluate(async () => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const e = ent.spawnEntity(g, 'octorok', 0, 0, {});
    e.x = p.x - 16; e.y = p.y; e.update = () => {}; g.entities.push(e);
    const hp0 = e.hp;
    p.dir = 'down';
    window.__tap('a');
    window.__harness.step(1);   // the press is read after the player's update: the swing starts here
    window.__hold([]);
    window.__harness.step(1);   // ...and this is its first frame
    return { hurt: e.hp < hp0 };
  });
  check('a foe at Link\'s side is struck on the swing\'s very first frame', r.hurt, JSON.stringify(r));
}

// THE SPIN (S172). Seasons roots Link for the whole spin and hits with the
// blade where it is at each of eight positions (SPIN_ARC): an 18x18 box out at
// up to 19 px, so it reaches two tiles off on a cardinal — where the old 30x30
// square on Link reached 15 px — and still misses what is past the blade.
async function spinAt(dir, dx, dy) {
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir, items: { sword: 1 } });
  return page.evaluate(async ([dir, dx, dy]) => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const e = ent.spawnEntity(g, 'octorok', 0, 0, {});
    e.x = p.x + dx; e.y = p.y + dy;
    e.update = () => {};
    g.entities.push(e);
    const hp0 = e.hp;
    p.dir = dir;
    const x0 = p.x, y0 = p.y;
    p.startSpin(g);
    let moved = false;
    window.__hold([dir]);       // pushing the way he faces all spin long
    for (let i = 0; i < 25; i++) { window.__harness.step(1); if (p.spinning > 0 && (p.x !== x0 || p.y !== y0)) moved = true; }
    window.__hold([]);
    return { hurt: e.hp < hp0 || e.dead, moved };
  }, [dir, dx, dy]);
}

const SPIN_CASES = [
  ['down', 32, 0, true, 'two tiles to his side, past the old square'],
  ['down', 0, -28, true, 'most of two tiles behind him'],
  ['right', 24, 24, true, 'on the diagonal a tile and a half off'],
  ['down', 32, 32, false, 'two tiles off on the diagonal, past the blade'],
  ['up', 48, 0, false, 'three tiles off'],
];
section('where a spin lands, and that he stands still');
for (const [dir, dx, dy, want, why] of SPIN_CASES) {
  const r = await spinAt(dir, dx, dy);
  check(`spinning facing ${dir}, a foe ${why} (${dx},${dy}) is ${want ? 'hit' : 'missed'}`, r.hurt === want, JSON.stringify(r));
  check(`spinning facing ${dir} with the direction held, Link does not move`, !r.moved, JSON.stringify(r));
}

// WHAT THE BLADE CUTS (S172). The cartridge breaks ONE tile per animation
// frame that asks for it: the tile under a point 13-14 px from Link's centre
// (SWORD_CUT_POINTS). A swing cuts the tuft right in front of him and not the
// one beyond it, nor the one on the diagonal; a spin cuts all eight round him
// and the one he stands on.
async function cutPattern(spin, dir) {
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir, items: { sword: 1 } });
  return page.evaluate(async ([spin, dir]) => {
    const g = window.__game, p = g.player, room = g.room;
    const tx = Math.floor(p.cx / 16), ty = Math.floor(p.cy / 16);
    const cells = [];
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
      room.setTile(tx + x, ty + y, 'tallgrass'); cells.push([x, y]);
    }
    p.dir = dir;
    if (spin) { p.startSpin(g); window.__hold([]); window.__harness.step(27); }
    else { window.__tap('a'); window.__harness.step(1); window.__hold([]); window.__harness.step(24); }
    const cut = cells.filter(([x, y]) => room.baseName(tx + x, ty + y) !== 'tallgrass').map(c => c.join(','));
    return cut.sort().join(' ');
  }, [spin, dir]);
}
section('what the blade cuts');
{
  const want = { down: '0,1', up: '0,-1', right: '1,0', left: '-1,0' };
  for (const dir of ['down', 'up', 'right', 'left']) {
    const r = await cutPattern(false, dir);
    check(`a swing facing ${dir} cuts the one tuft in front of him (${want[dir]})`, r === want[dir], r);
  }
  const ring = ['-1,-1', '-1,0', '-1,1', '0,-1', '0,0', '0,1', '1,-1', '1,0', '1,1'].sort().join(' ');
  const r = await cutPattern(true, 'down');
  check('a spin cuts the eight tufts round him and the one under him, nothing further', r === ring, r);
}

// CHARGED, THE BLADE FLASHES (S172): sword.s @state3 puts the blade in sprite
// palette 5 on alternate 4-frame beats from the frame it charges — orange
// where it was black — and throws out no sparkles.
section('a charged blade flashes');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  const r = await page.evaluate(async () => {
    const g = window.__game, p = g.player;
    const { CHARGE_FRAMES, CHARGE_FLASH_BEAT } = await import('/src/data/feel.js');
    const orange = () => {
      g.draw();
      const d = g.screen.ctx.getImageData(0, 0, g.screen.ctx.canvas.width, g.screen.ctx.canvas.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 181 && d[i + 2] === 49) n++;
      return n;
    };
    window.__tap('a'); window.__harness.step(1);
    window.__hold(['a']);
    let sparkles = 0;
    const spawn = g.spawnEffect;
    g.spawnEffect = function (name, ...rest) { if (name === 'sparkle') sparkles++; return spawn.call(this, name, ...rest); };
    const before = orange();
    while (p.charge < CHARGE_FRAMES) window.__harness.step(1);
    const on = orange();
    for (let i = 0; i < CHARGE_FLASH_BEAT; i++) {
      window.__harness.step(1);
    }
    const off = orange();
    for (let i = 0; i < 30; i++) window.__harness.step(1);
    g.spawnEffect = spawn;
    return { before, on, off, sparkles, hold: p.spriteName(g) };
  });
  check('the blade is in its own colours while it charges', r.before === 0, JSON.stringify(r));
  check('on the frame it charges the blade turns orange', r.on > 10, JSON.stringify(r));
  check('a beat later it is back in its own colours', r.off === 0, JSON.stringify(r));
  check('no sparkles are thrown out', r.sparkles === 0, JSON.stringify(r));
}

// THE POKE (S172). Held out, the blade does not stay out against what it
// meets. Pushed into a wall Link pokes it — the blade jabs out and back over
// SWORD_POKE_PHASES, Link rooted, a clink off the wall — and the hold starts
// its charge over, so leaning on a wall never charges a spin. Walked into an
// enemy it lands one swing's worth of damage and is put away until the button
// is pressed again. Walked through grass it cuts nothing; poked into a bush,
// it cuts the bush.
async function holdInto(setupFn, keys, frames) {
  return page.evaluate(async ([setupSrc, keys, frames]) => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const { CHARGE_FRAMES } = await import('/src/data/feel.js');
    const ctx = { g, p, ent };
    // The blade is out first, in open ground: a swing, then the hold.
    window.__tap('a'); window.__harness.step(1);
    window.__hold(['a']); window.__harness.step(24);
    const extra = new Function('ctx', setupSrc)(ctx) || {};
    const sounds = [];
    const sfx = g.audio.sfx.bind(g.audio);
    g.audio.sfx = (n, ...r) => { sounds.push(n); return sfx(n, ...r); };
    window.__hold(keys);
    let pokes = 0, maxCharge = 0, wasPoking = false, holdingAfterPoke = 0, x0 = null, movedInPoke = false;
    for (let i = 0; i < frames; i++) {
      window.__harness.step(1);
      if (p.poking > 0 && !wasPoking) { pokes++; x0 = [p.x, p.y]; }
      if (p.poking > 0 && x0 && (p.x !== x0[0] || p.y !== x0[1])) movedInPoke = true;
      if (pokes > 0 && p.poking === 0 && p.holding) holdingAfterPoke++;
      wasPoking = p.poking > 0;
      maxCharge = Math.max(maxCharge, p.charge);
    }
    g.audio.sfx = sfx;
    window.__hold(['a']); window.__harness.step(14);   // let go of the direction only
    const heldAfter = p.holding;
    window.__hold([]);
    const out = { heldAfter, pokes, charged: maxCharge >= CHARGE_FRAMES, holdingAfterPoke, movedInPoke,
      clinks: sounds.filter(n => n === 'block' || n === 'clinkHollow').length };
    if (extra.after) Object.assign(out, extra.after());
    return out;
  }, [setupFn, keys, frames]);
}
section('the poke');
{
  // A wall: tile row above Link made solid.
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'up', items: { sword: 1 } });
  let r = await holdInto(`
    const { g, p } = ctx; const tx = Math.floor(p.cx / 16), ty = Math.floor(p.cy / 16);
    for (let x = -2; x <= 2; x++) g.room.setTile(tx + x, ty - 1, 'cliff');`, ['a', 'up'], 200);
  check('pushing the held blade into a wall pokes it, and pokes again while he keeps pushing', r.pokes >= 2, JSON.stringify(r));
  check('each poke clinks off the wall', r.clinks >= r.pokes && r.clinks > 0, JSON.stringify(r));
  check('Link stands still while he pokes', !r.movedInPoke, JSON.stringify(r));
  check('once he stops pushing, the blade is held out again', r.heldAfter, JSON.stringify(r));
  check('leaning on a wall never charges a spin: each poke starts the charge over', !r.charged, JSON.stringify(r));

  // Seasons pokes (and draws the push pose) only with BOTH of its front
  // points against the wall (checkLinkPushingAgainstWall: the two leading
  // probes of calculateAdjacentWallsBitset, 3 px left and 2 px right of his
  // middle going up). Half a step to the side, one point over the end of a
  // single wall tile, he is not against it at all: he slides round its corner
  // (@tileEdgeAdjust, S256) and walks on past it, never blocked, never
  // poking. Then the same wall squarely: he pokes, in the push pose's rule.
  // The rows above are cleared so the walk past meets nothing else.
  for (const [shift, want] of [[8, false], [0, true]]) {
    await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'up', items: { sword: 1 } });
    r = await holdInto(`
      const { g, p } = ctx; p.x += ${shift}; p.lastSafe.x = p.x;
      const ty = Math.floor(p.cy / 16);
      for (let x = -2; x <= 2; x++) for (let y = 1; y <= 3; y++) g.room.setTile(4 + x, ty - y, x === 0 && y === 1 ? 'cliff' : 'grass');
      let blocked = 0, against = 0; const x0 = p.x, y0 = p.y;
      const step = window.__harness.step;
      window.__harness.step = (n) => { const f = step(n); if (p.pushing) blocked++; if (p.againstWall || p.facingWall(g)) against++; return f; };
      return { after: () => { window.__harness.step = step; return { blocked, against, slid: p.x - x0, rose: y0 - p.y }; } };`, ['a', 'up'], 40);
    check(shift ? 'one front point on the end of a wall: he slides round it, never blocked, never poking, never against it'
      : 'both front points on that same wall: he pokes',
    shift ? (r.pokes === 0 && r.blocked === 0 && r.against === 0 && r.slid > 0 && r.rose > 16) : r.pokes > 0, JSON.stringify(r));
  }

  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'up', items: { sword: 1 } });
  r = await holdInto(`
    const { g, p } = ctx; const tx = Math.floor(p.cx / 16), ty = Math.floor(p.cy / 16);
    for (let x = -2; x <= 2; x++) g.room.setTile(tx + x, ty - 1, 'cliffCracked');
    const sounds = []; const sfx = g.audio.sfx.bind(g.audio);
    g.audio.sfx = (n, ...r) => { sounds.push(n); return sfx(n, ...r); };
    return { after: () => ({ hollow: sounds.filter(n => n === 'clinkHollow').length, plain: sounds.filter(n => n === 'block').length }) };`, ['a', 'up'], 60);
  check('poked, a wall a bomb would open clinks hollow', r.hollow > 0 && r.plain === 0, JSON.stringify(r));

  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  r = await holdInto(`
    const { g, p, ent } = ctx;
    const e = ent.spawnEntity(g, 'octorok', 0, 0, {}); e.x = p.x; e.y = p.y + 40; e.update = () => {};
    e.hp = 100; g.entities.push(e);
    return { after: () => ({ lost: 100 - e.hp }) };`, ['a', 'down'], 90);
  const { swordDamage } = await page.evaluate(async () => ({ swordDamage: (await import('/src/game/player.js')).swordDamage(1) }));
  check('walking the held blade into an enemy hits it once, for a swing\'s damage', r.lost === swordDamage, JSON.stringify(r) + ' swing=' + swordDamage);
  check('...pokes, and puts the sword away while the button is still held', r.pokes === 1 && r.holdingAfterPoke === 0 && !r.heldAfter, JSON.stringify(r));

  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  r = await holdInto(`
    const { g, p } = ctx; const tx = Math.floor(p.cx / 16), ty = Math.floor(p.cy / 16);
    for (let y = 1; y <= 3; y++) g.room.setTile(tx, ty + y, 'tallgrass');
    return { after: () => ({ grass: [1, 2, 3].filter(y => g.room.baseName(tx, ty + y) === 'tallgrass').length }) };`, ['a', 'down'], 50);
  check('walking the held blade through tall grass cuts nothing', r.grass >= 2 && r.pokes === 0, JSON.stringify(r));

  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  r = await holdInto(`
    const { g, p } = ctx; const tx = Math.floor(p.cx / 16), ty = Math.floor(p.cy / 16);
    g.room.setTile(tx, ty + 1, 'bush');
    return { after: () => ({ bush: g.room.baseName(tx, ty + 1) }) };`, ['a', 'down'], 60);
  check('poking the held blade into a bush cuts it', r.bush !== 'bush' && r.pokes >= 1, JSON.stringify(r));
}

section('a spin hits twice as hard as a swing');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  const r = await page.evaluate(async () => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const e = ent.spawnEntity(g, 'octorok', 0, 0, {}); e.x = p.x; e.y = p.y + 20; e.update = () => {};
    e.hp = 100; g.entities.push(e);
    p.startSpin(g); window.__hold([]); window.__harness.step(26);
    return { lost: 100 - e.hp, swing: p.swordHit(g) };
  });
  check('the spin lands double the swing\'s damage', r.lost === r.swing * 2, JSON.stringify(r));
}

// S179: THE SWORD SWINGS AS FAST AS IT IS TAPPED. A fresh press mid-swing
// throws the swing away and starts another (parentItemUsage.s @thing3) once
// the wind-up is over (swordParent.s @state1 clears Item.enabled bit 7 when
// the animation's parameter turns non-zero: the swing's second phase,
// SWORD_RESWING_PHASE). On the wind-up's frames, and in a spin, it does not.
section('a press mid-swing starts a new swing, after the wind-up');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  const r = await page.evaluate(async () => {
    const g = window.__game, p = g.player;
    const feel = await import('/src/data/feel.js');
    const out = [];
    for (let n = 0; n < feel.SWING_FRAMES - 1; n++) {
      p.swinging = 0; p.spinning = 0; p.charge = 0;
      window.__tap('a'); window.__harness.step(1);          // the swing starts
      window.__hold([]); if (n) window.__harness.step(n);   // n frames of it
      window.__tap('a'); window.__harness.step(1);          // press again
      out.push(p.swinging === feel.SWING_FRAMES ? 1 : 0);
      window.__hold([]); window.__harness.step(30);
    }
    // Five taps four frames apart are five swings.
    p.swinging = 0; let starts = 0, last = 0;
    for (let f = 0; f < 22; f++) {
      if (f % 4 === 0) window.__tap('a'); else window.__hold([]);
      window.__harness.step(1);
      if (p.swinging === feel.SWING_FRAMES && last !== feel.SWING_FRAMES) starts++;
      last = p.swinging;
    }
    window.__hold([]); window.__harness.step(30);
    p.startSpin(g); window.__hold([]); window.__harness.step(3);
    window.__tap('a'); window.__harness.step(1);
    const spinKept = p.spinning > 0 && p.swinging === 0;
    window.__hold([]); window.__harness.step(40);
    const phase0 = feel.SWING_PHASE_FRAMES.slice(0, feel.SWORD_RESWING_PHASE).reduce((a, b) => a + b, 0);
    return { out: out.join(''), phase0, starts, spinKept };
  });
  const want = r.out.split('').map((_, n) => n >= r.phase0 ? '1' : '0').join('');
  check('a press on the wind-up\'s frames is ignored, and on every frame after it starts a new swing', r.out === want, r.out + ' want ' + want);
  check('tapped every four frames, the sword swings on every tap', r.starts === 6, JSON.stringify(r));
  check('a press during a spin does not cut it short', r.spinKept, JSON.stringify(r));
}

// S179: THE BLADE TAKES WHAT IT TOUCHES. A drop the sword's hit area meets is
// collected as if walked onto (PART_ITEM_DROP answers every sword collision,
// partActiveCollisions.s row $01); a treasure — a key — is not.
section('the blade picks up drops, not treasures');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1 } });
  const r = await page.evaluate(async () => {
    const g = window.__game, p = g.player;
    g.progress.hearts = 20;
    const heart = g.spawnPickup(p.x, p.y + 20, 'heart', {});
    const rupee = g.spawnPickup(p.x + 40, p.y, 'rupee5', {});
    const key = g.spawnPickup(p.x - 20, p.y, 'key', {});
    g.flushPending();
    const r0 = g.progress.rupees;
    window.__tap('a'); window.__harness.step(1); window.__hold([]); window.__harness.step(20);
    const heartTaken = heart.remove && g.progress.hearts > 20 && p.x === p.lastSafe.x;
    p.dir = 'left';
    window.__tap('a'); window.__harness.step(1); window.__hold([]); window.__harness.step(20);
    const keyLeft = !key.remove;
    p.dir = 'right';
    window.__tap('a'); window.__harness.step(1); window.__hold([]); window.__harness.step(20);
    return { heartTaken, keyLeft, rupeeLeft: !rupee.remove, rupees: g.progress.rupees - r0 };
  });
  check('a heart the swing touches is collected, Link standing still', r.heartTaken, JSON.stringify(r));
  check('a key the swing touches is left where it lies', r.keyLeft, JSON.stringify(r));
  check('a rupee out of the blade\'s reach is not taken', r.rupeeLeft && r.rupees === 0, JSON.stringify(r));
}

// S173: the swing is DRAWN as Seasons draws it. Two bodies (the wind-up, then
// the rest), the body moved 3 px forward on full reach, the sword its own
// object behind him at his position plus the hit area's offset, 2 px up, in
// the picture updateSwingableItemAnimation names — and no swoosh of ours.
section('the swing as Seasons draws it');
{
  const PIC = { up: [2, 1, 0, 0], right: [0, 1, 2, 2], down: [6, 5, 4, 4], left: [0, 7, 6, 6] };
  const LUNGE = { up: [0, -3], right: [3, 0], down: [0, 3], left: [-3, 0] };
  for (const dir of ['down', 'up', 'right', 'left']) {
    await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir, items: { sword: 1 } });
    const r = await page.evaluate(async (dir) => {
      const g = window.__game, p = g.player;
      const { sprites } = await import('/src/gfx/art.js');
      const { SWORD_ARC } = await import('/src/data/feel.js');
      const draw = sprites.draw.bind(sprites);
      const frames = [];
      let log = null;
      sprites.draw = (ctx, name, x, y, o) => { if (log) log.push([name, x, y]); return draw(ctx, name, x, y, o); };
      window.__tap('a'); window.__harness.step(1); window.__hold([]);
      for (let i = 0; i < 17; i++) {
        log = []; g.draw();
        const phase = p.bladePhase();
        const sx = Math.round(p.x - g.camera.x), sy = Math.round(p.y - g.camera.y);
        const body = log.findIndex(l => l[0].startsWith('link_'));
        const blade = log.findIndex(l => l[0].startsWith('fx_sword_'));
        frames.push({ phase, body: log[body], blade: log[blade], bodyAt: body, bladeAt: blade,
          slash: log.some(l => l[0].startsWith('fx_slash')), arc: SWORD_ARC[dir][phase], sx, sy });
        window.__harness.step(1);
      }
      sprites.draw = draw;
      return frames;
    }, dir);
    const key = dir === 'left' || dir === 'right' ? 'side' : dir;
    const bodies = r.every(f => f.body && f.body[0] === (f.phase === 0 ? 'link_swing0_' : 'link_swing1_') + key);
    const pics = r.every(f => f.blade && f.blade[0] === 'fx_sword_' + PIC[dir][f.phase]);
    const behind = r.every(f => f.bladeAt >= 0 && f.bladeAt < f.bodyAt);
    // Link is rooted, so the first frame's body is where he stands.
    const [bx0, by0] = [r[0].body[1], r[0].body[2]];
    const lunge = r.every(f => {
      const [lx, ly] = f.phase === 2 ? LUNGE[dir] : [0, 0];
      return f.body[1] - bx0 === lx && f.body[2] - by0 === ly;
    });
    const placed = r.every(f => f.blade[1] - bx0 === 8 + f.arc[3] - 16
      && f.blade[2] - by0 === 8 + f.arc[2] - 2 - 16);
    check(`facing ${dir}: the wind-up body, then the swing body`, bodies, JSON.stringify(r.map(f => f.body && f.body[0])));
    check(`facing ${dir}: the sword's own picture for each phase, drawn behind him`, pics && behind,
      JSON.stringify(r.map(f => [f.blade && f.blade[0], f.bladeAt, f.bodyAt])));
    check(`facing ${dir}: the body moves 3 px forward on full reach, the blade where the cartridge stands it`,
      lunge && placed, JSON.stringify(r.map(f => [f.phase, f.body[1] - bx0, f.body[2] - by0, f.blade[1] - bx0, f.blade[2] - by0])));
    check(`facing ${dir}: no white arc of ours`, r.every(f => !f.slash));
  }
}

// S174: A BLOCK SHOVES BY THE SAME RULE. Seasons moves a block only while
// wLinkPushingDirection is set — both front corners against it, the push
// pose's own rule — and counts its twenty frames only while that holds,
// starting over the moment it does not (interactableTiles.s
// nextToPushableBlock, specialObjectCheckPushingAgainstTile).
section('a block shoves only squarely');
{
  const { PUSH_DELAY_FRAMES } = await import('../src/data/feel.js');
  for (const [name, shift, plan, want] of [
    ['squarely against a block, it moves', 0, [[40, ['up']]], true],
    // 5 px over: his box's right corner is off the block, but both of
    // Seasons' front points (3 px left and 2 px right of his middle) are
    // still on it, so it is a push (checkLinkPushingAgainstWall).
    ['5 px over, both front points still on a block, it moves', 5, [[40, ['up']]], true],
    // 7 px over: his middle is on its last column, one front point is off:
    // he slides round its corner instead (S256) and it does not move.
    ['one front point on a block, his middle on its edge, it does not', 7, [[80, ['up']]], false],
    ['pushed, let go, pushed again short of the count each time, it does not', 0,
      [[PUSH_DELAY_FRAMES - 6, ['up']], [4, []], [PUSH_DELAY_FRAMES - 6, ['up']]], false],
  ]) {
    await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'up', items: {} });
    const r = await page.evaluate(async ([shift, plan]) => {
      const g = window.__game, p = g.player;
      const ent = await import('/src/game/entity.js');
      for (let x = -2; x <= 2; x++) for (let y = -3; y <= 1; y++) g.room.setTile(4 + x, 4 + y, 'grass');
      const b = ent.spawnEntity(g, 'block', 4, 3, {});
      g.entities.push(b);
      p.x = 4 * 16 + shift; p.y = 4 * 16; p.lastSafe = { x: p.x, y: p.y };
      for (const [n, keys] of plan) { window.__hold(keys); window.__harness.step(n); }
      window.__hold([]); window.__harness.step(40);
      return { moved: b.moved || !!b.slide, by: b.y, px: p.x, py: p.y };
    }, [shift, plan]);
    check(name, r.moved === want, JSON.stringify(r));
  }
}

// S174: the HELD sword as Seasons draws it. The swing's animation ends on the
// last phase's parameter and the sword stays there while the button is held;
// Link is in his own walking frames (the hold's frame priority ties his, and
// a tie is his), cannot turn (itemDisableLinkTurning for the sword's whole
// life), and the sword is its own object — so it keeps its colours when he
// flashes red.
section('the held sword as Seasons draws it');
{
  const PIC = { up: [2, 1, 0, 0], right: [0, 1, 2, 2], down: [6, 5, 4, 4], left: [0, 7, 6, 6] };
  const SIDE = { down: 'right', up: 'right', right: 'down', left: 'up' };
  for (const dir of ['down', 'up', 'right', 'left']) {
    await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir, items: { sword: 1 } });
    const r = await page.evaluate(async ([dir, side]) => {
      const g = window.__game, p = g.player;
      const { sprites } = await import('/src/gfx/art.js');
      const { SWORD_ARC, PLAYER_FLICKER_FRAMES } = await import('/src/data/feel.js');
      const draw = sprites.draw.bind(sprites);
      let log = null;
      sprites.draw = (ctx, name, x, y, o) => { if (log) log.push([name, x, y, o && o.pal]); return draw(ctx, name, x, y, o); };
      const shot = () => {
        log = []; g.draw();
        const body = log.findIndex(l => l[0].startsWith('link_'));
        const blade = log.findIndex(l => l[0].startsWith('fx_sword_'));
        const out = { dir: p.dir, holding: p.holding, body: log[body], blade: log[blade], behind: blade >= 0 && blade < body };
        log = null; return out;
      };
      window.__tap('a'); window.__harness.step(1); window.__hold(['a']);
      window.__harness.step(24);
      const still = shot();
      const x0 = p.x, y0 = p.y;
      window.__hold(['a', side]);
      const walking = [];
      for (let i = 0; i < 16; i++) { window.__harness.step(1); walking.push(shot()); }
      const moved = Math.abs(p.x - x0) + Math.abs(p.y - y0);
      window.__hold(['a']); window.__harness.step(1);
      p.flicker = PLAYER_FLICKER_FRAMES; p.invuln = 1e6;
      const hurt = shot();
      sprites.draw = draw;
      return { still, walking, moved, hurt, arc: SWORD_ARC[dir][3] };
    }, [dir, SIDE[dir]]);
    const key = dir === 'left' || dir === 'right' ? 'side' : dir;
    const all = [r.still, ...r.walking];
    check(`held facing ${dir}: his own walking frames, both steps`,
      all.every(f => f.holding && /^link_walk_/.test(f.body[0]) && f.body[0].startsWith('link_walk_' + key))
      && new Set(r.walking.map(f => f.body[0])).size === 2, JSON.stringify(all.map(f => f.body && f.body[0])));
    check(`held facing ${dir}: walking ${SIDE[dir]} he keeps facing the blade's way`,
      r.moved > 4 && all.every(f => f.dir === dir), JSON.stringify({ moved: r.moved, dirs: all.map(f => f.dir) }));
    // S175: and at his full walking pace — swordParent.s @state6 gives his
    // movement back (itemEnableLinkMovement), and link.s @normalMovement then
    // takes the ordinary @speedTable row. It was a guessed three quarters.
    check(`held facing ${dir}: he walks at his full speed, 1 px a frame`, r.moved === 16, JSON.stringify({ moved: r.moved }));
    const placed = all.every(f => f.blade && f.blade[0] === 'fx_sword_' + PIC[dir][3] && f.behind
      && f.blade[1] - f.body[1] === 8 + r.arc[3] - 16 && f.blade[2] - f.body[2] === 8 + r.arc[2] - 2 - 16);
    check(`held facing ${dir}: the sword's own picture, drawn back, behind him`, placed,
      JSON.stringify(all.slice(0, 3).map(f => [f.blade, f.body, f.behind])));
    check(`held facing ${dir}: struck, he flashes red and the sword does not`,
      r.hurt.body[3] === 'linkhurt' && r.hurt.blade && r.hurt.blade[3] !== 'linkhurt', JSON.stringify(r.hurt));
  }
}

// S175: the raised shield costs Link nothing on the cartridge — shieldParent.s
// sets wUsingShield and nothing else: no speed, and no turning taken.
section('the raised shield');
{
  await park({ map: 'overworld', rx: 4, ry: 7, tx: 4, ty: 4, tide: 1, dir: 'down', items: { sword: 1, shield: 1 }, equipB: 'shield' });
  const r = await page.evaluate(() => {
    const g = window.__game, p = g.player;
    window.__hold(['b']); window.__harness.step(2);
    const up = p.shielding;
    const x0 = p.x;
    window.__hold(['b', 'right']);
    let shielded = true;
    for (let i = 0; i < 16; i++) { window.__harness.step(1); shielded = shielded && p.shielding; }
    return { up, shielded, moved: p.x - x0, dir: p.dir };
  });
  check('with the shield raised he walks at his full speed, 1 px a frame', r.up && r.shielded && r.moved === 16, JSON.stringify(r));
  check('with the shield raised he still turns', r.dir === 'right', JSON.stringify(r));
}

// S225: the Noble Sword's beam (swordParent.s @checkCreateSwordBeam,
// swordBeam.s): a sword of level 2 or more, health full, throws one on the
// swing's full-reach frame; it flies 3 px a frame, hits the first foe for
// what the first sword hits for and is gone, and there is only ever one.
// West Bluff's row 4 is open ground from Link's tile to the screen's edge.
section('the Noble Sword\'s beam');
{
  const beamRun = (o) => page.evaluate(async (o) => {
    const g = window.__game, p = g.player;
    const ent = await import('/src/game/entity.js');
    const { swordDamage } = await import('/src/game/player.js');
    const { SWING_PHASE_FRAMES } = await import('/src/data/feel.js');
    if (o.short) g.progress.hearts = g.progress.maxHearts - 1;
    let e = null, hp0 = 0;
    if (o.foe) {
      e = ent.spawnEntity(g, 'octorok', 0, 0, {});
      e.x = p.x + o.foe; e.y = p.y; e.update = () => {}; g.entities.push(e);
      hp0 = e.hp;
    }
    const beams = () => g.entities.filter(x => x.isSwordBeam && !x.remove);
    window.__tap('a'); window.__harness.step(1); window.__hold([]);
    const reach = SWING_PHASE_FRAMES[0] + SWING_PHASE_FRAMES[1];
    // The press is read after the player's update, so the swing's first
    // frame is the next one: `reach` frames on, the full-reach frame is next.
    window.__harness.step(reach);
    const early = beams().length;
    window.__harness.step(1);
    const b = beams()[0];
    const x0 = b ? b.x : null;
    window.__harness.step(1);
    const step = b ? b.x - x0 : null;
    let second = null;
    if (o.again) {
      window.__harness.step(14);
      window.__tap('a'); window.__harness.step(1); window.__hold([]);
      window.__harness.step(reach + 1);
      second = beams().length;
    }
    window.__harness.step(o.foe ? 40 : 1);
    return { early, made: !!b, step, second, left: beams().length,
      hurt: e ? hp0 - (e.dead ? 0 : e.hp) : null, want: swordDamage(1), dead: e && e.dead, hp0 };
  }, o);
  await park({ map: 'overworld', rx: 3, ry: 7, tx: 1, ty: 4, tide: 1, dir: 'right', items: { sword: 2 } });
  let r = await beamRun({ again: true });
  check('Noble Sword, hearts full: no beam before the full-reach frame, one on it', r.early === 0 && r.made, JSON.stringify(r));
  check('the beam flies 3 px a frame', r.step === 3, JSON.stringify(r));
  check('a second swing while it flies throws no second beam', r.second === 1, JSON.stringify(r));
  await park({ map: 'overworld', rx: 3, ry: 7, tx: 1, ty: 4, tide: 1, dir: 'right', items: { sword: 2 } });
  r = await beamRun({ short: true });
  check('a quarter-heart short of full: no beam', !r.made, JSON.stringify(r));
  await park({ map: 'overworld', rx: 3, ry: 7, tx: 1, ty: 4, tide: 1, dir: 'right', items: { sword: 1 } });
  r = await beamRun({});
  check('the Wooden Sword throws no beam', !r.made, JSON.stringify(r));
  await park({ map: 'overworld', rx: 3, ry: 7, tx: 1, ty: 4, tide: 1, dir: 'right', items: { sword: 2 } });
  r = await beamRun({ foe: 64 });
  check('a foe four tiles off is hit by the beam for what the first sword hits for, and the beam is gone',
    r.made && (r.hurt === r.want || (r.dead && r.hp0 <= r.want)) && r.left === 0, JSON.stringify(r));
}

console.log(`\n=== ${passed} passed, ${failures.length} failed ===`);
if (errs.length) { console.log(errs.slice(0, 5).join('\n')); }
await browser.close(); server.close();
process.exit(failures.length || errs.length ? 1 : 0);
