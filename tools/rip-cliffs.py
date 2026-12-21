#!/usr/bin/env python3
"""Cut the overworld's cliff walls and shorelines out of Oracle of Seasons' own
room graphics, and write src/data/tiles-cliffs.js.

  python3 tools/rip-cliffs.py

WHY THIS EXISTS
---------------
Until S258 a cliff here was one brick tile and one flat lip tile, so a wall
simply stopped: no end, no corner, no side. In both cartridges a cliff is a
closed shape. A coloured lip runs along its top, turns every corner, and is
capped where it stops; the face under it is rounded at both ends and at the
foot. The overworld tilesets ($00-$1a) keep that whole kit at metatiles
$30-$6c, and the scalloped edge a shore has at $05-$0c.

HOW A METATILE IS CUT
---------------------
A metatile is four 8x8 tiles, each with a palette of its own, and the kit uses
that: the lip is drawn in background palette 0 and the face in palette 4. So
each metatile is emitted as two layers, `clF_xx` (face) and `clL_xx` (lip),
which src/world/cliffs.js lays over one another in the region's two palettes.

  face  index 0 is the ground's own yellow, showing at a rounded corner. It is
        emitted transparent, so the ground of THIS game shows there instead.
  lip   the two or three corner pixels outside the lip's black cap are
        transparent for the same reason.

  shore `shF_xx` keeps the edge of $05-$0c and drops the grass tufts in the
        middle: the ground of this game is already drawn under it.

Source: Stewmath's oracles-disasm, already copied verbatim into
assets/objects/oracles-disasm/seasons/ (README there). The artwork is
Nintendo's and Capcom's.
"""

import importlib.util
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data', 'tiles-cliffs.js')

_spec = importlib.util.spec_from_file_location('rip_objects', os.path.join(ROOT, 'tools', 'rip-objects.py'))
objects = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(objects)

# Metatiles by what they are, for a wall seen with its high ground to the north.
CLIFFS = {
    0x35: 'lip, left end, wall goes on below', 0x36: 'lip, right end, wall goes on below',
    0x40: 'lip, a run', 0x55: 'lip, left end, foot below', 0x56: 'lip, right end, foot below',
    0x57: 'lip, left end beside a stair', 0x58: 'lip, right end beside a stair',
    0x41: 'lip from above turning right', 0x44: 'lip from above turning left',
    0x42: 'lip from the left turning down', 0x43: 'lip from the right turning down',
    0x52: 'side wall, high ground right', 0x53: 'side wall, high ground left',
    0x45: 'face, left end', 0x46: 'face, right end',
    0x50: 'face, left end, foot', 0x51: 'face, right end, foot',
    0x54: 'face, a run', 0x6b: 'face one tile wide', 0x6c: 'face one tile wide, foot',
}
SHORES = {
    0x05: 'top left', 0x06: 'top', 0x07: 'top right', 0x08: 'left',
    0x09: 'right', 0x0a: 'bottom left', 0x0b: 'bottom', 0x0c: 'bottom right',
}
LIP_PAL, FACE_PAL = 0, 4
# The way in. $e8 is every cave in Holodrum: a black opening, its jambs, and the
# lit sill across the foot. $e9 is the same opening with its top half in the
# leaves' palette, the door of a hollow tree, so it is cut as two exact layers.
CAVE, HOLLOW = 0xe8, 0xe9
LEAF_PAL = 2


def cells(ts, m):
    """[(palette, 8x8 indices)] for the four quadrants of metatile m."""
    tiles, attrs = ts.map[m * 8:m * 8 + 4], ts.map[m * 8 + 4:m * 8 + 8]
    out = []
    for q in range(4):
        a, tile = attrs[q], ts.vram[(attrs[q] >> 3) & 1][objects.addr(tiles[q])]
        out.append((a & 7, [[tile[7 - y if a & 0x40 else y][7 - x if a & 0x20 else x]
                             for x in range(8)] for y in range(8)]))
    return out


