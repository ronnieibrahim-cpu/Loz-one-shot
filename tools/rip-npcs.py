#!/usr/bin/env python3
"""Extract NPC sprites from the Oracle of Seasons NPC sheet (and Farore from
the cartridge's own graphics, via oracles-disasm — see below).

Sprites ripped by Trailsdegamer / edited by unknown, via spriters-resource.com;
the original artwork is Nintendo's. Fan-work use only.

Regenerate with:  python3 tools/rip-npcs.py
"""
import sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from ripkit import load, background, find_sprites, quantise, emit_module

SHEET = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    'assets', 'sheets', 'oracle-seasons-npcs.png')

# Sprite index -> engine sprite name, in the reading order `find_sprites`
# returns: top to bottom by row, then left to right.
#
# THE INDICES ARE ALL NEW, because what they index is. This used `find_cells`,
# which cuts a band of content every 16 pixels — and this sheet's townspeople
# sit about 17 to 18 apart, so the cut drifted a pixel per sprite and by the
# middle of a row the window held the right half of one villager and the left
# half of the next. Every NPC in the game was two half-people, and it is
# obvious from across the room once you look. `find_sprites` finds each sprite
# as its own connected blob of ink instead, which is the same lesson the trees
# taught one file over: measure the object, never assume the pitch.
#
# Picked off the contact sheet by eye, which is the half of this that is not
# mechanical — the sheet has soldiers, Zoras and Subrosians in it as well as
# townsfolk, and what this game wants is people standing still and facing you.
FRAMES = {
    'npc_villager': 2,       # dark-haired townsman, front
    'npc_villager2': 12,     # townswoman in red, arms out, front
    'npc_fisher': 49,        # blue-clad man, front
    # TALL (S247): the child's feathered cap makes the sprite 16 x 28 and the
    # woman's bow and hair make hers 16 x 23. The cell is anchored on the feet,
    # so a 16-high window threw away the top 12 and 7 rows — a headless child
    # and a Zelda with her hair sliced off. (idx, dx, dy, height): the window is
    # cut at the sprite's own height and the engine draws it feet-down
    # (NPC.drawOffset, sprite-manifest expectedSize).
    'npc_child': (51, 0, 0, 28),         # child in a feathered cap, front
    'npc_elder': 17,         # bald elder, front
    'npc_shopkeeper': 20,    # fair-haired man in blue, front
    # A second, genuinely different coastal-worker pose: red kerchief, green
    # vest, both arms drawn low holding a red basket/creel against the body —
    # a different silhouette from npc_fisher's arms-at-sides stance, not a
    # recolour of it. Found by a whole-sheet pass (S62) after the sprite it
    # breaks a collision for (npc_fisher, shared by 3 named traders/villagers
    # as of S61) had no other unused extracted art left to spend.
    'npc_fisher2': 69,
    'npc_zelda': (59, 0, 0, 23),         # the woman with the red bow
}

# FARORE IS CUT FROM THE CARTRIDGE (S168), not from the sheet. The sheet has
# no oracle, so for 160 sessions she was a townswoman from it dyed green — and
# the human asked for her to be fixed. Oracle of Seasons draws her as
# INTERAC_FARORE ($10): interactionData.s gives gfx header $4b
# (spr_farore_ralph), tile base $00 and b2 $02 — default animation 2,
# standard sprite palette 0. Animation 2 is interactionAnimation51d97, two
# oam frames held $10 frames each: interactionOamData4c130 (tiles 0, 2) and
# interactionOamData4c26b (the same two tiles swapped and mirrored), which is
# how the cartridge makes her sway at her desk. The tables are read from
# assets/effects/oracles-disasm/seasons/ (identical at commit 21c924a); the
# graphics are assets/npcs/oracles-disasm/seasons/spr_farore_ralph.png.
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TABLES = os.path.join(ROOT, 'assets', 'effects', 'oracles-disasm', 'seasons')
NPC_GFX = os.path.join(ROOT, 'assets', 'npcs', 'oracles-disasm', 'seasons')


