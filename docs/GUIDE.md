# Oracle of Tides — Complete Walkthrough

A full, spoiler-inclusive walkthrough of *The Legend of Zelda: Oracle of Tides*,
written in the style of a printed game guide: a straight line from the title
screen to the Drowned King, with every dungeon walked room by room, every boss
given a pattern-by-pattern strategy, and every optional thing in the world —
28 Heart Pieces, 6 Heart Containers, the eleven-link Coastwise Chain, the four
caves, the charm cases, the two extra sword tiers — listed where you will
actually pass it, and again in a checklist at the back.

**Everything here is read out of the game's own data** (`src/data/`,
`src/game/`) as it exists in this build, not out of the design documents. Room
keys are given the way the engine names them — `mapId/floor,x,y`, x running
east and y running south, so `overworld/0,4,7` is Tidewatch Village and
`d1/0,3,2` is the Sluicegate. Inside a room, tile coordinates are `(x, y)` with
x running 0–9 left to right and y running 0–7 top to bottom. Anything in this
guide can be cross-checked against the source with those keys, and
`node tools/check-guide.mjs` proves every one of them resolves.

**On a phone?** `docs/GUIDE.html` is the same guide built for a small screen —
sticky chapter bar, a contents drawer, and tickable checklists for the 28 Heart
Pieces, the Coastwise Chain and the hand-placed charms that remember what you
have collected. Open it from a `file://` URL or publish it; it needs no server.

**Spoilers.** Part I is safe. Everything from Part II on describes dungeon
layouts, item locations, puzzle solutions and boss patterns in full.

---

## Table of contents