def layer(ts, m, pal, keep):
    grid = [['.'] * 16 for _ in range(16)]
    for q, (p, px) in enumerate(cells(ts, m)):
        if p != pal:
            continue
        for y in range(8):
            for x in range(8):
                gx, gy = (q % 2) * 8 + x, (q // 2) * 8 + y
                if keep(gx, gy, px[y][x], px, x, y):
                    grid[gy][gx] = str(px[y][x])
    return [''.join(r) for r in grid]


def outside(px):
    """The pixels of an 8x8 lip tile that lie OUTSIDE the lip's black outline at
    a rounded corner: flooded from each corner of the tile, kept only when the
    outline closes them off in a small patch."""
    out = set()
    for start in ((0, 0), (7, 0), (0, 7), (7, 7)):
        seen, stack = set(), [start]
        while stack:
            x, y = stack.pop()
            if not (0 <= x < 8 and 0 <= y < 8) or (x, y) in seen or px[y][x] == 3:
                continue
            seen.add((x, y))
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
        if len(seen) <= 14:
            out |= seen
    return out


def build():
    ts = objects.Tileset(0x00)
    art, notes = {}, []
    for m, what in CLIFFS.items():
        face = layer(ts, m, FACE_PAL, lambda gx, gy, v, px, x, y: v != 0)
        lip = layer(ts, m, LIP_PAL, lambda gx, gy, v, px, x, y: (x, y) not in outside(px))
        art['clF_%02x' % m] = face
        if any(c != '.' for r in lip for c in r):
            art['clL_%02x' % m] = lip
        notes.append('//   $%02x %s' % (m, what))
    for m, what in SHORES.items():
        def edge(gx, gy, v, px, x, y, m=m):
            near = []
            if m in (0x05, 0x08, 0x0a):
                near.append(gx < 4)
            if m in (0x07, 0x09, 0x0c):
                near.append(gx > 11)
            if m in (0x05, 0x06, 0x07):
                near.append(gy < 3)
            if m in (0x0a, 0x0b, 0x0c):
                near.append(gy > (9 if gx in (3, 4, 11, 12) else 10) or gy > 8 and v and gy > 9)
            return v != 0 and any(near)
        art['shF_%02x' % m] = layer(ts, m, 5, edge)
        notes.append('//   $%02x shore, %s' % (m, what))

    whole = lambda gx, gy, v, px, x, y: True
    art['caveMouth'] = layer(ts, CAVE, FACE_PAL, whole)
    art['treeHollow'] = layer(ts, HOLLOW, FACE_PAL, whole)
    art['treeHollowU'] = layer(ts, HOLLOW, LEAF_PAL, whole)
    notes += ['//   $e8 caveMouth', '//   $e9 treeHollow (its trunk) over treeHollowU (its leaves)']

    def ramp(ts2, p):
        return ['#%02x%02x%02x' % c for c in ts2.pals[p]]

    def ages(tileset, p):
        return ['#%02x%02x%02x' % c for c in objects.bg_palettes('PALH_TILESET_' + tileset, objects.AGES)[p]]

    def seasons(tileset, p):
        return ['#%02x%02x%02x' % c for c in objects.bg_palettes('PALH_TILESET_' + tileset)[p]]

    def lip(p):
        """Ages draws its lip in a water or stone palette, light to dark; this
        kit's lip tiles are Seasons', whose palette runs dark to light."""
        return [p[2], p[1], p[0], '#000000']

    pals = {
        # Holodrum: brown rock, red lip (Seasons, tileset $00).
        'clFaceSpring': ramp(ts, FACE_PAL), 'clLipSpring': ramp(ts, LIP_PAL),
        'treeHollow': ramp(ts, FACE_PAL), 'treeHollowU': ramp(ts, LEAF_PAL),
        # The Tarm Ruins in spring: olive rock for the marsh and the wood.
        'clFaceTarm': seasons('TARM_RUINS_SPRING', 4),
        # Ages' grey stone (Talus Peaks), and the white and blue lip it gives
        # every cliff in the present.
        'clFaceTalus': ages('TALUS_PEAKS_PRESENT', 5), 'clLipAges': lip(ages('TALUS_PEAKS_PRESENT', 6)),
        # Rolling Ridge: its pale brown rock, and its night-blue rock with the
        # magenta lip.
        'clFaceRidge': ages('ROLLING_RIDGE_PRESENT', 6),
        'clFaceNight': ages('YOLL_GRAVEYARD', 5), 'clLipNight': lip(ages('ROLLING_RIDGE_PRESENT', 5)),
        # Symmetry City's past: the magenta stone, for the coral.
        'clFaceCoral': ages('SYMMETRY_CITY_PAST', 6),
    }
    return art, pals, notes


def main():
    art, pals, notes = build()
    out = ['// GENERATED by tools/rip-cliffs.py — do not edit by hand.',
           '//',
           "// The overworld cliff walls and shoreline of Oracle of Seasons, from its own",
           '// tilesets (tileset $00, Horon Village in spring): Stewmath\'s oracles-disasm,',
           '// in assets/objects/oracles-disasm/seasons/. The original artwork is',
           "// Nintendo's and Capcom's. Fan-work only.",
           '//',
           '// clF_xx is the face layer of metatile $xx and clL_xx its lip layer; shF_xx is',
           '// the edge of shore metatile $xx. src/world/cliffs.js decides where each goes.',
           '//', *notes, '',
           'export const CLIFF_PALETTES = {']
    for k, v in pals.items():
        out.append('  %s: [%s],' % (k, ', '.join("'%s'" % c for c in v)))
    out += ['};', '', 'export const CLIFF_ART = {']
    for k, rows in art.items():
        out.append('  %s: `' % k)
        out += ['    ' + r for r in rows[:-1]]
        out.append('    ' + rows[-1] + '`,')
    out += ['};', '']
    with open(OUT, 'w') as f:
        f.write('\n'.join(out))
    print('wrote', os.path.relpath(OUT, ROOT), len(art), 'pieces')


if __name__ == '__main__':
    main()
