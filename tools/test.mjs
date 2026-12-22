// Headless play-test harness.
//
// Boots the game in Chromium, drives it with synthetic key input, asserts on the
// live game state, and writes screenshots to tools/shots/.
//
// Usage:
//   node tools/test.mjs               run the whole suite
//   node tools/test.mjs --shots       also write screenshots for every scene
//   node tools/test.mjs --keep        leave the browser open (headed) for a look

import { createServer } from 'node:http';
import { readFile, readdir, stat, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const arg = (name, dflt) => {
  const a = process.argv.find(v => v.startsWith('--' + name + '='));
  return a ? a.slice(name.length + 3) : dflt;
};
// Overridable so several agents can run the harness at once without colliding.
const SHOT_DIR = resolve(HERE, arg('shot-dir', 'shots'));
const WANT_SHOTS = process.argv.includes('--shots');
const HEADED = process.argv.includes('--keep');
// The save seed the run plays on. Overridable so a failure can be re-created
// on a different world without editing the file.
const SEED = Number(arg('seed', 20260806));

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

// --- tiny assertion harness ------------------------------------------------
let passed = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok   ' + name); }
  else { failures.push(name + (detail ? ' — ' + detail : '')); console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

// ESM ignores NODE_PATH, so fall back to the global install explicitly.
async function loadPlaywright() {
  let mod;
  try {
    mod = await import('playwright');
  } catch (e) {
    const { execSync } = await import('node:child_process');
    const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
    mod = await import(join(root, 'playwright', 'index.js'));
  }
  // The global CJS build only exposes its API on `default`.
  return mod.chromium ? mod : mod.default;
}

// --- a save from before the overworld was widened loads where it was --------
//
// S157 inserted five columns of screens (three after old x=5, two after old
// x=9). A save remembers screens by position, so one written on the old grid
// must have every overworld screen it names moved: where you stand, where a
// death puts you, the coin, and every chest, door, kill and seen screen.
{
  globalThis.btoa ??= (s) => Buffer.from(s, 'binary').toString('base64');
  globalThis.atob ??= (s) => Buffer.from(s, 'base64').toString('binary');
  const { newProgress, exportCode, importCode } = await import('../src/game/progress.js');
  const old = newProgress('LINK', 1);
  delete old.worldW;
  old.pos = { ...old.pos, rx: 9, ry: 8 };
  old.respawn = { ...old.respawn, rx: 6, ry: 7 };
  old.coin = { map: 'overworld', floor: 0, rx: 10, ry: 1, px: 8, py: 8 };
  old.chests['overworld:0,9,8:0'] = true;
  old.doors['d2:0,6,3:4,4'] = 'open';
  old.secrets['seen:overworld:0,10,1'] = true;
  old.secrets['seen:overworld:0,4,7'] = true;
  const got = importCode(exportCode(old));
  check('an old save is moved onto the widened overworld',
    got.pos.rx === 12 && got.respawn.rx === 9 && got.coin.rx === 15
      && got.chests['overworld:0,12,8:0'] && got.doors['d2:0,6,3:4,4'] === 'open'
      && got.secrets['seen:overworld:0,15,1'] && got.secrets['seen:overworld:0,4,7']
      && !got.secrets['seen:overworld:0,10,1'] && got.worldW === 17,
    JSON.stringify({ pos: got.pos.rx, re: got.respawn.rx, coin: got.coin.rx, chests: got.chests, secrets: got.secrets }));
  const again = importCode(exportCode(got));
  check('and a save already on it is left alone', again.pos.rx === 12 && again.coin.rx === 15);
}

// --- a save from before the Sanctum had a cellar loads where it was ---------
//
// S181 put the Undercroft under the Bogwater Sanctum as floor 0, so the Bog it
// had been is floor 1. A save written before that names the Bog as floor 0.
{
  const { newProgress, exportCode, importCode } = await import('../src/game/progress.js');
  const old = newProgress('LINK', 1);
  delete old.d3Floors;
  old.pos = { map: 'd3', floor: 0, rx: 3, ry: 4, px: 112, py: 80, dir: 'up' };
  old.respawn = { map: 'd3', floor: 0, rx: 3, ry: 7, px: 112, py: 144 };
  old.doors['d3:0,3,4:7,0'] = 'dDoorOpen';
  old.chests['d3:0,2,5:0'] = true;
  old.secrets['seen:d3:0,3,7'] = true;
  old.doors['d4:0,3,4:7,0'] = 'dDoorOpen';
  const got = importCode(exportCode(old));
  check('an old save inside the Sanctum is moved up onto the Bog',
    got.pos.floor === 1 && got.respawn.floor === 1 && got.doors['d3:1,3,4:7,0'] === 'dDoorOpen'
      && !got.doors['d3:0,3,4:7,0'] && got.chests['d3:1,2,5:0'] && got.secrets['seen:d3:1,3,7']
      && got.doors['d4:0,3,4:7,0'] === 'dDoorOpen' && got.d3Floors === 2,
    JSON.stringify({ pos: got.pos, doors: got.doors, chests: got.chests }));
  const again = importCode(exportCode(got));
  check('and a save already on two floors is left alone', again.pos.floor === 1 && again.doors['d3:1,3,4:7,0']);
}

// --- a save from before the Keep had a Hold loads where it was --------------
//
// S189 put the Hold under the Abyssal Keep as floor 0, so the Keep's two floors
// are 1 and 2. A save written before that names them 0 and 1, and BOTH move.
{
  const { newProgress, exportCode, importCode } = await import('../src/game/progress.js');
  const old = newProgress('LINK', 1);
  delete old.d6Floors;
  old.pos = { map: 'd6', floor: 1, rx: 4, ry: 4, px: 64, py: 128, dir: 'up' };
  old.respawn = { map: 'd6', floor: 0, rx: 3, ry: 7, px: 112, py: 144 };
  old.doors['d6:0,3,3:14,5'] = 'dDoorOpen';
  old.doors['d6:1,4,3:0,5'] = 'dDoorOpen';
  old.chests['d6:1,4,2:0'] = true;
  old.chests['d6:0,4,3:0'] = true;
  old.secrets['seen:d6:0,3,7'] = true;
  old.secrets['seen:d6:1,3,0'] = true;
  old.slain['d6:0,3,6:0'] = { perm: true };
  old.doors['d3:1,3,4:7,0'] = 'dDoorOpen';
  const got = importCode(exportCode(old));
  check('an old save inside the Keep is moved up one floor, both floors',
    got.pos.floor === 2 && got.respawn.floor === 1
      && got.doors['d6:1,3,3:14,5'] === 'dDoorOpen' && got.doors['d6:2,4,3:0,5'] === 'dDoorOpen'
      && !got.doors['d6:0,3,3:14,5'] && got.chests['d6:2,4,2:0'] && got.chests['d6:1,4,3:0']
      && !got.chests['d6:0,4,3:0'] && got.secrets['seen:d6:1,3,7'] && got.secrets['seen:d6:2,3,0']
      && got.slain['d6:1,3,6:0'] && got.doors['d3:1,3,4:7,0'] === 'dDoorOpen' && got.d6Floors === 3,
    JSON.stringify({ pos: got.pos, doors: got.doors, chests: got.chests, secrets: got.secrets }));
  const again = importCode(exportCode(got));
  check('and a save already on three floors is left alone',
    again.pos.floor === 2 && again.doors['d6:1,3,3:14,5'] && again.chests['d6:2,4,2:0']);
}

// --- determinism: nothing under src/ may call Math.random -------------------
//
// One global stream seeded from the save plus a per-room derived stream is the
// whole determinism story (src/core/rng.js). A single Math.random anywhere in
// src/ silently voids it, and nothing else in the suite would notice — the
// game would still run, still validate, and still be unreproducible. So this
// check runs first, before the browser even starts, and it is fatal.
//
// Comments are stripped before matching, because rng.js and game.js both talk
// about Math.random in prose and a naive grep would flag its own documentation.

function stripComments(src) {
  let out = '', i = 0, n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      out += c; i++;
      while (i < n && src[i] !== c) { if (src[i] === '\\') { out += src[i]; i++; } out += src[i]; i++; }
      out += src[i]; i++; continue;
    }
    out += c; i++;
  }
  return out;
}

async function jsFilesUnder(dir) {
  const out = [];
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) out.push(...await jsFilesUnder(full));
    else if (ent.name.endsWith('.js') || ent.name.endsWith('.mjs')) out.push(full);
  }
  return out;
}