def _lines(name):
    with open(os.path.join(TABLES, name)) as f:
        return [l.split(';')[0].rstrip() for l in f.read().split('\n')]


def _after(ls, label):
    k = next(i for i, l in enumerate(ls) if re.match(r'^' + label + r':', l))
    return ls[k + 1:]


def _dbs(line):
    return [int(x[1:], 16) for x in line.strip()[3:].split()]


def _dws(ls, label):
    out = []
    for l in _after(ls, label):
        t = l.strip()
        if t.startswith('.dw'):
            out.append(t[3:].strip())
        elif re.match(r'^\w+:', t) and not out:
            continue
        else:
            break
    return out


def _interaction_data(interaction, subid=None):
    """(gfx header, b1, b2) for an interaction, or for one subid of an
    interaction whose data is a subid table (m_InteractionSubidData)."""
    ls = _lines('interactionData.s')
    for l in ls:
        m = re.search(r'/\* \$%02x \*/ m_InteractionData (\S+)(?: \$(\w+) \$(\w+))?' % interaction, l)
        if not m:
            continue
        if m.group(2) is not None and subid is None:
            return int(m.group(1)[1:], 16), int(m.group(2), 16), int(m.group(3), 16)
        rows = []
        for t in _after(ls, m.group(1)):
            mm = re.search(r'm_InteractionSubidData \$(\w+) \$(\w+) \$(\w+)', t)
            if mm:
                rows.append(tuple(int(mm.group(k), 16) for k in (1, 2, 3)))
            elif 'SubidDataEnd' in t:
                break
        return rows[subid or 0]
    raise KeyError('no interaction $%02x' % interaction)


