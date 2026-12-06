// The guide's "Every room" appendix, written from the game's own room data
// so it cannot leave a room out. For each dungeon (the six and the three
// optional ones) one collapsible table: every room, its floor, what is in it
// (chests, things on the floor, what solving it pays, its boss or miniboss,
// the puzzle pieces it is built from, its enemies) and whether the
// walkthrough's text names it. Rewrites the block between the ROOMS markers
// in tools/guide/guide.html; run it before build.mjs.
//
//   node tools/guide/rooms-index.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installData } from '../../src/data/index.js';
import { MAPS } from '../../src/world/maps.js';
import { itemName } from '../../src/game/items.js';
import { CHARMS } from '../../src/game/scrimshaw.js';

installData();
const HERE = dirname(fileURLToPath(import.meta.url));
const GUIDE = join(HERE, 'guide.html');
const BEGIN = '<!--ROOMS:BEGIN-->', END = '<!--ROOMS:END-->';

const ENEMY = {
  crab: 'crab', octorok: 'Octorok', zol: 'Zol', keese: 'Keese', tektite: 'Tektite', anglerfry: 'angler fry',
  urchin: 'urchin', jellyfish: 'jellyfish', beetle: 'spiked beetle', barnacle: 'barnacle', strider: 'strider',
  stalfos: 'Stalfos', bubble: 'bubble', wizzrobe: 'Wizzrobe', gel: 'Gel', wisp: 'wisp', moblin: 'Moblin',
  darknut: 'Darknut', siren: 'siren', beamos: 'Beamos', leever: 'Leever', pincer: 'pincer',
};
const MINI = { clawcrab: 'Clawcrab', reefguard: 'Reefguard', bogmaw: 'Bogmaw', ironknight: 'Iron Knight',
  thornvine: 'Thornvine', tideshade: 'Tideshade', brinehulk: 'Brinehulk' };
