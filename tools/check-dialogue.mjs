// Every dialogue id the world asks for is written, and every id written is
// asked for.
//
// `T47` is the reason this exists: `Game.startDialogue` looks an id up, and on
// a miss it warns to a console nobody is reading and shows the player an EMPTY
// BOX. A typo in a room's entity data is therefore invisible — the NPC still
// stands there, still turns to face you, still opens a dialogue box, and the
// box is blank. Nothing in the checker table could see it.
//
// The other direction matters too and is how the six orphans in `A6` were
// found: an id sitting in `story.js` that no entity references is a line
// somebody wrote and no player will ever read.
//
// WHERE IDS COME FROM. This walks the real entity data out of the registered
// maps rather than grepping source text, so it sees exactly what the game will
// construct. The fields that carry a dialogue ID are the ones the entity
// classes actually read (`src/game/objects.js`):
//   npc/giver/trader   dialogue, waiting, after, blocked
//   makuTree           the above, plus sceneAfter (`scene` is a CUTSCENE id,
//                      which is a different table and not checked here)
//   trader.deals[]     text, blocked, after — a deal's line is `text`, NESTED
//                      one level down, which is where ten of the eleven trade
//                      lines live
//   sign               NONE — `Sign` reads `o.text` and says it LITERALLY, so a
//                      sign's words are not an id and must not be counted as
//                      one. This is why `signCoast` is an orphan: it is a sign
//                      line written in the id table, and signs do not use the
//                      id table. This is also why `text` cannot simply be
//                      treated as an id field everywhere: on a sign it is
//                      prose, on a deal it is a key.
//
// Usage: node tools/check-dialogue.mjs [--verbose]

import { installData } from '../src/data/index.js';
import { MAPS } from '../src/world/maps.js';
import { DIALOGUE } from '../src/data/story.js';

const VERBOSE = process.argv.includes('--verbose');

installData();

// The entity option fields that hold a dialogue id. Keep this in step with
// `src/game/objects.js`; a field added there and not here is a reference this
// tool cannot see.
// `ask`/`busy`/`win`/`lose` are a race's `racer` (S155); `noRod`/`turn`/
// `sour`/`winAgain` and the `next` list the buoy sailor's (S201); `need` a racer's
// "come back with" line (S248, the stake game).
const ID_FIELDS = ['dialogue', 'waiting', 'after', 'blocked', 'sceneAfter', 'ask', 'busy', 'go', 'decline', 'win', 'lose',
  'noRod', 'turn', 'sour', 'winAgain', 'askBest', 'record', 'need',
  // the bog-keeper's sinking steps (S249)
  'drain', 'splash', 'trick', 'over', 'fetch',
  // the business scrubs (S256; `ask`, `decline` and `need` are above)
  'poor', 'full', 'thanks'];
const DEAL_ID_FIELDS = ['text', 'blocked', 'after'];

const referenced = new Map();   // id -> [where, ...]
const problems = [];

for (const m of MAPS.values()) {
  for (const [key, def] of Object.entries(m.roomDefs || {})) {
    for (const e of def.entities || []) {
      if (!Array.isArray(e)) continue;
      const [kind, , , opts] = e;
      if (!opts || typeof opts !== 'object') continue;
      if (kind === 'sign') continue;            // its `text` is prose, not an id
      const note = (id, f) => {
        if (typeof id !== 'string') return;
        if (!referenced.has(id)) referenced.set(id, []);
        referenced.get(id).push(`${m.id}/${key} ${kind}.${f}`);
      };
      for (const f of ID_FIELDS) note(opts[f], f);
      for (const id of opts.next || []) note(id, 'next[]');
      for (const h of opts.hints || []) { note(h.say, 'hints[].say'); note(h.then, 'hints[].then'); }
      note(opts.rope, 'rope');
      // The Parrots' Roost (S256): every line a parrot can say.
      for (const h of opts.hearts || []) note(h.say, 'hearts[].say');
      for (const h of opts.errands || []) note(h.say, 'errands[].say');
      for (const id of opts.tips || []) note(id, 'tips[]');
      if (opts.chain) for (const f of ['start', 'next', 'done']) note(opts.chain[f], 'chain.' + f);
      note(opts.done, 'done');
      for (const d of opts.deals || []) {
        for (const f of DEAL_ID_FIELDS) note(d[f], `deals[].${f}`);
      }
      // A townsperson's errand (S155) speaks two lines of its own.
      if (opts.errand) { note(opts.errand.ask, 'errand.ask'); note(opts.errand.thanks, 'errand.thanks'); if (opts.errand.partial) note(opts.errand.partial, 'errand.partial'); for (const f of ['confirm', 'decline']) if (opts.errand[f]) note(opts.errand[f], 'errand.' + f); }
    }
  }
}

const defined = new Set(Object.keys(DIALOGUE));

// --- an id the world asks for and story.js does not define (T47) ------------
for (const [id, wheres] of referenced) {
  if (defined.has(id)) continue;
  problems.push(`'${id}' is referenced by ${wheres.length} place(s) but not defined in story.js — ` +
    `this shows the player an EMPTY BOX, silently (T47). First: ${wheres[0]}`);
}