def cartridge_npc(interaction, gfx, subid=None):
    """[(name suffix, rows, ramp)] for an interaction's default animation, one
    16x16 cell per distinct oam frame, the object's position at (8, 8)."""
    from PIL import Image
    _, b1, b2 = _interaction_data(interaction, subid)
    anims = _lines('interactionAnimations.s')
    label = 'interaction%02xAnimations' % interaction
    anim = _dws(anims, label)[b2 & 0x0f]
    ptrs = _dws(anims, 'interaction%02xOamDataPointers' % interaction)
    seq = []
    for l in _after(anims, anim):
        t = l.strip()
        if not t.startswith('.db'):
            break
        seq.append(_dbs(t)[1] // 2)
    io = _lines('interactionOamData.s')
    pl = _lines('paletteData.s')
    start = pl.index('standardSpritePaletteData:') + 1
    cols = []
    for l in pl[start:]:
        m = re.search(r'm_RGB16 \$(\w+) \$(\w+) \$(\w+)', l)
        if m:
            cols.append(tuple(int(m.group(k), 16) for k in (1, 2, 3)))
    pi = (b2 >> 4) & 7
    pal = [tuple((c << 3) | (c >> 2) for c in rgb) for rgb in cols[pi * 4:pi * 4 + 4]]
    im = Image.open(os.path.join(NPC_GFX, gfx))
    out, seen = [], set()
    for k in seq:
        if k in seen:
            continue
        seen.add(k)
        out.append(_oam_cell(io, ptrs[k], b1, im, pal))
    return out


def cartridge_frames(interaction, gfx, frames, subid=None):
    """[(rows, ramp)] for the named oam frames of an interaction, in its own
    tile base and palette (S256: the business scrub's poses, which no single
    animation shows all of)."""
    from PIL import Image
    _, b1, b2 = _interaction_data(interaction, subid)
    anims = _lines('interactionAnimations.s')
    ptrs = _dws(anims, 'interaction%02xOamDataPointers' % interaction)
    io = _lines('interactionOamData.s')
    im = Image.open(os.path.join(NPC_GFX, gfx))
    pal = _sprite_palette((b2 >> 4) & 7)
    return [_oam_cell(io, ptrs[k], b1, im, pal) for k in frames]


def _sprite_palette(pi):
    """Standard sprite palette `pi`, as 8-bit RGB."""
    pl = _lines('paletteData.s')
    start = pl.index('standardSpritePaletteData:') + 1
    cols = []
    for l in pl[start:]:
        m = re.search(r'm_RGB16 \$(\w+) \$(\w+) \$(\w+)', l)
        if m:
            cols.append(tuple(int(m.group(k), 16) for k in (1, 2, 3)))
    return [tuple((c << 3) | (c >> 2) for c in rgb) for rgb in cols[pi * 4:pi * 4 + 4]]


def _oam_cell(io, ptr, b1, im, pal):
    """(rows, ramp): one oam frame drawn into a 16x16 cell, the object's
    position at (8, 8), with its own colours quantised light to dark."""
    per_row = im.size[0] // 8
    body = [l for l in _after(io, ptr) if l.strip()]
    entries = [_dbs(body[1 + i]) for i in range(_dbs(body[0])[0])]
    grid = [[0] * 16 for _ in range(16)]
    for y, x, t, f in reversed(entries):
        spr = ((b1 + t) & 0xff) // 2
        col, row = spr % per_row, spr // per_row
        for yy in range(16):
            for xx in range(8):
                sx = 7 - xx if f & 0x20 else xx
                sy = 15 - yy if f & 0x40 else yy
                v = im.getpixel((col * 8 + sx, row * 16 + sy))
                if v:
                    grid[y - 8 + yy][x + xx] = v
    used = sorted({v for r in grid for v in r if v},
                  key=lambda v: -(3 * pal[v][0] + 6 * pal[v][1] + pal[v][2]))
    digit = dict(zip(used, '013' if len(used) == 3 else '03'))
    inks = {d: '#%02x%02x%02x' % pal[v] for v, d in digit.items()}
    mid = inks.get('1', inks['0'])
    ramp = [inks['0'], mid, mid, inks['3']]
    return [''.join(digit[v] if v else '.' for v in r) for r in grid], ramp


# THE WALKING TOWNSFOLK (S214), for the credits' scenes, where Seasons has its
# people going about the place. Seasons' townsfolk that walk all share one
# oam layout, interaction3eOamDataPointers (INTERAC_MISC_BOY_NPCS and others):
# eight frames, two a direction, in the cartridge's order up, right, down,
# left, the second of each pair being the first's tiles swapped and mirrored
# (or, sideways, the other foot). Right is the left frames mirrored, so only
# up, down and right are kept: `_s` faces right and the engine mirrors it.
# Each is a cartridge interaction's own graphics, tile base and palette
# (interactionData.s; the graphics header named in objectGfxHeaders.s):
#   name      INTERAC                           gfx header                    base pal
WALKERS = {
    'boy':    ('spr_boy.png', 0x10, 1),                              # $3e subid $10, Horon Village boy
    'lad':    ('spr_boy.png', 0x00, 0),                              # $bc
    'oldman': ('spr_ruul_wiseman.png', 0x10, 0),                     # $38, the wise old man
    'mayor':  ('spr_ruul_wiseman.png', 0x00, 1),                     # $24, the mayor's house
    'hunter': ('spr_oldshopkeeper_gardener_villager.png', 0x00, 2),  # $39, the treasure hunter
    'holly':  ('spr_zelda_1.png', 0x00, 0),                          # $70, Holly
}
WALK_FRAMES = {'u': (0, 1), 's': (2, 3), 'd': (4, 5)}

# THE TOWNSFOLK WHO STAND (S256). Two children traders shared one hooded
# figure off the races sheet; each is now a Seasons townsperson of its own,
# cut by `cartridge_npc` from its interaction's default animation:
#   name       INTERAC                      graphics (interactionData.s)
STANDERS = {
    # $2e INTERAC_FICKLE_GIRL: gfx $45 base $1c, palette 2 — the girl in red
    # with her hair in bunches. Sennit, the Sandpiper Row kid.
    'seakid': (0x2e, 'spr_talon_sunkencitygirl.png'),
    # $8a INTERAC_FLOODED_HOUSE_GIRL: gfx $37 base $16, palette 1 — the
    # dark-haired girl in blue. Wick, the child in the Drowned Wood.
    'woodkid': (0x8a, 'spr_mrsruul_villagers.png'),
    # $2a INTERAC_BIRD, the birds of Seasons' hint house (group 1 room $84):
    # gfx $46 base $14, one palette per subid, two frames held $10 each. The
    # Parrots' Roost in Palisade Row (S256), one colour to a kind of secret.
    'parrot_green': (0x2a, 'spr_goron_parrot.png', 0),
    'parrot_blue': (0x2a, 'spr_goron_parrot.png', 1),
    'parrot_red': (0x2a, 'spr_goron_parrot.png', 2),
    'parrot_orange': (0x2a, 'spr_goron_parrot.png', 3),
    # THE EMPTY YARDS (S256, the human's "anything you're on the fence with"):
    # $80 INTERAC_FICKLE_OLD_MAN: gfx $37 base $1a, palette 0 — the bent old
    # man in green. The gardener in Tidewatch's Gardens.
    'gardener': (0x80, 'spr_mrsruul_villagers.png'),
    # $37 INTERAC_FICKLE_MAN: gfx $35 base $1c, palette 0 — the dark-haired
    # man in green. The net-mender on Sandpiper Row.
    'netman': (0x37, 'spr_oldshopkeeper_gardener_villager.png'),
}


def cartridge_walkers():
    """{sprite name: (rows, ramp)}: npc_walk_<who>_<u|d|s><0|1>."""
    from PIL import Image
    anims = _lines('interactionAnimations.s')
    ptrs = _dws(anims, 'interaction3eOamDataPointers')
    io = _lines('interactionOamData.s')
    out = {}
    for who, (gfx, b1, pi) in WALKERS.items():
        im = Image.open(os.path.join(NPC_GFX, gfx))
        pal = _sprite_palette(pi)
        for d, ks in WALK_FRAMES.items():
            for i, k in enumerate(ks):
                out['npc_walk_%s_%s%d' % (who, d, i)] = _oam_cell(io, ptrs[k], b1, im, pal)
    return out


def main():
    im, px, W, H = load(SHEET)
    bg = background(px, W, H)
    cells = find_sprites(px, W, H, bg, size=16, y1=200)
    art, pals = {}, {}
    for name, spec in FRAMES.items():
        idx, dx, dy, ht = (tuple(spec) + (16,))[:4] if isinstance(spec, tuple) and len(spec) == 3 else (spec if isinstance(spec, tuple) else (spec, 0, 0, 16))
        if idx >= len(cells):
            print('skip (no such cell):', name, idx)
            continue
        ox, oy = cells[idx]
        ox += dx
        oy += dy - (ht - 16)
        # `own=True`: a 16-wide cell around a 13-wide townsperson has columns
        # to spare, and on this sheet they belong to whoever is standing beside
        # them — Farore arrived with two of a fence's posts, one either side.
        rows, pal = quantise(px, ox, oy, 16, ht, bg, own=True)
        if rows is None:
            print('skip (empty):', name)
            continue
        art[name] = rows
        pals[name] = pal
    for i, (rows, ramp) in enumerate(cartridge_npc(0x10, 'spr_farore_ralph.png')):
        art['npc_farore_%d' % i] = rows
        pals['npc_farore_%d' % i] = ramp
    # Her book (S168): INTERAC $1c, which Seasons stands on her desk beside her.
    for rows, ramp in cartridge_npc(0x1c, 'spr_springflower_makuleaf_farorebook.png'):
        art['npc_farore_book'] = rows
        pals['npc_farore_book'] = ramp
    for name, (rows, ramp) in cartridge_walkers().items():
        art[name] = rows
        pals[name] = ramp
    # TOWNSFOLK WHO STAND (S256), each a Seasons interaction's own default
    # animation, graphics, tile base and palette, the way Farore is cut: every
    # distinct oam frame of the idle becomes npc_<name>_<i>.
    # THE BUSINESS SCRUB (S256): INTERAC_BUSINESS_SCRUB $ce, gfx $71
    # (spr_hostilescrub), base $00, palette 5 (interactionData.s $ce: $71
    # $00 $50). interactionceAnimations: 0 hidden (oam frame 0, no sprites:
    # only his bush shows), 1 up ($28 frames of oam 1, then 2 and 1 by turns
    # every $14), 2 talking (3 and 4 by turns every $10), 3 ducking ($14 of
    # oam 1, then hidden). 2 and 4 are 1 and 3 with the tiles swapped and
    # mirrored, which is how he sways.
    for name, k in (('up_0', 1), ('up_1', 2), ('talk_0', 3), ('talk_1', 4)):
        rows, ramp = cartridge_frames(0xce, 'spr_hostilescrub.png', [k])[0]
        art['npc_scrub_' + name] = rows
        pals['npc_scrub_' + name] = ramp
    for name, (interaction, gfx, *sub) in STANDERS.items():
        for i, (rows, ramp) in enumerate(cartridge_npc(interaction, gfx, sub[0] if sub else None)):
            art['npc_%s_%d' % (name, i)] = rows
            pals['npc_%s_%d' % (name, i)] = ramp
    art = dict(sorted(art.items()))
    pals = {k: pals[k] for k in art}

    header = '\n'.join([
        '// NPC sprites extracted from the Oracle of Seasons NPC sheet.',
        '//',
        '// Generated by tools/rip-npcs.py — edit that, not this file.',
        '// Source sprites ripped by Trailsdegamer via spriters-resource.com;',
        "// the original artwork is Nintendo's. This is fan-work art only.",
        '//',
        '// Each sprite carries its own four colours, quantised light to dark, so',
        '// the palettes below are registered at load time rather than reusing the',
        '// hand-authored set.',
        '//',
        "// Farore (npc_farore_*) is not from the sheet: she is cut from Oracle of",
        "// Seasons' own graphics (spr_farore_ralph, INTERAC_FARORE's default",
        "// animation and palette) out of Stewmath's oracles-disasm",
        '// (github.com/Stewmath/oracles-disasm, commit 21c924a); credit to that',
        '// project and its contributors.',
        '//',
        "// So are the walking townsfolk (npc_walk_*, S214): Seasons' own people",
        "// who walk (spr_boy, spr_ruul_wiseman, spr_oldshopkeeper_gardener_villager,",
        "// spr_zelda_1), each in its",
        "// interaction's tile base and palette, in the shared four-way walk of",
        '// interaction3eOamDataPointers, from the same disassembly.',
        '//',
        "// And the townsfolk who stand (npc_seakid_*, npc_woodkid_*, S256): two",
        "// of Seasons' own people (INTERAC_FICKLE_GIRL in spr_talon_sunkencitygirl,",
        "// INTERAC_FLOODED_HOUSE_GIRL in spr_mrsruul_villagers), each in its own",
        "// default animation, tile base and palette, the same way Farore is cut;",
        "// and the four parrots (npc_parrot_*), Seasons' INTERAC_BIRD in",
        "// spr_goron_parrot, subids 0-3, one palette each; and the business",
        "// scrub (npc_scrub_up_*, npc_scrub_talk_*), INTERAC_BUSINESS_SCRUB's",
        "// oam frames 1-4 in spr_hostilescrub, its own base and palette; and the",
        "// gardener and the net-mender (npc_gardener_*, npc_netman_*),",
        "// INTERAC_FICKLE_OLD_MAN and INTERAC_FICKLE_MAN, each in its own default",
        "// animation.",
    ])
    emit_module('src/data/sprites-npcs.js', header, art, pals,
                'NPC_ART', 'installNpcSprites', 'npc')
    print('emitted', len(art), 'NPC sprites')


if __name__ == '__main__':
    main()