**Part I — Before you start**
- [Controls](#controls)
- [The tide, and why it is not a switch](#the-tide-and-why-it-is-not-a-switch)
- [Health, damage and money](#health-damage-and-money)
- [Charms, in one paragraph](#charms-in-one-paragraph)
- [The route at a glance](#the-route-at-a-glance)

**Part II — The walkthrough**
1. [Tidewatch Village](#1-tidewatch-village)
2. [The Shallows, and the road to the Grotto](#2-the-shallows-and-the-road-to-the-grotto)
3. [Dungeon 1: Tidewash Grotto](#3-dungeon-1-tidewash-grotto)
4. [Interlude: the Maku Tree, the shop, the Chain begins](#4-interlude-the-maku-tree-the-shop-the-chain-begins)
5. [The Coral Reef](#5-the-coral-reef)
6. [Dungeon 2: Coral Spire](#6-dungeon-2-coral-spire)
7. [Interlude: bombs open two regions](#7-interlude-bombs-open-two-regions)
8. [Dungeon 3: Bogwater Sanctum](#8-dungeon-3-bogwater-sanctum)
9. [The Cliffs of Kell](#9-the-cliffs-of-kell)
10. [Dungeon 4: Cliffside Cistern](#10-dungeon-4-cliffside-cistern)
11. [The Drowned Wood](#11-the-drowned-wood)
12. [Dungeon 5: Drowned Wood Shrine](#12-dungeon-5-drowned-wood-shrine)
13. [Interlude: the Coastwise Chain, end to end](#13-interlude-the-coastwise-chain-end-to-end)
14. [The Salt Pans and the Reef Palace](#14-the-salt-pans-and-the-reef-palace)
15. [The Maku Tree opens the road](#15-the-maku-tree-opens-the-road)
16. [Dungeon 6: the Abyssal Keep](#16-dungeon-6-the-abyssal-keep)
17. [Nereth, the Drowned King](#17-nereth-the-drowned-king)
18. [Mopping up: the Abyssal approach](#18-mopping-up-the-abyssal-approach)

**Part III — 100% completion**
- [All 28 Heart Pieces](#all-28-heart-pieces)
- [The Coastwise Chain](#the-coastwise-chain)
- [Every item, and where it is](#every-item-and-where-it-is)
- [Charms and the scrimshander](#charms-and-the-scrimshander)
- [Caves, shops and secrets](#caves-shops-and-secrets)
- [Region gates](#region-gates)

**Part IV — Appendices**
- [Enemy list](#enemy-list)
- [Boss and miniboss list](#boss-and-miniboss-list)
- [Tide tile reference](#tide-tile-reference)
- [How this guide was verified, and what it cannot promise](#how-this-guide-was-verified-and-what-it-cannot-promise)

---

# Part I — Before you start

## Controls

| Input | Does |
|---|---|
| Arrow keys / D-pad | Move. A diagonal is the same speed as a straight line, as in Oracle of Seasons. |
| `X` or `K` | **A** button |
| `Z` or `J` | **B** button |
| `Enter` | Start — pause menu, item screen, quest screen |
| `Shift` or `Tab` | Select — save and quit |

A and B are **assignable slots**, not fixed roles. Whatever you pick up first
goes to B, the second to A, and you rearrange them from the pause menu. A fresh
game therefore starts with the Moon Conch on B and the sword on A.

Two verbs are not items and never will be:

- **The hop.** Walk into a one-tile gap and Link hops it automatically. There is
  no feather in this game; a one-tile chasm stops nobody. A gap two tiles wide
  or more is a wall.
- **Lifting.** On the A button, context-first. Standing next to a pot with an
  item bound to A means the pot comes up rather than the item firing — the same
  way talking to a villager overrides A.

## The tide, and why it is not a switch

Sound the Moon Conch (`conch`) and the tide cycles **LOW → MID → HIGH → LOW**.
Two presses reach any level from any other. That is the whole interface, and
almost everything else in the game is about the fact that the tide is a
**field**, not a global:

- The base level is what the conch sets and what the HUD gauge shows.
- The level that actually matters is **the one under whatever you are asking
  about** — your own feet, an enemy's feet, a tile's. Once you own the
  Tidewright's Anchor (`anchor`) you can hold one patch of a room at the level
  it had while the rest of the room moves. Everything in the game reads the
  field, including your charms.

| Level | What the world does |
|---|---|
| **LOW** | Sandbars, reef flats and seafloor exposed; sunken cave mouths open; channels wadeable; drains become open pits; water wheels stop. |
| **MID** | The default. Wells are over your head, sluices are ankle deep. |
| **HIGH** | Shallows become deep water; low walls drown and can be swum over; rafts float up to high ledges; drowned boles vanish. |

In a room's text grid the digits **0–9 are always tide tiles**. Anything that is
not a digit does not move with the water. This is why a screen's tide behaviour
is readable at a glance, and it is a rule with no exceptions anywhere in the
game.

## Health, damage and money

You start with **3 hearts**. Health is counted in quarter-hearts, four to a
heart. The damage ladder is fixed and every enemy sits on a rung of it:

| Tier | Damage | At 3 hearts |
|---|---|---|
| Chip (2 types) | ¼ heart | 12 hits |
| Ordinary (13 types) | ½ heart | 6 hits |
| Heavy (7 types) | ¾ heart | 4 hits |
| Miniboss (8) | ¾ heart | 4 hits |
| Boss (8) | 1 heart | 3 hits |

There are **28 Heart Pieces** in the world, four to a container, and **six Heart
Containers** — one per dungeon boss. Collect everything and you finish on **16
hearts**.

Rupees come from enemies, grass, pots, chests and the four `rupee20` caches on
the overworld. You need, at minimum: 30 for the shield, 60 per carving at the
scrimshander, 80 for the Ballast Heart charm, 20 a time for bombs and 40 for a
Bottled Tide refill.

## Charms, in one paragraph

Charms are carved bone, and they are slotted **by tide level**. You carry three
cases — LOW, MID and HIGH — and a charm only works while the water under your
feet is at its case's level. You start with the MID case only. The LOW case cuts
itself at **2 Essences**, the HIGH case at **4**, and at **6** every case holds
two charms instead of one. Eight charms are placed by hand in the world; the
other twenty-three come from the scrimshander in Tidewatch, who takes a blank
and 60 rupees and gives you back whichever charm the bone wanted to be.

## The route at a glance

The dungeons are numbered 1–6 and the recommended order is the numbered one:
each boss is meaningfully harder than the last (24 → 30 → 36 → 44 → 52 → 80 HP)
and each dungeon's puzzle grammar assumes the last one's item.

Three things are worth knowing before you plan a route:

- **The Drowned Wood Shrine's door is open from the first minute.** Nothing
  gates it. You can walk in with three hearts and a wooden sword; Rootmaw has
  52 HP and will punish you for it.
- **Dungeons 3 and 4 both need bombs**, which come out of Dungeon 2. The Sunken
  Marsh has two entrances and both are cracked cliff; the Cliffs of Kell are
  behind a cracked boulder in the Deep Cut.
- **The shop will take your rupees for ammunition it cannot give you.** Bombs
  and Bottled Tide are both counted pickups that clamp to a capacity, and that
  capacity starts at zero. The shop refuses the sale outright until you own the
  bag (Dungeon 2's Bomb Vault) or the case (the Salt Pan Vault) — it says so
  rather than taking your money for nothing, but there is no point walking in
  early hoping to stock up.

| # | Dungeon | Where | Item | Boss |
|---|---|---|---|---|
| 1 | Tidewash Grotto | `overworld/0,11,8` | Tidewright's Anchor | `gohmaraq` |
| 2 | Coral Spire | `overworld/0,15,5` | Brineglass Lens (+ `bombs`) | `anemos` |
| 3 | Bogwater Sanctum | `overworld/0,1,8` | Kelp-Soled Cleats | `gloomtide` |
| 4 | Cliffside Cistern | `overworld/0,1,3` | Squall Bellows | `wyverna` |
| 5 | Drowned Wood Shrine | `overworld/0,5,4` | Reefseed | `rootmaw` |
| 6 | Abyssal Keep | `overworld/0,1,0` | Dredge Line (+ Mermaid Suit) | `nereth` |

---

# Part II — The walkthrough

## 1. Tidewatch Village

The `intro` cutscene puts you on the shore in Tidewatch Village
(`overworld/0,4,7`). Farore, the Oracle of Secrets, explains that Nereth the
Drowned King has broken the Tide Bell into six Essences and hidden them in the
drowned places of Thalassia, hands you the **Moon Conch** — a shard of the Bell
itself — and then the **Wooden Sword**, and tells you to go east to the
Shallows.

The village is two screens — the square, and the yard east of it — and there is
a lot in both.

**The square** (`overworld/0,4,7`). Two doors and three people who matter:

- **The Maku Tree** — the door at the top of the screen, tile (4,1), leading to
  `houseMaku/0,0,0`. **Go here first.** Her first word to you is the
  **Barnacle Key** (`makuKey`), the key to the Tidewash Grotto: every dungeon
  door is locked with its own key now, Oracle of Seasons' way (S154). After
  that, every time you come back with nothing for her, she tells you where to
  go next: who has the next dungeon's key, and once you have it, where its door
  is (S256). If you ever lose the thread, come and ask her. Farore is in here
  too, at (7,4), and will tell you what the Bell actually is.
- **A village house** — tile (2,4), leading to `houseHearth/0,0,0`. A small
  rupee pickup on the floor at (2,4) and two people who explain the tide better
  than the sign does.
- **The scrimshander**, at (7,4), beside the noticeboard. She carves blanks into
  charms. You have no blanks yet; the first one is in Dungeon 1.
- **The village digger**, at (5,4), working at the stump table. He wants
  **3 Essences** and will then hand over the **Ferryman's Coin** (`coin`).
  Remember him.

**Village East** (`overworld/0,5,7`), one screen east and the village's other
half. The well is here, the tide pool is here, and so is:

- **The shop** — tile (4,4), leading to `houseShop/0,0,0`. Stock is listed under
  [Caves, shops and secrets](#caves-shops-and-secrets). **Buy the shield for 30
  rupees the moment you can afford it**; it blocks frontal shots and the first
  dungeon opens with a room full of them. Do not bother with the bomb or
  Bottled Tide stock yet — both are refused until you own the bag they fill,
  and the shopkeeper says so rather than taking your money.
- **Mirren, a fisher**, at (6,3), at the lip of the tide pool. He is link 4 of
  the Coastwise Chain.

**Village Shore** (`overworld/0,4,8`), one screen south. The net-mender's house
is at tile (3,5) — `houseNets/0,0,0`. Inside is **Ossa**, and talking to her
starts the **Coastwise Chain**, the eleven-link trading sequence that ends in
the Resonance Rod. She hands you a Cracked Float for nothing. Take it. The
chain is walked in full in [chapter 13](#13-interlude-the-coastwise-chain-end-to-end),
but the first four links are all within two screens of here and there is no
reason not to run them now:

1. **Ossa**, `houseNets/0,0,0` — gives the Cracked Float.
2. **Pell**, `overworld/0,4,8` at (3,2) — Float → Crab Claw.
3. **Hulla**, `overworld/0,5,8` at (6,3) — Claw → Salt Brick.
4. **Mirren**, `overworld/0,5,7` at (6,3) — Brick → Smoked Eel.

**West Bluff** (`overworld/0,3,7`), one screen west of the square. A cave mouth
at tile (3,2) leads to `cave1/0,0,0`, the **Bluff Grotto**. Inside:

- A chest with 30 rupees at (4,3) — this is your shield money.
- **Heart Piece 1** at (2,2), sitting in the open.
- A big chest at (7,2) holding the **Noble Sword** (`sword` level 2), which will
  not open until you hold **four Essences**. The inscription says so. Come back.

## 2. The Shallows, and the road to the Grotto

From the square, east to Village East (`overworld/0,5,7`), then south to
Driftwood Strand (`overworld/0,5,8`) and east along the strand: East Strand
(`0,6,8`), Dune Crossing (`0,7,8`), **Grotto Mouth** (`0,8,8`). That is Dungeon
1's door, at tile (4,1). It is stopped with a stone slab with a keyhole in it:
stand below it and lean up into it holding the Barnacle Key, and the key turns
and the door opens for good.

Detours worth taking first, all of them reachable with nothing but the conch:

- **Sunken Reef** (`overworld/0,9,7`), reached east from Village East. A cave
  mouth at tile (4,3) leads to `cave2/0,0,0`, the **Reef Hollow** — go there
  now, not later. See below.
- **Sandpiper Row** (`overworld/0,12,8`), east again past the Grotto. Two houses,
  one shut. `houseSandpiper/0,0,0` is the open one — a small rupee pickup
  inside. Sennit is the chain's sixth link and lives out here.
- **Shell Flats** (`overworld/0,15,8`), one screen east of Sandpiper Row.
  **Heart Piece 3** is sitting in the open at (6,4), guarded by an `urchin`.
  Urchins are harmless until the tide covers them, so take it at LOW.
- **Dune Corner** (`overworld/0,16,8`) has a buried `rupee20` — note it and come
  back with the Dredge Line.
- **Wrecked Hull** (`overworld/0,11,9`), south of Dune Crossing, holds **Dov**,
  the chain's fifth link. Hand him the Smoked Eel for a Sounding Lead, then
  carry it to Sennit on Sandpiper Row for the Ringing Whelk. That is the chain
  as far as it goes until you can reach the Coral Reef.

### The Reef Hollow — the Kilnshell

A dry column of sand runs up to the cave mouth on Sunken Reef from the south,
so you can reach the mouth at any tide; the reef flats around it are sandbar —
dry at LOW, wadeable at MID, deep at HIGH — so drop the water first if you want
to explore the rest of that screen rather than walk straight in.

Inside `cave2/0,0,0`:

- A `rupee20` at (3,3), inside the seafloor patch — walkable only at
  **LOW tide**. A readable at (8,3), across the room, is the whole puzzle:
  *"At LOW tide, walk where the fish used to swim."*
- **Heart Piece 2** at (2,2), deeper in the same patch. Same requirement: you
  cannot reach it except at **LOW tide**.
- A big chest at (7,5), in the open, no requirements — the **Kilnshell**.
- A second `rupee20` at (7,1), in a niche walled off by two tiles of
  **drift-tangle** (the tangled weed at 7,2 and 8,2) — nothing else in the game
  opens it. This is where the item's movement verb is taught, for the cost of
  twenty rupees rather than a dungeon.
- A readable at (1,5), low on the wall by the room's tide pool: *"A splash of sea lights the lime shell. Too much puts it out."*

**How the Kilnshell works.** Press the button and it sets one down, already
lit, on the tile you're facing. Press the button again, from anywhere, to take
it back. It burns everything it touches — torches, drift-tangle, and any
enemy standing over it, a little damage per tick rather than one big hit,
because it is a trap you place and the tide springs rather than a weapon you
swing. Set it down beside a torch (not on top of one — torches are solid) and
it catches on its own.

The one thing the sea still has a say in: **carry it into deep water and it
goes out.** It has to be set down and struck again — the single note this item
keeps from the rest of the roster, all of which negotiate with the tide one way
or another. You can also pick it up the ordinary way, like a pot or a rock (the
context-button lift from Part I), and carry it further before throwing it back
down; that is how you get a lit shell somewhere the placement range alone
would not reach.

It has to live here rather than in a dungeon. Fire is the one verb nothing
else in the game can perform, and the Coral Spire's own Torch Cell — the first
puzzle that needs it — is the sixth room of the second dungeon; every later
fire source would have arrived after the puzzle that wanted it.

## 3. Dungeon 1: Tidewash Grotto

**Entrance:** `overworld/0,11,8`, tile (4,1).
**Item:** Tidewright's Anchor (`anchor`).
**Small Keys:** 3. **Boss:** `gohmaraq`, in `d1/0,3,1`.
**Tide theme:** two levels in one room.

The Grotto is a sluice. A **well** is wadeable only when the sea is down; a
**drain** is a hole in the floor until the sea fills it; and the dungeon lays
the two end to end with no dry footing between them. No single setting of the
conch crosses that. The Anchor is the answer, and this is the dungeon that
teaches it.

### The southern half — no Anchor yet

**Grotto Mouth** (`d1/0,3,7`). A plaque: *"The sea took this floor. Take it back!"* Two pots. North.

**The Drinking Floor** (`d1/0,3,6`). Four rows of well fill the middle of the
room and there is no walking round them. **Sound the conch to LOW** and the
whole floor is ankle deep. Two `crab` and a `keese`; crabs are shielded from the
front, so hit them from the side or behind. These three drop generously — this
is the first fight in the game and the game knows it.

**Bone Cell** (`d1/0,2,6`), west. A **blank** on the floor at (4,3) and a
`keese`. That blank is the scrimshander's raw material; you now have one charm
commission banked. Back east, then north.

**Sunken Hall** (`d1/0,3,5`) — the hub. Since S204 three floor switches, each
in its own 3x3 pool in a corner: a well at (3,2) (ankle-deep at LOW), a sluice
at (11,2) (at MID) and a basin at (3,8) (at HIGH). A switch pressed in
ankle-deep water stays down; pressed dry it lets two `keese` loose and every
switch pops back up; under deep water it cannot be pressed. Press the three in
turn at LOW, MID and HIGH and a **fairy** rises out of the water. Sound back to
LOW before moving on.

- **West:** Map Alcove (`d1/0,2,5`) — the **Dungeon Map**.
- **East:** Chartstone Alcove (`d1/0,4,5`) — a chest with the **Chartstone**,
  which marks on the map which rooms change with the tide, and at which level.
  It is this game's Compass and it is worth more than one.

**Tide Gallery** (`d1/0,3,4`), north of the hub. A locked door. You have no key
yet; the two rooms either side hold both. In the north-west, a bridge over a
hole to a chest of **100 Rupees**: its planks are down only while the plate in
the east basin is held. The block in the lane is the weight, and it only
crosses the drain at MID (at LOW it falls in, at HIGH it will not go in). Push
it right to the plate at MID, sound round to LOW (the well before the chest is
only shallow enough then) and cross.

**Crab Pit** (`d1/0,2,4`), west. Three crabs, all of them shielded frontally.
Clear the room and **Small Key 1** clatters onto the stone.

**Switch Room** (`d1/0,4,4`), east. A real block puzzle (S204): two switches
in one-tile pockets of a block dais, (6,5) and (8,5). The west pocket's only
mouth is a well (shallow at LOW only), the east pocket's a drain (an open hole
at LOW, shallow at MID). Blocks here move any number of times, cross shallow
water, refuse deep water and fall down an open drain. At LOW push the block at
(4,3) down two and right two into the west pocket; sound MID and push the block
at (10,7) up two and left two into the east pocket. **Small Key 2** and a
heart drop. A block lost down the drain comes back when you re-enter.

Take the locked door in the Tide Gallery north.

**The Locked Stair** (`d1/0,3,3`). Two `zol` — they split into `gel` when struck,
so kill the halves too. Another locked door north; spend Small Key 2.

**Weeping Wall** (`d1/0,2,3`), west. A chest at (4,3) holds the **Split Fang**
charm (`splitFang`) — a wider sword arc, and a MID charm, which is the only case
you have. Slot it. Clearing the room's `keese` and `zol` also shakes a `rupee20`
out of the wall.

### The Sluicegate — the Anchor

**The Sluicegate** (`d1/0,3,2`). The big chest at (4,4) is the **Tidewright's
Anchor**. The plate reads: *"Drop the Anchor where you want the water to stay put."*

**How it works.** Throw it and it sinks: within roughly eight tiles the tide
**stays at whatever level it was when the iron landed**, while the rest of the
room obeys the conch. Press the button again to recall it. The chain sweeps for
damage on both the throw and the recall. Two things follow that are not obvious:

- The held patch is **five tiles across**. That is why the gate rooms below are
  built the width they are.
- **Your charms read the field too.** Standing inside a held patch keeps that
  patch's charms awake while the rest of the room has moved on.

The boss door is directly above you, in this same room. It needs the Boss Key,
which is in the west wing.

### The gate primitive

Three rooms in this dungeon are built from one shape. Written along a row from
the side you arrive on:

```
 .   3 3 3 3   4 4 4   .
 ^   near band  far band  far side
stand
```

`3` is a **well**: wadeable at LOW, over your head above it.
`4` is a **drain**: an open pit at LOW, water above it.

Nothing between the two bands is walkable at both levels, and the hop clears
two whole tiles, so neither band is in its range. The answer is always the same
shape and the order decides which way round you do it:

- **Wells near you:** sound **LOW**, sink the iron in the well so it stays
  drained, sound the conch to **MID**, and the drain ahead of you fills while
  your well stays walkable.
- **Drains near you:** sound **MID**, sink the iron in the drain so it keeps its
  water, sound the conch to **LOW**, and the well ahead empties while your drain
  stays full.

### The east wing

**The Iron Pipe** (`d1/0,4,2`). Entered from the west at (0,3). Wells near,
drains far. LOW, sink the iron in the well, conch to MID, walk across.

**The Drowned Chamber** (`d1/0,5,2`). Not a gate — a fight, and the tide is the
weapon. The pool is drain, so at MID it is shallow water two `anglerfry` hunt
in, and at LOW it is a floor of holes with the fish flopping on it. A beached
aquatic enemy dies. There is a dry ring round the edge, so the room is optional
and you can simply walk it.

**The Long Race** (`d1/0,5,1`). Entered from the east at (9,3), crossed
westward. Wells near again — same solution, mirrored.

**The Keyvault** (`d1/0,4,1`). A chest with **Small Key 3**.

**Clawcrab Den** (`d1/0,5,3`) — two screens wide, behind the last locked door.

> **Miniboss: Clawcrab** (14 HP). A Gohmaraq that never grew a shell. It patrols
> across the room and snips a spread of rock at you; below half health it starts
> **charging** with a short tell. Dry ground suits it — at LOW it patrols and
> charges noticeably faster, so **fight it at MID or HIGH**. Stand off its
> patrol line, punish the recovery after each snip, and sidestep the charges.
> Kill it and **Heart Piece 4** rises at (14,4).

**The Two Gauges** (`d1/0,4,3`). The other kind of Anchor room. A door at (4,5)
opens only while the well at **(2,2) reads drained** and the well at **(7,2)
reads drowned** — at the same instant. They are five tiles apart and the held
patch is five across, so it cannot cover both: one gauge is the base level and
the other is under the iron.

The solution: sound the conch to **HIGH** so both wells are drowned. Stand near
the east well and throw the iron so the patch covers (7,2) and not (2,2). Now
sound the conch to **LOW**. The west well drains with the room; the east well
keeps its water inside the patch. The door gives.

Behind it, at (2,6), is **Heart Piece 5**, and a one-way staircase at (7,6) back
down to the Tide Gallery. That staircase is not a courtesy — an anchor recalled
from the far side of a gate cannot be re-sunk from that side, so the stairs are
what stop a wrong crossing being a soft lock.

### The west wing

**The Long Sluice** (`d1/0,2,2`). Entered from the east at (9,3). **Drains near**
this time: MID, sink the iron in the drain, conch to LOW, walk out over the
emptied well.

**Cistern Turn** (`d1/0,1,2`) — a `zol` and a `crab`, nothing else.

**Weeping Cistern** (`d1/0,1,3`). The block puzzle's step up (S204): one
switch at the end of a walled lane, (9,5), behind four wells (3..6,5) and two
drains (7..8,5) with no dry tile between them. Push the block at (2,2) down
three into the lane mouth. At LOW, stand at (2,5) and throw the **Anchor**
right: it holds the four wells at LOW. Sound MID: the drains fill, the held
wells stay shallow, and you push the block the length of the lane onto the
switch, walking behind it. A `rupee20`.

**The Drip Vault** (`d1/0,1,1`). The gauge room's step up (S205): the door wants
**both floor wells (5,6) and (9,6) drained** and **the basin (7,1) full**. The
basin is set into the wall between two lion masks, out of every bite's reach,
so the sea must be HIGH; and one iron must hold both wells — thrown into the
gap between them, (7,4)..(7,8), never onto either. *"Three marks beside the
door: both wells empty, the basin full."*

**Bosskey Vault** (`d1/0,2,1`). A chest with the **Boss Key**, and a one-way
staircase at (5,5) back to the Locked Stair.

Take the Boss Key back to the Sluicegate and open the door above the chest.

### Boss: Gohmaraq, the Tidewash Claw

**24 HP. Arena `d1/0,3,1`. The conch works in here — the room unlocks the tide
the moment the intro ends.**

A crab that keeps its one eye behind a claw the size of a door. **The claw has
to come down to attack, and while it is buried in the floor the eye is exposed.
That window is the only way in.**

**Drain the grotto.** At **LOW tide** the shell dries out, cracks, and the claw
**sticks in the floor for twice as long** after every slam. That single fact
roughly halves the fight. Sound the conch to LOW before the intro is over.

- **Phase 1 (above 62%).** It scuttles the width of the arena and slams when you
  line up with it. The slam has a long frozen wind-up and throws three rocks
  outward on landing. Stand off the line, let the slam land, then get on the eye.
- **Phase 2 (62–30%).** Faster, and it now **charges the length of the room**. A
  charge that ends in a wall leaves it dazed with the eye open — bait it into a
  wall on purpose and you get a free window on top of the slam windows. Slams
  now throw five rocks.
- **Phase 3 (below 30%).** Constant slams, plus a **ring of eight bubbles fired
  in every direction** on a slower timer. Two `crab` are summoned when the phase
  starts; kill them or they will hem you into the ring. Keep moving in a circle
  rather than backing into a corner.

Kill it and the **Heart Container** drops in the middle of the room, then the
**Essence of the Tide I — the Shallow Bell** rises. Farore tells you to go and
see the Maku Tree, and she is right.

## 4. Interlude: the Maku Tree, the shop, the Chain begins

**Go to `houseMaku/0,0,0`.** With one Essence in hand the Maku Tree is awake
enough to work — but she wants *something of the Bell's* as well, and that is
the **Bell-Rope** at the end of the Coastwise Chain. Until you bring it she says
`makuBlocked`. This is the one thing in the game that will quietly cost you an
item if you skip it: **the Resonance Rod is the Chain's reward, and the Rod is
what opens the Salt Pans.** You cannot finish the game without going into the
Pans — the Bottled Tide case, two Heart Pieces and the Reef Palace are all in
there — so run the Chain.

At this point you can also:

- **Buy the shield** (30 rupees) if you have not.
- **Commission a charm.** The scrimshander takes your blank and 60 rupees and
  starts carving. It is ready after **three turns of the tide** — sound the
  conch three times and go back. Which charm you get is rolled from every charm
  you do not already own; you cannot choose.
- **Buy bombs** (20 rupees for four) — but you have nothing to carry them in
  yet. The bomb *capacity* comes out of Dungeon 2. Wait.

## 5. The Coral Reef

**First, the Coral Key.** With the first Essence in hand, talk to the
fisherman who wanders **Sandpiper Row** (`overworld/0,12,8`), next door to the
Grotto. His father dived the Spire before the sea went strange, and he hands
you the key to its door (`coralKey`). The Spire's door is locked without it.

From Tidewatch: east to Village East (`overworld/0,5,7`), east to Sunken Reef
(`0,6,7`), east through Shallows Gate (`0,7,7`), Grotto Approach (`0,8,7`), Dune
Bowl (`0,9,7`), then **north** to Sandbar Run (`0,9,6`), east to Feather Gap
(`0,10,6`), and north to **Spire Mouth** (`overworld/0,15,5`). Dungeon 2's door
is at tile (4,1): lean up into its keyhole holding the Coral Key.

The dune screens between are laced with one-tile chasms. Walk into them; the hop
is automatic. The four-tile bands along the reef's southern edge are walls and
always will be.

On the way:

- **Coral Foot** (`overworld/0,16,5`) then north to **Outer Coral**
  (`overworld/0,16,4`): **Heart Piece 6** in the open at (5,5), sitting on reef
  flat that is exposed at LOW, wadeable at MID and underwater at HIGH — take it
  at either of the first two.
- **Reef Edge** (`overworld/0,16,3`) has a fairy sitting in the open — a free
  full heal, worth remembering as a checkpoint.
- **Coral Hollow** (`overworld/0,12,5`), one screen west of Spire Mouth, holds
  **Corriwig**, the Chain's seventh link. Give him the Ringing Whelk for the
  **Slackwater Pearl**.
- **Reef Market** (`overworld/0,12,2`) and the northern reef are behind the Salt
  Pans' vane gate. Later.

## 6. Dungeon 2: Coral Spire

**Entrance:** `overworld/0,15,5`, tile (4,1).
**Items:** Brineglass Lens (`lens`) **and** Bombs (`bombs`).
**Small Keys:** 2 required for 2 locked doors, plus a bonus third.
**Boss:** `anemos`, in `d2/1,3,1`.
**Tide theme:** commit-blind becomes plan-first.

The Spire is a tower of dry shafts, and a dry shaft tells you nothing. When the
water comes in, one is wadeable, one is over your head, and one is still a hole
— and by the time it arrives you have already chosen which one you are standing
over. The Lens is the only thing in the game that draws a room **as it will be**.

### Ground floor

**Spire Mouth** (`d2/0,3,7`). *"Rising water carries you up. Falling water shows the way. Look before you drop!"*

**Coral Landing** (`d2/0,3,6`). An `urchin` and a `crab`; clear them for a fairy.

**Bone Cell** (`d2/0,2,6`), west. A **blank** at (2,1). Second charm banked.

**Tide Gallery** (`d2/0,3,5`). A `jellyfish` and a `crab`. Jellyfish drift with
the water and sting on contact; they are easier to deal with at LOW, when there
is less water for them to drift in.

**Map Nook** (`d2/0,2,5`), west — the **Dungeon Map**.

**Mirror Cell** (`d2/0,1,5`), west of the Map Nook (S252). **Optional**; it pays
two `rupee20` and no key. THE MIRROR STATUE: the armos in the walled strip along
the north wall cannot be touched, and every push you give the block it takes
one step the *other* way — and it will not step into water. The strip has a
plate in the middle with a gutter either side of it (dry at LOW, wading at MID),
and a second plate sits on the floor at (9,7). At **LOW** push the block east
three times from (4,7) and the statue walks west onto its plate; sound the
conch to **MID** so the gutters fill and hold its feet; push the block the
fourth time onto its own plate. Either sea alone fails: at LOW the fourth push
drags the statue off, at MID it never gets past the first gutter. *"The one in
the glass walks the other way. Let the tide hold its feet."* (`check-statues`.)

**Torch Cell** (`d2/0,4,5`), east. Three torches, at (1,1), (8,1) and (4,6),
and a `keese`. Light all three with the **Kilnshell** — set it down beside each
in turn — and a Small Key drops. **Optional.** Nothing later in the dungeon
needs this key; walk past it without the Kilnshell and come back for it once
you own one, or skip it outright.

**Rising Chamber** (`d2/0,3,4`). THE RED AND BLUE BLOCKS (S205): every tide
change swaps which colour stands. From the hall: wells (LOW), a red row, a row
of sluice, a blue row, drains (MID), the plate at (7,1). The sluice row floods
at HIGH, so it allows one press, LOW to MID — which must drop the blue as it
fills the drains. So set the hall to LOW with the red down, walk in, press
once, wade to the plate. The north shutter lifts and **the mandatory Small Key
1** drops at (9,1); hop off the dais's west end and spend it on the west wall.
*"Each turn of the tide turns the red and the blue."*

**Cistern Cell** (`d2/0,3,3`), through that door. A chest at (2,1) holds
**Barnacle Skin** (`barnacleSkin`) — one free hit per room, and it cracks until
you leave the room. Another MID charm; if you already carved something for the
MID case you now have a choice to make until 6 Essences opens the second slot.

**Stair Coil** (`d2/0,2,4`). Locked — spend Small Key 1. The stairs at (2,2) go
up to floor 1.

### Upper floor: the Lens

**Upper Landing** (`d2/1,2,4`) → **Anemone Cell** (`d2/1,2,5`) for a fairy →
back and east to **The Eye Hall** (`d2/1,3,4`) → east again to **Sealed Cell**
(`d2/1,4,4`).

**The Eye Hall** loops: every door but the west one brings you back in. The
way on is the door no eye statue is looking at, and the eyes turn with every
tide, so watch them at two seas. South, then north, then east, and the east
door leads on; the west door starts it over.

The big chest at (2,1) is the **Brineglass Lens**. The pane of green glass in the
wall shows the room standing a hand deeper in water than it actually is — which
is exactly what the item does.

**How it works.** *Hold* the button and the room re-renders as a ghosted overlay
at the **next** tide level: terrain, platforms, currents, and the enemies that
only exist there. Release and it snaps back. It has no movement verb and that is
deliberate — **the Lens is never required to make a room passable**, only to make
it survivable first time.

**Glass Cell** (`d2/1,4,5`), south. Two `keese` in here are **phase-shifted**:
they are neither drawn nor hittable unless the Lens is up. Hold the Lens, kill
them, and take **Heart Piece 7** at (4,2). The plaque — *"Look through the glass to see what lives at the other tide. What you can see, your sword can hit."* — is the tutorial.

### The forks

**The First Fork** (`d2/1,4,3`). The teaching one.

The room **pins the tide to LOW and refuses the conch**. The only thing that
moves water in here is the coral sluice at the bottom of each alcove — and by
the time you can put a hand on one you have already taken a one-way ledge you
cannot climb back up. Read the shelf at (4,5), then commit.

At LOW **all three kinds of shaft draw the same tile**. That is the point. Hold
the Lens on the shelf and you see the room one level up:

- **West shaft** (x=1) is a **drain** — at MID it is wading depth. **This is the
  way on.**
- **East shaft** (x=8) is a **pit** — it is a hole at every level, forever.

Take the west ledge down to (1,5), hit the sluice at (2,6) to step the water up,
and wade up the shaft and out the top at (1,0). If you took the east side, the
stair at (7,4) puts you back down the spire with the walk to do again — being
wrong is a **cost**, not a lock.

**Reefguard Hall** (`d2/1,4,2`) — two screens wide, north of the fork.

> **Miniboss: Reefguard** (16 HP). A coral plate that has to lift to strike, and
> that is the whole fight. It closes on you and periodically winds up: the plate
> opens, three orbs come out, and it stays open for a while afterwards. **At HIGH
> tide it stays open far longer** (about 130 frames against 80), so **flood the
> room before you start**. Below half health it charges and fires rings of six
> instead. Kill it for **Small Key 2**.

**Bomb Vault** (`d2/1,5,3`), east of the fork. A big chest with **Bombs**. This
is the bomb *pouch* — from here on bombs refill from grass, pots, drops and the
shop, and, far more importantly, **the Sunken Marsh and the Cliffs of Kell are
now open**.

**Whelk Cell** (`d2/1,5,4`), south of the Bomb Vault. A `rupee20` at (3,3),
**Heart Piece 8** at (4,4), and another phased `keese` — Lens up.

**Spire Ascent** (`d2/1,3,2`) — the inner stair, one screen wide and two tall,
with a `jellyfish`, a `crab` and a `keese` spread up it. The **boss door** is in
this room, and so is the last locked door. Spend Small Key 2 to go west.

**The Turning Pool** (`d2/1,2,3`, the Drowned Cell until S205). Red blocks at
the way in (over the well column, LOW) and the way out (over the drains, MID);
the pool between allows one press, which flips the red. The Anchor holds the
water and not the blocks: bite the floor just east of the wells (11,6) at LOW,
then sound on round to MID with the red down, and walk through. An `urchin`
and a `rupee20`.

**The Sounding Fork** (`d2/1,2,2`). The same primitive with a third answer, and
it is the one the first fork could not teach: a shaft that fills **over your
head**. Three throats, at x=1, x=4 and x=7. The shelf is at (4,6); the marks
read *"One you can wade. One stays a pit. One is over your head."*

Hold the Lens. One level up:

- **West throat** (x=1) is a **drain** — wading depth. **Take this one.**
- **Middle throat** (x=4) is a **pit** — it waits, and it will keep waiting.
- **East throat** (x=7) is a **sump** — it fills over your head. That is the one
  that keeps you.

Down the west ledge to (1,4), sluice at (2,3), up and out at (1,0).

**Bosskey Cell** (`d2/1,2,1`). A chest with the **Boss Key**, and a `jellyfish`.
Back to Spire Ascent, open the boss door.

### Boss: Anemos, the Crowned Column

**30 HP. Arena `d2/1,3,1`. The conch works in here.**

Rooted to the spire floor, so this is a fight about position rather than
pursuit. It fills the room with shots and lashes anything that stands next to
it.

**Flood the spire.** Anemos has to **unfurl to feed**, and it feeds on what the
water brings. Its open window is **40 frames at LOW, 80 at MID and 160 at HIGH**
— four times as long with the water up. **Fight it at HIGH tide.** The feed
cycle runs every 250 frames regardless, so at HIGH you are getting roughly two
and a half seconds of open target every four seconds.

- **Phase 1 (above 62%).** It sways on its stalk and puffs rings of six
  spore-bubbles. Walk the gaps in the ring — they are evenly spaced and slow.
  Stand within about 44 pixels and it **lashes**: a wind-up, then five fast
  spines. Do not linger in melee outside a feed window.
- **Phase 2 (62–32%).** Adds a **rotating sweep** — three coral orbs fired every
  26 frames, each volley rotated slightly from the last, so the pattern sweeps
  the room like a lighthouse. Walk *with* the rotation rather than across it.
  Lash range widens.
- **Phase 3 (below 32%).** Aimed five-shot volleys between wider ten-shot rings,
  and it feeds constantly, which means it is open constantly. Two `jellyfish`
  are summoned at phase 2 and two `urchin` at phase 3; clear them or they will
  clip you while you are dodging rings.

Heart Container, then **Essence II — the Coral Bell**. Nereth notices you for
the first time. **Two Essences also cuts your LOW charm case**, so go and slot
something in it.

## 7. Interlude: bombs open two regions

Bombs are the key to two doors and both matter.

**The Sunken Marsh** has exactly two entrances and both are sealed by cracked
cliff:

- **Bog Causeway** (`overworld/0,2,7`) — walk west from West Bluff. The causeway
  itself only wades at LOW, as the sign says. Bomb the cracked cliff.
- **Bog Stair** (`overworld/0,1,6`) — the back door, down from the Cliffs. Also
  bombed.

Sealing only one would have gated nothing, since both reach the same screens.

**The Cliffs of Kell** are behind **The Deep Cut** (`overworld/0,3,4`), a
rockfall with one already-split boulder in it. Bomb it. That single boulder is
the only way into the Cliffs, and therefore the only way to everything north of
them — the Salt Pans and the Abyssal approach included.

The Deep Cut also has a raft on it at (3,3) and a sign explaining the three ways
across the water: *"Swim it, blow the raft across, or grow a bridge!"* All three work,
once you own the things.

**Then the Peat Key.** With two Essences, talk to the old man who wanders the
village square (`overworld/0,4,7`). He turned the Sanctum's key himself when the
bog took it, and gives it to you now (`peatKey`).

Now head into the Marsh. From Tidewatch: west to West Bluff (`overworld/0,3,7`),
west to Bog Causeway (`0,2,7`), west to Sanctum Path (`0,1,7`) — a `rupee20` in
the open at (2,2) — and south to **Sanctum Mouth** (`overworld/0,1,8`). Dungeon
3's door is at tile (4,1): lean into its keyhole holding the Peat Key.

One screen further south is **Witch's Hollow** (`overworld/0,1,9`), with
**Yarrow**, the Chain's ninth link, and a buried Heart Piece you cannot reach
yet.

## 8. Dungeon 3: Bogwater Sanctum

**Entrance:** `overworld/0,1,8`, tile (4,1).
**Item:** Kelp-Soled Cleats (`cleats`).
**Small Keys:** 4. **Boss:** `gloomtide`, in `d3/1,3,1`.
**Tide theme:** surface route versus seafloor route — and since S181, a bog
that is a sieve over a cellar.

The Grotto held the water still; the Spire made you bet on it. The Sanctum
floods and **stays** flooded. What you choose here is not a tide level but which
**layer** of the water you travel in.

**Two floors.** The Bog (floor 1, every room below unless it says otherwise) sits
over **the Undercroft** (floor 0). Some of the Bog's pools are **shafts**: at
LOW an open hole (the Poison Moth's Lair's own), at MID and HIGH deep water.
Step into an open hole and you fall to **the same spot of the room directly
below** — unless what is below is a pit, which makes the hole a pit. A
**cracked floor** gives way if you **stand** on it (walking across is safe) and
becomes a shaft for good.

### Before the Cleats

**Sanctum Mouth** (`d3/1,3,7`). *"You can swim on top of the water, or walk along the bottom."*

**Drowned Nave** (`d3/1,3,6`). A `keese` and a `crab`; clear them for a
fairy. The pool in the middle is a shaft — fight at MID if you would rather not
fall in. At LOW it is **the first hole**: drop in and you land in the
**Undercroft Landing** (`d3/0,3,6`), whose stair comes back up onto the fenced
dais in the Nave's north-west corner (left by its ledge).

**Bell Cell** (`d3/1,4,6`), east. A chest at (4,2) with **Wrecker's Eye**
(`wreckersEye`) — chests and buried secrets glimmer through the terrain — and a
**blank** at (6,4). Wrecker's Eye is a **LOW** charm, and the LOW case opened on
the essence you carried out of the Spire, so this is the first thing you can put
in it. Slot it and leave it there; it makes every buried cache in the back half
of the game visible.

**Bog Hub** (`d3/1,3,5`) → **Map Cell** (`d3/1,2,5`) west for the **Dungeon
Map**.

**The four holes.** The Hub's four shafts are the roofs of **the Three Pens**
(`d3/0,3,5`) below: three raised pens and a pit. From the Pens' corridor (in by
the Landing) you can see **Small Key 1** in the **south-east** pen — so at LOW,
step into the Hub's **south-east** hole. The pens are left by their ledges into
the corridor; the south-west hole is over the pit. Back up by the Landing's
stair, and the key opens the **Hub's east door**.

**Sluice Cell** (`d3/1,4,5`). **Two seas at once.** The shaft in the middle of
the pool lands in the **Drain Weir** (`d3/0,4,5`) below, in its drain — a dry
pit at LOW (no landing), wading at MID, over your head at HIGH. But at MID the
shaft is flooded shut. Bite the **Anchor** beside the shaft at LOW (it holds
the 5x5 around it at LOW), sound the conch to **MID**, and walk in: the held
patch keeps the hole open while the cellar fills. The Anchor stays where it bit
when you leave the room — recall it from anywhere. **Small Key 2** is on the
Drain Weir's dry floor (chest at 12,8), and taking it opens the shutter west
into the Pens.

**The Weir** (`d3/1,3,4`). Locked north door; spend Small Key 2.

**Silt Cell** (`d3/1,2,4`), west. A **crack** in the alcove at (2,2): stand on
it and it gives way into **the Root Cellar** (`d3/0,2,4`) — the
**Chartstone** — and the **Silt Stair** (`d3/0,2,5`) south of it goes up onto the
Map Cell's dais.

**Reed Cell** (`d3/1,4,4`), east. Clear the `jellyfish` and the `crab` and
**Heart Piece 9** rises out of the reeds at (4,6).

**The Cistern Floor** (`d3/1,3,3`). The item room, and the chest stands on the
only dry island in it — the first thing the Cleats are used for is getting off
the rock you opened them on. The big chest holds the **Kelp-Soled Cleats**.

**How they work.** Two modes on one button:

- **Swim** — surface movement over deep water. Fast, and exposed to everything
  that swims.
- **Sink** — press again and you walk on the **floor beneath** the water. Slow,
  no hop, **no sword**, immune to knockback and immune to currents, and you can
  carry heavy things down there. You run on a fixed amount of **breath**.

### The torrent

Three rooms are built on one tile. Written along a row from the shelf you arrive
on:

```
 .  T T T T T T T T  .
 ^   the channel, running back the way you came   the way on
stand
```

A **torrent** is deep at every tide level and pushes harder than you can swim.
Not slightly harder — the arithmetic is the wrong side of zero, so on the
surface you make **no headway at all** and get carried back to the shelf you
left. A torrent is not a tide tile, so no setting of the conch touches it.

On the floor, nothing pushes you. A tile's current is only applied while you are
in deep water and **not** underwater, and weighted soles are exactly what the
Cleats are. **Sink and walk.**

**The Undertow** (`d3/1,2,3`). West of the item room. Enter at (9,3), sink, walk
the floor west to (0,3). Bare on purpose — there is nowhere to stand in a
torrent room, which is the point.

**Sunken Vestry** (`d3/1,1,3`). Four torches that burn out (about seven
seconds each), and the sea puts out any torch it reaches. Two are in the
closet in the north-west corner, behind a brick plug the sea covers at HIGH;
two stand in the sluice pool below it, dry only at LOW. Sound HIGH, swim over
the plug to (2,2), face up and set the Kilnshell down between the closet's
torches (leave it there: it keeps them lit). Swim out, sound LOW, stand at
(2,7) in the dry pool facing down and press the Kilnshell twice (the first
press takes it back from the closet, the second sets it between the pool's
torches). With all four burning the key drops down the hole at (7,5).
Walk into the hole at LOW to follow it.

**Vestry Crypt** (`d3/0,1,3`), under the Vestry. You land on **Small Key 3**.
A keese and a crab. The stair at (13,1) goes back up into the Vestry's
walled alcove; hop off its ledge.

**Silt Vault** (`d3/1,1,4`), south of the Vestry, optional. A torch in the
sluice pool (dry only at LOW) and one on an island in the drains (holes at
LOW, over your head at HIGH: wade out at MID). The conch alone never has both
burning. At LOW light the pool torch, throw the Anchor into the pool's corner
(it keeps the pool LOW), sound MID, wade to the island and light it. The
chest at (5,8) rises: 100 Rupees.

**Bogmaw Hall** (`d3/1,2,2`), north. No lock on this one.

> **Miniboss: Bogmaw** (15 HP). A mouth in the floor. It **submerges and
> resurfaces beside you**, chasing while it is up and spitting three ink shots
> on a timer. **It rides the sanctum's current, which only runs at MID** — at
> MID it chases at 0.85, off MID at 0.5. **Take the tide off MID** and it
> wallows. Below half health it stops hiding entirely and fires six-shot rings;
> that is the phase to burn it down in, since it is permanently on the surface.

**Drain Gallery** (`d3/1,1,2`), west of Bogmaw Hall. The chest at (7,3) with the
**Boss Key** is on the side you arrive on — take it before you do anything else.
The room's **locked door at (5,4)** is the one that separates the chest's half
from the western half and the way back down to the Sunken Vestry; spend **Small
Key 3** on it, or walk back the way you came.

**Vestry Roof** (`d3/1,2,1`), north of Bogmaw Hall. **Heart Piece 10** at (4,4).

### The east wing

Back to The Cistern Floor and east.

**The Bogwater Drain** (`d3/1,4,3`). Torrent room 2, and **the current runs the
other way** — a player who learned "swim east" in the Undertow learns nothing
here. Enter at (0,3), sink, walk east to (9,3). There is an alcove under the
channel that only opens off the **seafloor**; the surface route never sees it,
and there is a fairy in it at (4,6). Nothing in it is required. That is the
trade the whole dungeon is about: the slow layer is the one that finds things.

**Eel Hall** (`d3/1,5,3`) — an `urchin` and a `crab`, and a **locked door at
(4,2)** across the middle of the room. Behind it is the north exit, and the north
exit is the Kelp Locks. You need the fourth key first, and it is one room south.

**Eel Vault** (`d3/1,5,4`), south. A `barnacle` at (4,4) and a `keese`. Clear
them for **Small Key 4**, then go back up to Eel Hall and spend it.

**The Kelp Locks** (`d3/1,4,2`). Two screens wide, and the only room in the
dungeon where your breath is not decorative: **eighteen tiles of seafloor in one
dive**, with no shelf in the middle to surface on. Enter at (14,7), sink
immediately, and walk west to (0,3) without stopping. If you have carved the
**Gillcarve** charm (`gillcarve`, HIGH case, unlimited seafloor breath) this room
is free — but you cannot have it yet; it is in Dungeon 5. Go straight across.

**The Lock Gallery** (`d3/1,3,2`), at the western end of the Kelp Locks. No lock
on this one despite the name — the boss door is here, and the Boss Key is
already in your pocket.

### Boss: Gloomtide, the Bogwater Maw

**36 HP. Arena `d3/1,3,1`. The conch works in here — and this fight is a tug of
war over it.**

A dripping mass with two lantern eyes that sinks into the bog to close distance
and comes up somewhere behind you.

**Take the tide off MID and keep it there.** The sanctum's current only runs at
MID; riding it makes Gloomtide **1.7× its speed** and drags it along toward you.
Off MID it is a sack of water at **0.65×**. From phase 2 onward it **keeps
shoving the tide back to MID** on a timer — every 420 frames in phase 2, every
360 in phase 3 — and you have to keep sounding the conch back off it. That is
the fight.

- **Phase 1 (above 62%).** It wallows toward you and spits three-shot spreads of
  bog water after a wind-up. Straightforward. Do your damage here.
- **Phase 2 (62–32%).** It **submerges**, down for about 70 frames, up for 130,
  and **sheds a `gel` most times it surfaces**. While up it chases and fires
  five-shot spreads. Watch for the surfacing tell and be somewhere else. Clear
  the gels — they are cheap and they add up.
- **Phase 3 (below 32%).** It stops hiding. Faster, heavier, and it throws
  **eight-way ink rings**. Two `zol` are summoned at the phase change. Keep the
  tide off MID, keep circling, and hit it between rings.

Heart Container, then **Essence III — the Bog Bell**. The marsh drains a little,
and stays put.

## 9. The Cliffs of Kell

**First, the Cistern Key.** With three Essences, talk to the Salter standing on
**Village Shore** (`overworld/0,4,8`). The Salters barred the Cistern's gate when
the sea got into their water, and she gives you its key (`cisternKey`).

From Tidewatch: east to Village East (`overworld/0,5,7`), north to The Wading
(`0,5,6`), west to South Wood (`0,4,6`), north through Bog Trees (`0,4,5`) and
Shrine Path (`0,4,4`) to **The Deep Cut** (`overworld/0,3,4`) — the bombed
rockfall. Then north to Cliff Face (`0,3,3`) and west to **Kell Ledges**
(`overworld/0,2,3`), where **Heart Piece 11** is sitting in the open at (6,2).
West again is **Cistern Mouth** (`overworld/0,1,3`); Dungeon 4's door is at tile
(4,1): lean into its keyhole holding the Cistern Key.

Alternatively from the Deep Cut go west to Kell Basin (`0,2,4`) and north to Kell
Ledges — same place, and the Basin is full of `tektite` which hop across water
and are worth the practice.

The Cliffs are a high stone shelf over deep water. The sign on Upper Kell
(`overworld/0,2,2`) tells you the rule the whole region runs on: *"At HIGH tide the low walls go under. Swim over them!"* The iron seal above that screen
is the Keep's, and nothing you carry opens it.

**Marsh Stair** (`overworld/0,1,5`), south of the cliffs, is a run of four
boulders. Those are **Dredge Line** work — the Line drags them clear one at a
time. They hold the Marsh's two northern screens and nothing on the critical
path, so leave them for the endgame.

## 10. Dungeon 4: Cliffside Cistern

**Entrance:** `overworld/0,1,3`, tile (4,1).
**Item:** Squall Bellows (`bellows`).
**Small Keys:** 3 — but only two are dropped by puzzles; the third comes out of
a wheel. **Boss:** `wyverna`, in `d4/0,3,1`.
**Tide theme:** the sea in two states at the same instant.

The whole dungeon after the Bellows is one sentence built five different ways:

> **A drowned wheel does not turn, and the only thing that takes the water off
> one is the gust that turns it.**

You own the Cleats now, so deep water is a road. Every wheel in here therefore
sits behind a trench of **pit**, which neither Cleat mode crosses.

### Before the Bellows

**Cistern Head** (`d4/0,3,7`). *"Everything here was worked from the far bank. Nothing is meant to be reached by hand."*

**Rainwater Landing** (`d4/0,3,6`) → **Overflow Sluice** (`d4/0,2,6`) west for
the **Dungeon Map** → **Cracked Basin** (`d4/0,4,6`) east: a `stalfos`, a
`tektite` and a `keese`. Stalfos are skittish and hop away from your sword —
corner them or wait for the hop and meet them where they land. Clear the room for
**Small Key 1**.

**The Weir** (`d4/0,3,5`). The sump band, taught before it is ever load-bearing:
at LOW those four squares have **no floor at all**, and at MID they are over your
head. Locked door at (4,2); spend Small Key 1.

**The Penstock** (`d4/0,1,6`), optional — west of Overflow Sluice, through a gap
in its west wall at row 5. *"The cell waits on the wheel. What it lets out, the
water must catch!"* A glassy **ice block** is shut in a stone cell in the
south-east, and the cell's door is opened by a drowned **wheel** in the
north-west corner. At **MID** swim up the dark column beside it to the stand at
(5,1), face the wheel and hold the Bellows: the cone takes a level off its water,
the wheel turns and the cell opens. Now the block. At **LOW** push it west out of
the cell; it slides along the south wall until the first shallow well catches it
(at 8,8). Sound the conch to **MID** — the wells are deep now and the block floats
on them — stand south of it and push north: it slides up the column, floats over
the row of sump pits and stops on the plate at the top. LOW and then MID, in that
order; neither alone does it. Pays two `rupee20` drops. No key, no heart piece.

**Drowned Stair** (`d4/0,2,5`), west — a chest with the **Chartstone**.

**Rung Gallery** (`d4/0,4,5`), east — **Heart Piece 12** at (3,3), inside a
drown-wall box with one square of floor in it. The walls are stone at LOW and MID
and deep at HIGH: **sound the conch to HIGH and swim in over them**.

**Cliffside Cell** (`d4/0,5,5`), east again. A chest at (4,2) with **Bosun's
Whistle** (`bosunsWhistle`) — the conch sounds faster. A MID charm, and in a
dungeon that will have you sounding the conch between every wheel and every
shelf, it is worth wearing for the rest of the game.

**The Cistern Floor** (`d4/0,4,4`). Two screens wide. Switches at (3,1) and
(16,6), one block at (4,1). Push the block onto the near switch and **stand on
the far one yourself** — where a room has fewer blocks than switches, you are the
second weight. **Small Key 2**.

**Barnacle Cell** (`d4/0,3,4`) → **Winch Room** (`d4/0,2,4`). *"The wheels are where no hand can reach. Bring wind!"* Locked door at (2,3); spend Small Key 2.

**Bellows Vault** (`d4/0,1,4`). The big chest holds the **Squall Bellows**.

**How they work.** *Hold* the button to blow. Three things happen at once and
only while the button is down:

- A directional gust that **pushes light enemies** — into pits, into hazards.
- It **spins wheels**.
- **The water inside the cone falls one level** below the rest of the room.

And you cannot move while you pump. That is the design: the cone is a thing you
open for something *else*, because the moment you walk into it, it closes. The
gust does not blow through stone, which is what lets a wheel sit in an alcove
with one mouth.

### The six sills

Every sill in the Cistern is one of two shapes, and each one is a place to stand
plus a wheel to blow at. The declared solution for each is exact.

**Sill 1 — Squall Loft** (`d4/0,1,3`). Wheel at (1,1). **Stand at (4,1), face
left, at MID tide.** Opens the door at (8,3).

**Sill 2 — The Drowned Sill** (`d4/0,2,3`). Wheel at (8,6). **Stand at (5,6),
face right, at HIGH tide.** Opens the door at (4,1).

**Sill 3 — Cistern Gauge** (`d4/0,2,2`). Wheel at (1,3). **Stand at (4,3), face
left, at MID tide.** This one pays out **Small Key 3** rather than a door. *Pick
the key up before you leave the room* — it is released by the wheel and the wheel
has already done its work.

**Sill 4 — The Long Race** (`d4/0,4,3`). Wheel at (2,1). **Stand at (2,4), face
up, at HIGH tide.** Opens the grating at (8,6). There is a `darknut` in this room
— armoured, and only vulnerable from behind.

**Sills 5 and 6 — The Crossed Sluices** (`d4/0,4,2`). One of each shape, in one
room, with the **Boss Key** behind both. West wheel at (1,1): **stand at (1,4),
face up, at MID**. East wheel at (8,1): **stand at (8,4), face up, at HIGH**. You
cannot hold two seas, so work one side, walk out of the alcove, sound the conch,
and work the other. The east wheel gives the **Boss Key**.

Why those tide levels, if you want to understand rather than follow:

- **The sump shelf, worked at MID.** The shelf is cut off by sump — an open pit
  at LOW that nothing crosses, deep water at MID and above that the Cleats cross.
  The wheel stands on a well: shallow at LOW, drowned at MID and HIGH. So the
  shelf is standable only from MID up and the cone frees the wheel only from MID
  down. They meet at MID and nowhere else.
- **The drown-wall shelf, worked at HIGH.** The shelf is ringed by drown-wall —
  stone at LOW and MID, deep at HIGH. The wheel stands on sluice: dry at LOW,
  wading at MID, drowned at HIGH. The shelf is reachable only at HIGH and the
  wheel is smothered only at HIGH, and one level of cone is exactly the
  difference.

### The rest of the wing

**West Overlook** (`d4/0,2,1`), north of Cistern Gauge — a fairy.

**Winding Stair** (`d4/0,3,3`) → **The Long Race** (`d4/0,4,3`) → **Ironknight
Gallery** (`d4/0,5,3`), two screens wide.

> **Miniboss: Ironknight** (18 HP). A darknut with a cistern's worth of armour.
> The shield holds against everything until **a charge ends in a wall**, and then
> it is wide open for about 90 frames. Bait the charge — it has a 20-frame tell —
> and step aside so it eats the wall. Below half health it charges harder and
> faster and adds three-spear throws.
>
> **Flood the cistern and all that plate seizes.** At HIGH tide the Ironknight is
> **permanently open**, bubbles coming off the joints. That is by far the easier
> fight; the charge-into-wall route is what you use if the water is somewhere
> else and you do not want to spend the conch.
>
> Killing it grinds open the door at (4,1).

**Cliff Walk** (`d4/0,5,2`). Four pits and three `keese` over them — the one room
in the dungeon where the Bellows are a weapon. Blow the keese into the pits;
nothing here is required. Locked door at (1,6); spend Small Key 3.

Through The Crossed Sluices for the Boss Key, then **East Overlook**
(`d4/0,4,1`): a `rupee20` at (4,2), a `stalfos`, and **Heart Piece 13** at (2,6).

**Cistern Gate** (`d4/0,3,2`) holds the boss door.

### Boss: Wyverna, the Sea Wyvern

**44 HP. Arena `d4/0,3,1`. The conch works in here — and she will fight you for
it.**

A winged serpent who owns the air while the cistern is full.

**Drain the cistern.** The water level sets her altitude, her speed and how much
of her you can reach:

| Tide | Altitude | Speed | Weak point |
|---|---|---|---|
| LOW | on the floor | 0.5 | **permanently open** |
| MID | low | 0.95 | open in bursts |
| HIGH | ceiling | 1.35 | closed except during dives |

At LOW she is beached, slow, kicking up dust and **open the whole time**. She
knows it, and **from phase 2 she refloods the cistern on a timer** — every 400
frames in phase 2, every 320 in phase 3. So the fight is about **spending the
conch faster than she does**: sound it back to LOW every time she takes it to
HIGH, and hit her while she is on the floor.

- **Phase 1 (above 62%).** She wheels around the ceiling on a diagonal bounce and
  **stoops** at you every 170 frames. The stoop has a 24-frame hang-and-flash
  tell, then a straight-line dive — and **she is open for the whole dive**. Even
  at HIGH tide, the dive is a window. Sidestep and swing as she passes.
- **Phase 2 (62–32%).** Adds a **breath**: a 20-frame wind-up, then three beams
  raked across the room. Dives come faster. The flood timer starts.
- **Phase 3 (below 32%).** Dives every 100 frames in a rhythm, plus an
  **eight-beam ring** every 200 frames to punish standing still. Two `keese` are
  summoned. Keep moving, keep the water down.

Heart Container, then **Essence IV — the Cliff Bell**. Half the Bell. Nereth
invites you to the Keep, which is not the compliment it sounds like.

**Four Essences also cuts your HIGH charm case**, and — more usefully right now —
**opens the Noble Sword**. Go back to `cave1/0,0,0` under West Bluff and open the
big chest at (7,2). Double the sword you have been using since the intro.

## 11. The Drowned Wood

**First, the Moss Key.** With four Essences, talk to the digger in the village
square (`overworld/0,4,7`). He finally digs where he has been itching to, and
turns up a key grown over with moss (`mossKey`). You can walk the Drowned Wood
without it; you cannot open the Shrine.

From Tidewatch: east to Village East (`overworld/0,5,7`), north to The Wading
(`overworld/0,5,6`) — its sign points north to the Shrine, and the way north
is swum at MID, not walked at LOW — then north to **Wood Heart** (`overworld/0,5,5`) and north
again to **Shrine Mouth** (`overworld/0,5,4`). Dungeon 5's door is at tile (4,1):
lean into its keyhole holding the Moss Key.

On the way and around it:

- **Wood Heart** (`overworld/0,5,5`) holds **Wick**, the Chain's eighth link.
  Give him the Slackwater Pearl for the **Bogwood Cup**.
- **Log Drift** (`overworld/0,9,4`), east of Shrine Mouth via Wood Foot
  (`0,6,6`) and Sunken Glade (`0,6,5`): **Heart Piece 14** in the open at (2,5),
  with an `anglerfry` in the water beside it. Anglerfry hang in deep water and
  lunge; take this at LOW when the water is not theirs.
- **Wood Foot** (`overworld/0,9,6`) has a `rupee20` in the open at (6,4).
- **The Gyre** (`overworld/0,10,3`) is a ring current — *"Swimmers get carried round. Walk through instead!"* Sink or wait for LOW.

## 12. Dungeon 5: Drowned Wood Shrine

**Entrance:** `overworld/0,5,4`, tile (4,1).
**Item:** Reefseed (`reefseed`).
**Small Keys:** 3. **Boss:** `rootmaw`, in `d5/0,3,1`.
**Tide theme:** the sea in two states **in order**, and the order cannot be
reversed.

Everything after the Reefseed is one sentence built five different ways:

> **You cannot plant a stake from the water, and a stake is only ground at LOW.**

### Before the Reefseed

**Shrine Mouth** (`d5/0,3,7`). *"Plant your seeds, then stand on what grows."*

**Rootwater Landing** (`d5/0,3,6`) → **Silt Gallery** (`d5/0,2,6`) west for the
**Dungeon Map** → **Bracken Cell** (`d5/0,4,6`) east: a `stalfos`, a `tektite`
and a `keese`; clear them for **Small Key 1**.

**The Standing Grove** (`d5/0,3,5`). *"At HIGH tide the trees here vanish underwater. Everything in this shrine starts from that."* Locked; spend Small Key 1.

**Chartstone Nave** (`d5/0,2,5`), west — a chest with the **Chartstone**.

**Drowned Cloister** (`d5/0,1,5`), west again — **Heart Piece 15** in the open at
(3,3).

**Thicket Cell** (`d5/0,4,5`), east. A chest at (4,2) with **Gillcarve**
(`gillcarve`) — **your breath never runs out on the seafloor**. This is a HIGH
charm and your HIGH case opened on the fourth Essence. If you came here after
Dungeon 4, slot it now; it retroactively trivialises the Kelp Locks and makes
every dredging room in Dungeon 6 comfortable.

**Bower Cell** (`d5/0,5,5`), east again — a `rupee20` at (7,2) and **Heart Piece
16** at (5,1).

**Coppice Cell** (`d5/0,5,4`) → **Sunken Bracken** (`d5/0,4,4`), the mirror
statue (S208): every push of the block at (9,7) moves the statue at (5,2) one
square the other way, and it will not step into water. At LOW push the block
right three, left seven (the statue crosses the dry gutters to its plate at
(12,2)); at MID push it back right and down onto (11,8). **Small Key 2**.

**Rootbound Hall** (`d5/0,3,4`) → **Warden's Sill** (`d5/0,2,4`). *"Past this door, you'll have to grow your own floor."* Locked; spend Small Key 2.

**Reefseed Vault** (`d5/0,1,4`). The big chest holds the **Reefseed**.

**How it works.** Throw it; a coral pillar grows where it lands after about two
seconds. What it *becomes* depends on the tide **when it finishes growing**, not
when you threw it:

| Tide at the pillar | What it is |
|---|---|
| LOW | A climbable block — a step |
| MID | A wall — solid, and it blocks line of fire |
| HIGH | Submerged — swim over it |

Three hard rules that are the whole geometry of the dungeon:

1. **A seed carries exactly two tiles.** Range means something.
2. **You cannot throw one while in deep water or on the seafloor.** A stake is
   driven, not dropped. So the first thing you build in any Shrine room is
   somewhere to stand.
3. **A pillar can only go where you could already stand or already swim.** It
   refuses solid, pit and void at every level. The item cannot open a path; it
   can only put ground where there was sea.

Seeds are a counted consumable and refill from grass, pots and drops. The
**Quartermaster's Mark** charm (`quartermaster`, MID) carries two more.

### The five stake groves

Each grove is the same fixture: a perch ringed by drowned boles on the sides it
must not be reachable from, a dry islet with a push block on it, a crossing
stake, and a plate the block has to end on. **A drowned bole stands at LOW and
MID and is open water at HIGH** — a seed thrown at one stops dead at its foot,
and at HIGH the same throw sails over it. That is why every perch is planted at
HIGH and everything thrown *from* the perch is thrown after the sea has gone back
down. Neither half can be bought at the other's sea.

The declared solution for each grove is exact. In each case: stand where it says,
sound the conch to the sea it says, face the direction it says, and throw.

**Grove 1 — The First Stake** (`d5/0,1,3`). Enter at (4,7). **Stand at (4,4),
face right, at HIGH tide**, and throw. The stake lands at (6,4). Drop to LOW and
the pillar is ground; the snarl at (7,4) is cut from (6,4).

**The Bole Walk** (`d5/0,2,3`), the tide floor (S208): every red or blue tile the
rising sea covers changes colour, except under a block. At LOW push the blocks
onto the two blue tiles (7,6) and (9,7), then sound the conch to MID: all blue,
and the north shutter (7,3) opens.

**The Sunken Nave** (`d5/0,2,2`), two mirror statues (S208): push the block at
(12,7) left four at LOW, then three more at MID — the bottom statue holds on
(8,4) beside the water, the top one goes on to (11,2), the block ends on (5,7).
The west shutter (2,7) opens on the cell: the chest at (1,8), opened from
(1,7), holds **Small Key 3**.

**Silt Cell** (`d5/0,1,2`), west of the Nave — a `rupee20`.

**Grove Crossing** (`d5/0,3,3`). Locked; spend Small Key 3.

**Grove 4 — The Long Ford** (`d5/0,4,3`). Enter at (1,5). **Stand in the nook
at (8,5), face left**: the stake grows at (6,5), against the wall. At MID throw
again from the nook: it stops on the first stake and grows at (7,5). At LOW
stand on (7,5) and cut the snarl at (7,6).

**Thornvine** (`d5/0,5,3`), east.

> **Miniboss: Thornvine** (16 HP). Rooted, and it fills the room with thorns. It
> orbits a fixed point and fires six-shot rings at a random rotation. Below half
> health it orbits wider and faster and adds a three-spear aimed volley to each
> ring.
>
> **Drop the water and the vine wilts.** At LOW tide its ring timer stretches
> from 130 frames to 190 (and from 100 to 150 in phase 2) — a third longer
> between every volley. Fight it at LOW. Killing it makes the thorns let go of
> the north arch.

**Grove 5 — The Shrine Ford** (`d5/0,4,2`). Two screens wide, and the only grove
that needs **two stakes at two different seas** — the shrine board says so:
*"Too far for one throw. Build out to it!"*

1. Enter at (14,7). **Stand at (15,4), face left, at HIGH tide.** Stake lands at
   (13,4).
2. Sound the conch to **LOW** so that pillar becomes ground, walk onto it, and
   from **(13,4), facing left, at LOW**, throw the second stake. It lands at
   (11,4).
3. The snarl at (10,4) is cut from (11,4).

The **Boss Key** is in a chest at (4,3) in the western screen.

**Rootmaw Arch** (`d5/0,3,2`) holds the boss door.

### Boss: Rootmaw, the Drowned Wood

**52 HP. Arena `d5/0,3,1`. The conch works in here.**

A flooded tree whose trunk splits open into a mouth. Its roots are in the water.

**Drain the shrine and keep it drained.**

| Tide | What Rootmaw does |
|---|---|
| HIGH | Bark **shut** — untouchable — and it **heals 1 HP every 110 frames** |
| MID | Breathes open for about 80 frames every 220 |
| LOW | Roots bare and soft: **the mouth cannot close** |

The heal is capped so it can never win a stalemate outright, but it can undo a
great deal of work, and **from phase 2 it drinks — forcing the tide back to HIGH
every 380 frames, and every 300 in phase 3**. Same tug of war as Wyverna, higher
stakes.

- **Phase 1 (above 62%).** Rooted. A 20-frame wind-up, then four wooden spears
  fired outward on a slow cycle. Get in, hit the open mouth, get out.
- **Phase 2 (62–32%).** **Seed clusters**: a five-shot spread *and* a slow
  eight-shot ring on the same wind-up, which means the fast shots arrive while
  you are still walking out of the slow ones. Saplings (`zol`) come up around it,
  capped at three. Two `zol` are summoned at the phase change.
- **Phase 3 (below 32%).** It **tears itself out of the floor and walks**, mouth
  open, still spitting — seven spears in a wide spread every 105 frames. It is
  slow (0.38) so you can outpace it, but the arena is not large. Keep the water
  down; the mouth cannot shut while the roots are bare, so every frame at LOW is
  a frame you can hit it.

Heart Container, then **Essence V — the Drowned Bell**. Farore tells you to go
and see the Maku Tree. Do the Chain first — it is one screen out of your way and
the Rod is what makes the rest of the map exist.

## 13. Interlude: the Coastwise Chain, end to end

**What it is.** A trading game. The sea keeps taking things off one person on
this coast and leaving them with somebody else, and eleven people are each
holding something that belongs to the next one along. You carry one thing at a
time from person to person, all the way round the coast, and the last trade
gets you the **Resonance Rod** from the Maku Tree.

**The one rule.** Only the *next* person in line will trade. Everybody else
just says their usual line, even if you are holding the thing they will want
later — so if someone is not interested, you have simply not reached them yet.
Press START and look at the **Quest screen** to see what you are carrying now.

**What you need.** Bombs (for the Marsh, where trade 9 is), which you have from
Dungeon 2 on, and **one Essence** for the last trade. Nothing else.

**The walk, in order** (the village square is the middle of the map; the
village's shore is the screen directly south of it):

1. **Ossa, the net-mender** — in her cottage on the village shore (the door on
   the screen south of the square). Talk to her to start: she gives you a
   **Cracked Float**.
2. **Pell**, a small boy — on the same shore screen, just outside, near the top.
   Float for a **Crab Claw**.
3. **Hulla**, a Salter in a hood — one screen east, among the driftwood on
   Driftwood Strand. Claw for a **Salt Brick**.
4. **Mirren**, a fisher — one screen north of that, by the tide pool in front of
   the shop. Brick for a **Smoked Eel**.
5. **Dov**, the man from the wreck — the long walk: east along the south coast
   three screens to the Grotto Mouth, then south to Wrecked Hull. He stands by
   the wreck's posts. Eel for a **Sounding Lead**.
6. **Sennit**, in a blue hood — north again and one screen east, on Sandpiper
   Row. Lead for a **Ringing Whelk**.
7. **Corriwig**, a diver of the reef people — three screens north up the east
   coast, in Coral Hollow. Whelk for a **Slackwater Pearl**.
8. **Wick**, a Kelper in a blue hood — back west into the Drowned Wood: from the
   village, east to Village East, north through The Wading to Wood Heart. Pearl
   for a **Bogwood Cup**.
9. **Yarrow, the bog witch** — far south-west, in Witch's Hollow in the Marsh
   (bomb your way in). Cup for a **Jar of Brine-Jelly**.
10. **Teel**, a fisher — on the Fishing Stones, the screen south of the village
    shore. Jar for a **Cold Kettle**.
11. **Ossa again** — back in her cottage. Kettle (it is hers!) for the old Tide
    Bell's **Bell-Rope**.
12. **The Maku Tree** — in her hollow at the top of the village square. With at
    least one Essence, the Bell-Rope becomes the **Resonance Rod**.

For the exact screens and tiles, the same twelve in a table:

| # | Who | Where | Takes | Gives |
|---|---|---|---|---|
| 1 | Ossa, the net-mender | `houseNets/0,0,0` (off `overworld/0,4,8`) | — | Cracked Float |
| 2 | Pell | `overworld/0,4,8` (3,2) | Cracked Float | Crab Claw |
| 3 | Hulla, a Salter | `overworld/0,5,8` (6,3) | Crab Claw | Salt Brick |
| 4 | Mirren, a fisher | `overworld/0,5,7` (6,3) | Salt Brick | Smoked Eel |
| 5 | Dov, off the wreck | `overworld/0,11,9` (2,2) | Smoked Eel | Sounding Lead |
| 6 | Sennit | `overworld/0,12,8` (4,6) | Sounding Lead | Ringing Whelk |
| 7 | Corriwig, a diver | `overworld/0,12,5` (4,3) | Ringing Whelk | Slackwater Pearl |
| 8 | Wick, a Kelper | `overworld/0,5,5` (2,2) | Slackwater Pearl | Bogwood Cup |
| 9 | Yarrow, the bog witch | `overworld/0,1,9` (5,3) | Bogwood Cup | Jar of Brine-Jelly |
| 10 | Teel, off the stones | `overworld/0,4,9` (2,2) | Jar of Brine-Jelly | **Cold Kettle** |
| 11 | Ossa again | `houseNets/0,0,0` | Cold Kettle | **Bell-Rope** |
| 12 | The Maku Tree | `houseMaku/0,0,0` | Bell-Rope **and one Essence** | **Resonance Rod** |

**How it works.** Strike it and **every metal and crystal thing in earshot
answers at once**: grates retract, submerged bells chime and lean toward what
they are tuned to, and armoured enemies — `darknut`, `ironknight` — lock rigid
for about 90 frames. **Its range roughly doubles at HIGH tide**, because water
carries the note. It is the one item in the game whose own power is
tide-dependent, and that is why it is the trading reward rather than a dungeon
item: it sends you back to rooms you had written off, at a level you never tried
them at.

## 14. The Salt Pans and the Reef Palace

The Rod's overworld verb is the **salt vane**, and it is the only gate in the
game whose key is the core mechanic. Vanes seal the Salt Pans, and because the
Reef Palace's own approach can only be entered through the Pans, they seal that
too — 27 screens behind four vane tiles.

Route from Tidewatch: east to Village East (`overworld/0,5,7`), north to The
Wading (`0,5,6`), east to Wood Foot (`0,6,6`), north through Sunken Glade
(`0,6,5`), Log Drift (`0,6,4`) and Wood Gate (`0,6,3`) to **Vault Steps**
(`overworld/0,9,2`). Ring the Rod at the vanes. From there:

**North into the Pans:**

- **Vault Approach** (`overworld/0,9,1`). A cave mouth at tile (3,2) leads to
  `cave3/0,0,0`, the **Salt Pan Vault** — the ruined mouth of what used to be a
  whole dungeon. The big chest holds the **Bottled Tide** case (`bottle`). This
  is the item that lets you carry Bottled Tide at all; refills are 40 rupees at
  the Tidewatch shop.

  **The Lower Vault (optional).** A stair in the vault's top-right corner at
  (7,1) goes down to `vault`, six rooms in Seasons' Hero's Cave stone. The air
  below the first room is brine: **the Kilnshell will not strike** there. Strike
  it in the dry kiln at the top (`vault/0,1,2`), lift it and carry it down lit;
  A throws it. A thrown shell flies about two and a half tiles and lands still
  burning — **unless its path crosses deep water**, which puts it out. So every
  throw over a sump (a pit at LOW, over your head above) is a **LOW** throw, and
  the vault's kelp is only dry enough to burn at **LOW** too. If the fire goes
  out, walk back up to the kiln and strike another; the Kiln Walk (`vault/0,0,0`)
  is a second dry room just before the fight. The `saltwraith` guards **Heart
  Piece 25**; fight it at **HIGH**, where the brine thins its bolts.

  **What a Bottled Tide does:** forces **one tide step** in a room where the
  conch is suppressed, and it flatly refuses to work anywhere the conch already
  works. That means boss rooms and the Black Causeway, and nothing else. Carry
  at least one into the Keep.
- **Boiling Pan** (`overworld/0,9,0`) then west to **Salt Terraces**
  (`overworld/0,5,0`) — **Heart Piece 17** in the open at (6,4), with a `beetle`
  patrolling. Beetles charge in straight lines; stand off the line.
- **Salters Rest** (`overworld/0,5,1`) has a Salter elder who will tell you
  about salt and water being old enemies.

**East to the Palace:**

- From Vault Steps east to Pan Corner (`0,7,2`), north to **Windward Pan**
  (`overworld/0,10,1`) — more vanes; ring the Rod — then east through Reefway
  (`0,8,1`) and Hooked Channel (`0,9,1`) to **Palace Mouth**
  (`overworld/0,15,1`).
- **Palace Mouth** has a cave mouth at tile (4,1) leading to `cave4/0,0,0`, the
  **Palace Porch**: 20 rupees at (4,1) (its Piece of Heart moved to the
  Slackwater Cave), and a notice from someone who gave up halfway — *"The rest of the palace is underwater. Don't go looking!"*
- North from Reefway is **Coral Gate** (`overworld/0,11,0`), and east of that
  **Palace Wall** (`overworld/0,12,0`) — 20 rupees in the open at (2,5), with an
  `octorokSea` in the water. (A Piece of Heart used to lie here; it is now in
  the Hollow Den behind Bluff Hollow's cracked wall.)

Also worth doing now, with the Rod in hand: **the village digger**
(`overworld/0,4,7`, tile (8,2)) has been waiting for **3 Essences** and you have
five. He hands over the **Ferryman's Coin** (`coin`).

**How it works.** Throw it down; **on the next tide change, you and the coin
swap places.** One coin, and you can recall it. It is a teleport on a delay you
control but do not own: you choose where the coin goes and when you sound the
conch, but the coin is somewhere else in the meantime, and so is your escape
route. Its real use is getting the coin somewhere you cannot walk to and then
changing the tide.

**The Gullwind Eyrie (optional).** With the coin in hand, go to Kell Corner
(`overworld/0,3,2`) on the Cliffs of Kell: a cave mouth is cut in its north
cliff at (5,1). Six rooms in Seasons' Snake's Remains stone, cut by drops too
wide to hop. Throw the coin over (it flies about four tiles, over a drop or
deep water but not a wall) and sound the conch: on the turn of the tide you
and the coin trade places. **After a swap the coin lies where you stood** —
which is how the Key Ledge's island gets you home (sound the conch again), and
why you recall it (press the coin again) before the next throw. The conch only
ever turns the sea LOW → MID → HIGH → LOW, so you always land one sea after you
threw. The **High Water Wall** (`eyrie/0,0,1`) is the Eyrie's own stone until
**HIGH** covers it: throw at HIGH, over the wall and the drop behind it, then
sound the sea round to **LOW**. Recall the coin before the Gustharpy's Roost:
a coin left lying elsewhere would swap you out of the fight on the next tide
change. The `gustharpy` guards **Heart Piece 26**.

## 15. The Maku Tree opens the road

Go back to `houseMaku/0,0,0` holding **five Essences**. The `makuMaster` scene
runs:

- The Maku Tree tells you the roots under Tidewatch go all the way down to the
  Keep, and that she has been growing them for a century waiting for a reason.
- She hands you the **Master Sword** (`sword` level 3). There is no level 2 from
  her; the Noble Sword was the chest in the Bluff Grotto.
- She hands you the **Bell's Clapper** — the sixth dungeon key (S154). The
  Keep's seal is a keyhole: the iron on Upper Kell (`overworld/0,2,2`) and the
  plugs on the Abyss Stair (`overworld/0,2,1`) are one lock. Stand on the grass
  at the west end of Upper Kell's course, at (2,1), and lean right into it:
  the clapper turns and both courses open together. Nothing else opens them.

**The road to the Keep.** From The Deep Cut (`overworld/0,3,4`): north to Cliff
Face (`0,3,3`), west to Kell Ledges (`0,2,3`), north to **Upper Kell**
(`overworld/0,2,2`) — open once the clapper has turned — north to **Abyss Stair**
(`overworld/0,2,1`), west to The Long Drop (`0,1,1`), north to **Gate of the
Keep** (`overworld/0,1,0`). Dungeon 6's door is at tile (4,1).

Two things on that road:

- **The Black Causeway** (`overworld/0,2,0`) is the one screen on the map where
  the conch does not reach. The Keep holds the water there, so the causeway is
  whatever it was when you arrived — and a **Bottled Tide** is the only thing
  that moves it. It is a shortcut, never a gate; the rows either side of each
  drowned wall run the full width of the screen at every level.
- **Iron Watch** (`overworld/0,3,1`) and the abyss screens are patrolled by
  `darknut` and `wizzrobe`. Darknuts are only vulnerable from behind, or rigid
  for 90 frames if you ring the Rod at them. Wizzrobes blink in, fire, blink out
  — hit them in the window between.

**The Sunken Palace (optional).** The Bell's Clapper opens more than the
Keep's seal: in the **Palace Porch** (`cave4/0,0,0`, off Palace Mouth) an iron
hatch at (7,4) takes the same key, and under it a stair goes down to `palace`,
sixteen rooms on two floors in Oracle of Ages' Mermaid's Cave stone. The rule
of the place is that **the sea's height decides which floor you're on**: its
pools are shallows at **LOW**, deep water at **MID**, and at **HIGH** a
**whirlpool** that takes you down to the same spot in the room beneath. Only
stairs bring you back up. So walk across the pools at LOW and ride them down at
HIGH. The route: down to the Undercroft (the Palace Stair's pool or its stair),
west to **Under the Gallery**, whose stair comes up on the **Whirl Gallery**'s
island (a Small Key); east through the locked door to **Under the Court**
(swim its sumps above LOW; its red and blue floor is optional — every rise of
the sea flips the tiles it covers except the one under the block, and all blue
raises a 100-rupee chest: four turns of the conch, six pushes) and up to the **Sluice Court** (a Small Key in a pool
you wade at LOW); north through the second lock and up to **the Weir**: at
HIGH swim its drowned rim into the whirlpool, down into the sealed cellar with
the **Boss Key**. The boss door is north of the Hall of Tides; behind it the
**Throne Pool**'s whirlpool at HIGH drops you on `thalassor` — fight it at
**LOW**, where it is beached: **Heart Piece 28**. Off the route: across the
drowned band north of Under the Gallery (HIGH), the Oyster Stair goes up to the
**Pearl Vault** — the **Coilbone** charm inside a ring of whirlpools (sound LOW
and wade in); across the sumps south, the **Sunken Chapel** — **Heart Piece
27** behind a drowned wall with whirlpools right against it. No one sea
crosses both: throw the **Anchor** onto the whirlpools at LOW, then sound HIGH
and swim the wall.

## 16. Dungeon 6: the Abyssal Keep

**Entrance:** `overworld/0,1,0`, tile (4,1).
**Items:** Dredge Line (`dredge`) **and** the Mermaid Suit (`cleats` level 2).
**Small Keys:** 7, for 7 locked doors. **Boss:** `nereth`, in `d6/2,3,0`.
**Floors:** three — the Keep (1F, floor 1), the upper floor (2F, floor 2), and
**the Hold** (B1, floor 0) underneath the ground floor's east wing, a floor of
Seasons' ice.
**Tide theme:** the only one of the six that wants the water **on**.
*"What the sea puts down, the line brings up."*

The Keep is the last dungeon and its problem is what you already own. Since the
Bogwater Sanctum, deep water has been a road — both Cleat modes cross it and no
sea level is a wall. So a barrier here has to be a **pit**, the one thing neither
mode crosses and no conch fills.

**The shafts.** Some holes in the Keep's floors are shafts down to the floor
below. To you they are ordinary pits — fall in and you are put back on the edge
(Seasons' rule in its own ice dungeon). But an **ice chunk** goes straight down
a dry shaft and lands on the same cell one floor down; and when the sea fills a
shaft, the **Dredge Line** cast across it reaches down and **hauls up**
whatever lies beneath, into your hands. The sea rises through the Keep a floor
at a time: **1F's shafts are open at LOW and flooded at MID and HIGH; 2F's are
open until HIGH.** Chunks are lifted and thrown like pots and never break. A
stair does nothing while you hold one, so a chunk changes floors only through a
shaft. On the ice of the Hold you slide when you let go and turn slowly.

**Go to MID the moment you walk in**: several of the ground floor's squares are
holes at LOW. Keep the **Resonance Rod** handy for the fights: ringing it locks
every `darknut`'s armour for a moment, and that is when the sword gets through.

### The Keep's key economy

| Key | Where | How |
|---|---|---|
| 1 | Bone Cell `d6/1,4,6` | Clear the room |
| 2 | Drain Court `d6/1,4,5` | The ice block onto the plate: four shoves at MID, HIGH, LOW, MID |
| 3 | Black Kiln `d6/1,4,4` | Light four torches with the Kilnshell |
| 4 | The Hauling Pit `d6/1,6,2` | Haul it off its pillar at **HIGH** |
| 5 | The Sounding Floor `d6/0,5,3` (B1) | A chunk thrown down the Slack Water's east well at LOW lands on its plate |
| 6 | The Rime Hall `d6/0,7,2` (B1) | A chunk thrown down the Tally Hall's north well at LOW lands on its plate |
| 7 | The Drowned Sill `d6/2,4,3` | **Buried**: dredge it up at MID |

The seven locked doors: Three Heights' north door (into Keep Lock), Keep Lock's
east (Dredge Vault) and west (Keep Stair) doors, the Slack Water's north door
and the Weighhouse's east door (the Weighhouse's two locks; open either
first), and Keep Crossing's east and north doors upstairs. **Keep Crossing's
east door first**: the key behind it opens the north one.

### Ground floor (1F)

**Keep Door** (`d6/1,3,7`). *"Whatever the sea takes, it keeps. Whatever it keeps, it sets down below."*

**Keep Landing** (`d6/1,3,6`). A `darknut` and a `keese`; clear them for a heart.

**Map Crypt** (`d6/1,2,6`), west — the **Dungeon Map**, and a `stalfos`.

**Bone Cell** (`d6/1,4,6`), east. Two `stalfos` and a `darknut`. Ring the Rod to
lock the darknut. Clear the room for **Small Key 1**.

**Drowned Hall** (`d6/1,3,5`) — the hub. A `wizzrobe`, a `darknut`, a `siren`,
and three torches at (1,1), (13,1) and (1,9). Light all three with the
**Kilnshell** for a `rupee20` — money only.

**Chartstone Crypt** (`d6/1,2,5`), west — the **Chartstone**, and a `darknut`.

**Drain Court** (`d6/1,4,5`), east (S209). One **ice block** at (12,8) and a
plate in the alcove at (7,1), past a sump (7,2). The ice block slides until
something stops it; shallow water catches it, deep water it floats over, and
an open hole swallows it (it comes back when you leave). *"Ice runs till
something stops it. So does shallow water!"* At **MID** push it **west** from
(13,8): the drain (4,8) catches it (at LOW it would swallow it). At **HIGH**
push it **north** from (4,9): it floats over the sunken wall (4,5) to the urn,
stopping at (4,3). At **LOW** push it **east** from (3,3): the well (7,3)
catches it. At **MID** push it **north** from (7,4): over the flooded sump onto
the plate. **Small Key 2**.

**Black Kiln** (`d6/1,4,4`). Four torches at (2,2), (12,2), (2,8) and (12,8),
a `darknut` between them. Stand beside each, face it and set the Kilnshell
down alight; take it back and do the next. All four: **Small Key 3**. Not
optional — bring the Kilnshell into the Keep.

**West Crypt** (`d6/1,2,4`). A wheel at (5,4): blow it with the Bellows at MID
for a fairy.

**Three Heights** (`d6/1,3,4`). *"Each pool here does something different at each tide. Watch them!"* (S204: it used to promise "one way through", and the walk round them is free) Spend a key
on the north door. **Keep Lock** (`d6/1,3,3`) behind it: a `darknut` and a
`stalfos`. Spend a key on its **east** door.

**Dredge Vault** (`d6/1,4,3`). The big chest holds the **Dredge Line**.

**How it works.** *Cast* it straight ahead and drag. Three behaviours:

- **A fixed snag pulls you.** Cast at a mooring post and the Line hauls **you**
  to it, over anything — a pit included. This is the crossing verb.
- **The floor is searchable.** Dragged back across silted ground it brings up
  what the floor is holding: keys, rupees, hearts, chunks — and **blanks**,
  common in dredged loot and rare everywhere else.
- **It drags aquatic enemies onto land**, where they flop and are helpless.

Two guards define its geometry: **you cannot cast while swimming or on the
seafloor** (the line is thrown from your heels, so the ground you brace on is
the puzzle), and **the cast stops dead on solid tiles.** And the rule that makes
the Keep the Keep: **the floor gives up what it is holding only while the sea is
on it.** Dry crust is dragged straight over.

**The Slack Water** (`d6/1,5,3`), east of the Vault — the teaching room. *"Dry pan, empty line. We only ever fished it with the water in."* The bell at (2,7)
hums at the middle of the pan.

1. **Heart Piece 20:** stand at **(7,7), face up, at MID**, and cast.
2. **The west well:** still at MID, stand at **(3,7), face down**, and cast down
   the well at (3,8): a chunk comes up into your hands. From **(11,8), face
   right**, throw it over the pit onto the **plate** at (13,8) in its nook. The
   east shutter opens.
3. **Key 5, from above:** go to **LOW**, cast at the chunk on the plate to bring
   it back, stand at **(9,5), face down**, and throw it down the dry east well.
   It lands on the Sounding Floor's plate in the Hold; the key it pays waits
   there.

**The Weighhouse** (`d6/1,5,2`), through the Slack Water's north door (locked).
At **MID** stand at **(7,3), face down**, and cast down the well at (7,4): the
chunk lying on the Plumb's Foot's ring below comes up. From **(3,8), face
left**, throw it onto the plate at (1,8): the west shutter into **The Drowned
Garden** (`d6/1,4,2`) opens. Cast left from (3,8) to catch the chunk back,
carry it into the Garden and throw it from (9,5) so it lands at (12,5) — under
the Crossed Shafts' first shaft, two floors up. It waits there.

**The Draw** (`d6/1,6,3`), through the shutter. A `stalfos` pair.

- **Cross:** stand at **(8,8), face right, at LOW**, cast at the post at (12,8),
  land at (11,8). **Back:** from (11,8), face left, at LOW.
- **Cache:** from **(12,2), face up, at MID** — a `rupee20` at (12,1).
- The stair at (2,1) goes down to the Hold.

**The Tally Hall** (`d6/1,7,2`), east of the Draw's far bank, two screens tall.
*Three marks: one for the ledge, one for the bar, one for the floor.*

- **Up to the island:** from **(7,16), face up, at LOW** — land at (7,13).
  **Over the bar:** from **(9,12), face up, at HIGH** — land at (9,9).
  Back: (7,13) face down at LOW; (5,9) face down at HIGH.
- **Cache:** from **(11,3), face up, at MID** — a **blank** at (11,2).

**The Hauling Pit** (`d6/1,6,2`), west of the Tally Hall's top. **Key 4** sits on
a pillar at (7,2): from **(7,6), face up, at HIGH**, the line hauls it home.
A cache: from (3,8), face up, at MID, a `rupee20`. The plate at (12,8) opens the
south door back down into the Draw.

**The Angler Stews** (`d6/1,6,4`), optional: four `anglerfry`. Clear them for
**Kelp Braid**. **The Silt Terraces** (`d6/1,7,4`), optional, two screens tall:
from (7,8), face down, at LOW, cast to land at (7,11); back from (7,11) face up.
**Pressure Scar** in the chest at (2,19); a **blank** from (12,15), face up, at
MID.

### The Hold (B1)

**The Rime Landing** (`d6/0,6,3`), down the Draw's stair. Ice. A `stalfos`, a
`zol` and a `keese`; three chunks against the north wall.

**The Rime Gauge** (`d6/0,6,2`), optional, through the Landing's north door
(S209; Seasons' ice-block room $586). Two **ice blocks** at (2,6) and (12,6);
two plates in alcoves at (6,1) and (8,1), each past a sump. Everything happens
on row 4: the dips at (2,4) and (12,4) catch a block only at HIGH, the well
(6,4) only at LOW, and the pink stopper (8,4) is under the sea only at HIGH.
From LOW: sound to **HIGH**; push both blocks **north** (from (12,7) and
(2,7)) into the dips. **LOW**: push the east one **west** from (13,4); the
stopper holds it at (9,4). **HIGH**: push the west one **east** from (1,4); it
floats over the well and the stopper and stops against the other, on (8,4).
Push it **north** from (8,5) onto the plate. Push the other **west** from
(10,4): over the well, into the west dip. **LOW**: push it **east** from (1,4):
the well catches it. **MID**: push it **north** from (6,5) onto the plate. A
**blank** for the scrimshander rises by the door.

**The Rime Hall** (`d6/0,7,2`), east, two screens tall. Lift a chunk from the
bottom (2,20) and throw it onto the **dark ring** at (13,20). The plate across
the chasm at (11,6) cannot be reached from this floor.

**The Sounding Floor** (`d6/0,5,3`), west. The chunk you threw down the Slack
Water's east well is on the islet's plate at (9,8), and **Small Key 5** lies at
(4,3).

**The Plumb's Foot** (`d6/0,5,2`), north. A chunk sits on the dark ring at
(7,4), under the Weighhouse's well; if it is gone, throw another on. Two `gel`.

**Key 6, from above.** Back up the stair. Cross the Draw at LOW and go into the
Tally Hall. At **MID**, stand at **(13,19), face down**, and cast down the south
well: the chunk from the Rime Hall's ring comes up. No one can carry a chunk over
the Draw's pit, so set it down on the Draw's east bank at (11,9), cross back at
LOW, and from **(8,9), face right, at LOW** catch it with the line. Carry it up
through the Hauling Pit to the Tally Hall's north bank, and at **LOW** throw it
from **(11,3), face down**, into the north well: it lands on the Rime Hall's
plate. Go down once more for **Small Key 6** at (7,19).

**The Weighhouse again.** At **MID** cast down its well for the chunk on the
Plumb's Foot's ring, and throw it from (9,3) to land at (12,3), under the
Crossed Shafts' far shaft. Then spend a key on Keep Lock's **west** door: the
**Keep Stair** (`d6/1,2,3`) goes up from (12,2).

### Upper floor (2F)

**Upper Keep** (`d6/2,3,5`). **Shade Cell** (`d6/2,2,5`), west: a `wizzrobe`, a
`darknut` and a `keese`; clear it for a heart.

**Colonnade of the Drowned** (`d6/2,2,4`). A grate seals an alcove, and only the
**Resonance Rod** retracts metal: ring it below the grate. The chest at (7,2)
holds **Coilrope** (`coilrope`) — every cast reaches one tile further. A
`beamos` at (2,8).

**The west wing** (optional). **The Long Sounding** (`d6/2,0,5`), two screens
wide, west of the Shade Cell: three crossings — from (23,5) face left at LOW,
from (18,7) face left at HIGH, from (12,5) face left at LOW — to the chest at
(3,5), **Hagstone**. **The Offering Pit** (`d6/2,0,4`): 100 rupees on a pillar
hauled from (7,7) face up at HIGH; a `rupee20` from (3,7) face down at MID.
**The Undertow Cell** (`d6/2,1,4`): clear it to open its north door to **The
Deep Choir** (`d6/2,0,3`), two screens wide: cross from (18,5), face left, at
MID; the chest at (7,8) holds **Neap Charm**, and 100 rupees are buried at
(7,2) — from (7,5), face up, at HIGH.

**Tideshade Hall** (`d6/2,4,5`), east of the Upper Keep, two screens each way.

> **Miniboss: Tideshade** (20 HP). Nereth's shadow, thrown ahead of him, and it
> is a preview of the boss's own trick. Phase 1: it chases at 0.7 and casts
> three-shot ink spreads after an 18-frame wind-up. **Below 55% it thins out and
> reappears**, down 50 frames, up 130, chasing at 0.95 while up and firing ink
> rings.
>
> **Fight it below HIGH.** Its rings are **eight shots at HIGH and six otherwise**
> — a third more shots to walk through for nothing. Killing it opens the door
> above.

**Mermaid Vault** (`d6/2,4,4`). The big chest holds the **Mermaid Suit**
(`cleats` level 2): **unlimited breath in sink mode, and you can push blocks
underwater**.

**The Two Arches** (`d6/2,5,4`), optional, down from the Vault: *"Both arches
are shut. Only one of them is stone."* The **west** arch opens at HIGH (hold up
the Lens to see which); two `rupee20` beyond.

### The crossings

**The Drowned Stand** (`d6/2,3,4`). *"This ledge won't wait for you. Stand on it while you can."*

- **Cross:** from **(8,7), face up, at LOW**, cast at the post at (8,3); land at
  (8,4). **Back:** from (9,4), face down, at LOW.
- **Cache:** from **(10,4), face up, at MID** — a `rupee20` at (10,2).

**Keep Crossing** (`d6/2,3,3`). A `darknut` and a `keese`, and the last two
locked doors: north (7,0) to the boss, east (14,5). **West is open.**

**The Sunken Bar** (`d6/2,2,3`). Crosses at **HIGH**: the bar of masonry across
the shaft is stone until HIGH covers it.

- **Cross:** from **(10,5), face left, at HIGH**, cast at the post at (6,5);
  land at (7,5). **Back:** from (7,5), face right, at HIGH.
- **Caches:** from **(5,3), face up, at MID** — **Heart Piece 21** at (5,2).
  From **(6,3), face up, at MID** — a `rupee20` at (6,2).

**The Drowned Sill** (`d6/2,4,3`), through Keep Crossing's **east** door.

- **Cross:** from **(5,4), face right, at LOW**, cast at (9,4); land at (8,4).
  **Back:** from (8,4), face left, at LOW.
- **Cache:** from **(11,4), face up, at MID** — **Small Key 7**, buried at
  (11,2). Wrecker's Eye makes it glimmer. A `siren` guards it: hit it while it is
  up, or drag it out with the line.

**Keep Gate** (`d6/2,3,2`), through the **north** door. A `wizzrobe` and a fairy.

**The Crossed Shafts** (`d6/2,4,2`), east of Keep Gate, two screens wide. *"You can't hold two seas at once. -Nereth"* Each island has a **shaft** (a hole until HIGH)
and a **plate** in a nook past a pit, and the shafts stand right over the two
chunks you left in the Garden and the Weighhouse.

1. Enter at (0,5). **At HIGH**, from **(9,3), face right**, cast at the post at
   (13,3); land at (12,3).
2. Still at HIGH, from **(12,4), face down**, cast down the shaft at (12,5): the
   Garden's chunk comes up. From **(15,3), face up**, throw it onto the plate at
   (15,1).
3. Go to **LOW**. From **(16,6), face right**, cast at (20,6); land at (19,6).
   The Brinehulk is waiting (below).
4. Beaten, go to **HIGH**. From **(27,4), face up**, cast down the shaft at
   (27,3) for the Weighhouse's chunk, and from **(23,3), face up**, throw it onto
   the plate at (23,1). Both plates held: a chest rises at (21,5). Open it from
   (21,6): the **Boss Key**. A fairy at (20,2).
5. Back: (19,6) face left at LOW; (12,3) face left at HIGH.

A `beamos` at (14,2) covers the first island and a `keese` the second.

> **Guardian: Brinehulk, the Salt Colossus** (60 HP), at (25,5). A golem of
> packed salt, and the single hardest thing in the game that is not Nereth. Water
> dissolves it, and that cuts both ways:
>
> | Tide | Crust | Speed |
> |---|---|---|
> | HIGH | **soft and hittable the whole time** | ×1.55 — furious |
> | MID | flakes open for 70 frames every 240 | ×1.0 |
> | LOW | **re-crystallised into armour** | ×0.8 |
>
> It **keeps draining the vault to set itself again** — forcing LOW every 400
> frames in phase 2 and every 320 in phase 3.
>
> - **Phase 1 (above 62%).** Walks you down and **pounds the floor**: a 26-frame
>   two-armed tell, then a ring of eight salt shards along the ground. The shards
>   are slow and live a long time; walk the gaps rather than outrunning them.
> - **Phase 2 (62–32%).** **Hurls** three boulders at range and **charges** when
>   you line up, with a 22-frame tell.
> - **Phase 3 (below 32%).** Cracked apart: pounds every 110 frames with a
>   twelve-shard ring, and summons two `beetle`.
>
> **The choice is real.** At HIGH you get a permanently open target and a golem
> half again as fast; at LOW you get a slow golem you cannot hurt. You arrive at
> LOW: sound the conch up as soon as you land, and again every time it dries the
> room.

Take the Boss Key back to Keep Gate: the boss door is in its **north** wall.

**The Stairhead** (`d6/2,3,1`), the slate slots (Oracle of Ages' Ancient Tomb
room). Four slots are cut round a walled dais, each at its own height, and each
takes one of the Keep's four **slates** (see below). Lean on a slot holding a
slate and it goes in, but only if the sea has you level with it:

- **East slot** (11,5), from (12,5): **LOW**, standing dry.
- **South slot** (7,7), from (7,8): **MID**, wading.
- **North slot** (7,3), from (7,2), and **west slot** (3,5), from (2,5):
  **HIGH**, swimming.

At the wrong sea Link says the slot is too high or under the water. The fourth
slate sinks the dais and stands up **the King's stair** at (7,5). A last fairy
at (12,2).

**The four slates** lie in the Hold, on floor no foot reaches, each under a
shaft upstairs. At **MID** the shaft is a flooded well: cast the Dredge Line
over it and the slate comes up. **The Slack Water** (`d6/1,5,3`): from (7,8),
face down, over the shaft at (7,9). **The Tally Hall** (`d6/1,7,2`), north
bank: from (9,2) face up over (9,1); from (6,8) face down over (6,9); from
(3,6) face down over (3,7).

## 17. Nereth, the Drowned King

**80 HP. Arena `d6/2,3,0`.** The `nerethIntro` scene runs first: Nereth explains
that he did not break the Bell to be cruel, but because the sea was told what to
do for a thousand years and never once asked.

**The fight is about the conch, entirely.** Each of the first three phases,
Nereth **pins the tide to one level, and while it sits where he put it he is
sealed inside his own water and nothing touches him.** Sound the conch off his
level and he is **open until he can shove it back** — on a timer you can hear
coming, since the re-pin has a 26-frame wind-up.

He is never *only* breakable by the conch: **every attack in his first three
phases ends with a recovery window** of about 55 frames. So you can fight him
badly and still win, slowly. Fight him with the conch and you win three times as
fast.

**Bring Bottled Tides.** The arena suppresses the conch in the usual way for a
boss room — the fight's own opening beat unlocks it — but he is the one thing in the game
that will fight you for the tide continuously, and a bottle is a free step when
he has just re-pinned and you are out of position.

- **Phase 1 (above 75%). Pinned to MID.** He chases at 0.5 and throws
  **three-trident spreads** every 130 frames after a 22-frame wind-up. Sound the
  conch to LOW or HIGH and he opens; hit him until he re-pins, then break it
  again. If you are stuck in the pin, punish the trident recovery.
- **Phase 2 (75–50%). Pinned to HIGH.** He **floods the keep and swims it**, fast
  (1.05), ringing the room with **ten-bubble rings** every 150 frames. A
  `wizzrobe` is summoned at the phase change and he tops them up to two. Break
  the pin **down** — LOW is further from HIGH in cycle terms than MID, so think
  about which single press you actually want.
- **Phase 3 (50–25%). Pinned to LOW.** He drains the keep to bare rock, plants
  the trident, and **sweeps beams continuously** — three beams every 22 frames,
  each volley rotated, so the whole room is being raked. He barely moves. The
  sweep never stops, so the opening here is when he **re-seats the trident**
  every 190 frames, which has a 20-frame tell. Two `stalfos` at the phase change,
  topped up to three.
- **Phase 4 (below 25%). No more pinning.** He works the sea through all three
  states **himself**, cycling it every 200 frames — and **the moment the water is
  moving, so is he: he is open for 150 frames after every cycle.** He also throws
  five-trident spreads every 100 frames, twelve-bubble rings every 170, and
  summons `keese` in pairs up to four. This is the phase that kills people. The
  windows are enormous; the ordnance in the air is enormous too. Stay at range,
  walk the ring gaps, and go in hard every time the sea turns over.

Kill him and the **Heart Container** drops, then the last shard comes away from
his crown: **Essence VI — the Drowned King's Bell**. The six find each other in
your hands and the Tide Bell is whole. *It is much smaller than the stories, and
much heavier.*

**Six Essences also upgrades every charm case to hold two.** If you are
completing the game rather than finishing it, this is the moment to go back and
rebuild all three loadouts.

## 18. Mopping up: the Abyssal approach

The Dredge Line reopens the whole map. Four things are left, and all of them are
buried or boulder-locked.

**Drowned Shore** (`overworld/0,0,0`), west of Gate of the Keep. There is a bell
at (1,5): **ring the Resonance Rod** and it leans toward the near hole. That is
(3,3), and **Heart Piece 22** is buried in it. A second hole at (6,3) has a
`rupee20`. The holes are deep at every tide level and nothing on this shore could
ever reach into them before. Note also that the Rod's note **carries twice as far
at HIGH tide**, which is what makes this shore worth revisiting rather than
solving from the doorway.

**Rustfall** (`overworld/0,3,0`), reached east from Abyss Stair via Iron Watch
(`0,3,1`). **Heart Piece 23** is sitting in the open at (2,5), with a `darknut`
patrolling.

**Witch's Hollow** (`overworld/0,1,9`), back in the Marsh. **Heart Piece 24** is
buried at (3,4), a few steps from Yarrow.

**Marsh Stair** (`overworld/0,1,5`). Four boulders. Drag them clear with the
Dredge Line — one at a time, and only the one directly in front of you — to open
the Marsh's two northern screens, Bog Stair (`0,1,6`) and Bog Head (`0,0,6`).
This is optional content by design: nothing on the critical path hangs off the
last dungeon's item.

And the remaining buried rupee caches, all of them Dredge Line work:

| Where | What |
|---|---|
| `overworld/0,3,6` Bluff Hollow (3,4) | `rupee20` — the sign says someone has been digging |
| `overworld/0,3,9` South Bluff (3,4) | `rupee20` |
| `overworld/0,16,8` Dune Corner (2,2) | `rupee20` |
| `d6/2,3,4` The Drowned Stand (10,2) | `rupee20` |

---

# Part III — 100% completion

## All 28 Heart Pieces

Four to a container; six containers from the six bosses; three hearts to start.
**28 pieces + 6 containers + 3 = 16 hearts.**

Numbered in the order this walkthrough passes them.

1. **Heart Piece 1** — `cave1/0,0,0`, Bluff Grotto, tile (2,2). Cave mouth on
   West Bluff `overworld/0,3,7` at (3,2). No requirements.
2. **Heart Piece 2** — `cave2/0,0,0`, Reef Hollow, tile (2,2). Cave mouth on
   Sunken Reef `overworld/0,9,7` at (4,3), no requirements — but the piece
   itself sits in the seafloor patch and needs **LOW tide** to reach.
3. **Heart Piece 3** — `overworld/0,15,8`, Shell Flats, tile (6,4). In the open.
4. **Heart Piece 4** — `d1/0,4,3`, The Two Gauges, tile (2,6). Behind the
   gauge door: **Anchor** puzzle, one gauge drained and one drowned at once.
5. **Heart Piece 5** — `d1/0,5,3`, Clawcrab Den. Puzzle reward — kill the
   `clawcrab`.
6. **Heart Piece 6** — `overworld/0,16,4`, Outer Coral, tile (5,5). In the
   open, on reef flat: needs **LOW or MID** tide, underwater at HIGH.
7. **Heart Piece 7** — `d2/1,4,5`, Glass Cell, tile (4,2). The room's `keese`
   are phased; hold the **Lens** to see and hit them.
8. **Heart Piece 8** — `d2/1,5,4`, Whelk Cell, tile (4,4). Behind Fork 1, east
   branch off the Bomb Vault.
9. **Heart Piece 9** — `d3/1,4,4`, Reed Cell, tile (4,6). Puzzle reward — clear
   the room.
10. **Heart Piece 10** — `d3/1,2,1`, Vestry Roof, tile (4,4). North of Bogmaw
    Hall.
11. **Heart Piece 11** — the **sinking steps** (S249): the bog-keeper's pool
    in Reedbank (`overworld/0,2,6`, the dead-end screen east of Bog Stair, in
    the Marsh). Talk to him at **LOW tide**. Short stones stand only at LOW,
    tall stones at LOW and MID, rafts float at MID and HIGH; cross to the far
    bank in **three conch calls** or fewer. Walk the short stones from (2,3) to
    the tall stone at (3,3) and sound **MID**; walk the rafts (4,3), (5,3) to
    the mud islet at (5,4) and sound **HIGH**, then **LOW**; walk the short
    stone at (6,4) onto the bank. Later wins pay 20 rupees. (The kite now pays
    a blank charm.)
12. **Heart Piece 12** — `d4/0,4,5`, Rung Gallery, tile (3,3). Inside a
    drown-wall box: **swim in at HIGH tide**.
13. **Heart Piece 13** — `d4/0,4,1`, East Overlook, tile (2,6).
14. **Heart Piece 14** — the **salvage dive**: Dov at Wrecked Hull
    (`overworld/0,11,9`, tile (2,2)) lost five casks of cargo in the deep pool
    behind the wreck. Talk to him (any time his trading link is not the live
    one), set the **Kelp-Soled Cleats** to walk the floor, walk into the pool
    and pick up all five casks **in one breath** — come up short and they sink
    back. Take the news to Dov. (Log Drift, where a piece used to be, has 20
    rupees.)
15. **Heart Piece 15** — `d5/0,1,5`, Drowned Cloister, tile (3,3).
16. **Heart Piece 16** — `d5/0,5,5`, Bower Cell, tile (5,1).
17. **Heart Piece 17** — the beachcomber's **five sand dollars** (S249), paid
    in Sandpiper Cottage (`houseSandpiper`). They lie on sand the sea only
    uncovers at **LOW tide**, and at MID and HIGH they are under the water:
    Dune Head (`overworld/0,10,6`, tile (5,5)), North Dunes (`0,11,6`, (6,5)),
    Leever Bowl (`0,13,7`, (5,4), on a sandbank in the channel), Channel Dunes
    (`0,14,7`, (3,4)) and World's Edge (`0,16,9`, (7,2)). (The ledger now pays
    a hundred rupees.)
18. **Heart Piece 18** — `cave6/0,0,0`, Slackwater Cave, tile (4,4). A sea cave
    in the cliff at the top of the Wind Shelf (`overworld/0,1,2`, on the
    Cliffs of Kell) at (3,1). Its mouth is only above the water at **LOW
    tide**: sound the sea down, wade the channel and walk in.
19. **Heart Piece 19** — `cave19/0,0,0`, the Root Cellar, tile (6,2) (S248;
    it used to lie in the Hollow Den). Rootwater (`overworld/0,8,4`, in the
    Drowned Wood) has a short rock face with a crack at (3,3): **bomb it**.
    Inside, a block sits at the west end of a walled channel. At **LOW** push
    it east over the dry seafloor; sound the sea to **MID** and push it on over
    the flooded sinkhole onto the plate. The piece appears.
20. **Heart Piece 20** — `d6/1,5,3`, The Slack Water, buried at (7,5). **Dredge
    Line**, cast from (7,7) facing up at **MID**.
21. **Heart Piece 21** — `d6/2,2,3`, The Sunken Bar, buried at (5,2). **Dredge
    Line**, cast from (5,3) facing up at **MID**.
22. **Heart Piece 22** — `overworld/0,0,0`, Drowned Shore, buried at (3,3).
    **Dredge Line**. Ring the Rod at the bell to be pointed at it.
23. **Heart Piece 23** — the **tide-pool race**'s first prize, paid on the
    South Sands islet (`overworld/0,5,9`, tile (7,6)). Talk to the kid on
    South Bluff (`overworld/0,3,9`, tile (1,3)) at **LOW tide**: run down the
    west edge to the sand path through the sea (row 6) and east along it,
    through Fishing Stones, to Pip on the islet, inside the clock (400 frames,
    about 6.7 seconds). Later wins pay 20 rupees. (Rustfall, where a piece
    used to be, has 20 rupees.)
24. **Heart Piece 24** — `overworld/0,1,9`, Witch's Hollow, buried at (3,4).
    **Dredge Line**.
25. **Heart Piece 25** — `vault/0,1,0`, the Saltwraith's Pan, in **the Lower
    Vault** under the Salt Pan Vault (`cave3`, the stair at (7,1)). An optional
    dungeon of six rooms: strike the **Kilnshell** in the dry kiln at the top
    of the stair, carry it down lit, and throw it at **LOW** over the sumps to
    the braziers and into the dry kelp. Beat the `saltwraith` (fight it at
    **HIGH**, where the brine thins its bolts) and the piece drops.
26. **Heart Piece 26** — `eyrie/0,1,0`, the Gustharpy's Roost, in **the
    Gullwind Eyrie**, an optional dungeon whose mouth is in the north cliff of
    Kell Corner (`overworld/0,3,2`, tile (5,1)). Needs the **Ferryman's Coin**:
    every drop in it is crossed by throwing the coin over and sounding the
    conch. Beat the `gustharpy` (at **LOW** its downdraught has nothing to push
    with) and the piece drops.
27. **Heart Piece 27** — `palace/1,0,2`, the Sunken Chapel, in **the Sunken
    Palace** under the Palace Porch (`cave4`, the hatch the **Bell's Clapper**
    opens). A drowned wall with a band of whirlpools right against it: throw
    the **Anchor** onto the whirlpools at **LOW** so it holds them there, then
    sound the conch to **HIGH** and swim over the wall.
28. **Heart Piece 28** — `palace/0,1,0`, Thalassor's Lair, under the Throne
    Pool. Swim into the Throne Pool's whirlpool at **HIGH** to go down, then
    fight `thalassor` at **LOW**, where it is beached and its pull dies. An
    optional boss pays a piece, not a container.

**Heart Containers**, one from each boss: `gohmaraq` in `d1/0,3,1`, `anemos` in
`d2/1,3,1`, `gloomtide` in `d3/1,3,1`, `wyverna` in `d4/0,3,1`, `rootmaw` in
`d5/0,3,1`, `nereth` in `d6/2,3,0`.

## The Coastwise Chain

See [chapter 13](#13-interlude-the-coastwise-chain-end-to-end) for the full
table. The short version, as a checklist:

- [ ] Talk to Ossa in `houseNets/0,0,0` to start it.
- [ ] Run links 2–6 along the coast between `overworld/0,4,8` and
      `overworld/0,12,8`.
- [ ] Link 7 needs the Coral Reef (`overworld/0,12,5`).
- [ ] Link 8 needs the Drowned Wood (`overworld/0,5,5`).
- [ ] Link 9 needs **bombs** for the Marsh (`overworld/0,1,9`).
- [ ] Link 10 is back at `overworld/0,4,9`, link 11 back at Ossa's.
- [ ] Link 12 is the Maku Tree, and needs **at least one Essence**.

A spent link cannot be run twice, and a link whose turn has not come trades
nothing but still speaks.

## Side quests

Eight things to do off the main road. Five pay a Piece of Heart (they are
numbered in the heart list above); they are all optional.

- **The Root Cellar** (Heart Piece 19). In Rootwater, in the Drowned Wood, a
  short rock face has a crack in it: bomb it. Inside, a block waits at the west
  end of a walled channel: push it east over the dry seafloor at **LOW**, then
  sound the sea to **MID** and push it on over the flooded sinkhole onto the
  plate. (The Hollow Den in Bluff Hollow, where this piece used to be, still
  opens to a bomb, and holds 100 rupees.)
- **The Slackwater Cave** (Heart Piece 18). Up on the Cliffs of Kell, the Wind
  Shelf has a cave mouth in its top cliff that is under the sea except at **LOW
  tide**. Sound the sea down, wade the channel and walk in.
- **The shopkeeper's ledger** (100 rupees). He lost his ledger in a wind.
  It is on the South Sands, two screens south of the shop. Bring it back.
- **The child's kite** (a blank charm). The child in the house on the square
  lost a kite up a tree in Bluff Hollow, just east of the cracked cliff. Stand
  under it facing up and blow it down with the **Squall Bellows**.
- **The beachcomber's sand dollars** (Heart Piece 17). The old man in
  Sandpiper Cottage wants the five sand dollars of the dunes. They only show
  at **LOW tide**, on wet sand by the dunes' pools and channels, and one on
  the beach at World's Edge.
- **The sinking steps** (Heart Piece 11; 20 rupees on later wins). The
  bog-keeper in Reedbank, in the Marsh, dares you across his pool in three
  conch calls. Each kind of stepping place stands at its own tides.
- **The netmaker's bog water** (100 rupees). The child's mum, in the same house,
  wants the jar her husband left filling at Bog Head, in the Marsh.
- **The tide-pool race** (Heart Piece 23; 20 rupees on later wins). The kid on
  South Bluff (south-west of the village shore) dares you to race to Pip, who
  waits on a sand islet out in the sea two screens east. Only at **LOW tide**
  does a sand path through the sea reach the islet. A clock counts down in the
  corner: about six and a half seconds, so do not stop.
- **The dark lighthouse** (the **Lamplighter's Wick** charm and 100 rupees;
  S200). A lighthouse stands in the north-west corner of the **Drowned Shore**
  (`overworld/0,0,0`), so it waits on the Abyssal approach opening at five
  Essences. Its keeper lost three parts of the lamp to the sea, and each is
  found with a different item at a different sea:
  - the **Great Lens**, under the sandbar at (4,3) on the **East Strand**
    (`overworld/0,9,8`, just east of Tidewatch): stand at (4,2), face down
    and cast the **Dredge Line** at **MID or HIGH**. At LOW the bar is dry and
    nothing comes up.
  - the **Brass Reflector**, in the kelp snarl at the **World's Edge**
    (`overworld/0,16,9`, the far south-east). Throw a **Reefseed** down from
    (5,3) at **HIGH**, swim onto the stake, sound the sea down to **LOW** and
    stand on it, then cut the snarl below and step down to pick it up.
  - the **Lamp Oil**, in a one-cell salt hollow at (5,3) on the **East Crust**
    (`overworld/0,10,0`, the Salt Pans' north-east corner): its walls are only
    under water at **HIGH**, so swim over them then.
  Bring all three to the keeper (he fits nothing until he has all of them),
  climb his stair, and set the **Kilnshell** down against the lamp. The beam
  sweeps the shore, and the cliff at (8,0) on **Sunless Flat**
  (`overworld/0,0,1`, the screen south of the lighthouse) is now a cave mouth:
  **Lightkeeper's Cove** (`cave18`) holds the Lamplighter's Wick and 100 rupees.
- **The bell-buoy echo** (a **bigger seed bag**, 16 Reefseeds; 20 rupees on
  later wins; S201). In **Sunken Cove** (`overworld/0,15,9`, the south shore
  two screens east of Sandpiper Row's beach) a sailor plays tunes on five bell
  buoys and you ring them back with the **Resonance Rod**. The Rod rings every
  bell within three squares (six at HIGH), so the trick is where you stand.
  Number the buoys 1-5 from the lowest note: 1 is the one off the west shore,
  2 and 4 the two along the top of the bay, 3 the one at the foot of the
  middle sandbar, 5 the one in the south-east corner.
  - Alone at **LOW or MID**: buoy 1 from the west edge (0,4); buoy 2 from (2,1);
    buoy 4 from (7,1).
  - Alone only at **LOW**: buoy 3, from the tip of the sandbar spit (5,5).
  - Alone only at **MID**: buoy 5, wading the little channel to (7,5).
  - At **HIGH** the note carries twice as far: from the beach at (5,1) all
    five ring at once.
  Round 1 is 2-4-2. Round 2 is 1-4-3-2 (play it at LOW). Round 3 is 3-1-5-4
  and then the whole bay: 3 and 1 at LOW, sound the conch to MID for 5 and 4,
  and once more to HIGH for the last stroke. A wrong buoy, or two at once,
  sours it; talk to him to try the round again. Rings made while swimming do
  not count. Won before you have the Reefseed, the bag waits until you do.
- **The salvage dive** (Heart Piece 14). Dov, at Wrecked Hull, lost five casks
  in the deep pool behind the wreck. Set the **Kelp-Soled Cleats** to walk the
  sea floor and bring up all five **in one breath** — surface early and they
  sink back.

## Every item, and where it is

| Item | id | Where | Movement verb | Combat verb | Puzzle verb |
|---|---|---|---|---|---|
| Wooden / Noble / Master Sword | `sword` | L1: `intro`. L2: big chest in `cave1/0,0,0`, needs 4 Essences. L3: Maku Tree at 5 Essences (`makuMaster`) | — | The base weapon | — |
| Wooden Shield | `shield` | Village shop, 30 rupees | — | Blocks frontal shots | — |
| Moon Conch | `conch` | `intro` | Opens and closes routes as the sea moves | — | Cycles the tide field |
| Tidewright's Anchor | `anchor` | `d1/0,3,2`, big chest | Freeze a sandbar underfoot while the room floods | Chain sweeps on throw and on recall | Choose *where* the tide holds, not only when |
| Brineglass Lens | `lens` | `d2/1,4,4`, big chest | *(deliberately absent)* | Phased enemies become hittable while held | Preview the next tide level before committing |
| Bombs | `bombs` | `d2/1,5,3`, big chest | Blasts the Marsh and Cliffs gates open | Radius damage | Opens cracked walls |
| Kilnshell | `kilnshell` | `cave2/0,0,0`, big chest | Burns drift-tangle — the one obstacle nothing else touches | Sets a doorway alight; a little damage per tick to anything standing on it | Lights torches; deep water puts it out, so route around it |
| Kelp-Soled Cleats / Mermaid Suit | `cleats` | L1: `d3/1,3,3`. L2: `d6/2,4,4` | Swim the surface, or sink and walk the floor | Sink mode takes no knockback and ignores currents | Carry heavy things under surface-only barriers; L2 pushes blocks underwater |
| Squall Bellows | `bellows` | `d4/0,1,4`, big chest | Drives rafts and floating platforms | Shoves light enemies into pits and hazards | Spins wheels; holds the tide back one level in a held cone |
| Reefseed | `reefseed` | `d5/0,1,4`, big chest | A LOW pillar is a step | Wall off a charging enemy; grow one under a flier | What it becomes depends on the tide when it *finishes growing* |
| Dredge Line / Deepline | `dredge` | `d6/1,4,3`, big chest | A fixed snag hauls you across a pit | Drags an aquatic enemy onto land, helpless | The seafloor — and buried land — is searchable |
| Resonance Rod | `rod` | Maku Tree, end of the Coastwise Chain, 1 Essence | Retracts grates; bells point the way | Locks armoured enemies rigid ~90 frames | Rings all metal and crystal at once; range doubles at HIGH |
| Ferryman's Coin | `coin` | Village digger, `overworld/0,4,7`, 3 Essences | Teleport-swap with the thrown coin, priced in one tide change | An escape from a corner, or a boss re-entry | Get the coin somewhere you cannot walk, then change the tide |
| Bottled Tide | `bottle` | Case: `cave3/0,0,0`. Refills: shop, 40 rupees | Opens a route where the conch is suppressed | Changes a boss arena mid-fight | The single step is the resource |
| Chartstone | `chartstone` | One per dungeon | — | — | Marks which rooms change, and at which level |
| Dungeon Map | `map` | One per dungeon | — | — | Reveals the layout |

**Chartstone locations:** `d1/0,4,5`, `d2/0,4,4`, `d3/1,2,4`, `d4/0,2,5`,
`d5/0,2,5`, `d6/1,2,5`.
**Dungeon Map locations:** `d1/0,2,5`, `d2/0,2,5`, `d3/1,2,5`, `d4/0,2,6`,
`d5/0,2,6`, `d6/1,2,6`.

## Charms and the scrimshander

Thirty-one charms exist. Eight are placed by hand; the other twenty-three come out
of the scrimshander's bench. (She never carves the Coilbone: it is only found.)

**How to get one carved.** Bring her a **blank** — raw bone, shell, anything the
sea has finished with — and 60 rupees. She chooses what it becomes. It is ready
after **three turns of the tide**: sound the conch three times and come back.

**Where blanks come from.** Three are placed in the world, in `d1/0,2,6`,
`d2/0,2,6` and `d3/1,4,6`. After that they are a rare drop from tougher enemies —
and a **common** one in dredged loot, which is what the Dredge Line is really for
if you want all thirty-one charms.

**The eight hand-placed charms:**

| Charm | Case | Where |
|---|---|---|
| `splitFang` — a wider sword arc | MID | `d1/0,2,3` Weeping Wall |
| `barnacleSkin` — one free hit per room | MID | `d2/0,3,3` Cistern Cell |
| `wreckersEye` — chests and buried things glimmer | LOW | `d3/1,4,6` Bell Cell |
| `bosunsWhistle` — the conch sounds faster | MID | `d4/0,5,5` Cliffside Cell |
| `gillcarve` — unlimited seafloor breath | HIGH | `d5/0,4,5` Thicket Cell |
| `coilrope` — the Dredge Line reaches one tile further | MID | `d6/2,2,4` Colonnade of the Drowned |
| `ballastHeart` — knockback halved | MID | Village shop, 80 rupees |
| `coilbone` — a moment's safety each time the tide changes | any | `palace/1,0,0` Pearl Vault (optional dungeon) |
| `lamplighter` — dark rooms less dark | MID | `cave18` Lightkeeper's Cove, the dark lighthouse's prize (S200) |
| `wrackbone` — double sword damage, double damage taken | any | `d5/0,7,6` The Root Cellar (clear the room; S200, was the Lamplighter's Wick) |

**Case unlocks**, on total Essences held — not on visiting the scrimshander:

| Essences | What opens |
|---|---|
| 2 | The **LOW** case |
| 4 | The **HIGH** case |
| 6 | Every case holds **two** charms |

**The full roster.**

*LOW case — dry ground and exposed floor:* `dunerunner` (sand and salt no longer
slow you), `wreckersEye`, `saltEtched` (+1 sword damage while any part of the
room is dry), `beachcomber` (double rupee drops), `strandwalker` (slow regen on
dry ground), `dryKindling` (bombs blast wider), `gullsTally` (dropped pickups
last twice as long), `chandlersEye` (shops charge a quarter less).

*MID case — general:* `splitFang`, `ballastHeart`, `barnacleSkin`,
`quartermaster` (+2 Reefseed capacity), `lamplighter` (dark rooms less dark),
`bosunsWhistle`, `potHauler` (thrown pots and rocks hit twice as hard), `coilrope`.

*HIGH case — submerged:* `gillcarve`, `riptideFin` (swim half again as fast),
`anemonesGift` (contact damage from sea creatures halved), `drownedLantern`
(dark rooms less dark), `pressureScar` (diving and surfacing take half as long),
`kelpBraid` (currents push half as hard), `brineSkin` (hazard damage halved),
`ballastLung` (draw the sword on the seafloor).

*Any case — the interesting ones:* `wrackbone` (double sword damage, double
damage taken), `neapCharm` (charms linger three seconds after the tide leaves
them), `fishermansRegret` (the case one level below the tide stays awake too),
`deadweight` (no current can move you, and you are slower everywhere),
`hagstone` (one hit in four passes straight through you), `seawolfsTooth` (your
sword knocks enemies twice as far).

**Two worth building a loadout around.** `fishermansRegret` effectively doubles
your live charms at MID and HIGH. `neapCharm` covers the three seconds after you
sound the conch, which is exactly the window in which most tide puzzles get you
hit.

## Caves, shops and secrets

| Place | Entrance | Holds |
|---|---|---|
| `cave1/0,0,0` Bluff Grotto | `overworld/0,3,7` (3,2) | Chest with 30 rupees; **Heart Piece 1**; big chest with the **Noble Sword** at 4 Essences |
| `cave2/0,0,0` Reef Hollow | `overworld/0,9,7` (4,3) | Big chest with the **Kilnshell**; a `rupee20` behind drift-tangle; a `rupee20` and **Heart Piece 2**, both needing **LOW tide** to reach |
| `cave3/0,0,0` Salt Pan Vault | `overworld/0,9,1` (3,2), behind the vanes | Big chest with the **Bottled Tide** case |
| `cave4/0,0,0` Palace Porch | `overworld/0,15,1` (4,1), behind the vanes | 20 rupees |
| `cave6/0,0,0` Slackwater Cave | `overworld/0,1,2` (3,1) — a sea cave, open at **LOW tide** only | **Heart Piece 18** |
| `lighthouse` The Lighthouse | `overworld/0,0,0` (1,4)-(2,4), the tower's door | The keeper; the lamp up the stair (the dark lighthouse) |
| `cave18/0,0,0` Lightkeeper's Cove | `overworld/0,0,1` (8,0) — cliff until the lighthouse is lit | Chests with the **Lamplighter's Wick** and 100 rupees |
| `cave5/0,0,0` Hollow Den | `overworld/0,3,6` (4,1) — a cracked wall; **bomb it** | 100 rupees (its piece moved to the Root Cellar, S248) |
| `cave19/0,0,0` Root Cellar | `overworld/0,8,4` (3,3) — a cracked wall; **bomb it** | A block puzzle (LOW, then MID): **Heart Piece 19** |

The Salt Pan Vault and the Palace Porch are the one-room ruins of what used to be
two more dungeons. Each kept the item its dungeon used to hand over. The notices
inside both are the only explanation you get.

**The Tidewatch Shop** (`houseShop/0,0,0`, from `overworld/0,5,7` at (4,4)):

| Stock | Price | Notes |
|---|---|---|
| Wooden Shield (`shield`) | 30 | One time only |
| Bombs, 4 | 20 | **Refused** until you own the bag from `d2/1,5,3` |
| Heart | 10 | |
| Bottled Tide | 40 | **Refused** until you own the case from `cave3/0,0,0` |
| `ballastHeart` charm | 80 | One time only |

**The business scrubs** (S256): three merchants who live under a bush in a
cave, as Seasons' do. A bush growing in a cave is one of them: walk right up
to it and he pops out, wearing it. Each sells one thing, and says no rather
than take your money if you have nothing to carry it in, are short of
Rupees, or are already full.

| Where | Way in | Sells | Price |
|---|---|---|---|
| `cave8/0,0,0` Stump Cellar | The islet in Stump Pool, `overworld/0,7,5`: its mouth is above water at **LOW** only, along the sandbar | 10 Reefseeds — **the only place that sells them** | 20 |
| `cave13/0,0,0` Driftwood Cellar | A stair under a bush on Pale Strand, `overworld/0,14,9`: cut the bush | 10 Bombs (the shop's late stack is 40) | 30 |
| `cave4/0,0,0` Palace Porch | As above, behind the vanes | 1 Bottled Tide (the shop's is 40) | 30 |

Once you own the Reefseed, seeds also drop from grass, pots and enemies, and
five seed patches inside the Drowned Wood Shrine hold three each (taken once
for good). Run low and the Stump Cellar is where you buy more (the Parrots'
Roost's orange parrot says so too).

The **Chandler's Eye** charm (`chandlersEye`, LOW case) takes a quarter off every
one of those prices, including the scrimshander's 60 and the scrubs'.

**Other interior rooms:** `houseHearth/0,0,0` (a small rupee pickup and two
villagers), `houseSandpiper/0,0,0` (a small rupee pickup), `houseMaku/0,0,0` (the
Maku Tree and Farore), `houseNets/0,0,0` (Ossa).

## Region gates

Six regions, four real gates, and one of them is not an item at all.

| Region | Sealed by | Opened by | Where |
|---|---|---|---|
| Sunken Marsh | Cracked cliff | **`bombs`** | `overworld/0,2,7` and `overworld/0,1,6` — both entrances |
| Cliffs of Kell, and everything north | Cracked boulder | **`bombs`** | `overworld/0,3,4` The Deep Cut |
| Salt Pans, and the Reef Palace behind them | Salt vanes | **`rod`** | `overworld/0,9,2`, `overworld/0,10,1` |
| Abyssal approach | The Keep's iron seal | **The Maku Tree at 5 Essences.** No item touches it | `overworld/0,2,2` Upper Kell, `overworld/0,2,1` Abyss Stair |
| Bog Stair, two northern Marsh screens | Boulders | **`dredge`** | `overworld/0,1,5` Marsh Stair |
| Coral Reef | *(nothing)* | — | The hop is base moveset; a one-tile chasm stops nobody |
| Drowned Wood | *(nothing by tile)* | — | Level design only |

The Keep's road being a **story** gate rather than an item gate is not
decoration. It used to be a Dredge Line gate, and the Dredge Line is inside the
Keep — the road was locked by the thing that unlocked it. The Dredge Line keeps a
real overworld verb on the Marsh Stair boulders and on every buried cache, and
nothing on the critical path hangs off it.

---

# Part IV — Appendices

## Enemy list

| id | Behaviour, and how to deal with it |
|---|---|
| `octorok` | Wanders and spits rocks along its facing axis. Approach off-axis. |
| `octorokSea` | The aquatic cousin; only present at higher tides. Drop the water. |
| `crab` | Scuttles sideways, **shielded from the front**. Hit it from the side or behind. |
| `zol` | A slime that **splits** into `gel` when struck. Kill both halves. |
| `gel` | The small half. Fast, fragile. |
| `keese` | Erratic flier; ignores terrain. Wait for it to come to you. |
| `leever` | Burrows and surfaces near you. Keep moving. |
| `bubble` | **Invulnerable** drifting hazard. Go round it. |
| `beamos` | Static; fires whenever you are in line with it. Never cross its axis. |
| `beetle` | Charges in straight lines. Stand off the line. |
| `tektite` | Hops at you across water. |
| `wisp` | Circles a point and shoots rings. |
| `urchin` | Harmless until the tide covers it, then it drifts. Deal with it at LOW. |
| `moblin` | Throws spears; retreats when you close. Close anyway. |
| `stalfos` | Skittish skeleton — **hops away from your sword**. Corner it. |
| `darknut` | Armoured knight, **only vulnerable from behind**. Or ring the `rod`. |
| `wizzrobe` | Blinks in, fires, blinks out. Hit it in the window. |
| `anglerfry` | Hangs in deep water; lunges when you swim near. Drain, or dredge it out. |
| `barnacle` | Fixed; opens to spit, shielded while shut. |
| `jellyfish` | Drifts with the tide, stings on contact. Less water, less drift. |
| `siren` | Surfaces to sing a shot, submerges to dodge. |
| `pincer` | An eel head on a tether, lunging out of its burrow. |

## Boss and miniboss list

| Boss | id | HP | Dungeon | Tide hook |
|---|---|---|---|---|
| Gohmaraq, the Tidewash Claw | `gohmaraq` | 24 | D1 | **LOW** dries the shell — the eye stays open twice as long |
| Anemos, the Crowned Column | `anemos` | 30 | D2 | **HIGH** — it feeds four times as long as at LOW |
| Gloomtide, the Bogwater Maw | `gloomtide` | 36 | D3 | **Off MID** — the current only runs at MID and it rides it. It keeps forcing MID back |
| Wyverna, the Sea Wyvern | `wyverna` | 44 | D4 | **LOW** — beached and permanently open. She refloods on a timer |
| Rootmaw, the Drowned Wood | `rootmaw` | 52 | D5 | **LOW** — roots bare and the mouth cannot shut. At HIGH it heals |
| Brinehulk, the Salt Colossus | `brinehulk` | 60 | D6, guarding the Boss Key | **HIGH** softens the crust but enrages it; MID is the honest answer |
| Nereth, the Drowned King | `nereth` | 80 | D6 | **Break his pin.** Three phases, three pins; phase 4 he cycles the sea himself |

| Miniboss | id | HP | Dungeon | Tide hook |
|---|---|---|---|---|
| Clawcrab | `clawcrab` | 14 | D1 | Faster at LOW — fight it wet |
| Reefguard | `reefguard` | 16 | D2 | **HIGH** holds its plate open far longer |
| Bogmaw | `bogmaw` | 15 | D3 | **Off MID** and it wallows |
| Ironknight | `ironknight` | 18 | D4 | **HIGH** seizes its joints — permanently open |
| Thornvine | `thornvine` | 16 | D5 | **LOW** wilts it; a third longer between volleys |
| Tideshade | `tideshade` | 20 | D6 | Below HIGH — its rings are eight shots at HIGH, six otherwise |

Three more are defined in the data and **placed in no room**: `thalassor`, the
Palace Eel, and the minibosses `saltwraith` and `gustharpy`. They are the
leftovers of the eight-dungeon layout this game was consolidated down from — the
Reef Palace and the Salt Pan Vault, which survive as the one-room ruins
`cave4/0,0,0` and `cave3/0,0,0`. You cannot fight them, and nothing in the game
asks you to.

## Tide tile reference

Outdoors, digits in a room grid mean:

| Char | Tile | LOW | MID | HIGH |
|---|---|---|---|---|
| 1 | sandbar | dry | wadeable | deep |
| 2 | tide pool | wet sand | wadeable | deep |
| 3 | shoal | dry | dry | covered |
| 4 | seafloor | walkable | — | — |
| 5 | channel | wadeable | — | — |
| 6 | reef flat | exposed | — | — |
| 7 | reef deep | wadeable | deep | deep |
| 8 | tide rock | stone | stone | drowned |
| 9 | drown wall | wall | wall | **swim over it** |
| 0 | tide grass | meadow | meadow | flooded |

Indoors:

| Char | Tile | LOW | MID | HIGH |
|---|---|---|---|---|
| 0 | sump | **open pit** | over your head | over your head |
| 1 | sluice | dry | shallow | deep |
| 2 | basin | dry | damp | shallow |
| 3 | well | shallow | deep | deep |
| 4 | drain | **open pit** | water | water |
| 5 | drowned channel | wadeable | — | — |
| 6/7 | race | wadeable | current | current |
| 8 | tide rock | stone | stone | drowned |
| 9 | drown wall | wall | wall | swim over |

Two indoor tiles are **not** digits, and that is the point of them:

- **Torrent** — deep at every level, running harder than you can swim. The only
  answer is the Cleats' floor mode.
- **Drowned bole** — a tree that stands at LOW and MID and is open water at
  HIGH. A thrown Reefseed stops at its foot and sails over it respectively.

## How this guide was verified, and what it cannot promise

Everything above is read out of the shipped data. The room keys, chest contents,
enemy placements, key counts, puzzle coordinates, boss HP totals, phase
thresholds, attack timers and tide hooks are all taken from `src/data/` and
`src/game/`, not from the design documents, and `node tools/check-guide.mjs`
proves that every room reference, item id and charm id named here resolves
against the live registry and that no Heart Piece in the data is missing from
the list.

The route claims are backed by the repo's own checkers:
`check-progression.mjs` floods the overworld in acquisition order and reaches
120/120 screens with 6/6 dungeons cleared; `check-overworld.mjs` proves each gate
seals its region and opens with its key; `check-anchor.mjs`, `check-lens.mjs`,
`check-cleats.mjs`, `check-bellows.mjs`, `check-reefseed.mjs` and
`check-dredge.mjs` each prove that the puzzle rooms in their dungeon cannot be
crossed without that dungeon's item and can be with it — which is where the exact
stand-here, face-this-way, at-this-tide solutions in Parts 8 through 16 come
from; `check-hearts.mjs` counts the pieces and the cap; `check-trade.mjs` plays
the Coastwise Chain end to end in-engine and then rings the Colonnade's grate
with the Rod that comes out of it; `check-torches.mjs` confirms something in the
engine actually emits the fire action the Kilnshell relies on, and that no
torch-gated key is ever the only key standing between a player and the room it
opens — the Coral Spire's Torch Cell key is deliberately redundant with Rising
Chamber's for exactly that reason.

### Played to the end

`check-playthrough.mjs` plays a new game from the title screen to the ending
in the real engine, with nothing granted from outside: all six dungeons in
order, every key earned and spent, the Coastwise Chain walked, every boss beaten
in real combat, Nereth killed, the sixth Essence claimed and the ending cutscene
played. The route above is the route it takes.