const BOSS = new Set(['gohmaraq', 'anemos', 'gloomtide', 'wyverna', 'rootmaw', 'nereth', 'saltwraith', 'gustharpy', 'thalassor']);
const PIECES = {
  block: 'push block', statue: 'mirror statue', iceblock: 'ice block', cube: 'colour cube', eye: 'eye statue',
  torch: 'torch', gaugeTorch: 'gauge torch', wheel: 'water wheel', valve: 'valve', float: 'float', svFloat: 'float',
  switch: 'floor plate', bell: 'sunken bell', icechunk: 'ice chunk',
};
const THING = {
  key: 'Small Key', bossKey: 'Boss Key', dungeonMap: 'Dungeon Map', chartstone: 'Chartstone',
  rupee20: '20 rupees', rupee100: '100 rupees', heartPiece: '<b>Piece of Heart</b>', fairy: 'fairy',
  seeds5: '5 Reefseeds', slate: 'a slate', blank: 'blank charm', heart: 'heart', bombs5: '5 bombs',
};
const thing = (id) => THING[id] || (CHARMS[id] ? `charm: <b>${CHARMS[id].name}</b>` : `<b>${itemName(id)}</b>`);
const tally = (list) => {
  const c = new Map(); for (const x of list) c.set(x, (c.get(x) || 0) + 1);
  return [...c].map(([k, n]) => n > 1 ? `${k} ×${n}` : k);
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const DUNGEONS = [['d1', 'Dungeon 1'], ['d2', 'Dungeon 2'], ['d3', 'Dungeon 3'], ['d4', 'Dungeon 4'], ['d5', 'Dungeon 5'],
  ['d6', 'Dungeon 6'], ['vault', 'Optional'], ['eyrie', 'Optional'], ['palace', 'Optional']];

let src = readFileSync(GUIDE, 'utf8');
const bi = src.indexOf(BEGIN), ei = src.indexOf(END);
if (bi < 0 || ei < bi) throw new Error('guide.html has no ROOMS markers');
const prose = (src.slice(0, bi) + src.slice(ei)).replace(/<[^>]+>/g, ' ').replace(/&#39;|&rsquo;|’/g, "'").replace(/\s+/g, ' ').toLowerCase();
const named = (n) => !!n && prose.includes(n.toLowerCase().replace(/^the /, '').split(',')[0]);

let html = '\n';
let rooms = 0, nNamed = 0;
for (const [id, label] of DUNGEONS) {
  const m = MAPS.get(id);
  const start = String(m.dungeon.startRoom).split(',');
  const entry = start.length === 3 ? +start[0] : 0;
  const fl = (f) => f === entry ? '1F' : f < entry ? 'B' + (entry - f) : (f - entry + 1) + 'F';
  const rows = Object.entries(m.roomDefs).map(([k, d]) => ({ k, d, f: +k.split(',')[0] }))
    .sort((a, b) => b.f - a.f || a.k.localeCompare(b.k, 'en', { numeric: true }));
  let body = '';
  let n = 0;
  for (const { k, d, f } of rows) {
    const what = [], foes = [], pieces = [];
    for (const e of d.entities || []) {
      const [kind, , , o = {}] = e;
      if (kind === 'chest') what.push('chest: ' + (o.rupees ? `${o.rupees} rupees` : thing(o.item || o.charm || o.pickup)));
      else if (kind === 'pickup') what.push(thing(o.kind));
      else if (BOSS.has(kind)) what.unshift('<b class="boss">BOSS</b>');
      else if (MINI[kind]) what.unshift(`<b class="boss">MINIBOSS</b> ${MINI[kind]}`);
      else if (ENEMY[kind]) foes.push(ENEMY[kind]);
      else if (PIECES[kind]) pieces.push(PIECES[kind]);
    }
    const r = d.puzzle && d.puzzle.reward;
    if (r) {
      const pay = [];
      for (const s of r.spawn || []) {
        if (s[0] === 'pickup') pay.push(thing(s[3].kind));
        else if (s[0] === 'chest') pay.push('a chest: ' + (s[3].rupees ? `${s[3].rupees} rupees` : thing(s[3].item || s[3].charm || s[3].pickup)));
      }
      if (r.openDoors) pay.push('a door opens');
      if (r.fallKey) pay.push('a key falls to the floor below');
      if (r.reveal) pay.push('its chest appears');
      if (pay.length) what.push('solve it: ' + tally(pay).join(', '));
    }
    if (d.side) what.push('side-on passage');
    if (k === m.dungeon.bossRoom && !what.some(w => w.includes('BOSS'))) what.unshift('<b class="boss">BOSS</b>');
    const cells = [];
    if (what.length) cells.push(tally(what).join(' · '));
    if (pieces.length) cells.push('<span class="dim">puzzle: ' + tally(pieces).join(', ') + '</span>');
    if (foes.length) cells.push('<span class="dim">foes: ' + tally(foes).join(', ') + '</span>');
    const name = d.name || '(unnamed)';
    const inText = named(d.name);
    if (inText) nNamed++;
    rooms++; n++;
    body += `<tr${inText ? '' : ' class="off"'}><td>${esc(name)}${inText ? '' : ' <span class="tag">extra</span>'}</td><td>${fl(f)}</td><td>${cells.join('<br>') || '<span class="dim">nothing</span>'}</td></tr>\n`;
  }
  html += `<details class="rooms"><summary><b>${esc(m.name)}</b> <span class="dim">${label} · ${n} rooms</span></summary>\n` +
    `<div class="tbl"><table><thead><tr><th>Room</th><th>Floor</th><th>What's there</th></tr></thead><tbody>\n${body}</tbody></table></div></details>\n`;
}
src = src.slice(0, bi + BEGIN.length) + html + src.slice(ei);
writeFileSync(GUIDE, src);
console.log(`rooms index: ${rooms} rooms, ${nNamed} named in the walkthrough, ${rooms - nNamed} marked extra`);
