# Next session (S257) — the human's answers to S256, then notes

## Read first
- CLAUDE.md, all of it (Oracle of Ages is a full reference for all work, code
  and assets; check-keys and check-parrots are new in the table).
- docs/NEXT-SESSION.md S256 and S255.
- docs/prompts/STATE.md (the rotation) and QUEUE.md stub (i).
- docs/briefs/s256/ — the pictures the human was shown.

## Why this, now
- S256 was the human's whole-project review, done while they slept: the corner
  slide, loading at the respawn point, the Maku Tree's where-next, four faces
  recast, the Parrots' Roost, check-keys. Each is theirs to overrule.
- Open choice: DRESS THE DUNGEON ROOMS the way their source Seasons dungeons
  are dressed (worn-floor streaks, block clusters, inner walls, statues), or
  leave them. Pictures: dressing-seasons-source.png beside dressing-ours-d1.png.
- The D5 -> D6 play guide (docs/briefs/s252/PLAY-D5-TO-D6.md) is still
  unplayed; their play notes win over everything below.

## The task
1. Ask the human, once, for their answers on the S256 choices (overrule any of
   the five changes; dungeon dressing yes or no) and for play notes.
2. If dressing is a yes: start with the Tidewash Grotto only. Rip the source
   dungeon's worn-floor pieces (the light streaks round the rooms of the blue
   dungeon on oracle-seasons-dungeon-backgrounds.png, True Colors half, rooms
   on a 241x177 pitch from 1456,26) through tools/rip-dungeon-themes.py, add
   them to the `dungeonGrotto` legend as floor (no new flags; add the pairs to
   validate.mjs SHARED), and dress the Grotto's rooms with them. Mock three
   rooms first with tools/shoot-mock.mjs and show the human before rolling out.
3. With notes and no dressing: fix the notes in order (rotation (i)).

## Done means
- node tools/test.mjs; node tools/validate.mjs; node tools/check-rippers.mjs;
  node tools/walk-dungeons.mjs; node tools/check-dungeon-strands.mjs;
  node tools/check-keys.mjs; node tools/check-parrots.mjs;
  node tools/check-playthrough.mjs (49/49 or more, THE END, never died);
  node tools/check-drift.mjs — and the whole table green.
- npm run build; dist/ committed; NEXT-SESSION.md, STATE.md and this file
  updated; pushed; merged to main.
- A person looks at the dressed rooms beside the source dungeon's.

## Out of scope
- Changing Link's collision box height (Seasons' head probe is 3 px higher;
  S256 left it, one box cannot match both profiles).
- Making knockback slide round corners (Seasons' does; the fights are tuned).
- Enemy damage and health copied from Seasons (S150), a camera that frames
  bosses (S153), a jump button, rewriting the main story.
- Adding townsfolk who wander to screens the robot walks (they move its dice);
  the three empty town yards stay empty unless the human asks.
