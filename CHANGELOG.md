# Oracle of Tides — changelog

## 1.1 (December 2026)

A review of the whole game against the cartridges' own maps, rendered from
their data (session S258; pictures in `docs/briefs/s258/`).

- **Cliffs are Seasons' cliffs.** Every wall outdoors has its lit lip, rock
  face, rounded ends and stepped corners, each region in one rock.
- **Shores are Seasons' shores.** Land meets water in the cartridge's
  scalloped edge at every sea, where it was a straight cut.
- **Cave mouths and the hollow tree** are the cartridge's own.
- **Dungeons have a way in.** A mat, pillars and daylight inside every
  dungeon's door; flickering torches on the walls of the five whose source
  dungeon has them; doorways beveled in every kit, and walls that jut into a
  room faced and cornered.
- **Townsfolk watch Link.** Somebody standing still turns to face him as he
  comes near, and faces front again when he goes.
- **New proof.** `check-scenery`.

## 1.0 (December 2026)

The game is complete: a new game plays from the title screen to Nereth, the
sixth Essence, the credits and THE END, proved in the real engine by
`tools/check-playthrough.mjs`, with every checker in `CLAUDE.md` green.

What the last stretch before 1.0 added (sessions S256 and after; details and
pictures in `docs/NEXT-SESSION.md` and `docs/briefs/s256/`):

- **Feel, as Seasons does it.** Link slides round the corner of a wall he
  walks into, and a straight knockback slides him round it too. A loaded game
  starts where a death would, never stranded where it was saved.
- **Guidance.** The Maku Tree always says where to go next. The Parrots' Roost
  in Palisade Row: four hint birds for hearts, errands, the trade and tips.
- **Supplies that cannot run out.** Reefseeds were a fixed supply a player
  could spend for good; now grass, pots and enemies drop them, and a hidden
  merchant sells them.
- **New faces with jobs.** Seasons' business scrubs under bushes in three
  caves (seeds, bombs, Bottled Tide); a gardener in Tidewatch's Gardens and a
  net-mender on Sandpiper Row; four townsfolk who shared sprites recast.
- **Dungeons dressed** with their source dungeons' own floor carpets; the
  Coral Spire's snarl drawn as seaweed; and the Sunken Palace's Under the Court
  given a red and blue floor puzzle, Mermaid's Cave's own kind.
- **New proofs.** No order of spending small keys strands a dungeon
  (`check-keys`); the parrots never lie (`check-parrots`); the merchants work
  exactly as Seasons' do (`check-scrubs`).

Known and left, on purpose (reasons in `docs/NEXT-SESSION.md`): Link's head
sinks 3 px further into a wall above him than in Seasons; Seasons quantises
knockback to 32 directions and this game does not; whether the step up in
difficulty into the last dungeon feels like a finale or a wall is a person's
call, and no one has yet played it to say.
