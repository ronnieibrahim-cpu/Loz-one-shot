# Source NPC graphics

`oracles-disasm/seasons/` holds files copied verbatim from Stewmath's Oracle of
Seasons disassembly, **github.com/Stewmath/oracles-disasm**
(commit 21c924afdc8a13225e849214479d5113da2ec226). Credit to that project and
its contributors, who took the cartridge apart; the artwork is Nintendo's and
Capcom's. Fan-work use only — the same copyright note as
`assets/sheets/README.md` applies.

The NPC sheet in `assets/sheets/` has no oracle, so Farore was a townswoman from
it dyed green until S168. `tools/rip-npcs.py` now cuts her from the cartridge:
INTERAC_FARORE ($10) uses object gfx $4b, this file, in its default animation 2
and standard sprite palette 0 (the tables are read from
`assets/effects/oracles-disasm/seasons/`, identical at this commit).

| File | From | Used for |
|---|---|---|
| `spr_farore_ralph.png` | `gfx_compressible/seasons/` | Farore, both frames of her sway |
| `spr_springflower_makuleaf_farorebook.png` | `gfx_compressible/seasons/` | Farore's book on her desk (INTERAC $1c, object gfx $51, S168) |
| `spr_boy.png`, `spr_ruul_wiseman.png`, `spr_oldshopkeeper_gardener_villager.png` | `gfx_compressible/seasons/` | the walking townsfolk in the credits' scenes (S214): the boy ($3e, base $10, palette 1) and the lad ($bc, base $00), the wise old man ($38, base $10) and the mayor ($24, base $00, palette 1), the treasure hunter ($39, palette 2) |
| `spr_zelda_1.png` | `gfx_compressible/common/` | the walking townsfolk: Holly ($70, base $00) |
| `spr_talon_sunkencitygirl.png`, `spr_mrsruul_villagers.png` | `gfx_compressible/seasons/` | the townsfolk who stand (S256): Sennit as INTERAC_FICKLE_GIRL ($2e, gfx $45, base $1c, palette 2) and Wick as INTERAC_FLOODED_HOUSE_GIRL ($8a, gfx $37, base $16, palette 1), each in its own default animation (`rip-npcs.py` STANDERS) |
| `spr_goron_parrot.png` | `gfx_compressible/seasons/` | the four parrots of the Parrots' Roost (S256): INTERAC_BIRD ($2a, gfx $46, base $14), subids 0-3, one palette each, in their own two-frame idle (`rip-npcs.py` STANDERS) |
| `spr_mrsruul_villagers.png`, `spr_oldshopkeeper_gardener_villager.png` | `gfx_compressible/seasons/` | the yards' gardener and net-mender (S256): INTERAC_FICKLE_OLD_MAN ($80, gfx $37, base $1a) and INTERAC_FICKLE_MAN ($37, gfx $35, base $1c), palette 0, in their default animation (`rip-npcs.py` STANDERS) |
| `spr_hostilescrub.png` | `gfx_compressible/common/` | the business scrubs (S256): INTERAC_BUSINESS_SCRUB ($ce, gfx $71, base $00, palette 5), oam frames 1-4 — up and swaying, and talking (`rip-npcs.py` `cartridge_frames`); his bush is the cave tileset's own `cvBush` (`rip-dungeon-themes.py`) |

The walkers all use the four-way walk Seasons' townsfolk share,
`interaction3eOamDataPointers` (two frames each up, right, down, left, each held
$10), read from `assets/effects/oracles-disasm/seasons/`; `rip-npcs.py` WALKERS.