async function checkNoMathRandom() {
  const hits = [];
  for (const file of (await jsFilesUnder(join(ROOT, 'src'))).sort()) {
    const code = stripComments(await readFile(file, 'utf8'));
    code.split('\n').forEach((line, i) => {
      if (/Math\s*\.\s*random\s*\(/.test(line)) {
        hits.push(`${relative(ROOT, file)}:${i + 1}: ${line.trim().slice(0, 80)}`);
      }
    });
  }
  check('no Math.random anywhere under src/', hits.length === 0,
    hits.length ? `${hits.length} call site(s): ` + hits.slice(0, 6).join(' | ') : '');
  return hits;
}

// --- no checker may define its own solid/passable/walkable/pushable logic --
//
// A checker's job is to ask the engine what it does, not to keep a second copy
// of what the engine is supposed to do. 550 assertions were once green while
// no block in the game could actually be pushed, because solve-switches.mjs
// and walk-dungeons.mjs each modelled collision themselves instead of calling
// `Room.solidAt`/`canOccupy` — and a private model does not fail when the real
// rule changes under it, it just quietly starts being wrong. tools/lib/
// collision.mjs is the one place left allowed to know which raw tile flags
// mean "solid": everything else composes ITS functions (or the engine's own
// `canOccupy`/`room.solidAt`, called live in a page) rather than re-deriving
// the formula.
//
// The fingerprint of a private walkability formula is a bitwise-OR mask
// naming THREE OR MORE of the flags that make a tile impassable to a walking
// body — that is the "exclusion list" shape every re-derivation in this repo
// took (`!(d.flags & (F.VOID | F.SOLID | F.PIT | F.DEEP | F.LEDGE |
// F.HAZARD))`), and it is deliberately not "two or more": a mask of exactly
// `F.SOLID | F.VOID` is a different, narrower, irreducible question — "is
// this tile a hard wall to a projectile" (the Dredge Line's own cast-stop
// rule, a hop's clearance check, an Anchor throw's flight) — which is not a
// walking body's passability and cannot be expressed by composing
// `tileWalkable`'s `caps`/`avoid` at all, so it stays a direct, narrow,
// engine-matching flag test rather than something this guard should chase.
const COLLISION_FLAGS = ['SOLID', 'VOID', 'PIT', 'DEEP', 'LEDGE', 'HAZARD', 'JUMPABLE', 'BUSH', 'ROCK'];
const COLLISION_GUARD_ALLOW = new Set(['tools/lib/collision.mjs']);

async function checkNoPrivateCollisionLogic() {
  const hits = [];
  for (const file of (await jsFilesUnder(join(ROOT, 'tools'))).sort()) {
    const rel = relative(ROOT, file);
    if (COLLISION_GUARD_ALLOW.has(rel)) continue;
    const code = stripComments(await readFile(file, 'utf8'));
    const re = /\.\s*flags\s*&\s*\(([^()]*)\)/g;
    let m;
    while ((m = re.exec(code))) {
      const names = new Set((m[1].match(/F\.(\w+)/g) || []).map(s => s.slice(2)));
      const collisionNames = [...names].filter(n => COLLISION_FLAGS.includes(n));
      if (collisionNames.length >= 3) {
        const line = code.slice(0, m.index).split('\n').length;
        hits.push(`${rel}:${line}: masks ${collisionNames.join('|')} — call tools/lib/collision.mjs instead`);
      }
    }
  }
  check('no tool re-derives collision/passability from raw tile flags', hits.length === 0,
    hits.length ? `${hits.length} site(s): ` + hits.slice(0, 6).join(' | ') : '');
  return hits;
}

const main = async () => {
  console.log('\n--- determinism ---');
  await checkNoMathRandom();
  console.log('\n--- consolidation ---');
  await checkNoPrivateCollisionLogic();

  // An sfx() call with an undefined name plays nothing and reports nothing
  // (T45), so this one runs as a subprocess rather than being reimplemented:
  // check-sfx.mjs owns the rule, and a second copy of it here would be exactly
  // the private-model problem the check above exists to prevent (R4's shape).
  console.log('\n--- sound coverage ---');
  {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, [new URL('check-sfx.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.trim().split('\n')) console.log('  ' + line);
    check('every sfx name a call site or data table can reach is defined',
      r.status === 0, 'see tools/check-sfx.mjs');
  }

  // A change to the music must never be silent: every one of our tracks has
  // to compile to the same channel script for the cartridge's engine it did
  // when it was last listened to (S164). check-audio-render.mjs owns that
  // proof; this runs it as a subprocess for the same reason the sfx check
  // above does.
  console.log('\n--- music engine render ---');
  {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, [new URL('check-audio-render.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.trim().split('\n')) console.log('  ' + line);
    check('every track compiles to the same cartridge channel script as its recorded baseline',
      r.status === 0, 'see tools/check-audio-render.mjs');
  }

  // R3/T4 made mechanical: every feel constant carries a unit and a provenance
  // word, and nothing may claim to be `measured` without naming the reference
  // it was stepped from. Inflating that word is S11's stated failure condition.
  console.log('\n--- feel constants ---');
  {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, [new URL('check-feel.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.trim().split('\n')) console.log('  ' + line);
    check('every feel constant has a provenance, and every measured claim names its reference',
      r.status === 0, 'see tools/check-feel.mjs');
  }

  // A9: multi-screen rooms shipped without their checkers. These are the
  // rewrites — the camera behaves at every room size, and a room that declares
  // a size is internally consistent.
  console.log('\n--- multi-screen rooms and the camera ---');
  {
    const { spawnSync } = await import('node:child_process');
    for (const [tool, label] of [
      ['check-camera.mjs', 'the camera is pinned in one-screen rooms and follows in wide ones'],
      ['check-wide-rooms.mjs', 'every wide room fills its grid, owns its cells and is crossable at its seams'],
    ]) {
      const r = spawnSync(process.execPath, [new URL(tool, import.meta.url).pathname], { encoding: 'utf8' });
      const out = (r.stdout || '') + (r.stderr || '');
      for (const line of out.trim().split('\n')) console.log('  ' + line);
      check(label, r.status === 0, `see tools/${tool}`);
    }
  }

  // A character with no glyph renders as '?', silently — six Essence title
  // cards read "I ? the Shallow Bell" for the project's whole life.
  console.log('\n--- displayable text ---');
  {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, [new URL('check-text.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.trim().split('\n')) console.log('  ' + line);
    check('every character has a glyph, and every description fits its panel', r.status === 0, 'see tools/check-text.mjs');
  }

  // T47: a dialogue id the world asks for and story.js does not define shows
  // the player an EMPTY BOX, silently — and an id nobody references is a line
  // nobody will read. Also proves each two-state townsperson's second line is
  // actually reachable, by driving the real `NPC.interact`.
  console.log('\n--- dialogue ids ---');
  {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, [new URL('check-dialogue.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    for (const line of out.trim().split('\n')) console.log('  ' + line);
    check('every dialogue id is both written and referenced, and every second line is reachable',
      r.status === 0, 'see tools/check-dialogue.mjs');
  }

  const { chromium } = await loadPlaywright();
  // Random high port: concurrent runs must not fight over a fixed one.
  const PORT = Number(arg('port', 0)) || (20000 + Math.floor(Math.random() * 20000));
  const server = await serve(PORT);
  // Prefer Playwright's own download; fall back to a system Chromium when the
  // installed browser build does not match the installed playwright package
  // (see check-build.mjs, which has carried this same fallback since before
  // this file needed it).
  const browser = await chromium.launch({ headless: !HEADED }).catch(async (err) => {
    const { existsSync } = await import('node:fs');
    const fallback = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';
    if (!existsSync(fallback)) throw err;
    return chromium.launch({ headless: !HEADED, executablePath: fallback });
  });
  const page = await browser.newPage({ viewport: { width: 800, height: 720 } });

  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('PAGEERROR: ' + (e.stack || e.message)));

  await mkdir(SHOT_DIR, { recursive: true });

  const G = (fn, ...args) => page.evaluate(fn, ...args);

  // THE HARNESS OWNS THE CLOCK.
  //
  // This used to count frames with requestAnimationFrame while main.js's
  // wall-clock loop kept stepping the game, which made every number below a
  // lie. `frames(30)` waited for 30 updates but the game also ran throughout
  // the surrounding CDP round trips, so `hold('ArrowRight', 30)` really held
  // the key for 30 frames plus however long the machine took to answer — and
  // on a busy box that was twice as far. Link's position when a later
  // assertion ran was therefore a function of CPU load, not of the test.
  //
  // window.__harness (built for tools/replay.mjs) stops the loop stepping and
  // hands the clock over, so every hold and every tap below lasts exactly the
  // number of fixed updates it says, on any machine. Drawing keeps running,
  // so screenshots and the fps counter still work.
  const frames = (n) => page.evaluate((k) => window.__harness.step(k), n);
  const shot = async (name) => {
    if (!WANT_SHOTS) return;
    const el = await page.$('#screen');
    await el.screenshot({ path: join(SHOT_DIR, name + '.png') });
  };
  // keyboard.down/up resolve once the event has been dispatched into the page.
  // Nothing steps in between, so the key is held for exactly n updates.
  const hold = async (key, n) => {
    await page.keyboard.down(key);
    await frames(n);
    await page.keyboard.up(key);
    await frames(2);
  };
  const tap = async (key) => { await page.keyboard.press(key); await frames(4); };

  // A fixed seed, so the suite plays the same game every run. Without it
  // newProgress() falls back to Date.now(), every run rolls a different world,
  // and P1's determinism guarantee stops at the front door.
  await page.goto(`http://localhost:${PORT}/index.html?seed=${SEED}`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__game && !!window.__harness, { timeout: 15000 });
  await G(() => window.__harness.takeOver());

  console.log('\n--- boot ---');
  const errText = await page.$eval('#err', el => el.textContent).catch(() => '');
  check('no fatal boot error', !errText || errText.trim() === '', errText.slice(0, 300));
  check('game object exists', await G(() => !!window.__game));
  check('starts on the title screen', await G(() => window.__game.mode === 'title'));
  await frames(20);
  await shot('01-title');

  console.log('\n--- file select and new game ---');
  // The first real key may only wake the sound (S169), and the card takes no
  // press at power-on (S178, as Seasons' does not). START on, as a player
  // would, until the file select shows.
  await tap('Enter');
  check('START on the card at power-on does not leave it',
    await G(() => window.__game.title.stage === 'logo' && window.__game.title.t < 229));
  for (let k = 0; k < 200 && await G(() => window.__game.title.stage !== 'files'); k++) await tap('Enter');
  check('file select shown', await G(() => window.__game.title.stage === 'files'));
  await shot('02-files');
  await tap('Enter');           // pick slot 1 -> new game
  await frames(20);
  check('entered play or cutscene', await G(() => ['play', 'cutscene'].includes(window.__game.mode)),
    await G(() => window.__game.mode));
  check('player exists', await G(() => !!window.__game.player));
  check('overworld loaded', await G(() => window.__game.mapId === 'overworld'));
  await shot('03-intro');

  // Click through the intro cutscene (START fast-forwards each beat).
  for (let i = 0; i < 120 && await G(() => window.__game.mode === 'cutscene'); i++) {
    await page.keyboard.press(i % 2 ? 'Enter' : 'x');
    await frames(4);
  }
  check('cutscene finished', await G(() => window.__game.mode === 'play'), await G(() => window.__game.mode));
  // SINCE S158 THE INTRO GRANTS NOTHING: Link washes up on the Fishing Stones
  // empty-handed and finds the sword and the conch himself (check-playthrough
  // proves he does). Everything below tests the verbs, so it hands itself the
  // two items the old intro gave and stands in the village square — a stated
  // world, the same as a replay's setup.
  check('the intro grants nothing', await G(() => !window.__game.progress.items.conch
    && !window.__game.progress.items.sword));
  check('a new game opens on the Fishing Stones', await G(() => {
    const g = window.__game; return g.mapId === 'overworld' && g.room.key === '0,4,9';
  }), await G(() => window.__game.room && window.__game.room.key));
  await G(async () => {
    const g = window.__game;
    const pr = await import('/src/game/progress.js');
    pr.giveItem(g.progress, 'conch', 1); pr.giveItem(g.progress, 'sword', 1);
    g.progress.equipB = 'conch'; g.progress.equipA = 'sword';
    g.enterMap('overworld', 0, 4, 7, 72, 72, 'down', { instant: true });
  });
  await frames(10);
  await shot('04-village');

  console.log('\n--- movement ---');
  const p0 = await G(() => ({ x: window.__game.player.x, y: window.__game.player.y }));
  await hold('ArrowRight', 30);
  const p1 = await G(() => ({ x: window.__game.player.x, y: window.__game.player.y }));
  check('walking right moves the player', p1.x > p0.x + 5, `${p0.x} -> ${p1.x}`);
  check('facing updated', await G(() => window.__game.player.dir === 'right'));
  await hold('ArrowLeft', 30);
  await hold('ArrowUp', 20);
  await hold('ArrowDown', 20);
  check('player stayed inside the room',
    await G(() => { const p = window.__game.player; return p.x > -8 && p.x < 168 && p.y > -12 && p.y < 136; }));

  // --- 8.8 fixed-point positions -------------------------------------------
  //
  // The whole point of the fixed-point rework is that a rendered coordinate is
  // a whole number and that flooring one is correct on BOTH sides of zero. The
  // negative half is what nothing used to check: `| 0` truncates toward zero,
  // so it was a pixel wrong for every x < 0 — and the player is at negative x
  // on every room transition, which is the most common thing in the game.
  console.log('\n--- fixed-point positions ---');
  const fp = await G(() => {
    const p = window.__game.player;
    return { x: p.x, y: p.y, z: p.z, fx: p.fx, fy: p.fy, intFx: Number.isInteger(p.fx) };
  });
  check('pixel position is a whole number',
    Number.isInteger(fp.x) && Number.isInteger(fp.y) && Number.isInteger(fp.z),
    `x=${fp.x} y=${fp.y} z=${fp.z}`);
  check('subpixel accumulator is a whole number', fp.intFx, `fx=${fp.fx}`);
  check('pixel position is the accumulator floored', fp.x === (fp.fx >> 8) && fp.y === (fp.fy >> 8),
    `fx=${fp.fx} -> ${fp.x}, fy=${fp.fy} -> ${fp.y}`);

  // Walk the accumulator across zero by hand and confirm the derived pixel
  // floors rather than truncates. -1 subpixel is 1/256th of a pixel to the LEFT
  // of the origin, so it must read as pixel -1, not 0.
  const cross = await G(() => {
    const p = window.__game.player;
    const keep = p.fx;
    const out = [];
    for (const fx of [-512, -257, -256, -255, -1, 0, 1, 255, 256]) {
      p.fx = fx;
      out.push([fx, p.x]);
    }
    p.fx = keep;
    return out;
  });
  const want = { '-512': -2, '-257': -2, '-256': -1, '-255': -1, '-1': -1, 0: 0, 1: 0, 255: 0, 256: 1 };
  const wrong = cross.filter(([fx, x]) => x !== want[fx]);
  check('crossing x=0 floors instead of truncating', wrong.length === 0,
    wrong.map(([fx, x]) => `fx=${fx} gave ${x}, want ${want[fx]}`).join('; '));

  // Sub-pixel speeds have to survive. A drift slower than a pixel a frame moves
  // nothing at all without an accumulator, and two of the game's speeds are.
  const drift = await G(async () => {
    const ent = await import('/src/game/entity.js');
    const p = window.__game.player;
    const keep = { fx: p.fx, fy: p.fy };
    // Row 5 of Tidewatch's square: open ground east of here at every tide.
    p.fx = 64 * 256; p.fy = 72 * 256;
    const x0 = p.x;
    for (let i = 0; i < 60; i++) ent.moveEntity(window.__game, p, 32, 0);   // 0.125 px/f
    const moved = p.x - x0;
    p.fx = keep.fx; p.fy = keep.fy;
    return moved;
  });
  check('a sub-pixel step accumulates', drift === 7, `60 frames at 32 sp/f moved ${drift}px, want 7`);

  console.log('\n--- sword ---');
  await G(() => { window.__game.progress.equipB = 'sword'; });
  await tap('z');
  check('sword swing started', await G(() => window.__game.player.swinging > 0 || window.__game.frame > 0));
  await frames(20);

  console.log('\n--- the tide (core mechanic) ---');
  // Stand somewhere known before testing the conch. A is the context button
  // first and the item button second, so a villager who has wandered within
  // reach eats the press and opens a text box instead — and once a text box is
  // up, Game.update returns early and every later press feeds the box, not the
  // conch. That is what used to make this section fail at random on a busy
  // machine. The dialogue guard below names the problem if it ever recurs.
  //
  // He faces UP, not down. THE POWER BRACELET IS GONE AND LIFTING IS BASE
  // MOVESET, so lifting joined the context chain — and the tile south of this
  // spot is one of the village rocks, which now comes up in his hands and eats
  // the press exactly the way a villager does. That is the design working, not
  // failing: A has always been context-first. The tile north is a ledge lip,
  // which is inert to a press.
  await G(() => {
    const g = window.__game;
    g.enterMap('overworld', 0, 4, 7, 72, 64, 'up', { instant: true });
  });
  await frames(6);
  await G(() => { window.__game.progress.equipA = 'conch'; });
  check('nothing is talking to Link before the conch test',
    await G(() => !window.__game.dialogue.active));
  // A conch press locks the player out for the sweep (TIDE_SWEEP_FRAMES, during
  // which nothing below the tide runs at all, so his own timers stall) and then
  // for CONCH_FRAMES of holding the shell up — 69 frames all told. The old gap
  // here was 64, i.e. inside the lock-out, so half these presses were being
  // swallowed and the assertion only passed on the presses that happened to
  // land. Wait past the whole animation.
  const CONCH_GAP = 80;
  const t0 = await G(() => window.__game.tide.level);
  await tap('x');                                   // A -> play the conch
  await frames(CONCH_GAP);
  const t1 = await G(() => window.__game.tide.level);
  check('conch changed the tide', t1 !== t0, `${t0} -> ${t1}`);
  check('tide cycles within 0..2', t1 >= 0 && t1 <= 2, String(t1));
  await shot('05-tide-changed');
  // Cycle all the way round. Every press must now land, so two presses are
  // enough to have seen all three levels and the remaining two prove it wraps.
  const seen = new Set([t0, t1]);
  for (let i = 0; i < 4; i++) { await tap('x'); await frames(CONCH_GAP); seen.add(await G(() => window.__game.tide.level)); }
  check('all three tide levels reachable', seen.size === 3, [...seen].join(','));
  check('the conch presses reached the conch, not a text box',
    await G(() => !window.__game.dialogue.active));

  console.log('\n--- tide reshapes terrain ---');
  // The Tide Gate, the village's east gate, has the sandbar creek at its east
  // edge (S157; it was the old Village East's pool): walkable at low, deep at
  // high.
  await G(() => {
    const g = window.__game;
    g.enterMap('overworld', 0, 8, 7, 40, 72, 'right', { instant: true });
  });
  await frames(6);
  const solidByTide = await G(() => {
    const g = window.__game;
    const out = {};
    for (const lvl of [0, 1, 2]) {
      g.tide.setLevel(lvl, { instant: true });
      // tile (8,3) is a sandbar in the Tide Gate's creek
      out[lvl] = g.room.flagsAt(8, 3, lvl);
    }
    g.tide.setLevel(0, { instant: true });
    return out;
  });
  check('sandbar is dry at low tide', (solidByTide[0] & 6) === 0, 'flags=' + solidByTide[0]);
  check('sandbar is shallow at mid tide', (solidByTide[1] & 2) !== 0, 'flags=' + solidByTide[1]);
  check('sandbar is deep at high tide', (solidByTide[2] & 4) !== 0, 'flags=' + solidByTide[2]);
  await shot('06-shallows-low');
  await G(() => window.__game.tide.setLevel(2, { instant: true }));
  await frames(4);
  await shot('07-shallows-high');

  console.log('\n--- the tide is a field ---');
  //
  // THIS SECTION OWNS NO CLOCK OF ITS OWN. It was written on a branch that
  // predates the deterministic harness, where the wall-clock loop was still
  // stepping the game and waiting on `g.frame` inside an evaluate worked. Under
  // `takeOver()` nothing steps the game unless the test says so, so those waits
  // never returned and the whole run hung with no output — a merge of two
  // branches that disagreed about who owns the clock. Every wait here is
  // `window.__harness.step(n)` now, which is exact rather than approximate.
  //
  // Tide Steps (overworld 0,10,0) has two tide bands with different thresholds:
  //
  //   rows 1-2   `8` tideRock  dry rock, dry rock, SHALLOW
  //   rows 4-5   `6` reefFlat  dry rock, shallow,  DEEP
  //
  // So at HIGH the `6` band drowns and the room cannot be crossed straight up
  // the middle. An anchor laid in it holds it at MID while the rest of the room
  // goes to HIGH — which is the whole item in one screen.
  const fieldRep = await G(async () => {
    const g = window.__game;
    const F = (await import('/src/world/tileset.js')).F;
    const prog = await import('/src/game/progress.js');
    prog.giveItem(g.progress, 'anchor', 1);
    g.progress.equipB = 'anchor';
    g.mode = 'play';
    g.enterMap('overworld', 0, 15, 0, 64, 104, 'up', { instant: true });
    window.__harness.step(4);   // the harness owns the clock; g.frame only moves here
    if (g.dialogue) g.dialogue.active = false;
    g.entities = g.entities.filter(e => e === g.player);
    g.tide.clearOverrides();
    g.tide.setLevel(2, { instant: true });

    const out = {};
    out.stamp0 = g.tide.stamp;
    out.bandDeepWithout = !!(g.room.flagsAt(4, 5, g.tide) & F.DEEP);

    // Throw one, the way the player does.
    g.tide.setLevel(1, { instant: true });
    g.player.x = 64; g.player.y = 104; g.player.dir = 'up';
    const items = await import('/src/game/items.js');
    items.ITEMS.anchor.use(g, g.player, 1);
    window.__harness.step(90);
    const ov = g.tide.overrides.find(o => o.src === 'anchor');
    out.landed = ov ? { tx: ov.tx, ty: ov.ty, level: ov.level } : null;

    // Raise the sea everywhere the anchor is not.
    g.tide.setLevel(2, { instant: true });
    out.here = g.tide.levelAt(4, 5, g.room);
    out.there = g.tide.levelAt(4, 1, g.room);
    out.bandWetNotDeep = !(g.room.flagsAt(4, 5, g.tide) & F.DEEP)
      && !!(g.room.flagsAt(4, 5, g.tide) & F.WATER);
    out.stampGrew = g.tide.stamp > out.stamp0;

    // THE PIXELS, not just the collision. A stale render cache would keep the
    // old water on screen while every flag query above answered correctly —
    // right collision, wrong picture, and no test would notice.
    //
    // Sampling room.render() alone is NOT enough and the first draft of this
    // test proved it: animated tiles (which is every kind of water) are pushed
    // to animCells and deliberately left out of the cached canvas, so both
    // bands read as transparent and the assertion passed on nothing. Composite
    // the way drawScene does — base, then drawAnim, then drawOver — and hold
    // the animation frame still so the comparison is about the tide and not
    // about which frame of the wave each band happened to be on.
    const screen = await import('/src/core/screen.js');
    const shot = (tide) => {
      const s = screen.offscreen(screen.VIEW_W, screen.VIEW_H);
      s.ctx.clearRect(0, 0, screen.VIEW_W, screen.VIEW_H);
      s.ctx.drawImage(g.room.render(tide, 0), 0, 0);
      g.room.drawAnim(s.ctx, 0, 0, tide, 0);
      g.room.drawOver(s.ctx, 0, 0, tide, 0);
      // A signature of the WHOLE tile, not one pixel. Shallow and deep reef
      // water share their colour at the tile's centre pixel, so a single-pixel
      // probe reports them identical and the assertion quietly measures
      // nothing. 16x16 always differs where the tiles differ.
      return (tx, ty) => {
        const d = s.ctx.getImageData(tx * 16, ty * 16, 16, 16).data;
        let h = 2166136261;
        for (let i = 0; i < d.length; i++) { h ^= d[i]; h = Math.imul(h, 16777619); }
        return h >>> 0;
      };
    };
    const field = shot(g.tide), flatMid = shot(1), flatHigh = shot(2);
    out.pixHeld = field(4, 5);
    out.pixFree = field(4, 1);
    // The held band must be drawn as MID water, not as the HIGH the base is on.
    // Both directions, at both probes: the held band must be drawn as the level
    // it is HELD at, and the free band as the level the conch is on.
    out.pixLooksHeld = field(4, 5) === flatMid(4, 5) && field(4, 5) !== flatHigh(4, 5)
      && field(4, 1) === flatHigh(4, 1) && field(4, 1) !== flatMid(4, 1);
    out.dbg = { f: field(4, 5), m: flatMid(4, 5), h: flatHigh(4, 5),
                f1: field(4, 1), m1: flatMid(4, 1), h1: flatHigh(4, 1) };

    // Leaving the room must not lose it, and coming back must redraw it.
    g.enterMap('overworld', 0, 15, 1, 64, 32, 'down', { instant: true });
    window.__harness.step(3);   // the harness owns the clock; g.frame only moves here
    out.survivesLeaving = !!g.tide.overrides.find(o => o.src === 'anchor');
    g.enterMap('overworld', 0, 15, 0, 64, 104, 'up', { instant: true });
    window.__harness.step(3);   // the harness owns the clock; g.frame only moves here
    if (g.dialogue) g.dialogue.active = false;
    out.spriteBack = g.entities.some(e => e.constructor.name === 'Anchor' && !e.remove);
    out.stillHeld = g.tide.levelAt(4, 5, g.room) === 1;

    // Recall from the item, and the band drowns again.
    items.ITEMS.anchor.use(g, g.player, 1);
    window.__harness.step(60);
    out.recalled = !g.tide.overrides.find(o => o.src === 'anchor');
    out.deepAgain = !!(g.room.flagsAt(4, 5, g.tide) & F.DEEP);

    // clearOverrides must not wind the stamp back — a reused key would let a
    // cached canvas survive into a world it does not describe. Lay one first:
    // clearing an empty list is a no-op and proves nothing, which is what the
    // first draft of this assertion actually measured.
    g.tide.addOverride({ mapId: g.mapId, roomKey: g.room.key, tx: 4, ty: 4, r: 2, level: 0 });
    const beforeClear = g.tide.stamp;
    g.tide.clearOverrides();
    out.stampMonotonic = g.tide.stamp > beforeClear;
    g.tide.setLevel(1, { instant: true });
    return out;
  });
  check('the band is impassable at HIGH without the anchor', fieldRep.bandDeepWithout);
  check('a thrown anchor registers an override where it lands',
    !!fieldRep.landed, JSON.stringify(fieldRep.landed));
  check('the anchor holds its patch at the level it landed on',
    fieldRep.landed && fieldRep.landed.level === 1, JSON.stringify(fieldRep.landed));
  check('one room, two tide levels at once',
    fieldRep.here === 1 && fieldRep.there === 2, `here=${fieldRep.here} there=${fieldRep.there}`);
  check('the held band is wadeable while the rest is HIGH', fieldRep.bandWetNotDeep);
  check('the render differs between the two bands',
    String(fieldRep.pixHeld) !== String(fieldRep.pixFree),
    `held=${fieldRep.pixHeld} free=${fieldRep.pixFree}`);
  check('the held band is DRAWN as held water, not as the base',
    fieldRep.pixLooksHeld, JSON.stringify(fieldRep.dbg));
  check('the field bumps the render stamp', fieldRep.stampGrew);
  check('a placed anchor survives leaving the room', fieldRep.survivesLeaving);
  check('re-entering the room redraws the anchor', fieldRep.spriteBack);
  check('re-entering the room still finds the patch held', fieldRep.stillHeld);
  check('recall releases the override', fieldRep.recalled);
  check('the band drowns again once recalled', fieldRep.deepAgain);
  check('the render stamp never goes backwards', fieldRep.stampMonotonic);

  console.log('\n--- room transitions ---');
  await G(() => {
    const g = window.__game;
    g.tide.setLevel(1, { instant: true });
    g.enterMap('overworld', 0, 4, 7, 72, 72, 'down', { instant: true });
  });
  await frames(6);
  const before = await G(() => window.__game.room.key);
  await hold('ArrowLeft', 90);
  await frames(40);
  const after = await G(() => window.__game.room.key);
  check('walking west changed room', before !== after, `${before} -> ${after}`);
  await shot('08-west-bluff');

  console.log('\n--- warps ---');
  await G(() => {
    const g = window.__game;
    // Stand below the cave mouth at (3,2) and walk up into it.
    g.enterMap('overworld', 0, 3, 7, 48, 52, 'up', { instant: true });
  });
  await frames(6);
  await hold('ArrowUp', 60);
  await frames(50);
  check('cave warp works', await G(() => window.__game.mapId === 'cave1'), await G(() => window.__game.mapId));
  await shot('09-cave');

  console.log('\n--- combat and damage ---');
  await G(() => {
    const g = window.__game;
    // Not 72,56: that is the zol's own spawn tile, so Link arrives already mid-
    // knockback, and the death-and-respawn section below would respawn him onto
    // it again once the room reloads its enemies. Two tiles clear of it.
    g.enterMap('overworld', 0, 4, 6, 72, 24, 'down', { instant: true });
  });
  await frames(10);
  check('enemies spawned', await G(() => window.__game.entities.filter(e => e.isEnemy).length > 0),
    await G(() => String(window.__game.entities.filter(e => e.isEnemy).length)));
  const hp0 = await G(() => window.__game.progress.hearts);
  await G(() => {
    // Put an enemy right on top of Link to force a contact hit.
    const g = window.__game;
    const e = g.entities.find(x => x.isEnemy);
    if (e) { e.x = g.player.x; e.y = g.player.y; }
    // Clearing invuln alone is not enough to make Link hittable: `update` returns
    // early the whole time `hurtTime` is running, so contact damage never gets a
    // look in. This room's zol spawns on the entry tile and lands a hit the
    // moment we arrive, and the knockback from it outlived the six frames below.
    g.player.invuln = 0;
    g.player.hurtTime = 0;
    g.player.knockTime = 0;
  });
  await frames(6);
  check('contact damage lands', await G(() => window.__game.progress.hearts) < hp0,
    `${hp0} -> ${await G(() => window.__game.progress.hearts)}`);
  const kills0 = await G(() => window.__game.progress.kills);
  await G(() => {
    const g = window.__game;
    for (const e of g.entities.filter(x => x.isEnemy)) e.hurt(g, 99, 'down', 0);
  });
  // A lethal hit with knockback flings the enemy first and only then counts
  // it (S165: Seasons' order, code/bank0.s enemyStandardUpdate); these hits
  // carry none, so the count moves at once — 20 frames is the puff, room to
  // spare.
  await frames(20);
  check('enemies can be killed', await G(() => window.__game.progress.kills) > kills0);
  await shot('10-combat');

  // --- cliff edges ---------------------------------------------------------
  //
  // A cliff's lip is chosen from its neighbours when it is drawn (since S258 by
  // src/world/cliffs.js, from the cartridge's own pieces). Asserted over every
  // wall in the overworld: a wall with open ground above it is drawn with a
  // piece that has a lip along its top, and one with more wall above it never
  // is. The cell above a screen's top row is read out of the screen to the
  // north HERE, not through `room.peer`, so a wall that carries on over a seam
  // must not grow a lip there, and one that stops at a seam must.
  console.log('\n--- cliff edges ---');
  const edges = await G(async () => {
    const { MAPS, getRoom } = await import('/src/world/maps.js');
    const { wallHalves } = await import('/src/world/cliffs.js');
    const TOP = new Set(['40', '57', '58', '43', '42', '55', '56', '35', '36']);
    const out = { walls: 0, lips: 0, seam: 0, noLip: [], falseLip: [], badSeam: [] };
    const wall = d => !!d.wall || d.family === 'cliff';
    for (const key of Object.keys(MAPS.get('overworld').roomDefs)) {
      const [f, rx, ry] = key.split(',').map(Number);
      const room = getRoom('overworld', f, rx, ry);
      for (let y = 0; y < room.th; y++) for (let x = 0; x < room.tw; x++) {
        if (!room.tile(x, y, 1).wall) continue;
        let above;
        if (y > 0) above = room.tile(x, y - 1, 1);
        else {
          if (ry === 0) continue;
          const north = getRoom('overworld', f, rx + Math.floor(x / 10), ry - 1);
          if (!north || north.tw !== 10 || north.th !== 8) continue;
          above = north.tile(x % 10, 7, 1);
          out.seam++;
        }
        const top = wallHalves(room, x, y, 1).map(n => TOP.has(n));
        out.walls++;
        if (top[0]) out.lips++;
        const right = top[0] === !wall(above) && top[1] === !wall(above);
        if (!right) (y === 0 ? out.badSeam : wall(above) ? out.falseLip : out.noLip).push(`${key} ${x},${y}`);
      }
    }
    return out;
  });
  check('the overworld has cliffs, and lips on them', edges.walls > 1000 && edges.lips > 100, `${edges.walls} walls, ${edges.lips} lips`);
  check('every wall with open ground above it has a lip', !edges.noLip.length, edges.noLip.slice(0, 4).join('; '));
  check('a cliff under a cliff is never a lip', !edges.falseLip.length, edges.falseLip.slice(0, 4).join('; '));
  check('a wall carried over a screen boundary does NOT grow a lip there, and one that stops at it does',
    edges.seam > 50 && !edges.badSeam.length, `${edges.seam} cells on a seam; ${edges.badSeam.slice(0, 4).join('; ')}`);

  // --- hitstop ------------------------------------------------------------
  //
  // The freeze on a connecting hit must pause the ENTITY SIMULATION and
  // NOTHING ELSE. A hitstop that stopped the frame counter or the audio pump
  // would stutter the music on every sword swing, a hundred times a dungeon —
  // that is the one way this feature can be shipped broken and still look
  // right in a screenshot, so it is asserted rather than eyeballed.
  console.log('\n--- hitstop ---');
  const stop = await G(async () => {
    const g = window.__game;
    const feel = await import('/src/data/feel.js');
    // Seasons freezes nothing (every HITSTOP_* is 0 since S231), so the
    // mechanism is probed with a length of its own.
    const FREEZE_PROBE = 18;
    // Same tile-avoidance as the combat section above: this is the last entry
    // into the room before the death-and-respawn checks, so it is what sets the
    // respawn point, and the zol sits on 72,56.
    // The combat section above killed everything in this room, and a killed
    // overworld enemy now stays dead until the player is "far enough away"
    // (see progress.slain/OVERWORLD_RESPAWN_DISTANCE) -- direct `enterMap`
    // calls in this harness never advance that distance. This test is about
    // hitstop physics, not persistence, so clear the record rather than
    // walking real screens just to satisfy it.
    g.progress.slain = {};
    g.enterMap('overworld', 0, 4, 6, 72, 24, 'down', { instant: true });
    window.__harness.step(10);
    g.hitstop = 0;
    g.player.invuln = 999;          // keep the player out of the measurement
    // An enemy parked well away from the player, so nothing but the freeze
    // itself can stop it moving.
    const e = g.entities.find(x => x.isEnemy);
    if (!e) return { noEnemy: true };
    e.x = 24; e.y = 24; e.invuln = 0; e.hp = 99;

    const before = {
      frame: g.frame, playFrames: g.progress.frames, tideStamp: g.tide.stamp,
    };
    const ex0 = e.x, ey0 = e.y, px0 = g.player.x;

    // Land a hit. `Entity.hurt` is the one funnel every damage source uses.
    // Seasons freezes nothing for it (HITSTOP_HIT_FRAMES 0, S165); the
    // mechanism is still the boss's killing blow's, so it is armed by hand.
    e.hurt(g, 1, 'down', 0);
    const onHit = g.hitstop;
    g.freeze(FREEZE_PROBE);
    const armed = g.hitstop;

    // Step strictly fewer frames than the freeze lasts, holding right the
    // whole time: if the simulation were running, the player would move.
    const held = Math.max(1, armed - 1);
    g.input._raw.right = true;
    window.__harness.step(held);
    const during = {
      frame: g.frame, playFrames: g.progress.frames,
      moved: g.player.x !== px0 || e.x !== ex0 || e.y !== ey0,
      left: g.hitstop,
    };
    g.input._raw.right = false;
    g.player.invuln = 0;
    g.hitstop = 0;
    return {
      armedIs: armed, onHit, want: FREEZE_PROBE, hitHz: feel.HITSTOP_HIT_FRAMES, held,
      frameAdvanced: during.frame - before.frame,
      playAdvanced: during.playFrames - before.playFrames,
      simMoved: during.moved, left: during.left,
      hurtHz: feel.HITSTOP_HURT_FRAMES, bossHz: feel.HITSTOP_BOSS_DEATH_FRAMES,
    };
  });
  check('a landed hit freezes nothing, as in Seasons', !stop.noEnemy && stop.onHit === 0 && stop.hitHz === 0,
    `a hit armed ${stop.onHit}, HITSTOP_HIT_FRAMES ${stop.hitHz}`);
  check('a freeze arms for as long as asked', stop.armedIs === stop.want,
    `armed ${stop.armedIs}, asked for ${stop.want}`);
  check('the freeze stops the entity simulation', stop.simMoved === false,
    'the player or the enemy moved while frozen');
  check('the freeze does NOT stop the frame counter', stop.frameAdvanced === stop.held,
    `frame advanced ${stop.frameAdvanced} over ${stop.held} frozen frames`);
  check('the freeze does NOT stop the play clock', stop.playAdvanced === stop.held,
    `progress.frames advanced ${stop.playAdvanced} over ${stop.held} frozen frames`);
  check('the freeze counts itself down', stop.left === stop.armedIs - stop.held,
    `${stop.armedIs} - ${stop.held} should leave ${stop.armedIs - stop.held}, left ${stop.left}`);
  // A boss dying weighs more than a landed hit. A hit ON Link freezes
  // nothing at all: Seasons keeps the world running when he is struck
  // (HITSTOP_HURT_FRAMES, measured at S147), and the red flash is the tell.
  // Since S231 a boss's death freezes nothing either: Seasons'
  // enemyBoss_dead starts its flicker and stops nothing else.
  check('nothing freezes the world: a hit, a hit on Link, a boss dying',
    stop.hitHz === 0 && stop.bossHz === 0 && stop.hurtHz === 0,
    `hit ${stop.hitHz}, hurt ${stop.hurtHz}, boss death ${stop.bossHz}`);

  // --- music: vibrato, echo, arpeggio on the cartridge's engine (S164) ----
  //
  // Our tracks play as channel scripts compiled by `compileForGb`, and
  // check-audio-render.mjs holds every real track to its recorded script.
  // This proves the three techniques compile to what their names say,
  // against synthetic tracks, so the assertions don't ride on any real track.
  console.log('\n--- music: vibrato, echo, arpeggio ---');
  const music = await G(async () => {
    const { compileForGb } = await import('/src/core/audio.js');
    const feel = await import('/src/data/feel.js');
    // One channel's notes as [frame, note, frames], plus its other commands.
    const line = (tr, k) => {
      const notes = [], cmds = [];
      let f = 0;
      for (let pc = tr.ch[k]; pc < tr.events.length; pc++) {
        const e = tr.events[pc];
        if (e[0] === 6 || e[0] === 7) break;
        if (e[0] === 0) { notes.push([f, e[1], e[2]]); f += e[2]; } else if (e[0] === 1) f += e[1];
        else cmds.push(e);
      }
      return { notes, cmds, frames: f };
    };
    const fpr = 60 / 60 / 4 * feel.GB_FRAME_RATE;   // bpm 60, 4 rows a beat
    const out = {};
    const vib = (cfg) => line(compileForGb({ bpm: 60, cfg: { p1: cfg },
      patterns: { A: { p1: 'C4 -  -  -  -  -  -  -' } }, order: ['A'] }), 0).cmds.filter((e) => e[0] === 5).map((e) => e[1]);
    out.vibrato = { plain: vib({}), on: vib({ vibrato: {} }), deep: vib({ vibrato: { depth: 0.35 } }),
      want: (Math.round(feel.GB_OURS_VIBRATO_DELAY_FRAMES / 2) << 4) | 1 };
    {
      const tr = compileForGb({ bpm: 60, cfg: { p1: { vol: 0.2 }, p2: { vol: 0.1, echo: { of: 'p1', rows: 3, volMul: 0.4 } } },
        patterns: { A: { p1: 'C4 .  E4 .  .  .  .  .  .  .  .  .' } }, order: ['A'] });   // no p2 key at all
      const p1 = line(tr, 0), p2 = line(tr, 1);
      out.echo = {
        p1: p1.notes.map((n) => [n[0], n[1]]), p2: p2.notes.map((n) => [n[0], n[1]]),
        want: [[Math.round(3 * fpr), 36], [Math.round(5 * fpr), 40]],
        p1Vol: p1.cmds.filter((e) => e[0] === 2).map((e) => e[1]), p2Vol: p2.cmds.filter((e) => e[0] === 2).map((e) => e[1]),
      };
    }
    {
      const l = line(compileForGb({ bpm: 60, patterns: { A: { wav: 'C3+E3+G3 -  -  -  -  -  -  -' } }, order: ['A'] }), 4);
      out.arpeggio = {
        notes: l.notes.slice(0, 6).map((n) => n[1]),
        gridOK: l.notes.slice(0, -1).every((n) => n[2] === feel.ARPEGGIO_STEP_FRAMES),
        total: l.frames, want: Math.round(8 * fpr),
      };
    }
    return out;
  });
  check('a channel without vibrato asks the engine for none', music.vibrato.plain.length === 0, JSON.stringify(music.vibrato));
  check('vibrato is the Oracle leads\' own $e1, deeper on request',
    music.vibrato.on[0] === music.vibrato.want && music.vibrato.deep[0] === music.vibrato.want + 1, JSON.stringify(music.vibrato));
  check('echo channel repeats the lead\'s notes, its rows later',
    JSON.stringify(music.echo.p2) === JSON.stringify(music.echo.want) && JSON.stringify(music.echo.p1.map((n) => n[1])) === '[36,40]',
    JSON.stringify(music.echo));
  check('echo channel plays quieter than the lead', music.echo.p2Vol.length && music.echo.p2Vol.every((v) => v < music.echo.p1Vol[0]),
    JSON.stringify(music.echo));
  check('arpeggio strikes the chord in turn on the frame grid',
    JSON.stringify(music.arpeggio.notes) === '[24,28,31,24,28,31]' && music.arpeggio.gridOK, JSON.stringify(music.arpeggio));
  check('arpeggio fills exactly the rows it was written for', music.arpeggio.total === music.arpeggio.want, JSON.stringify(music.arpeggio));

  // A miniboss stops the dungeon's theme for its own (S199), as Seasons'
  // do, and the dungeon's theme comes back once it is gone. Driven on the
  // real game: a Clawcrab spawned in D1's mouth room, then its death.
  const mini = await G(async () => {
    const g = window.__game;
    const { spawnEntity } = await import('/src/game/entity.js');
    const track = () => (g.audio.ok ? g.audio.trackName : g.audio._pendingTrack);
    const save = JSON.stringify(g.progress);
    const back = [g.mapId, g.room.floor || 0, g.room.rx, g.room.ry, g.player.x, g.player.y, g.player.dir];
    g.enterMap('d1', 0, 3, 7, 112, 120, 'up', { instant: true });
    const out = { before: track() };
    const e = spawnEntity(g, 'clawcrab', 7, 3, {});
    g.updateMusic();
    // Silent while it holds its entrance pose (S232, Seasons'
    // enemyBoss_initializeRoom stops the music); its tune when it starts.
    out.waiting = track();
    // It starts once the shutters are down and its pose is held (S235).
    for (let i = 0; i < 400 && e.intro > 0; i++) window.__harness.step(1);
    out.during = track(); out.isBoss = !!e.isBoss;
    e.die(g);
    while (e.dying) e.update(g);
    out.after = track();
    g.enterMap(...back, { instant: true });
    Object.assign(g.progress, JSON.parse(save));
    return out;
  });
  check('a miniboss plays its own tune and gives the dungeon\'s back when it dies',
    mini.before === 'dungeon' && !mini.waiting && mini.during === 'miniboss' && !mini.isBoss && mini.after === 'dungeon', JSON.stringify(mini));

  // INTO A BOSS'S ROOM LINK WALKS HIMSELF IN, AND IT IS SILENT (S232,
  // Seasons' enemyBoss_initializeRoom): scrolling down into D1's Clawcrab
  // den, he goes on down BOSS_ENTRY_WALK_FRAMES with nothing held and the
  // B button and START do nothing; the music is stopped on the way in and
  // the miniboss's tune starts as its entrance pose ends.
  const entry = await G(async () => {
    const g = window.__game;
    const feel = await import('/src/data/feel.js');
    const track = () => (g.audio.ok ? g.audio.trackName : g.audio._pendingTrack);
    const save = JSON.stringify(g.progress);
    const back = [g.mapId, g.room.floor || 0, g.room.rx, g.room.ry, g.player.x, g.player.y, g.player.dir];
    g.enterMap('d1', 0, 5, 2, 108, 143, 'down', { instant: true });
    const out = { before: track(), want: feel.BOSS_ENTRY_WALK_FRAMES };
    g.input._raw.down = true;
    for (let i = 0; i < 200 && !(g.room.key === '0,5,3' && !g.transition); i++) window.__harness.step(1);
    g.input._raw.down = false;
    out.room = g.room.key; out.walk = g.entryWalk; out.silent = track();
    const y0 = g.player.y;
    g.input._raw.b = true; g.input._raw.start = true;
    window.__harness.step(2);
    out.mode = g.mode;
    g.input._raw.b = false; g.input._raw.start = false;
    window.__harness.step(feel.BOSS_ENTRY_WALK_FRAMES);
    out.walked = g.player.y - y0; out.walkLeft = g.entryWalk;
    window.__harness.step(4);
    out.stood = g.player.y - y0;
    const boss = g.entities.find((e) => e._bossClass);
    out.stillSilent = track();
    for (let i = 0; i < 200 && boss && boss.intro > 0; i++) window.__harness.step(1);
    out.after = track();
    g.enterMap(...back, { instant: true });
    Object.assign(g.progress, JSON.parse(save));
    return out;
  });
  check('into a boss\'s room Link walks himself in, and it is silent until the boss starts',
    entry.room === '0,5,3' && entry.walk === entry.want && !entry.silent && entry.mode === 'play'
    && entry.walked === entry.want && entry.walkLeft === 0 && entry.stood === entry.walked
    && !entry.stillSilent && entry.after === 'miniboss', JSON.stringify(entry));

  // A BOSS ROOM SHUTS BEHIND LINK (S233-S234, the human's choice; Seasons'
  // doorController_shutUntilEnemiesDead): scrolled into the Clawcrab den,
  // the door he came through waits out his walk, slides shut, holds while
  // the fight runs, and once the smoke has cleared chimes and slides open
  // BOSS_DOOR_OPEN_DELAY_FRAMES later. Standing on it, it waits for him.
  const doors = await G(async () => {
    const g = window.__game;
    const feel = await import('/src/data/feel.js');
    const save = JSON.stringify(g.progress);
    const back = [g.mapId, g.room.floor || 0, g.room.rx, g.room.ry, g.player.x, g.player.y, g.player.dir];
    const into = () => {
      g.enterMap('d1', 0, 5, 2, 108, 143, 'down', { instant: true });
      g.input._raw.down = true;
      for (let i = 0; i < 200 && !(g.room.key === '0,5,3' && !g.transition); i++) window.__harness.step(1);
      g.input._raw.down = false;
    };
    // The den's way in is a plain gap in its north wall, column 7.
    const cell = () => [7, 0];
    const tile = () => { const c = cell(); return g.room.baseName(c[0], c[1]); };
    const out = {};
    into();
    out.inWalk = tile();
    window.__harness.step(feel.BOSS_ENTRY_WALK_FRAMES + 1 + feel.DOOR_SLIDE_FRAMES + 1);
    out.shut = tile();
    const boss = g.entities.find((e) => e._bossClass);
    boss.intro = 0; g.player.invuln = 99999;
    boss.die(g);
    let f = 0;
    for (; f < 2000 && tile() === 'dDoorClosed'; f++) {
      if (g.dialogue.active) g.dialogue.reset();      // the den's own "the claw stops moving"
      window.__harness.step(1);
    }
    out.openedAfter = f;
    out.smokeGone = !g.entities.some((e) => e.isEffect && e.onDone && !e.remove);
    window.__harness.step(feel.DOOR_SLIDE_FRAMES + 2);
    out.open = tile();
    // Standing in the doorway, it waits for him to step off.
    Object.assign(g.progress, JSON.parse(save));
    into();
    const [dx] = cell();
    g.player.x = dx * 16 + 3; g.player.y = 6;
    window.__harness.step(feel.DOOR_SLIDE_FRAMES * 4);
    out.onIt = tile();
    g.player.y = 60;
    window.__harness.step(feel.DOOR_SLIDE_FRAMES + 2);
    out.offIt = tile();
    // Leaving puts it back open: in from the room below and out again.
    g.enterMap('d1', 0, 5, 2, 108, 120, 'down', { instant: true });
    g.enterMap('d1', 0, 5, 3, 108, 40, 'down', { instant: true });
    out.reentered = tile();
    if (g.dialogue.active) g.dialogue.reset();
    g.enterMap(...back, { instant: true });
    Object.assign(g.progress, JSON.parse(save));
    return out;
  });
  check('a boss room shuts behind Link until the boss is beaten, then chimes and opens',
    doors.inWalk !== 'dDoorClosed' && doors.shut === 'dDoorClosed'
    && doors.openedAfter > 0 && doors.smokeGone && doors.open === doors.inWalk
    && doors.onIt === doors.inWalk && doors.offIt === 'dDoorClosed' && doors.reentered === doors.inWalk,
    JSON.stringify(doors));

  // A BOSS'S PRIZE COMES WHEN THE SMOKE CLEARS (S233, Seasons'
  // bossDeathExplosion.s: decNumEnemies at the end of the animation, then
  // dungeonScript_bossDeath's Heart Container). Gohmaraq's room: nothing
  // while the explosion runs, the Heart Container and the Essence the frame
  // it ends; and walked out of inside the smoke, both are there on return.
  const prize = await G(async () => {
    const g = window.__game;
    const feel = await import('/src/data/feel.js');
    const save = JSON.stringify(g.progress);
    const back = [g.mapId, g.room.floor || 0, g.room.rx, g.room.ry, g.player.x, g.player.y, g.player.dir];
    const has = () => ({
      heart: g.entities.some((e) => e.kind === 'heartContainer' && !e.remove),
      essence: g.entities.some((e) => e.constructor.name === 'Essence' && !e.remove),
      smoke: g.entities.some((e) => e.isEffect && e.spec && e.spec.w === 48 && !e.remove),
    });
    const kill = () => {
      g.enterMap('d1', 0, 3, 1, 112, 136, 'up', { instant: true });
      g.player.invuln = 99999;
      const b = g.entities.find((e) => e.isBoss);
      b.intro = 0; b.beginDeath(g);
      window.__harness.step(feel.BOSS_DEATH_FRAMES + 1);
      return b;
    };
    const boom = feel.BOSS_EXPLOSION_HOLDS.reduce((a, b) => a + b, 0);
    const out = {};
    kill();
    out.start = has();
    window.__harness.step(boom - 4);
    out.mid = has();
    window.__harness.step(6);
    out.end = has();
    Object.assign(g.progress, JSON.parse(save));
    kill();
    window.__harness.step(10);
    g.enterMap('d1', 0, 3, 3, 112, 120, 'up', { instant: true });
    window.__harness.step(boom);
    out.away = has();
    g.enterMap('d1', 0, 3, 1, 112, 136, 'up', { instant: true });
    out.back = has();
    g.enterMap(...back, { instant: true });
    Object.assign(g.progress, JSON.parse(save));
    return out;
  });
  check('a boss\'s Heart Container and Essence appear when its explosion ends, and wait if Link walks out',
    prize.start.smoke && !prize.start.heart && !prize.start.essence
    && prize.mid.smoke && !prize.mid.heart && !prize.mid.essence
    && !prize.end.smoke && prize.end.heart && prize.end.essence
    && !prize.away.heart && !prize.away.essence && prize.back.heart && prize.back.essence, JSON.stringify(prize));

  console.log('\n--- HUD, menu, save ---');
  // The menu comes and goes through Seasons' white fade (MENU_FADE_OPEN /
  // _CLOSE), and the page does not answer until it has faded in.
  const settle = async () => { for (let i = 0; i < 40 && await G(() => window.__game.veiled()); i++) await frames(2); };
  await tap('Enter'); await settle();
  check('menu opens', await G(() => window.__game.mode === 'menu' && window.__game.menu.kind === 'inventory'));
  check('the item menu opens on its first page', await G(() => window.__game.menu.pageName === 'items'));
  await shot('11-menu-items');
  // SELECT turns the page (S176): it slides in from the right at Seasons'
  // MENU_PAGE_SLIDE and the page answers nothing until it has arrived.
  const turned = async () => { for (let i = 0; i < 40 && await G(() => window.__game.menu.slide > 0); i++) await frames(1); };
  await tap('Tab');
  check('SELECT starts a page turn', await G(() => window.__game.menu.slide > 0 || window.__game.menu.pageName === 'treasures'));
  await turned();
  check('the second page is the treasures and the charm cases', await G(() => window.__game.menu.pageName === 'treasures'));
  await shot('13-menu-treasures');
  // The charm chooser grows open as Seasons' satchel box does (S178,
  // inventoryMenuState2 @func_02_57f3): two columns a step every two frames
  // from the middle, then a row a step, and ignores buttons until whole.
  const grows = await G(() => {
    const m = window.__game.menu, out = [];
    m.popup = { row: 0, at: 0, t: 0 };
    for (let f = 0; f < 32; f++) {
      const gr = m.popupGrowing;
      out.push(gr ? (gr.c1 - gr.c0 + 1) + 'x' + (gr.r1 - 3) : 'whole');
      m.popup.t++;
    }
    m.popup = null;
    return out;
  });
  const growWant = [];
  for (let st = 1; st <= 16; st++) {
    const sz = st <= 9 ? (2 * st) + 'x1' : st <= 14 ? '18x' + (st - 8) : 'whole';
    growWant.push(sz, sz);
  }
  check('the charm box grows from the middle, then down, two frames a step',
    JSON.stringify(grows) === JSON.stringify(growWant), JSON.stringify(grows));
  // The turn itself, frame by frame after the press: 140, 128 ... 8, then 0
  // on the thirteenth (footage 8239-8251), through the menu's own update.
  const slideXs = await G(() => {
    const m = window.__game.menu, xs = [];
    const was = [m.page, m.slide, m.slideFrom];
    m.slide = 1;                     // the frame SELECT is pressed: still
    for (let k = 0; k < 20 && m.slide; k++) { m.updateSlide(); xs.push(m.slide ? m.slideX() : 0); }
    [m.page, m.slide, m.slideFrom] = was;
    return xs;
  });
  check('a page turn is 13 frames at 12 px, the last one 8',
    JSON.stringify(slideXs) === JSON.stringify([140, 128, 116, 104, 92, 80, 68, 56, 44, 32, 20, 8, 0]), JSON.stringify(slideXs));
  await tap('Tab'); await turned();
  check('the third page is the Essences, the heart pieces and SAVE', await G(() => window.__game.menu.pageName === 'quest'));
  await shot('14-menu-quest');
  // SAVE is page 3's bottom right: across to the right column, down to SAVE.
  await tap('ArrowRight'); await tap('ArrowDown');
  await tap('x');
  await frames(4); await settle();
  check('SAVE on page 3 goes to the save screen', await G(() => window.__game.menu.kind === 'save'));
  // Seasons' save screen opens on CONTINUE; SAVE & CONT. saves and closes.
  check('the save screen opens on CONTINUE', await G(() => window.__game.menu.saveCursor === 0));
  await tap('ArrowDown');
  await shot('15-menu-save');
  await tap('x');
  await frames(40); await settle();
  check('save wrote to localStorage', await G(() => !!localStorage.getItem('oracleOfTides.save.v1')));
  check('SAVE & CONT. closes the menu', await G(() => window.__game.mode === 'play'));
  // SELECT in the field is the map, and B puts it away (bank2.s runMapMenu).
  await tap('Tab'); await settle();
  check('SELECT in the field opens the map', await G(() => window.__game.mode === 'menu' && window.__game.menu.kind === 'map'));
  await shot('12-menu-map');
  // Seasons' overworld map (S177, runMapMenu @overworld): the cursor starts
  // on Link's own screen, the arrows move it a square and it wraps at the
  // edges, and A on a square he has been to names it in a text box.
  const ow = await G(() => {
    const ms = window.__game.menu.mapScreen, r = window.__game.room;
    return { mode: ms.mode, cursor: ms.cursor, here: [r.rx, r.ry], w: ms.m.w };
  });
  check('the map out of doors is the overworld map, its cursor on Link\'s screen',
    ow.mode === 'overworld' && JSON.stringify(ow.cursor) === JSON.stringify(ow.here), JSON.stringify(ow));
  await tap('ArrowRight');
  check('right moves the cursor one square', await G(() => window.__game.menu.mapScreen.cursor[0]) === (ow.here[0] + 1) % ow.w);
  await tap('ArrowLeft');
  for (let k = 0; k <= ow.here[0]; k++) await tap('ArrowLeft');
  check('the cursor wraps round at the edge', await G(() => window.__game.menu.mapScreen.cursor[0]) === ow.w - 1);
  for (let k = 0; k < ow.w - 1 - ow.here[0]; k++) await tap('ArrowLeft');
  await tap('x'); await frames(2);
  const named = await G(() => ({ on: window.__game.dialogue.active, text: window.__game.dialogue.pages.flat().join(' '),
    want: window.__game.menu.mapScreen.placeName(...window.__game.menu.mapScreen.cursor) }));
  check('A names a square Link has been to', named.on && named.want && named.text.includes(named.want), JSON.stringify(named));
  await shot('12b-menu-map-name');
  for (let k = 0; k < 6 && await G(() => window.__game.dialogue.active); k++) { await tap('x'); await frames(2); }
  check('the name box goes away, and the map stays', await G(() => !window.__game.dialogue.active && window.__game.mode === 'menu'));
  const unseen = await G(() => {
    const ms = window.__game.menu.mapScreen, m = ms.m;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!ms.seen(m.id, '0,' + x + ',' + y)) return [x, y];
    return null;
  });
  const quiet = await G((u) => { const ms = window.__game.menu.mapScreen; ms.cursor = u; ms.sayName(); return window.__game.dialogue.active; }, unseen);
  check('A on a square nobody has been to says nothing', !quiet);
  // The corner popup (maupMenu_drawPopup): over a screen with doors in it,
  // it grows a size every MAP_POPUP_STEP frames to four, then shows its two
  // pictures in turn; over the village, the Maku Tree and a house.
  const pop = await G(async () => {
    const g = window.__game, ms = g.menu.mapScreen;
    const feel = await import('/src/data/feel.js');
    const key = 'seen:overworld:0,4,7', had = g.progress.secrets[key];
    g.progress.secrets[key] = true;
    ms.cursor = [4, 7];
    const sizes = [];
    for (let k = 0; k < 8 * feel.MAP_POPUP_STEP; k++) { ms.updatePopup(); sizes.push(ms.pop.size); }
    const icons = ms.popupIcons(4, 7), i0 = ms.pop.index;
    for (let k = 0; k < feel.MAP_POPUP_SWAP; k++) ms.updatePopup();
    const swapped = ms.pop.index !== i0;
    ms.cursor = [0, 9];
    for (let k = 0; k < 20; k++) ms.updatePopup();
    const gone = ms.pop.size;
    if (!had) delete g.progress.secrets[key];
    return { sizes, icons, swapped, gone, step: feel.MAP_POPUP_STEP };
  });
  check('over the village the popup grows to its full size two frames a size',
    pop.sizes.indexOf(4) === 3 * pop.step && pop.sizes[0] === 1, JSON.stringify(pop));
  check('and holds the Maku Tree and a house in turn',
    JSON.stringify([...pop.icons].sort()) === JSON.stringify(['mapIconHouse', 'mapIconMaku']) && pop.swapped, JSON.stringify(pop));
  check('and shrinks away over a screen with no door', pop.gone === 0, JSON.stringify(pop));
  await tap('z'); await frames(4); await settle();
  check('B puts the map away', await G(() => window.__game.mode === 'play'));
  // The dungeon map (mapMenu_state0 @dungeon): opened on the floor Link is
  // on, its name lettered in the box, floors scrolled ten rows a floor.
  const dmap = await G(async () => {
    const g = window.__game;
    const { MAPS } = await import('/src/world/maps.js');
    const { blurbLines } = await import('/src/game/mapscreen.js');
    const { hasScreen } = await import('/src/gfx/screens.js');
    const out = { names: [], missing: [] };
    for (const m of MAPS.values()) {
      if (m.kind !== 'dungeon') continue;
      const lines = blurbLines(m.name);
      out.names.push(m.name + ':' + lines.length);
      for (const ch of m.name) if (ch !== ' ' && !hasScreen('bl_' + ch.charCodeAt(0))) out.missing.push(m.name + ':' + ch);
      if (lines.length > 3) out.missing.push(m.name + ': ' + lines.length + ' lines');
    }
    const save = JSON.stringify(g.progress);
    const back = [g.mapId, g.room.floor || 0, g.room.rx, g.room.ry, g.player.x, g.player.y, g.player.dir];
    g.enterMap('d2', 0, 3, 7, 112, 88, 'up', { instant: true });
    g.progress.dungeonMaps.d2 = true;
    g.menu.open('map');
    const ms = g.menu.mapScreen;
    out.mode = ms.mode; out.fi = ms.floorIndex; out.floors = ms.m.floors;
    out.canUp = ms.canScroll(-1);
    // Press up as the input would: one frame of 'up' pressed.
    const i = g.input, was = i.pressed;
    i.pressed = (b) => b === 'up';
    ms.updateDungeon();
    i.pressed = was;
    out.after = ms.floorIndex; out.left = ms.scrollLeft; out.y0 = ms.scrollY;
    while (ms.scrollLeft) ms.updateDungeon();
    out.y1 = ms.scrollY;
    g.mode = 'play';
    g.enterMap(...back, { instant: true });
    Object.assign(g.progress, JSON.parse(save));
    return out;
  });
  check('every dungeon\'s name can be lettered in its box in three lines', dmap.missing.length === 0, dmap.missing.join(', '));
  check('in a dungeon the map is the dungeon map, on Link\'s floor', dmap.mode === 'dungeon' && dmap.fi === dmap.floors - 1, JSON.stringify(dmap));
  check('with the Map, up scrolls a floor: ten rows, one a frame',
    dmap.canUp === 1 && dmap.after === dmap.fi - 1 && dmap.left === 10 && dmap.y1 === dmap.y0 - 10, JSON.stringify(dmap));
  // START and SELECT together are the save screen, and B goes back to play.
  await page.keyboard.down('Enter'); await page.keyboard.down('Tab'); await frames(4);
  await settle();
  await page.keyboard.up('Enter'); await page.keyboard.up('Tab');
  check('START and SELECT together open the save screen', await G(() => window.__game.mode === 'menu' && window.__game.menu.kind === 'save'));
  await tap('z'); await frames(4); await settle();
  check('B on the save screen goes back to play', await G(() => window.__game.mode === 'play'));

  // The status bar holds every heart count the game can reach (S167): the
  // cap is 16 and the bar used to wrap hearts 15-16 onto a third row drawn
  // into the playfield. Seasons squeezes the bar past 14 (loadStatusBarMap).
  const bar = await G(async () => {
    const { hudLayout } = await import('/src/game/hud.js');
    const out = [];
    for (let n = 3; n <= 16; n++) {
      const L = hudLayout(n * 4);
      out.push({ n, rows: Math.ceil(n / L.perRow), right: L.hearts + L.perRow * 8, moneyEnd: L.money + 24, hearts: L.hearts });
    }
    return out;
  });
  check('every heart count from 3 to 16 fits the bar in two rows',
    bar.every((b) => b.rows <= 2 && b.right <= 160 && b.moneyEnd <= b.hearts), JSON.stringify(bar.filter((b) => b.rows > 2 || b.right > 160)));
  check('the bar squeezes exactly past 14 hearts, as Seasons does',
    bar.find((b) => b.n === 14).hearts === 104 && bar.find((b) => b.n === 15).hearts === 96);

  // Nothing drops what Link cannot carry (S167, Seasons' checkItemDropAvailable):
  // no bombs before the bag, no Bottled Tide charges before the bottle.
  // Reefseeds too (S256), from grass and pots (`common`) as from enemies.
  const drops = await G(() => {
    const g = window.__game, p = g.progress;
    const keep = [p.maxBombs, p.maxBottles, p.maxReefseeds];
    p.maxBombs = 0; p.maxBottles = 0; p.maxReefseeds = 0;
    const seen = new Set();
    for (const t of ['good', 'common']) for (let i = 0; i < 400; i++) { const e = g.rollDrop(0, 0, t); if (e) { seen.add(e.kind); e.dead = true; } }
    p.maxBombs = 10; p.maxBottles = 1; p.maxReefseeds = 8;
    const seen2 = new Set();
    for (const t of ['good', 'common']) for (let i = 0; i < 400; i++) { const e = g.rollDrop(0, 0, t); if (e) { seen2.add(e.kind); e.dead = true; } }
    [p.maxBombs, p.maxBottles, p.maxReefseeds] = keep;
    g.pendingAdd.length = 0;
    return { without: [...seen], with: [...seen2] };
  });
  check('no bomb, bottle or Reefseed drops before the bag, the bottle and the seed',
    !drops.without.includes('bomb4') && !drops.without.includes('bottle') && !drops.without.includes('seeds5'), JSON.stringify(drops.without));
  check('bombs, bottles and Reefseeds drop once they can be carried',
    drops.with.includes('bomb4') && drops.with.includes('bottle') && drops.with.includes('seeds5'), JSON.stringify(drops.with));
  // The seed slice came out of each table's "nothing", right after it, so
  // every roll that dropped something before still drops the same thing.
  const { DROP_TABLES } = await import('../src/game/objects.js');
  const was = { common: [[40, null], [26, 'rupee1'], [16, 'heart'], [10, 'rupee5'], [8, 'bomb4']],
    good: [[14, null], [24, 'rupee5'], [24, 'heart'], [18, 'rupee1'], [12, 'bomb4'], [4, 'bottle'], [4, 'blank']],
    rich: [[6, null], [26, 'rupee20'], [28, 'heart'], [18, 'rupee5'], [10, 'fairy'], [6, 'bottle'], [6, 'blank']] };
  const pick = (t, r) => { let x = r; for (const [w, k] of t) { x -= w; if (x <= 0) return k; } return null; };
  const moved = [];
  for (const [name, old] of Object.entries(was)) {
    const now = DROP_TABLES[name];
    const tot = (t) => t.reduce((a, [w]) => a + w, 0);
    if (tot(now) !== tot(old)) { moved.push(name + ' total'); continue; }
    for (let r = 0.25; r < tot(old); r += 0.5) {
      const a = pick(old, r), b = pick(now, r);
      if (a !== b && !(a === null && b === 'seeds5')) { moved.push(`${name} at ${r}: ${a} -> ${b}`); break; }
    }
  }
  check('the seed slice only replaces rolls that dropped nothing (S256)', moved.length === 0, moved.join('; '));

  console.log('\n--- load a save ---');
  const ok = await G(() => {
    const g = window.__game;
    g.progress.rupees = 123;
    g.save();
    return g.loadGame(g.slot) && g.progress.rupees === 123;
  });
  check('save round-trips', ok);

  console.log('\n--- death and respawn ---');
  // S170: killed by a hit, Link is first knocked back (still flashing) and
  // only then spins; the music's slow fade is ended by the death sound
  // before its first step, so it plays on at full volume.
  const knock = await G(() => {
    const g = window.__game, p = g.player;
    g.progress.hearts = 1; p.invuln = 0;
    const x0 = p.x;
    p.takeDamage(g, 99, { cx: p.cx + 12, cy: p.cy }, {});
    return { k: g.deathKnock, x0 };
  });
  await frames(Math.max(0, knock.k) + 12);
  const afterKnock = await G(() => {
    const g = window.__game;
    return { x: g.player.x, knock: g.deathKnock, t: g.deathTime, vol: g.audio.volume, fading: g.audio.fading, pose: g.player.spriteName(g) };
  });
  check('a killing hit knocks him back before he spins',
    knock.k > 0 && afterKnock.knock === 0 && afterKnock.x < knock.x0 && afterKnock.t > 0,
    JSON.stringify({ knock, afterKnock }));
  await frames(40);
  check('killed by a hit, the music plays on at full volume',
    await G(() => window.__game.audio.volume === 7 && !window.__game.audio.fading));
  await G(() => window.__game.respawn({ save: false }));
  await frames(5);
  await G(() => { const g = window.__game; g.progress.hearts = 1; g.player.invuln = 0; g.player.takeDamage(g, 99, null, {}); });
  await frames(20);
  check('death enters game over', await G(() => window.__game.mode === 'gameover'), await G(() => window.__game.mode));
  // With no knockback the death sound comes first, so the slow fade runs:
  // a step on frame 31, then every 32nd.
  await frames(Math.max(0, await G(() => 31 + 32 + 2 - window.__game.deathTime)));
  check('killed with no knockback, the music fades a step every 32 frames',
    await G(() => window.__game.audio.volume === 5 && window.__game.audio.fading),
    await G(() => window.__game.audio.volume));
  // Seasons' death (S169): he spins through all four facings, collapses,
  // and the save screen comes up as GAME OVER on CONTINUE.
  const poses = await G(() => {
    const g = window.__game, seen = [];
    for (let t = 0; t < g.gameOverMenuAt(); t += 8) {
      const was = g.deathTime; g.deathTime = t;
      seen.push(g.player.spriteName(g).replace('link_walk_', '').replace('_0', ''));
      g.deathTime = was;
    }
    return [...new Set(seen)].join(',');
  });
  check('he spins through every facing, then lies collapsed', poses === 'down,side,up,link_lie', poses);
  await frames(Math.max(0, await G(() => window.__game.gameOverMenuAt() + 10 - window.__game.deathTime)));
  await shot('14-gameover');
  check('the game over screen opens on CONTINUE', await G(() => window.__game.deathCursor === 0));
  await tap('x');
  await frames(40);
  check('respawn returns to play', await G(() => window.__game.mode === 'play'), await G(() => window.__game.mode));
  check('respawn restores health', await G(() => window.__game.progress.hearts === window.__game.progress.maxHearts));

  console.log('\n--- performance ---');
  const fps = await G(() => window.__game.fps);
  check('frame rate is healthy', fps === undefined || fps >= 40, 'fps=' + fps);

  console.log('\n--- the opening (S168) ---');
  // A Title of its own over a stand-in for the game, so the real one is not
  // disturbed: the card, then the opening, then the logo — and one press in
  // the opening cuts to the logo, not past it.
  const opening = await G(async () => {
    const g = window.__game;
    const { Title } = await import('/src/game/title.js');
    const { INTRO_FRAMES } = await import('/src/game/intro.js');
    const feel = await import('/src/data/feel.js');
    let press = false, key = 'start';
    const up = { ok: true, sfx() {}, play() {} };
    const fake = { audio: up, frame: 0, input: { pressed: b => press && b === key } };
    const c = document.createElement('canvas'); c.width = 160; c.height = 144;
    const ctx = c.getContext('2d');
    const run = (skipAt, wakeAt = -1, k = 'start') => {
      key = k;
      fake.audio = wakeAt < 0 ? up : { ok: false, sfx() {}, play() {} };
      const t = new Title(fake);
      const seen = []; let back = -1;
      for (let f = 0; f < feel.TITLE_CARD_FRAMES + feel.TITLE_FADE_FRAMES + INTRO_FRAMES + 60 + Math.max(0, wakeAt); f++) {
        press = f === skipAt || f === wakeAt;
        if (f === wakeAt) { fake.audio.ok = true; t.soundStarted(); }
        t.update(); fake.frame++;
        if (seen[seen.length - 1] === 'intro' && t.stage === 'logo') back = f;
        if (seen[seen.length - 1] !== t.stage) seen.push(t.stage);
        if (f % 7 === 0) t.draw(ctx);
        if (t.stage === 'files') break;
      }
      return seen.join('>') + '@' + back;
    };
    const card = feel.TITLE_CARD_FRAMES + feel.TITLE_FADE_FRAMES;
    // Silent at power-on: the card holds 500 frames for a press, the press
    // that wakes the sound is spent on it, and the opening then plays whole.
    return { whole: run(-1), skipped: run(card + 300), byA: run(card + 300, -1, 'a'),
      woke: run(-1, 500), wokeA: run(-1, 500, 'a'), frames: INTRO_FRAMES, card };
  });
  // The card's last frame (the update that makes t reach it, f = card - 1) is
  // the opening's first, so its last is INTRO_FRAMES - 1 updates after that.
  check('the opening plays between the card and the logo, to its end',
    opening.whole === `logo>intro>logo@${opening.card + opening.frames - 2}`, opening.whole);
  check('START in the opening cuts to the logo', opening.skipped === `logo>intro>logo@${opening.card + 300}`, opening.skipped);
  // Seasons' runIntro reads BTN_START alone: A in the opening does nothing.
  check('A in the opening does not skip it', opening.byA === opening.whole, opening.byA);
  check('with no sound yet the card waits, and the press that wakes it skips nothing',
    opening.woke === `logo>intro>logo@${501 + opening.card + opening.frames - 2}`, opening.woke);
  check('A still wakes the sound on a silent card', opening.wokeA === opening.woke, opening.wokeA);
  // Left alone on the logo, Seasons stops its music, fades to white and plays
  // the card and the intro again (S169; TITLE_IDLE_FRAMES, derived).
  const idle = await G(async () => {
    const { Title } = await import('/src/game/title.js');
    const feel = await import('/src/data/feel.js');
    const log = [];
    const audio = { ok: true, sfx() {}, play(n) { log.push('play:' + n); }, stop() { log.push('stop'); },
      fadeOut(m) { log.push('fade:' + m); } };
    const fake = { audio, frame: 0, input: { pressed: () => false } };
    const t = new Title(fake);
    t.opening = null;                       // straight to the logo, as after a game
    const logoAt = feel.TITLE_CARD_FRAMES + feel.TITLE_FADE_FRAMES + feel.TITLE_WHITE_FRAMES;
    let stopAt = -1, cardAt = -1;
    for (let f = 0; f < logoAt + feel.TITLE_IDLE_FRAMES + feel.TITLE_LOGO_FADE_FRAMES + 5; f++) {
      const n = log.length;
      t.update();
      if (log.length > n && log[n].startsWith('fade:')) stopAt = t.t;
      if (cardAt < 0 && t.t === 0 && f > 0) cardAt = f;
    }
    return { stopAt, cardAt, want: logoAt + feel.TITLE_IDLE_FRAMES, fade: feel.TITLE_LOGO_FADE_FRAMES,
      fadeMask: feel.TITLE_MUSIC_FADE_MASK, cardIn: t.cardIn,
      log: log.join(','), opening: !!t.opening, stage: t.stage };
  });
  check('left alone, the logo fades its music out fast after 40 seconds, and fades to white',
    idle.stopAt === idle.want, JSON.stringify(idle));
  check('and the card and the opening come round again, the card fading in from white',
    idle.cardAt === idle.want + idle.fade - 1 && idle.opening && idle.stage === 'logo'
      && idle.log === `fade:${idle.fadeMask},play:title` && idle.cardIn > 0 && idle.cardIn < 21,
    JSON.stringify(idle));
  // START on the logo (S170): the select sound, a fast music fade and a fade
  // to white, a beat of white, and only then the file select, cutting in.
  const toFiles = await G(async () => {
    const { Title } = await import('/src/game/title.js');
    const feel = await import('/src/data/feel.js');
    const log = [];
    let press = false;
    const audio = { ok: true, sfx(n) { log.push('sfx:' + n); }, play(n) { log.push('play:' + n); }, stop() { log.push('stop'); },
      fadeOut(m) { log.push('fade:' + m); } };
    const fake = { audio, frame: 0, input: { pressed: b => press && b === 'start' } };
    const t = new Title(fake);
    t.opening = null;
    const logoAt = feel.TITLE_CARD_FRAMES + feel.TITLE_FADE_FRAMES + feel.TITLE_WHITE_FRAMES;
    // The card fades in from white over its first frames.
    let cardInAt = -1;
    for (let f = 0; f < logoAt + 10; f++) { t.update(); if (cardInAt < 0 && t.cardIn >= feel.TITLE_CARD_FADE_IN_FRAMES) cardInAt = f; }
    press = true; t.update(); press = false;
    let filesAt = -1, swallowed = true;
    for (let f = 1; f < 200 && filesAt < 0; f++) {
      press = f === 10; t.update(); press = false;
      if (f === 11 && t.stage !== 'logo') swallowed = false;
      if (t.stage === 'files') filesAt = f;
    }
    return { log: log.join(','), filesAt, swallowed, cardInAt, want: feel.TITLE_LOGO_FADE_FRAMES + feel.TITLE_FILES_WHITE_FRAMES,
      fadeMask: feel.TITLE_MUSIC_FADE_MASK, cardIn: feel.TITLE_CARD_FADE_IN_FRAMES };
  });
  check('the card fades in from white', toFiles.cardInAt === toFiles.cardIn - 1, JSON.stringify(toFiles));
  // START on the card (S178, runIntro / intro_gotoTitlescreen): nothing at
  // power-on; once the card has run its course once, straight to the logo.
  const cardPress = await G(async () => {
    const { Title } = await import('/src/game/title.js');
    const feel = await import('/src/data/feel.js');
    let press = false;
    const audio = { ok: true, sfx() {}, play() {}, stop() {}, fadeOut() {} };
    const fake = { audio, frame: 0, input: { pressed: b => press && b === 'start' } };
    const card = feel.TITLE_CARD_FRAMES + feel.TITLE_FADE_FRAMES;
    const t = new Title(fake);
    for (let f = 0; f < 30; f++) t.update();
    press = true; t.update(); press = false;
    const first = { stage: t.stage, t: t.t, opening: !!t.opening };
    for (let f = 0; f < card; f++) t.update();
    const enabled = !!fake.introInputs;
    t.reset();                               // the card again, as after a game
    for (let f = 0; f < 30; f++) t.update();
    press = true; t.update(); press = false;
    return { first, enabled, again: { stage: t.stage, t: t.t }, card };
  });
  check('START on the card at power-on is ignored, as in Seasons',
    cardPress.first.stage === 'logo' && cardPress.first.t === 31 && cardPress.first.opening, JSON.stringify(cardPress));
  check('once the card has run, START on it goes straight to the logo',
    cardPress.enabled && cardPress.again.stage === 'logo' && cardPress.again.t === cardPress.card, JSON.stringify(cardPress));
  check('START on the logo fades to white before the file select cuts in',
    toFiles.filesAt === toFiles.want && toFiles.swallowed
      && toFiles.log === `sfx:confirm,fade:${toFiles.fadeMask},play:fileSelect`, JSON.stringify(toFiles));
  // Seasons' fade (S171): one offset added to every colour's red, green and
  // blue (0-31), pinned at 31 or 0 — not a white sheet laid over the picture.
  const fadeMath = await G(async () => {
    const { paletteFade } = await import('/src/core/screen.js');
    const c = document.createElement('canvas'); c.width = 4; c.height = 1;
    const x = c.getContext('2d', { willReadFrequently: true });
    const cols = [[0, 0, 0], [0x84, 0x42, 0x08], [0xf7, 0xf7, 0xf7], [0x21, 0x84, 0xff]];
    const at = (k, white) => {
      cols.forEach(([r, g, b], i) => { x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(i, 0, 1, 1); });
      paletteFade(x, k, white);
      return Array.from(x.getImageData(0, 0, 4, 1).data).filter((_, i) => i % 4 !== 3);
    };
    return { half: at(0.5, true), full: at(1, true), dark: at(0.25, false) };
  });
  const c5 = v => (v << 3) | (v >> 2);
  check('a fade to white adds the same step to every colour, pinned at full',
    JSON.stringify(fadeMath.half) === JSON.stringify([16, 16, 16, 31, 24, 17, 31, 31, 31, 20, 31, 31].map(c5))
      && fadeMath.full.every(v => v === 255)
      && JSON.stringify(fadeMath.dark) === JSON.stringify([0, 0, 0, 8, 0, 0, 22, 22, 22, 0, 8, 23].map(c5)),
    JSON.stringify(fadeMath));
  check('the opening is between 20 and 40 seconds', opening.frames >= 1200 && opening.frames <= 2400, opening.frames + ' frames');

  console.log('\n--- Farore behind her desk (S168) ---');
  // Seasons sits Farore behind a desk and Link speaks to her across it. Below
  // the desk, facing it, A reaches her; one tile to the side of the desk's
  // run (facing plain floor) it does not.
  const desk = await G(async () => {
    const g = window.__game;
    const was = { mapId: g.mapId, key: g.room.key, x: g.player.x, y: g.player.y, dir: g.player.dir };
    g.enterMap('faroreShrine', 0, 0, 0, 80, 66, 'up', { instant: true });
    const far = g.entities.find(e => e.sprite === 'npc_farore_0');
    let spoke = 0;
    const orig = far.interact.bind(far);
    far.interact = () => { spoke++; };
    g.player.x = 80; g.player.y = 66; g.player.dir = 'up';
    g.player.tryContextAction(g);
    const across = spoke;
    g.player.x = 16; g.player.y = 98; g.player.dir = 'up';
    g.player.tryContextAction(g);
    far.interact = orig;
    const stood = g.room.solidAt(far.cx, 56, g.tide);
    return { across, after: spoke, stood };
  });
  check('Farore is spoken to across her desk', desk.across === 1, JSON.stringify(desk));
  check('and not from across the room', desk.after === 1, JSON.stringify(desk));
  check('her desk is solid', desk.stood, JSON.stringify(desk));

  console.log('\n--- the mini-games ask first, and have the mini-game theme (S247) ---');
  // Both cartridges ask before a game starts and play MUS_MINIGAME while it
  // runs. Ours used to start the clock the moment the racer was spoken to.
  const games = await G(async () => {
    const g = window.__game, H = window.__harness;
    g.enterMap('overworld', 0, 3, 9, 48, 48, 'left', { instant: true });
    H.step(2);
    const racer = g.entities.find(e => e.raceDef);
    const answer = (pick) => {
      // The box's last page, then the choice, as Dialogue.update answers it.
      const c = g.dialogue.choices; g.dialogue.close(); if (c && c.onPick) c.onPick(pick);
    };
    racer.interact(g, g.player);
    const asked = !!(g.dialogue.active && g.dialogue.choices && g.dialogue.choices.options.join('/') === 'Yes/No');
    answer(1);
    const afterNo = { race: !!g.race, said: g.dialogue.active };
    while (g.dialogue.active) g.dialogue.close();
    const quiet = g.audio.trackName;
    racer.interact(g, g.player);
    answer(0);
    const beforeGo = !!g.race;            // "Ready... GO!" is still up
    while (g.dialogue.active) g.dialogue.close();
    const running = { race: !!g.race, track: g.audio.trackName };
    g.loseRace();
    while (g.dialogue.active) g.dialogue.close();
    const over = g.audio.trackName;
    // The sailor's game: asked on the first round, and the theme while a tune
    // is being played or rung back.
    g.enterMap('overworld', 0, 15, 9, 72, 56, 'up', { instant: true });
    H.step(2);
    const items = await import('/src/game/progress.js');
    items.giveItem(g.progress, 'rod', 1);
    const keeper = g.entities.find(e => e.constructor.name === 'BuoyKeeper');
    const bay = g.audio.trackName;
    keeper.interact(g, g.player);
    const kAsked = !!(g.dialogue.choices);
    answer(1);
    while (g.dialogue.active) g.dialogue.close();
    const kNo = { state: keeper.state, track: g.audio.trackName };
    keeper.interact(g, g.player);
    answer(0);
    const kYes = { state: keeper.state, track: g.audio.trackName };
    return { asked, afterNo, quiet, beforeGo, running, over, bay, kAsked, kNo, kYes };
  });
  check('the racer asks Yes or No before anything starts', games.asked, JSON.stringify(games));
  check('No starts no clock, and she says so', !games.afterNo.race && games.afterNo.said, JSON.stringify(games.afterNo));
  check('Yes starts the clock only once her "GO!" is put away', !games.beforeGo && games.running.race, JSON.stringify(games));
  check('the mini-game theme plays while the race runs, and the place\'s own comes back after',
    games.running.track === 'minigame' && games.quiet !== 'minigame' && games.over === games.quiet, JSON.stringify(games));
  check('the buoy sailor asks first too, and No leaves the bay as it was',
    games.kAsked && games.kNo.state === 'idle' && games.kNo.track === games.bay, JSON.stringify(games.kNo));
  check('Yes starts his tune under the mini-game theme', games.kYes.state !== 'idle' && games.kYes.track === 'minigame', JSON.stringify(games.kYes));

  console.log('\n--- the opening plays the cartridges\' opening theme, and fades into the overworld\'s (S248) ---');
  const openTune = await G(async () => {
    const g = window.__game, H = window.__harness;
    g.newGame(0, 'LINK', 20260806);
    g.audio.stop();
    g.startCutscene('intro');
    H.step(30);
    const during = g.audio.trackName;
    // A puts the caption away once it is up; nothing else is pressed.
    let f = 0, afterEnd = null, fadingAtEnd = null;
    for (; f < 4000 && g.cutscene; f++) {
      g.input._raw.a = (f % 20) < 2;
      H.step(1);
    }
    g.input._raw.a = false;
    afterEnd = g.audio.trackName; fadingAtEnd = g.audio.fading;
    H.step(120);
    return { during, afterEnd, fadingAtEnd, later: g.audio.trackName, vol: g.audio.volume, ended: !g.cutscene };
  });
  check('the opening plays the cartridges\' opening theme', openTune.during === 'openingTheme', JSON.stringify(openTune));
  check('it is still fading out when the beach is handed over, not cut off',
    openTune.ended && openTune.afterEnd === 'openingTheme' && openTune.fadingAtEnd, JSON.stringify(openTune));
  check('the overworld\'s own track starts once the fade has run out, at full volume',
    openTune.later === 'overworld' && openTune.vol === 7, JSON.stringify(openTune));

  console.log('\n--- the shop gets late stock at three Essences (S248) ---');
  const stock = await G(async () => {
    const g = window.__game, H = window.__harness;
    const shelf = () => g.entities.filter(e => e.constructor.name === 'ShopItem' && !e.remove)
      .filter(e => !e.sold).map(e => e.pickup || e.charm || e.item).sort().join(',');
    g.newGame(0, 'LINK', 20260806);
    g.cutscene = null; g.mode = 'play'; g.audio.stop();
    const visit = () => { g.enterMap('houseShop', 0, 0, 0, 72, 88, 'up', { instant: true }); H.step(3); return shelf(); };
    const early = visit();
    g.progress.essences = [0, 1, 2];
    const late = visit();
    g.progress.maxBombs = 30; g.progress.bombs = 0; g.progress.rupees = 200;
    const bombs = g.entities.find(e => e.pickup === 'bomb10' && !e.remove);
    const answer = (pick) => { const c = g.dialogue.choices; g.dialogue.close(); if (c && c.onPick) c.onPick(pick); };
    bombs.interact(g); answer(0); while (g.dialogue.active) g.dialogue.close();
    const stone = g.entities.find(e => e.charm === 'hagstone' && !e.remove);
    stone.interact(g); answer(0); while (g.dialogue.active) g.dialogue.close();
    return { early, late, bombs: g.progress.bombs, rupees: g.progress.rupees, hag: !!g.progress.charms.hagstone, again: visit() };
  });
  check('before three Essences the shop sells four bombs and no Hagstone', stock.early === 'ballastHeart,bomb4,bottle,heart,shield', JSON.stringify(stock));
  check('from three Essences it sells ten bombs and a Hagstone, in the hearts\' place', stock.late === 'ballastHeart,bomb10,bottle,hagstone,shield', JSON.stringify(stock));
  check('ten bombs for 40 and the Hagstone for 150 are paid for and given', stock.bombs === 10 && stock.rupees === 10 && stock.hag, JSON.stringify(stock));
  check('a Hagstone bought stays sold', !stock.again.includes('hagstone'), JSON.stringify(stock));

  console.log('\n--- the Kelper\'s stake game in the Drowned Ring (S248) ---');
  const pool = await G(async () => {
    const g = window.__game, H = window.__harness;
    const { Reefseed } = await import('/src/game/items.js');
    const prog = await import('/src/game/progress.js');
    g.newGame(0, 'LINK', 20260806); g.cutscene = null; g.mode = 'play'; g.audio.stop();
    const answer = (pick) => { const c = g.dialogue.choices; g.dialogue.close(); if (c && c.onPick) c.onPick(pick); };
    const drain = () => { let n = 0; while (g.dialogue.active && n++ < 20) g.dialogue.close(); };
    const enter = (tx, ty, dir) => { g.enterMap('overworld', 0, 7, 4, tx * 16, ty * 16, dir, { instant: true }); g.tide.setLevel(0, { instant: true }); H.step(2);
      for (const e of g.entities) if (e.isEnemy) e.remove = true; H.step(1); };
    enter(6, 2, 'up');
    const kelper = () => g.entities.find(e => e.raceDef && e.raceDef.id === 'pool');
    kelper().interact(g, g.player);
    const noSeeds = { asked: !!g.dialogue.choices, race: !!g.race };
    drain();
    prog.giveItem(g.progress, 'reefseed', 1);
    const seeds0 = g.progress.reefseeds;
    const blanks0 = g.progress.blanks || 0;
    kelper().interact(g, g.player);
    const asked = !!(g.dialogue.choices);
    answer(0); drain();
    const started = { race: !!g.race, track: g.audio.trackName };
    // Throw as the B button does (items.js Reefseed use): from the three stands.
    const throwFrom = (tx, ty, dir) => {
      g.player.x = tx * 16; g.player.y = ty * 16; g.player.fx = g.player.x * 256; g.player.fy = g.player.y * 256; g.player.dir = dir;
      if (g.player.setPos) g.player.setPos(tx * 16, ty * 16);
      const p = g.player, v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
      prog.addReefseeds(g.progress, -1);
      g.addEntity(new Reefseed(p.cx - 8 + v[0] * 6, p.cy - 8 + v[1] * 6, { dir }));
      H.step(40);
    };
    throwFrom(3, 2, 'down'); throwFrom(7, 3, 'left');
    const midway = !!g.race;
    throwFrom(8, 5, 'left');
    H.step(200);
    const won = { race: !!g.race, flag: !!prog.flag(g.progress, 'poolWon'), best: g.progress.raceBest && g.progress.raceBest.pool };
    drain(); H.step(60); drain();
    const blanks1 = g.progress.blanks || 0;
    // A second round: the floats' water comes back, and the clock beats you.
    kelper().interact(g, g.player); answer(0); drain();
    const marks = g.entities.filter(e => e.constructor.name === 'StakeMark');
    const reset = marks.every(m => !m.staked(g));
    H.step(1250);
    const lost = { race: !!g.race, said: g.dialogue.active };
    drain();
    return { noSeeds, asked, started, midway, won, seeds: seeds0, blanks0, blanks1, reset, lost, track: g.audio.trackName };
  });
  check('without Reefseeds the Kelper only says to bring some', !pool.noSeeds.asked && !pool.noSeeds.race, JSON.stringify(pool));
  check('with them she asks, and Yes starts her clock under the mini-game theme', pool.asked && pool.started.race && pool.started.track === 'minigame', JSON.stringify(pool));
  check('stakes thrown from the three stands on the rim win it, and only once all three stand', pool.midway && !pool.won.race && pool.won.flag && pool.won.best > 0, JSON.stringify(pool));
  check('the first win pays a blank charm', pool.blanks1 === pool.blanks0 + 1, JSON.stringify(pool));
  check('a new round puts the floats\' water back, and the clock can beat you', pool.reset && !pool.lost.race && pool.lost.said, JSON.stringify(pool));

  console.log('\n--- the shore race remembers a best time; Dov asks before the dive (S247) ---');
  const memory = await G(async () => {
    const g = window.__game, H = window.__harness;
    const { exportCode, importCode, newProgress } = await import('/src/game/progress.js');
    const answer = (pick) => { const c = g.dialogue.choices; g.dialogue.close(); if (c && c.onPick) c.onPick(pick); };
    const drain = () => { while (g.dialogue.active) g.dialogue.close(); };
    g.enterMap('overworld', 0, 3, 9, 48, 48, 'left', { instant: true });
    H.step(2);
    const racer = g.entities.find(e => e.raceDef);
    const textOf = () => g.dialogue.text || g.dialogue.full || JSON.stringify(g.dialogue.pages || g.dialogue.lines || '');
    const run = (used) => {
      racer.interact(g, g.player); answer(0); drain();
      g.race.t = g.race.frames - used;
      g.finishRace();
      const said = textOf(); drain();
      return said;
    };
    const none = importCode(exportCode({ ...newProgress('OLD', 1), raceBest: undefined })).raceBest;
    racer.interact(g, g.player);
    const firstAsk = textOf(); answer(1); drain();
    const s1 = run(300);                       // 5.0 s: the first, so a record
    const best1 = g.progress.raceBest.shore;
    const flagAfter = !!g.progress.flags.raceWon;
    const hearts1 = g.progress.heartPieces;
    racer.interact(g, g.player);
    const secondAsk = textOf(); answer(1); drain();
    const s2 = run(420);                       // slower: no record
    const best2 = g.progress.raceBest.shore;
    const s3 = run(240);                       // faster: record again
    const best3 = g.progress.raceBest.shore;
    const back = importCode(exportCode(g.progress)).raceBest.shore;
    return { none, firstAsk, secondAsk, s1, s2, s3, best1, best2, best3, back, flagAfter, hearts1 };
  });
  check('an old save loads with no best times', memory.none && Object.keys(memory.none).length === 0, JSON.stringify(memory.none));
  check('before any record she does not name a time', !/Time to beat/.test(memory.firstAsk), memory.firstAsk);
  check('the first win records its time and pays the Piece of Heart as before', memory.best1 === 50 && memory.flagAfter && memory.hearts1 === 1, JSON.stringify(memory));
  check('a record is announced with its time', /New record! 5\.0 seconds!/.test(memory.s1), memory.s1);
  check('afterwards her asking line names the time to beat', /Time to beat: 5\.0 seconds!/.test(memory.secondAsk), memory.secondAsk);
  check('a slower win keeps the best and says the ordinary line', memory.best2 === 50 && !/record/i.test(memory.s2) && /You made it/.test(memory.s2), JSON.stringify([memory.best2, memory.s2]));
  check('a faster win replaces it', memory.best3 === 40 && /New record! 4\.0 seconds!/.test(memory.s3), JSON.stringify([memory.best3, memory.s3]));
  check('the best time survives a save and a load', memory.back === 40, JSON.stringify(memory.back));

  const dov = await G(async () => {
    const g = window.__game, H = window.__harness;
    const answer = (pick) => { const c = g.dialogue.choices; g.dialogue.close(); if (c && c.onPick) c.onPick(pick); };
    const drain = () => { while (g.dialogue.active) g.dialogue.close(); };
    g.enterMap('overworld', 0, 11, 9, 48, 48, 'left', { instant: true });
    H.step(2);
    const npc = g.entities.find(e => e.errand && e.errand.asked === 'diveAsked');
    g.progress.flags.diveAsked = false;
    npc.interact(g, g.player);
    const asked = !!(g.dialogue.choices && g.dialogue.choices.options.join('/') === 'Yes/No');
    answer(1);
    const no = { flag: !!g.progress.flags.diveAsked, said: g.dialogue.active };
    drain();
    npc.interact(g, g.player);
    const again = !!g.dialogue.choices;
    answer(0);
    const yes = !!g.progress.flags.diveAsked;
    drain();
    return { asked, no, again, yes };
  });
  check('Dov asks Yes or No before the dive', dov.asked, JSON.stringify(dov));
  check('No sets nothing and he says so', !dov.no.flag && dov.no.said, JSON.stringify(dov));
  check('he asks again next time, and Yes sets the flag', dov.again && dov.yes, JSON.stringify(dov));

  console.log('\n--- the dungeons\' enemies are a ladder (S247) ---');
  // Seasons and Ages bring one or two new kinds of enemy into each dungeon.
  // Ours had D4 and D5 on D1's keese and tektites, and every darknut and
  // wizzrobe in the game arriving together in D6. Read from the room data:
  // each dungeon after the first places a kind no earlier one does, and no
  // dungeon is mostly one kind.
  const ladder = await G(async () => {
    const { MAPS } = await import('/src/world/maps.js');
    const { Enemy, Boss } = await import('/src/game/enemy.js');
    const { ENTITY_TYPES } = await import('/src/game/entity.js');
    const g = window.__game;
    const isEnemy = {};
    // Built by the engine's own factory and asked what it is, never added to
    // the room: an ordinary enemy, not a boss or a miniboss.
    const kindOf = (name) => {
      if (name in isEnemy) return isEnemy[name];
      const f = ENTITY_TYPES.get(name);
      let e = null;
      try { e = f ? f(0, 0, {}, g) : null; } catch (err) { e = null; }
      return (isEnemy[name] = !!e && e instanceof Enemy && !(e instanceof Boss));
    };
    const out = {};
    for (const id of ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']) {
      const c = {};
      for (const d of Object.values(MAPS.get(id).roomDefs)) for (const s of d.entities || []) {
        if (Array.isArray(s) && typeof s[0] === 'string' && kindOf(s[0])) c[s[0]] = (c[s[0]] || 0) + 1;
      }
      out[id] = c;
    }
    return out;
  });
  {
    const seen = new Set();
    for (const id of ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']) {
      const c = ladder[id], n = Object.values(c).reduce((a, b) => a + b, 0);
      const fresh = Object.keys(c).filter(k => !seen.has(k));
      const [top, topN] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
      if (id !== 'd1') check(`${id} places a kind of enemy no earlier dungeon has`, fresh.length > 0, JSON.stringify(c));
      check(`${id} is not mostly one kind of enemy (${top} ${topN} of ${n})`, topN * 5 <= n * 2, JSON.stringify(c));
      for (const k of Object.keys(c)) seen.add(k);
    }
  }

  console.log('\n--- art coverage ---');
  const missing = await G(() => [...window.__game.tiles.missing, ...window.__game.sprites.missing].sort());
  console.log(`  ${missing.length} unauthored art name(s)`);
  await writeFile(join(SHOT_DIR, 'missing-art.json'), JSON.stringify(missing, null, 1));

  const errors = logs.filter(l => l.startsWith('PAGEERROR') || l.startsWith('error:'));
  check('no runtime errors', errors.length === 0, errors.slice(0, 5).join(' | '));

  console.log('\n=== ' + passed + ' passed, ' + failures.length + ' failed ===');
  if (failures.length) {
    console.log('\nFailures:');
    for (const f of failures) console.log('  - ' + f);
  }
  const interesting = logs.filter(l => !l.startsWith('log:')).slice(0, 30);
  if (interesting.length) {
    console.log('\nBrowser log (first 30 non-log lines):');
    for (const l of interesting) console.log('  ' + l.slice(0, 300));
  }

  if (!HEADED) { await browser.close(); server.close(); }
  process.exit(failures.length ? 1 : 0);
};

main().catch(e => { console.error(e); process.exit(2); });
