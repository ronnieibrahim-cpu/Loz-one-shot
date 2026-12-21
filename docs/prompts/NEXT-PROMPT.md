# Next session (S259) — the human's answers to S258 and S256, then notes

## Read first
- CLAUDE.md, all of it (Oracle of Ages is a full reference for all work, code
  and assets; check-keys and check-parrots are new in the table).
- docs/NEXT-SESSION.md S258 and S256.
- docs/briefs/s258/ — before and after pictures of S258's cliffs, shores and
  dungeons.
- docs/prompts/STATE.md (the rotation) and QUEUE.md stub (i).
- docs/briefs/s256/ — the pictures the human was shown, and the page they
  were left: https://claude.ai/artifact/65vCPQQYhJX3DDyF3KqPML

## Why this, now
- S256 was the human's whole-project review, done while they slept: the corner
  slide, loading at the respawn point, the Maku Tree's where-next, four faces
  recast, the Parrots' Roost, check-keys. Each is theirs to overrule.
- Then, told to "automate it all", S256 dressed every dungeon's floor with its
  source dungeon's carpets (75 rooms; docs/briefs/s256/dressing-*.png) and
  put three of Seasons' business scrubs in caves (scrubs-three-caves.png) —
  the Stump Cellar's sells Reefseeds, which nothing else in the game did.
  Block clusters, inner walls and statues were NOT added (layout changes).
- The D5 -> D6 play guide (docs/briefs/s252/PLAY-D5-TO-D6.md) is still
  unplayed; their play notes win over everything below.
- S258 redrew every cliff and shore outdoors and dressed the dungeons' doors
  and walls. It sits on claude/beautiful-allen-53z2ub, not on main, until the
  human says.

## The task
1. Ask the human, once, for their answers on S258's look and the S256
   changes (overrule any; the carpets included — re-run tools/oneshot/dress-dungeons.mjs's inverse by
   turning `:` back to `.` if they say no) and for play notes.
2. Fix the notes in order (rotation (i)).

## Done means
- node tools/test.mjs; node tools/validate.mjs; node tools/check-rippers.mjs;
  node tools/walk-dungeons.mjs; node tools/check-dungeon-strands.mjs;
  node tools/check-keys.mjs; node tools/check-parrots.mjs; node tools/check-scrubs.mjs;
  node tools/check-scenery.mjs;
  node tools/check-playthrough.mjs (49/49 or more, THE END, never died);
  node tools/check-drift.mjs — and the whole table green.
- npm run build; dist/ committed; NEXT-SESSION.md, STATE.md and this file
  updated; pushed; merged to main.
- A person looks at the dressed rooms beside the source dungeon's (S256's
  pictures) and says keep or undo.

## Out of scope
- Changing Link's collision box height (Seasons' head probe is 3 px higher;
  S256 left it, one box cannot match both profiles).
- Making knockback slide round corners (Seasons' does; the fights are tuned).
- Enemy damage and health copied from Seasons (S150), a camera that frames
  bosses (S153), a jump button, rewriting the main story.
- Adding townsfolk who wander to screens the robot walks (they move its dice);
  the three empty town yards stay empty unless the human asks.