// --- the second state actually FIRES ----------------------------------------
//
// Every check above is about ids existing. None of them would notice an NPC
// whose second line is wired correctly and never reached — a wrong threshold,
// or a condition that cannot be met, gives a townsperson a line no player will
// ever hear, and the symptom is indistinguishable from "they only had one
// line", which is the exact thing this session set out to fix.
//
// So each conditional NPC is CONSTRUCTED and its real `interact` is driven,
// once below its threshold and once at it, against a stub game. It asserts the
// engine's own line choice rather than re-deriving the rule.
const { NPC } = await import('../src/game/objects.js');
let proved = 0;
for (const m of MAPS.values()) {
  for (const [key, def] of Object.entries(m.roomDefs || {})) {
    for (const e of def.entities || []) {
      if (!Array.isArray(e) || e[0] !== 'npc') continue;
      const o = e[3];
      if (!o || !o.after) continue;
      const npc = new NPC(0, 0, o);
      npc.faceOnTalk = false;
      const run = (essences, flagged) => {
        const said = [];
        // A key-giver's story beat (S154) is its own scene, heard once; the lines
        // proved here are what the person says every other time.
        // An errand (S155) is proved by check-side.mjs; here it is done, and the
        // lines proved are the ones the person goes back to afterwards.
        const flags = {};
        if (o.beat) flags[o.beat.flag] = true;
        if (o.errand) flags[o.errand.flag] = true;
        // `afterFlag` (S200): the second line waits on a flag as well.
        if (flagged && o.afterFlag) flags[o.afterFlag] = true;
        npc.interact({ progress: { essences, flags },
          startDialogue: id => said.push(id) },
          { cx: 0, cy: 0 });
        return said[0];
      };
      const need = o.needEssences || 0;
      const where = `${m.id}/${key} npc(${o.dialogue})`;
      if (!npc.conditional()) {
        problems.push(`${where}: has an 'after' line but no condition, so '${o.after}' would be ` +
          `the ONLY line it ever says and '${o.dialogue}' would be unreachable`);
        continue;
      }
      const before = run(new Array(Math.max(0, need - 1)).fill(1), false);
      const after = run(new Array(need).fill(1), true);
      if (before !== o.dialogue) {
        problems.push(`${where}: below its threshold it says '${before}', not '${o.dialogue}'`);
      }
      if (after !== o.after) {
        problems.push(`${where}: at ${need} essence(s) it says '${after}', not '${o.after}' — ` +
          `the second line is unreachable`);
      }
      if (need > 6) {
        problems.push(`${where}: needs ${need} essences and there are only 6 in the game — ` +
          `'${o.after}' can never be said`);
      }
      proved++;
    }
  }
}

// --- the Maku Tree says where to go next (S256) ------------------------------
// Every visit with nothing to hand over: with n Essences, who holds the next
// dungeon's key until Link has it, then where that dungeon's door is; at five
// and no Rod, the rope; the scene once it is owed; `makuOpened` after it. Driven
// through the real `MakuTree.interact` on a stubbed game, state by state.
const { MakuTree } = await import('../src/game/objects.js');
let makuProved = 0;
for (const m of MAPS.values()) {
  for (const [key, def] of Object.entries(m.roomDefs || {})) {
    for (const e of def.entities || []) {
      if (!Array.isArray(e) || e[0] !== 'makuTree') continue;
      const o = e[3];
      const where = `${m.id}/${key} makuTree`;
      const said = (essences, flags, stage = 0) => {
        const t = new MakuTree(0, 0, o);
        t.faceOnTalk = false;
        let out = null;
        t.interact({
          progress: { essences: new Array(essences).fill(1), flags: { keyD1: true, ...flags }, trade: { stage, item: null } },
          startDialogue: id => { out = out || id; },
          startCutscene: id => { out = out || 'scene:' + id; },
        }, { cx: 0, cy: 0 });
        return out;
      };
      const rodStage = Math.max(0, ...(o.deals || []).map(d => d.stage));
      const want = [];
      (o.hints || []).forEach((h, n) => {
        want.push([`${n} Essence(s), before '${h.flag}'`, said(n, {}, n ? rodStage : 0), h.say]);
        want.push([`${n} Essence(s), with '${h.flag}'`, said(n, { [h.flag]: true }, n ? rodStage : 0), h.then]);
      });
      if (o.rope) want.push([`${o.sceneNeed} Essences and no Rod`, said(o.sceneNeed, {}, 0), o.rope]);
      if (o.scene) want.push([`${o.sceneNeed} Essences and the Rod`, said(o.sceneNeed, {}, rodStage), 'scene:' + o.scene]);
      if (o.sceneAfter) want.push(['after the scene', said(o.sceneNeed, { [o.sceneFlag]: true }, rodStage), o.sceneAfter]);
      for (const [state, got, exp] of want) {
        if (got !== exp) problems.push(`${where}: at ${state} she says '${got}', not '${exp}'`);
        else makuProved++;
      }
    }
  }
}
console.log(`check-dialogue: the Maku Tree's where-next lines proved in ${makuProved} state(s)`);
if (!makuProved) problems.push('no Maku Tree hint state was proved');

// --- an id defined and never referenced -------------------------------------
const orphans = [...defined].filter(id => !referenced.has(id));

console.log(`check-dialogue: ${defined.size} ids written, ${referenced.size} referenced, ` +
  `${orphans.length} orphaned; ${proved} two-state NPC(s) proved in-engine`);

if (VERBOSE) {
  for (const [id, wheres] of [...referenced].sort()) {
    console.log(`  ${id.padEnd(20)} ${wheres.length}x  ${wheres[0]}`);
  }
}

if (orphans.length) {
  // An orphan is a line nobody will read. It is not automatically a failure —
  // a session may be mid-way through placing one — but it must be visible
  // rather than sitting in a --verbose nobody runs (T55), so it prints every
  // time and the count is asserted below.
  console.log(`\n${orphans.length} orphaned id(s) — written but nothing references them:`);
  for (const id of orphans) console.log('  ' + id);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
if (orphans.length) {
  console.error(`\nEvery written line must be reachable by a player. Place it on an entity, or delete it.`);
  process.exit(1);
}
console.log('check-dialogue: OK — every id the world asks for is written, and every id written is asked for');
