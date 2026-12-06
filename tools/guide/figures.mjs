// Every picture in the guide, as a raw capture plus markup. See annotate.mjs.
// Marks: { n, at } numbered badge · { ring } circle · { path, dash } arrow ·
// { box: [x0,y0,x1,y1] } dashed box · { text, at, anchor } label ·
// { tag, corner } corner caption · { trail: { from, to } } the route's own
// footsteps between two directives. `at`-style points are room tiles
// ([tx, ty]; on a stitched map [rx, ry, tx, ty]); the `...px` forms are raw
// source pixels.
const D1 = ['3,7','3,6','2,6','3,5','2,5','4,5','3,4','2,4','4,4','3,3','2,3','3,2','4,2','5,2','5,1','4,1','5,3','4,3','2,2','1,2','1,3','1,1','2,1','3,1'];
const ow = (cols, rows, t = 1) => { const a = []; for (const ry of rows) for (const rx of cols) a.push(`ow-t${t}-${rx}-${ry}`); return a; };
import { DUNGEON_ROOMS } from './rooms-list.mjs';
// Every room of one floor of a dungeon, as stitched-map sources.
const floorRooms = (map, f) => DUNGEON_ROOMS[map].filter(k => k.startsWith(f + ',')).map(k => `${map}map-${k.replace(/,/g, '-')}`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LOW = { tag: 'LOW TIDE' }, MID = { tag: 'MID TIDE' }, HIGH = { tag: 'HIGH TIDE' };
// A throw: where to stand, which way the Anchor flies, and the 5x5 patch it holds.
const throwAt = (n, sx, sy, tx, ty) => [
  { ring: [sx, sy] },
  { path: [[sx, sy], [tx, ty]], w: 5 },
  { box: [tx - 2, ty - 2, tx + 2, ty + 2] },
  { n, at: [sx, sy], off: [-13, -11] },
];

export const FIGURES = [
  // ------------------------------------------------------------ how to play
  { out: 'title', src: 'title', scale: 3 },
  { out: 'hud', src: 'village-hud', scale: 3, marks: [
    // The status bar as S167 re-laid it: B, A (with its L-1), the tide
    // gauge, the rupees, the hearts. Numbers sit just under the bar.
    { n: 1, atpx: [11, 24] }, { n: 2, atpx: [50, 24] }, { n: 3, atpx: [74, 24] },
    { n: 4, atpx: [94, 24] }, { n: 5, atpx: [118, 24] },
  ] },
  { out: 'menu', src: 'menu-anchor', scale: 3, marks: [
    { ringpx: [11, 8], r: 9 }, { ringpx: [43, 8], r: 9 }, { ringpx: [125, 32], r: 10 },
    { text: 'on B', atpx: [12, 18], anchor: 's', size: 12 }, { text: 'on A', atpx: [43, 18], anchor: 's', size: 12 },
    { text: 'the item under the cursor', atpx: [80, 110], anchor: 's', size: 12 },
  ] },
  { out: 'conch-wave', src: 'd1-mouth-conch', scale: 3, marks: [
    { pathpx: [[66, 34], [66, 17]], w: 3 }, { text: 'the tide gauge: H', atpx: [66, 34], anchor: 's', size: 12 },
  ] },
  // ---------------------------------------------------- the opening (S159)
  { out: 'ow-opening', scale: 2, map: { rooms: ow(range(4, 8), [7, 8, 9]) }, marks: [
    { trail: { from: 0, to: 25 }, w: 4 },
    { n: 1, at: [4, 9, 2, 2] }, { n: 2, at: [7, 7, 1, 6] }, { n: 3, at: [6, 9, 4, 1] },
    { n: 4, at: [8, 9, 4, 4] }, { n: 5, at: [4, 7, 4, 1] },
  ] },
  { out: 'intro-wake', src: 'intro-wake-whole', scale: 3, marks: [{ ring: [2, 2] }, { text: 'Teel', at: [2, 3.2], anchor: 's', size: 12 }] },
  { out: 'intro-teel', src: 'intro-teel', scale: 3 },
  { out: 'intro-wenna', src: 'intro-wenna', scale: 3 },
  { out: 'intro-gull', src: 'intro-gull-whole', scale: 3, marks: [{ ring: [4, 1] }, { text: 'the Shipwright\'s Hollow', at: [4, 2.2], anchor: 's', size: 12 }] },
  { out: 'intro-hollow', src: 'intro-hollow-whole', scale: 3, marks: [
    { ring: [4, 2] }, { path: [[4, 2.6], [4, 1.4]], w: 4 }, { text: 'walk up the gap:\nthe block slides back', at: [2, 1.4], anchor: 'c', size: 12 },
    { ring: [6, 1] }, { text: 'the sword', at: [7.4, 2.4], anchor: 'c', size: 12 },
  ] },
  { out: 'intro-sword', src: 'intro-sword', scale: 3 },
  { out: 'intro-tern', src: 'intro-tern-whole', scale: 3, marks: [{ ring: [4, 4] }, { text: 'Farore\'s shrine', at: [4, 5.2], anchor: 's', size: 12 }] },
  { out: 'intro-farore', src: 'intro-farore', scale: 3 },
  { out: 'intro-conch', src: 'intro-conch', scale: 3 },
  { out: 'intro-maku', src: 'intro-maku', scale: 3 },
  { out: 'side-race', src: 'ow-t1-3-9', scale: 2, marks: [{ ring: [1, 3] }] },
  { out: 'side-slack', src: 'ow-t0-1-2', scale: 2, marks: [{ ring: [3, 1] }, LOW] },
  { out: 'ow-to-grotto', scale: 2, map: { rooms: ow(range(3, 11), [7, 8]) }, marks: [
    { trail: { from: 30, to: 60 }, w: 4 },
    { n: 1, at: [4, 7, 5, 4] }, { n: 2, at: [3, 7, 3, 2] }, { n: 3, at: [9, 7, 4, 3] }, { n: 4, at: [11, 8, 4, 2] },
  ] },

  // ------------------------------------------------------------------- D1
  { out: 'd1-map', scale: 1, map: { rooms: D1.map(k => 'd1map-t1-' + k.replace(',', '')) }, marks: [
    { n: 1, at: [3, 7, 7, 5] }, { n: 2, at: [3, 5, 7, 7] }, { n: 3, at: [2, 5, 7, 5] }, { n: 4, at: [4, 5, 7, 4] },
    { n: 5, at: [2, 4, 7, 6] }, { n: 6, at: [4, 4, 7, 7] }, { n: 7, at: [3, 4, 7, 1] }, { n: 8, at: [3, 3, 7, 1] },
    { n: 9, at: [3, 2, 7, 4] }, { n: 10, at: [4, 2, 6, 5] }, { n: 11, at: [5, 2, 7, 1] }, { n: 12, at: [5, 1, 8, 5] },
    { n: 13, at: [4, 1, 7, 6] }, { n: 14, at: [5, 3, 20, 7] }, { n: 15, at: [4, 3, 7, 4] }, { n: 16, at: [4, 3, 12, 9] },
    { n: 17, at: [2, 2, 8, 5] }, { n: 18, at: [1, 1, 7, 5] }, { n: 19, at: [2, 1, 7, 5] }, { n: 20, at: [3, 2, 7, 1] },
    { n: 21, at: [3, 1, 7, 6] },
  ] },
  { out: 'd1-mouth', src: 'd1-mouth-low-whole', marks: [
    { ring: [7, 6] }, { text: 'Stand on dry stone and\nplay the conch TWICE:\nMID → HIGH → LOW', at: [7, 7], anchor: 's' },
    { path: [[7, 5.4], [7, 0.4]], w: 5 }, LOW,
  ] },
  { out: 'd1-drink-mid', src: 'd1map-t1-36', marks: [{ text: 'At MID these wells\nare over your head', at: [7, 5], anchor: 'c' }, MID] },
  { out: 'd1-drink-low', src: 'd1-drink-whole', marks: [
    { path: [[7, 9.6], [7, 0.4]], w: 5 }, { text: 'Bone Cell\n(optional)', at: [0.5, 5], anchor: 'e', size: 12 }, LOW,
  ] },
  { out: 'd1-hall', src: 'd1-hall-whole', marks: [
    // S204: three plates in three pools, each pressed while ankle-deep.
    { n: 1, at: [3, 2], off: [14, 12] }, { text: 'LOW', at: [3, 3.9], anchor: 'n', size: 11 },
    { n: 2, at: [11, 2], off: [-14, 12] }, { text: 'MID', at: [11, 3.9], anchor: 'n', size: 11 },
    { n: 3, at: [3, 8], off: [14, -12] }, { text: 'HIGH', at: [3, 6.6], anchor: 's', size: 11 },
    { ring: [7, 6] }, { text: 'fairy', at: [7, 6.8], anchor: 's', size: 12 },
    { text: 'Map', at: [0.4, 5], anchor: 'e', size: 12 }, { text: 'Chartstone', at: [14.6, 5], anchor: 'w', size: 12 },
    { text: 'Tide Gallery', at: [7, 0.3], anchor: 's', size: 12 },
  ] },
  { out: 'd1-hall-push', src: 'd1-hall-push1', marks: [] },
  { out: 'd1-mapalcove', src: 'd1-mapalcove-whole', marks: [
    { ring: [7, 5] }, { path: [[13.6, 5], [8.2, 5]], w: 5 }, { text: 'Dungeon Map', at: [7, 6.6], anchor: 's', size: 13 },
  ] },
  { out: 'd1-chart', src: 'd1-chart-whole', marks: [
    { path: [[0.6, 5], [4, 5], [4, 6], [6.6, 6]], w: 5 }, { ring: [7, 6] },
    { text: 'stand below the chest,\nface up, press A', at: [7, 7], anchor: 's', size: 13 },
  ] },
  { out: 'd1-gallery', src: 'd1-gallery-whole', marks: [
    { ring: [7, 0] }, { text: 'locked: needs a Small Key', at: [7, 1.1], anchor: 's', size: 13 },
    { text: '← Crab Pit\n   (key 1)', at: [0.4, 5], anchor: 'e', size: 12 }, { text: 'Switch Room →\n(key 2)', at: [14.6, 5], anchor: 'w', size: 12 },
  ] },
  { out: 'd1-crabpit', src: 'd1-crabpit-whole', marks: [
    { ring: [7, 5] }, { text: 'the key drops here', at: [7, 5.8], anchor: 's', size: 12 },
  ] },
  { out: 'd1-crabpit-key', src: 'd1-crabpit-key', marks: [] },
  { out: 'd1-switch', src: 'd1-switch-whole', marks: [
    // S204: two pockets in the dais, a well mouth west and a drain mouth east.
    { n: 1, at: [4, 3], off: [-12, -12] }, { path: [[4, 3.2], [4, 5], [5.8, 5]], w: 5 },
    { text: 'LOW', at: [5, 3.9], anchor: 's', size: 11 },
    { n: 2, at: [10, 7], off: [12, 12] }, { path: [[10, 6.8], [10, 5], [8.2, 5]], w: 5 },
    { text: 'MID', at: [9, 3.9], anchor: 's', size: 11 },
    { ring: [7.5, 7], r: 18 }, { text: 'key + heart', at: [7.5, 8], anchor: 's', size: 12 },
  ] },
  { out: 'd1-gallery-door', src: 'd1-gallery-door', marks: [] },
  { out: 'd1-stair', src: 'd1-stair-whole', marks: [
    { ring: [7, 0] }, { text: 'second key door', at: [7, 1.1], anchor: 's', size: 13 },
    { text: 'Weeping Wall\n(optional)', at: [0.4, 5], anchor: 'e', size: 12 },
    { box: [12, 8, 12, 8], solid: true }, { text: 'both wings’ stairs\nbring you up here', at: [11.5, 9.4], anchor: 'nw', size: 12 },
  ] },
  { out: 'd1-sluicegate', src: 'd1-sluicegate-whole', marks: [
    { n: 1, at: [7, 2], off: [-14, -8] }, { ring: [7, 2] }, { text: 'stand above the chest,\nface down, press A', at: [9.2, 2], anchor: 'e', size: 12 },
    { ring: [7, 0] }, { text: 'BOSS DOOR (later)', at: [8, 0.2], anchor: 'e', size: 12 },
    { text: 'east wing →', at: [14.6, 5], anchor: 'w', size: 12 }, { text: '← west wing\n(later)', at: [0.4, 5], anchor: 'e', size: 12 },
  ] },
  { out: 'd1-anchor-get', src: 'd1-anchor-get', marks: [] },
  { out: 'd1-pipe', src: 'd1-pipe-throw-whole', marks: [
    ...throwAt(1, 6, 7, 6, 5), { text: 'held at LOW', at: [6, 2.2], anchor: 'n', size: 12 }, LOW,
  ] },
  { out: 'd1-pipe-mid', src: 'd1-pipe-mid-whole', marks: [
    { n: 2, at: [2, 2] }, { text: 'conch once:\nLOW → MID', at: [2.8, 2], anchor: 'e', size: 12 },
    { path: [[6, 5], [13.8, 5]], w: 5 }, { n: 3, at: [11, 3.6] }, MID,
  ] },
  { out: 'd1-chamber-mid', src: 'd1-chamber-whole', marks: [
    { text: 'At MID: deep water,\nand two fish', at: [7, 5], anchor: 'c', size: 13 }, MID,
  ] },
  { out: 'd1-chamber-low', src: 'd1-chamber-low-whole', marks: [
    { path: [[0.6, 5], [1, 5], [1, 1], [7, 1], [7, 0.3]], w: 5 }, LOW,
  ] },
  { out: 'd1-race', src: 'd1-race-throw-whole', marks: [
    { path: [[7, 9.6], [7, 8], [11, 8], [11, 3], [8.6, 3]], w: 4, dash: true },
    ...throwAt(1, 8, 3, 8, 5), LOW,
  ] },
  { out: 'd1-race-mid', src: 'd1-race-mid-whole', marks: [
    { n: 2, at: [12, 2] }, { text: 'conch once → MID', at: [12, 3], anchor: 's', size: 12 },
    { path: [[8, 5], [0.4, 5]], w: 5 }, MID,
  ] },
  { out: 'd1-keyvault', src: 'd1-keyvault-whole', marks: [
    { path: [[14.4, 5], [9, 5], [9, 4], [7.6, 4]], w: 5 }, { ring: [7, 4] },
    { text: 'stand above the chest,\nface down, press A', at: [7, 6.3], anchor: 's', size: 12 },
  ] },
  { out: 'd1-keyvault-key', src: 'd1-keyvault-key', marks: [] },
  { out: 'd1-race-back', src: 'd1-race-mid-whole', marks: [
    { path: [[0.4, 5], [10, 5], [10, 8], [7, 8], [7, 9.6]], w: 5 }, MID,
    { text: 'the Anchor is still here,\nso the way back is open', at: [4, 2], anchor: 'c', size: 12 },
  ] },
  { out: 'd1-chamber-back', src: 'd1-chamber-low-whole', marks: [
    { path: [[7, 0.4], [7, 1], [12, 1], [12, 9], [7, 9], [7, 9.6]], w: 5 }, LOW,
  ] },
  { out: 'd1-den', src: 'd1-den-whole', scale: 2, marks: [
    { ring: [20, 5], r: 18 }, { text: 'Clawcrab', at: [20, 3.4], anchor: 'n', size: 13 },
    { ring: [0, 5] }, { text: 'key door\n(after the fight)', at: [0.8, 5], anchor: 'e', size: 12 }, MID,
  ] },
  { out: 'd1-den-fight1', src: 'd1-den-fight1', marks: [] },
  { out: 'd1-den-fight2', src: 'd1-den-fight2', marks: [] },
  { out: 'd1-gauges', src: 'd1-gauges-throw-whole', marks: [
    ...throwAt(1, 4, 6, 4, 4),
    { ring: [3, 2] }, { text: 'keep this well EMPTY', at: [3.8, 1.3], anchor: 'e', size: 11 },
    { ring: [11, 2] }, { text: 'this one must fill', at: [10.2, 3.1], anchor: 'w', size: 11 },
    { ring: [7, 7] }, LOW,
  ] },
  { out: 'd1-gauges-open', src: 'd1-gauges-open-whole', marks: [
    { n: 2, at: [9, 5] }, { text: 'conch twice:\nLOW → MID → HIGH', at: [9.8, 5], anchor: 'e', size: 12 },
    { path: [[7, 6], [7, 8], [3.6, 8]], w: 5 }, { ring: [3, 8] }, { text: 'Heart', at: [3, 9.2], anchor: 's', size: 11 },
    { path: [[4, 9], [11.4, 9]], w: 4, dash: true }, { text: 'stairs', at: [12.5, 8.6], anchor: 'n', size: 11 }, HIGH,
  ] },
  { out: 'd1-sluice-1', src: 'd1-sluice-throw1-whole', marks: [...throwAt(1, 11, 7, 11, 5), MID] },
  { out: 'd1-sluice-2', src: 'd1-sluice-throw2-whole', marks: [
    { n: 2, at: [11, 1.4] }, { text: 'conch twice → LOW', at: [10.3, 1.4], anchor: 'w', size: 12 },
    { path: [[11, 5], [8, 5], [7, 6], [6.3, 6.7]], w: 4, dash: true },
    ...throwAt(3, 6, 7, 6, 5), LOW,
  ] },
  { out: 'd1-sluice-3', src: 'd1-sluice-mid-whole', marks: [
    { n: 4, at: [6, 1.4] }, { text: 'conch once → MID', at: [6.8, 1.4], anchor: 'e', size: 12 },
    { path: [[6, 5], [0.4, 5]], w: 5 }, MID,
  ] },
  { out: 'd1-turn', src: 'd1-turn-whole', marks: [
    { path: [[14.4, 5], [11, 5], [11, 2], [7, 2], [7, 0.4]], w: 5 },
    { text: 'Weeping Cistern\n(optional) ↓', at: [7, 9.6], anchor: 'n', size: 12 },
  ] },
  { out: 'd1-drip', src: 'd1-drip-throw-whole', marks: [
    ...throwAt(1, 7, 8, 7, 6),
    { ring: [5, 6] }, { ring: [9, 6] }, { text: 'keep BOTH empty', at: [9.6, 7.4], anchor: 'w', size: 11 },
    { ring: [7, 1] }, { text: 'must fill', at: [10, 1.3], anchor: 'w', size: 11 },
    { ring: [14, 5] }, LOW,
  ] },
  { out: 'd1-drip-open', src: 'd1-drip-open-whole', marks: [
    { n: 2, at: [11, 3] }, { text: 'conch → HIGH', at: [11, 4], anchor: 's', size: 12 },
    { path: [[7, 5], [13.8, 5]], w: 5 }, HIGH,
  ] },
  { out: 'd1-bkvault', src: 'd1-bkvault-whole', marks: [
    { path: [[0.4, 5], [5, 5], [5, 3], [6.5, 3]], w: 5 }, { ring: [7, 3] },
    { text: 'stand above the chest,\nface down, press A', at: [7, 1.9], anchor: 'n', size: 12 },
    { path: [[7, 5], [9.6, 7]], w: 4, dash: true }, { text: 'stairs home', at: [10.5, 8], anchor: 's', size: 12 },
  ] },
  { out: 'd1-bosskey', src: 'd1-bosskey', marks: [] },
  { out: 'd1-bossdoor', src: 'd1-bossdoor', marks: [] },
  { out: 'd1-boss-intro', src: 'd1-boss-intro', marks: [] },
  { out: 'd1-boss-b', src: 'd1-boss-b', marks: [] },
  { out: 'd1-boss-c', src: 'd1-boss-c', marks: [] },
  { out: 'd1-essence', src: 'd1-essence', marks: [] },
];

// ------------------------------------------------------------ road to D2
FIGURES.push(
  { out: 'ow-leg2', scale: 1, map: { rooms: ow(range(4, 16), range(4, 8)) }, marks: [
    { trail: { from: 282, to: 345, every: 8 }, w: 3 },
    { n: 1, at: [5, 7, 4, 4] }, { n: 2, at: [12, 8, 6, 1] }, { n: 3, at: [15, 5, 4, 2] },
    { n: 4, at: [15, 8, 6, 4] }, { n: 5, at: [16, 4, 5, 5] },
  ] },
);

// ------------------------------------------------------------------- D2
FIGURES.push(
  { out: 'd2-map-f0', scale: 1, map: { rooms: floorRooms('d2', 0) }, marks: [
    { n: 1, at: [3, 6, 7, 5] }, { n: 2, at: [3, 4, 7, 2] }, { n: 3, at: [2, 4, 3, 5] },
  ] },
  { out: 'd2-map-f1', scale: 1, map: { rooms: floorRooms('d2', 1) }, marks: [
    { n: 4, at: [2, 5, 11, 6] }, { n: 5, at: [4, 4, 3, 3] }, { n: 6, at: [4, 5, 7, 6] }, { n: 7, at: [4, 3, 3, 6] },
    { n: 8, at: [4, 2, 12, 7] }, { n: 9, at: [5, 3, 7, 6] }, { n: 10, at: [5, 4, 7, 6] }, { n: 11, at: [3, 3, 2, 5] },
    { n: 12, at: [2, 2, 4, 7] }, { n: 13, at: [2, 1, 7, 4] }, { n: 14, at: [3, 2, 7, 2] }, { n: 15, at: [3, 1, 7, 7] },
  ] },
  { out: 'd2-landing', src: 'd2-landing-fairy-whole', marks: [{ ring: [7, 6] }, { text: 'fairy', at: [7, 7], anchor: 's', size: 12 }] },
  { out: 'd2-rising', src: 'd2-rising-whole', marks: [
    { n: 1, at: [6, 8] }, { text: 'LOW, red down', at: [8, 8.4], anchor: 'w', size: 11 },
    { path: [[7, 8], [7, 4.4]], w: 5 },
    { n: 2, at: [9, 4], off: [0, -14] }, { text: 'conch ONCE', at: [9.6, 4.4], anchor: 'w', size: 11 },
    { path: [[7, 4], [7, 1.4]], w: 5 }, { ring: [7, 1] },
    { path: [[3, 1], [1, 1], [1, 5]], w: 4, dash: true },
    { ring: [0, 5] }, { text: 'key door', at: [0.8, 6], anchor: 'w', size: 12 }, LOW,
  ] },
  { out: 'd2-turning', src: 'd2-turning-whole', marks: [
    { box: [9, 4, 13, 8] }, { text: 'Anchor holds\nthe wells', at: [12, 9.2], anchor: 's', size: 11 },
    { path: [[13, 5], [9, 5], [7, 5], [7, 0.4]], w: 5 }, MID,
  ] },
  { out: 'd2-sealed', src: 'd2-sealed-whole', marks: [
    { ring: [2, 1] }, { text: 'stand above the chest,\nface down, press A', at: [3, 1], anchor: 'e', size: 12 },
  ] },
  { out: 'd2-lens-get', src: 'd2-lens-get' },
  { out: 'd2-glass', src: 'd2-glass-whole', marks: [
    { text: 'Hold the Lens up to see and hit\nthe three Keese; the Piece of Heart\nappears here when they’re gone', at: [7, 5], anchor: 'c', size: 12 }, LOW,
  ] },
  { out: 'd2-fork', src: 'd2-fork1-valve-whole', marks: [
    { path: [[7, 9.6], [7, 7], [5, 6], [3.4, 6]], w: 4 }, { n: 1, at: [4, 6], off: [0, -14] },
    { ring: [2, 7] }, { n: 2, at: [2, 7], off: [-14, 0] },
    { path: [[3, 5.5], [3, 0.4]], w: 5 }, { n: 3, at: [3, 2], off: [14, 0] },
    { text: 'west shaft', at: [5, 1.5], anchor: 'c', size: 12 },
  ] },
  { out: 'd2-reefguard', src: 'd2-reefguard-whole', scale: 2, marks: [{ ring: [12, 5], r: 18 }, { text: 'Reefguard', at: [12, 3.3], anchor: 'n', size: 13 }] },
  { out: 'd2-reefguard-fight', src: 'd2-reefguard-fight' },
  { out: 'd2-bombvault', src: 'd2-bombvault-whole', marks: [{ ring: [6, 4] }, { text: 'stand to the left,\nface right, press A', at: [5.2, 4], anchor: 'w', size: 12 }] },
  { out: 'd2-bombs-get', src: 'd2-bombs-get' },
  { out: 'd2-whelk', src: 'd2-whelk-whole', marks: [{ ring: [7, 5] }, { text: 'Piece of Heart', at: [7, 6], anchor: 's', size: 12 }] },
  { out: 'd2-ascent', src: 'd2-ascent-whole', scale: 2, marks: [
    { ring: [0, 16] }, { text: 'key door', at: [0.8, 16], anchor: 'e', size: 12 },
    { ring: [7, 0] }, { text: 'boss door', at: [8, 0.3], anchor: 'e', size: 12 },
    { ring: [14, 5] }, { text: 'from Reefguard Hall', at: [13.2, 5], anchor: 'w', size: 11 },
  ] },
  { out: 'd2-soundfork', src: 'd2-soundfork-valve-whole', marks: [
    { path: [[7, 9.6], [7, 8], [3, 8], [3, 6.4]], w: 4 }, { n: 1, at: [3, 7], off: [-14, 0] },
    { ring: [4, 5] }, { n: 2, at: [4, 5], off: [14, 0] },
    { path: [[3, 4.5], [3, 0.4]], w: 5 }, { n: 3, at: [3, 2], off: [-14, 0] },
  ] },
  { out: 'd2-bosskey', src: 'd2-bosskey-whole', marks: [{ ring: [7, 1] }, { text: 'stand above, face down, A', at: [8, 1], anchor: 'e', size: 12 }] },
  { out: 'd2-boss-intro', src: 'd2-boss-intro' },
  { out: 'd2-boss-b', src: 'd2-boss-b' },
  { out: 'd2-boss-d', src: 'd2-boss-d' },
);

// ---------------------------------------------------------- road to D3
const lbl = (t, at, anchor = 's', size = 12) => ({ text: t, at, anchor, size });
const chestFrom = (tx, ty, side) => {
  const st = { up: [tx, ty - 1], down: [tx, ty + 1], left: [tx - 1, ty], right: [tx + 1, ty] }[side];
  const face = { up: 'down', down: 'up', left: 'right', right: 'left' }[side];
  return [{ ring: st }, lbl(`stand here, face ${face}, A`, [st[0], st[1] + (side === 'down' ? 1 : -1)], side === 'down' ? 's' : 'n')];
};
FIGURES.push(
  { out: 'ow-leg3', scale: 1, map: { rooms: ow(range(1, 15), range(5, 8)) }, marks: [
    { trail: { from: 472, to: 507, every: 8 }, w: 3 },
    { n: 1, at: [2, 7, 8, 2] }, { n: 2, at: [1, 8, 4, 2] },
  ] },
  { out: 'ow3-bomb', src: 'ow3-causeway-whole', marks: [
    { ring: [8, 2] }, lbl('cracked boulder:\nbomb it from the right', [8, 3.2]),
  ] },
  { out: 'ow3-open', src: 'ow3-open-whole', marks: [{ path: [[9, 2], [2, 2], [0.3, 2]], w: 4, dash: true }, LOW] },

  // ------------------------------------------------------------------- D3
  { out: 'd3-map', scale: 1, map: { rooms: floorRooms('d3', 1) }, marks: [
    { n: 1, at: [3, 6, 7, 5] }, { n: 2, at: [2, 5, 7, 6] }, { n: 3, at: [3, 5, 11, 7] }, { n: 6, at: [4, 5, 7, 5] },
    { n: 8, at: [3, 4, 7, 1] }, { n: 9, at: [2, 4, 2, 2] }, { n: 11, at: [4, 4, 7, 7] }, { n: 12, at: [3, 4, 7, 7] },
    { n: 13, at: [3, 4, 12, 3] }, { n: 15, at: [3, 3, 7, 6] }, { n: 16, at: [3, 3, 7, 2] },
    { n: 18, at: [2, 3, 7, 5] },
    { n: 19, at: [1, 3, 7, 4] }, { n: 20, at: [1, 2, 7, 6] }, { n: 21, at: [2, 2, 7, 7] }, { n: 22, at: [2, 1, 7, 7] },
    { n: 23, at: [4, 3, 7, 5] }, { n: 24, at: [5, 4, 7, 7] }, { n: 25, at: [6, 4, 14, 7] }, { n: 26, at: [6, 5, 14, 3] },
    { n: 27, at: [4, 2, 14, 5] }, { n: 28, at: [3, 2, 7, 3] }, { n: 29, at: [3, 1, 7, 7] },
  ] },
  // The Undercroft (S181), the floor under the Bog's middle.
  { out: 'd3-map-b1', scale: 1, map: { rooms: floorRooms('d3', 0) }, marks: [
    { n: 4, at: [3, 5, 12, 8] }, { n: 5, at: [3, 6, 1, 1] }, { n: 7, at: [4, 5, 12, 8] }, { n: 10, at: [2, 4, 3, 2] },
    { n: 14, at: [3, 4, 7, 5] }, { n: 17, at: [3, 3, 24, 5] }, { n: 17, at: [2, 3, 7, 5] },
  ] },
  { out: 'd3-nave', src: 'd3-nave-whole', marks: [{ ring: [7, 1] }, lbl('fairy, once the room is clear', [7, 1.9])] },
  { out: 'd3-nave-hole', src: 'd3-nave-whole', marks: [{ ring: [7, 5] }, lbl('a hole at LOW', [7, 7.2]), { ring: [1, 1] }, lbl('the stair back up', [2.2, 1], 'w')] },
  { out: 'd3-hub', src: 'd3-hub-whole', marks: [{ ring: [10.5, 7.5] }, lbl('this one', [10.5, 9.3]), LOW] },
  { out: 'd3-pens', src: 'd3-pens-whole', marks: [{ ring: [12, 8] }, lbl('Small Key', [12, 9.3]), { path: [[11, 7], [11, 5]], w: 4 }, lbl('off the ledge', [11, 4.6], 'n')] },
  { out: 'd3-landing', src: 'd3-landing-whole', marks: [{ ring: [1, 1] }, lbl('up to the Nave', [2.2, 1], 'w')] },
  { out: 'd3-sluice', src: 'd3-sluice-whole', marks: [{ ring: [7, 6] }, lbl('throw the Anchor here, at LOW', [7, 8.4]), { ring: [7, 5] }, LOW] },
  { out: 'd3-sluice-mid', src: 'd3-sluice-mid-whole', marks: [{ path: [[7, 7], [7, 5.3]], w: 4 }, lbl('the held patch stays dry: walk in', [7, 8.4]), MID] },
  { out: 'd3-drainweir', src: 'd3-drainweir-whole', marks: [...chestFrom(12, 8, 'left'), lbl('Small Key', [12, 6.8], 'n'), MID] },
  { out: 'd3-weir', src: 'd3-weir-whole', marks: [{ ring: [7, 0] }, lbl('key door', [8, 0.3], 'e')] },
  { out: 'd3-silt', src: 'd3-silt-whole', marks: [{ ring: [2, 2] }, lbl('stand still on the crack', [2, 3.2], 'n')] },
  { out: 'd3-rootcellar', src: 'd3-rootcellar-whole', marks: [...chestFrom(3, 2, 'left'), { text: 'Chartstone', at: [5.6, 2.4], anchor: 'w', size: 12 },
    { path: [[2, 3], [2, 5]], w: 4 }, lbl('off the ledge', [2.6, 5.4], 'w')] },
  { out: 'd3-reed', src: 'd3-reed-whole', marks: [{ ring: [7, 8] }, lbl('Piece of Heart\n(clear the room)', [7, 8.8]),
    { ring: [12, 2] }, lbl('a crack (optional)', [12, 3.2], 'n')] },
  // P6 (S182)
  { out: 'd3-weir-crack', src: 'd3-weir-crack-whole', marks: [{ ring: [7, 7] }, lbl('stand still on the crack', [7, 8.2], 'n'),
    { ring: [12.5, 1.5], r: 20 }, lbl('walled-in corner', [11, 1.5], 'e'), LOW] },
  { out: 'd3-reliquary-dark', src: 'd3-reliquary-dark-whole', marks: [{ ring: [5, 3] }, { ring: [9, 3] },
    lbl('two torches,\nand no fire here', [7, 5.4], 'n'), { ring: [13, 1] }, lbl('stair up', [12.2, 1], 'e')] },
  { out: 'd3-shell-drop', src: 'd3-shell-drop-whole', marks: [{ ring: [7, 7] },
    lbl('strike the Kilnshell facing the hole:\nit falls in. Then jump in after it.', [7, 8.4], 'n'), LOW] },
  { out: 'd3-reliquary-lit', src: 'd3-reliquary-lit-whole', marks: [{ ring: [5, 3] }, { ring: [9, 3] },
    lbl('throw the shell beside each torch', [7, 5.4], 'n')] },
  { out: 'd3-bosskey-get', src: 'd3-bosskey-get' },
  { out: 'd3-cistern', src: 'd3-cistern-whole', marks: [...chestFrom(7, 4, 'down'), lbl('deep water all round', [2.5, 2], 'c', 11)] },
  { out: 'd3-cleats-get', src: 'd3-cleats-get' },
  // P5 (S182)
  { out: 'd3-cistern-well', src: 'd3-cistern-well-whole', marks: [{ ring: [7, 2] }, lbl('the well: sink into it', [9, 2], 'e'), MID] },
  { out: 'd3-sump', src: 'd3-sump-plate-whole', scale: 2, marks: [{ ring: [7, 2] }, lbl('down the well', [7, 1.2], 'n'),
    { path: [[7, 2], [7, 5], [24, 5]], w: 4 }, { ring: [24, 5] }, lbl('the plate, on the bottom', [24, 7.4], 'n'),
    { ring: [0, 5] }, lbl('way out', [1, 6.4], 'n'), MID] },
  { out: 'd3-undertow-cellar', src: 'd3-undertow-cellar-whole', marks: [{ ring: [14, 5] }, lbl('the Sump\'s door', [13, 5], 'w'),
    { ring: [7, 10] }, lbl('south to the Root Cellar', [7, 9.2], 's')] },
  { out: 'd3-undertow', src: 'd3-undertow-whole', marks: [
    { path: [[14, 5], [0.4, 5]], w: 5 }, lbl('walk the FLOOR west\n(the surface current pushes east)', [7, 7.4], 's'),
  ] },
  { out: 'd3-vestry', src: 'd3-vestry-whole', marks: [
    { n: 1, at: [2, 3], off: [14, 0] }, lbl('HIGH: swim in, light', [5.2, 2], 'e'),
    { n: 2, at: [2, 7], off: [14, 0] }, lbl('then LOW: light the pool', [4.2, 8], 'e'),
    { ring: [7, 5] }, lbl('the key falls down here', [7, 6.2], 's'),
    { ring: [7, 0] }, lbl('key door', [8, 0.3], 'e'),
  ] },
  { out: 'd3-drain-gallery', src: 'd3-drain-gallery-whole', marks: [...chestFrom(7, 4, 'down'), lbl('Small Key', [7, 3.2], 'n')] },
  { out: 'd3-bogmaw', src: 'd3-bogmaw-whole', marks: [{ ring: [7, 5], r: 16 }, lbl('Bogmaw', [7, 6.2])] },
  { out: 'd3-roof', src: 'd3-roof-whole', marks: [{ ring: [7, 5] }, lbl('Piece of Heart', [7, 6])] },
  { out: 'd3-drain', src: 'd3-drain-whole', marks: [{ ring: [14, 5] }, lbl('locked: the\nGallery\'s key', [13, 3.6], 'w'),
    { trail: { from: 725, to: 737, every: 8 }, w: 4 }, { ring: [7, 8] }, lbl('fairy', [7, 9.2], 's'),
  ] },
  { out: 'd3-soundpool', src: 'd3-soundpool-sink-whole', scale: 2, marks: [
    { ring: [14, 5] }, lbl('plate on the bottom:\nsink onto it', [14, 3.2], 'n'), { ring: [22, 10] }, lbl('opens this door', [21, 9.3], 'w'),
  ] },
  { out: 'd3-weights', src: 'd3-weights-push-whole', scale: 2, marks: [
    { n: 1, at: [8, 5], off: [0, -14] }, { path: [[8.4, 5], [6.4, 5]], w: 5 }, lbl('at LOW, push the block\nonto the left plate', [7, 6.4]),
    { n: 2, at: [21, 6], off: [0, -14] }, { ring: [21, 6] }, lbl('then sink and stand\non this plate', [21, 7.4]),
    { ring: [11, 3] }, lbl('key', [11, 2.2], 'n'),
  ] },
  { out: 'd3-kelp', src: 'd3-kelp-whole', scale: 2, marks: [
    { trail: { from: 810, to: 816, every: 10 }, w: 4 }, lbl('swim with the current,\nthen sink for the last stretch', [14, 5], 'c'),
  ] },
  { out: 'd3-lockgallery', src: 'd3-lockgallery-whole', marks: [
    { ring: [2, 5] }, lbl('plate: opens the shortcut', [2.8, 5], 'e'), { ring: [7, 0] }, lbl('boss door', [8, 0.3], 'e'),
  ] },
  { out: 'd3-boss-intro', src: 'd3-boss-intro' },
  { out: 'd3-boss-a', src: 'd3-boss-a' },

  // ---------------------------------------------------------- road to D4
  { out: 'ow-leg4', scale: 1, map: { rooms: ow(range(1, 4), range(3, 8)) }, marks: [
    { trail: { from: 852, to: 883, every: 8 }, w: 3 },
    { n: 1, at: [3, 4, 9, 4] }, { n: 2, at: [1, 3, 6, 2] },
  ] },
  { out: 'ow4-deepcut', src: 'ow4-deepcut-whole', marks: [{ ring: [8, 4] }, lbl('rockfall: bomb it from the right', [8, 5.2])] },

  // ------------------------------------------------------------------- D4
  { out: 'd4-map', scale: 1, map: { rooms: floorRooms('d4', 0) }, marks: [
    { n: 1, at: [4, 6, 7, 7] }, { n: 2, at: [3, 5, 7, 1] }, { n: 3, at: [4, 4, 22, 5] }, { n: 4, at: [2, 4, 1, 5] },
    { n: 5, at: [1, 4, 7, 6] }, { n: 6, at: [1, 3, 4, 2] }, { n: 7, at: [0, 4, 10, 18] }, { n: 8, at: [1, 5, 7, 6] },
    { n: 9, at: [2, 3, 10, 8] }, { n: 10, at: [2, 2, 4, 6] }, { n: 11, at: [2, 1, 7, 3] }, { n: 12, at: [3, 3, 13, 6] },
    { n: 13, at: [4, 3, 6, 3] }, { n: 14, at: [5, 3, 24, 8] }, { n: 23, at: [5, 2, 1, 6] }, { n: 24, at: [4, 2, 7, 5] },
    { n: 25, at: [4, 1, 3, 3] }, { n: 26, at: [3, 2, 7, 2] }, { n: 27, at: [3, 1, 7, 7] },
  ] },
  // S184: the Sealed Cistern (2F) and the Wind Loft (3F).
  { out: 'd4-map-2f', scale: 1, map: { rooms: floorRooms('d4', 1) }, marks: [
    { n: 15, at: [6, 3, 9, 8] }, { n: 16, at: [5, 3, 7, 5] }, { n: 17, at: [5, 2, 7, 9] }, { n: 18, at: [4, 2, 12, 2] },
    { n: 20, at: [4, 2, 5, 5] }, { n: 21, at: [5, 2, 9, 5] }, { n: 22, at: [6, 2, 7, 7] },
  ] },
  { out: 'd4-map-3f', scale: 1, map: { rooms: floorRooms('d4', 2) }, marks: [
    { n: 19, at: [4, 2, 12, 3] }, { ring: [4, 2, 1, 1] }, { ring: [4, 2, 20, 1] }, { ring: [4, 2, 43, 1] },
  ] },
  { out: 'd4-basin', src: 'd4map-0-4-6', marks: [{ ring: [7, 5] }, lbl('key: swim to it at HIGH', [7, 9.2]), MID] },
  { out: 'd4-weir-ride', src: 'd4-weir-ride-whole', marks: [{ ring: [7, 1] }, lbl('locked door', [8, 0.4], 'e'), lbl('the channel must be flowing', [10, 8.4], 's')] },
  { out: 'd4-floor', src: 'd4-floor-plate-whole', scale: 2, marks: [
    { n: 1, at: [7, 2], off: [0, -14] }, lbl('roll it through\nthis well at LOW', [7, 5.4], 'n'),
    { n: 2, at: [13, 2], off: [0, -14] }, lbl('float it over\nthis one at MID', [13, 5.4], 'n'),
    { ring: [15, 2] }, lbl('blue up on the spot', [16, 2], 'e'),
    { ring: [22, 5] }, lbl('key', [22, 6.2]),
  ] },
  { out: 'd4-bellows-get', src: 'd4-bellows-get' },
  { out: 'd4-loft', src: 'd4-loft-blow-whole', marks: [
    { ring: [4, 1] }, { ring: [1, 1] }, { path: [[3.4, 1], [1.6, 1]], w: 5 }, lbl('stand on the shelf, face the wheel,\nhold the Bellows', [4.5, 2.2], 'nw'), MID,
  ] },
  { out: 'd4-ebb', src: 'd4-ebb-blow-whole', scale: 2, marks: [
    { ring: [10, 19] }, { ring: [13, 19] }, { path: [[10.6, 19], [12.4, 19]], w: 5 },
    lbl('swim in at HIGH, then LOW,\nthen blow', [11.5, 17.4], 'n'),
  ] },
  { out: 'd4-dsill', src: 'd4-dsill-blow-whole', marks: [
    { ring: [10, 9] }, { ring: [13, 9] }, { path: [[10.6, 9], [12.4, 9]], w: 5 }, lbl('swim in over the wall\nat HIGH, then blow', [10, 7.4], 'n'), HIGH,
  ] },
  { out: 'd4-gauge', src: 'd4-gauge-blow-whole', marks: [
    { ring: [1, 4] }, { path: [[4, 3], [11, 3], [11, 7], [3.6, 7]], w: 5 }, { ring: [3, 7] },
    lbl('blow it round: LOW, MID, HIGH', [7, 5], 'c'), lbl('the key drops here', [7, 1.6], 's'), MID,
  ] },
  { out: 'd4-spill', src: 'd4-spill-sail-whole', marks: [
    { path: [[9, 4], [9, 7.6]], w: 5 }, lbl('the broken bridge is sea:\nit sails over', [10, 5.5], 'w'), { ring: [9, 8] },
    { ring: [13, 9] }, lbl('chest', [12.4, 9], 'w'), HIGH,
  ] },
  { out: 'd4-race-brake', src: 'd4-race-brake-whole', marks: [
    { ring: [7, 1] }, lbl('key', [8, 1], 'e'), { ring: [7, 6] }, { path: [[7, 4.6], [7, 5.6]], w: 5 },
    lbl('blow at the pool: the platform stops', [9, 7.6], 'nw'), MID,
  ] },
  { out: 'd4-ironknight', src: 'd4-ironknight-whole', scale: 2, marks: [{ ring: [20, 5], r: 16 }, lbl('Ironknight', [20, 3.4], 'n'), HIGH] },
  { out: 'd4-ironknight-stair', src: 'd4-ironknight-stair-whole', scale: 2, marks: [{ ring: [24, 8] }, lbl('the stair up', [24, 9.3], 'n'), HIGH] },
  { out: 'd4-intake', src: 'd4-intake-whole', marks: [
    { ring: [9, 8] }, lbl('you come up here', [9, 9.3], 'n'), { path: [[8, 7], [3, 2.6]], w: 5 }, lbl('swim it at HIGH', [7, 5], 'c'), HIGH,
  ] },
  { out: 'd4-floattank', src: 'd4-floattank-whole', marks: [
    { ring: [9, 5] }, lbl('a ledge — the wind\ncannot stop it here yet', [10, 6.6], 'nw'), { ring: [5, 5] }, lbl('its race', [4.5, 7.4], 'n'), HIGH,
  ] },
  { out: 'd4-windloft', src: 'd4-windloft-whole', scale: 1, marks: [
    { n: 1, at: [20, 4], off: [-14, 0] }, { ring: [20, 1] }, lbl('swim the spikes at HIGH', [20, 7.2], 'n'),
    { n: 2, at: [40, 1], off: [-14, 0] }, { ring: [43, 1] }, lbl('ride the float at MID', [35, 6.2], 'n'),
    { n: 3, at: [4, 1], off: [14, 0] }, { ring: [1, 1] }, lbl('the shelf at MID', [5, 5.6], 'n'),
  ] },
  { out: 'd4-loft-mid', src: 'd4-loft-mid-blow-whole', marks: [
    { ring: [20, 4] }, { ring: [20, 1] }, { path: [[20, 3.4], [20, 1.6]], w: 5 }, lbl('one wheel over each tank below', [21, 6.4], 'nw'), HIGH,
  ] },
  { out: 'd4-westtank', src: 'd4-westtank-done-whole', marks: [
    { n: 1, at: [2, 1], off: [0, -14] }, lbl('push down', [3, 1], 'w'), { n: 2, at: [7, 7], off: [0, -14] }, lbl('push right', [7, 8.4], 'n'),
    { ring: [13, 3] }, lbl('key', [13, 4.2], 'n'), HIGH,
  ] },
  { out: 'd4-floattank-brake', src: 'd4-floattank-brake-whole', marks: [
    { ring: [9, 5] }, { ring: [5, 5] }, { path: [[7, 5], [5.6, 5]], w: 5 }, lbl('blow at the race as you reach the ledge', [8, 8.6], 'n'),
    { path: [[9.6, 5], [13, 5]], w: 4, dash: true }, HIGH,
  ] },
  { out: 'd4-easttank', src: 'd4-easttank-blow-whole', marks: [
    { ring: [7, 7] }, { ring: [7, 4] }, { path: [[7, 6.4], [7, 4.6]], w: 5 }, lbl('swim in at HIGH and blow', [9, 8.2], 'nw'),
    { ring: [5, 9] }, lbl('plate: the way home', [5.8, 9], 'e'), HIGH,
  ] },
  { out: 'd4-easttank-key', src: 'd4-easttank-key-whole' },
  { out: 'd4-crossed', src: 'd4-crossed-whole', marks: [
    { ring: [1, 6] }, lbl('plate: shortcut to the boss', [2, 7.2], 'nw'),
  ] },
  { out: 'd4-eastlook', src: 'd4-eastlook-whole', marks: [{ ring: [1, 3] }, lbl('Piece of Heart', [1.8, 3], 'e')] },
  { out: 'd4-gate', src: 'd4-gate-whole', marks: [{ ring: [7, 0] }, lbl('boss door: go in at LOW', [8, 0.3], 'e')] },
  { out: 'd4-boss-intro', src: 'd4-boss-intro' },
  { out: 'd4-boss-a', src: 'd4-boss-a' },

  // ---------------------------------------------------------- road to D5
  { out: 'ow5-noble', src: 'ow5-noble' },
  { out: 'ow-leg5', scale: 1, map: { rooms: ow(range(1, 9), range(3, 7)) }, marks: [
    { trail: { from: 1194, to: 1216, every: 8 }, w: 3 },
    { n: 1, at: [3, 7, 3, 2] }, { n: 2, at: [5, 4, 4, 3] },
  ] },

  // ------------------------------------------------------------------- D5
  { out: 'd5-map', scale: 1, map: { rooms: floorRooms('d5', 0) }, marks: [
    { n: 1, at: [2, 6, 7, 3] }, { n: 2, at: [4, 6, 7, 7] }, { n: 3, at: [2, 5, 7, 3] }, { n: 4, at: [1, 5, 7, 5] },
    { n: 5, at: [4, 5, 7, 5] }, { n: 6, at: [5, 5, 4, 3] }, { n: 7, at: [3, 5, 7, 1] }, { n: 8, at: [4, 4, 7, 8] },
    { n: 9, at: [2, 4, 1, 6] }, { n: 10, at: [1, 4, 7, 6] }, { n: 14, at: [3, 5, 12, 5] },
    { n: 15, at: [1, 3, 11, 6] }, { n: 16, at: [2, 3, 7, 6] },
    { n: 17, at: [2, 2, 3, 6] }, { n: 18, at: [0, 2, 7, 6] }, { n: 19, at: [0, 3, 5, 5] }, { n: 20, at: [4, 3, 7, 3] },
    { n: 23, at: [4, 3, 13, 3] }, { n: 24, at: [5, 3, 7, 6] }, { n: 25, at: [4, 2, 12, 6] }, { n: 26, at: [3, 1, 7, 7] },
  ] },
  // The Canopy, 2F (S186-S187).
  { out: 'd5-map-2f', scale: 1, map: { rooms: floorRooms('d5', 1) }, marks: [
    { n: 11, at: [3, 4, 7, 6] }, { n: 12, at: [3, 3, 6, 5] }, { n: 13, at: [3, 5, 7, 2] },
    { n: 21, at: [4, 3, 3, 9] }, { n: 22, at: [4, 2, 30, 7] },
  ] },
  { out: 'd5-cloister', src: 'd5-cloister-high-whole', marks: [{ ring: [7, 4] }, lbl('Piece of Heart: swim in at HIGH', [7, 5.2]), HIGH] },
  { out: 'd5-bower', src: 'd5-bower-blow-whole', marks: [
    { ring: [4, 1] }, { ring: [1, 1] }, { path: [[3.4, 1], [1.6, 1]], w: 5 }, lbl('blow the wheel from the stand;\nthe Piece of Heart drops below', [4.5, 2.2], 'nw'),
  ] },
  { out: 'd5-sbracken', src: 'd5-sbracken-whole', marks: [
    { ring: [12, 2] }, lbl('statue home (LOW)', [11.5, 3.4], 'n'),
    { ring: [11, 8] }, lbl('block back (MID)', [9.5, 9.4], 'n'), MID,
  ] },
  { out: 'd5-seed-get', src: 'd5-seed-get' },
  { out: 'd5-hollow', src: 'd5-hollow-whole', marks: [lbl('belts carry you east as you cross;\nthe knot-holes drop you back down', [7, 5.6], 'c')] },
  { out: 'd5-beltbough', src: 'd5-beltbough-ride-whole', marks: [
    { ring: [6, 4] }, { path: [[6, 3.6], [6, 2.4]], w: 5 }, { path: [[6.6, 2], [9.6, 2]], w: 5 }, { ring: [10, 2] },
    lbl('throw up from here: the seed rides\nthe belt and grows on the plate', [7, 6.4], 'c'),
  ] },
  { out: 'd5-grovecrown', src: 'd5-grovecrown-throw-whole', marks: [
    { ring: [7, 5] }, lbl('a seed down the knot-hole grows\non the plate in the room below', [7, 7.6], 'c'),
  ] },
  { out: 'd5-grove-held', src: 'd5-grove-held-whole', marks: [{ ring: [7, 5] }, { ring: [12, 3] }, lbl('key', [12, 2.2], 'n')] },
  { out: 'd5-stake-high', src: 'd5-stake1-throw-whole', marks: [
    { n: 1, at: [9, 5], off: [0, -14] }, { path: [[9.6, 5], [11, 5]], w: 5 }, lbl('at HIGH the bole is gone:\nthrow the seed over it', [9, 6.6]), HIGH,
  ] },
  { out: 'd5-stake-low', src: 'd5-stake1-cut-whole', marks: [
    { n: 2, at: [11, 5], off: [0, -14] }, lbl('at LOW the pillar is ground:\nstand on it and cut the snarl', [10, 6.6]), LOW,
  ] },
  { out: 'd5-snave', src: 'd5-snave-low-whole', marks: [{ ring: [11, 2] }, { ring: [8, 4] }, { ring: [1, 8] }, lbl('key chest', [1.8, 8.4], 'w'), MID] },
  { out: 'd5-bolewalk', src: 'd5-bolewalk-low-whole', marks: [lbl('blocks on the blue tiles, then MID:\nthe sea turns every tile it covers', [7, 9.2], 'c'), LOW] },
  { out: 'd5-knotted', src: 'd5-knotted-2-whole', marks: [lbl('one stake from the bank at HIGH,\nthe second from the first at LOW', [7, 2.4], 'c'), LOW] },
  { out: 'd5-rootford', src: 'd5-rootford-pushed-whole', marks: [
    { ring: [8, 6] }, lbl('over the stake at LOW,', [8, 9.6], 'c'), { ring: [8, 5] }, lbl('onto the drain at MID', [11.5, 3.2], 'c'),
    { ring: [3, 2] }, lbl('key', [3, 1.2], 'n'), MID,
  ] },
  { out: 'd5-longford', src: 'd5-longford-low-whole', marks: [{ ring: [13, 5] }, lbl('Thornvine’s door (locked)', [12.2, 5], 'w'), LOW] },
  { out: 'd5-fordcrown', src: 'd5-fordcrown-low-whole', marks: [
    { n: 1, at: [3, 9], off: [14, 0] }, { path: [[3.6, 7], [1.4, 7]], w: 5 }, lbl('LOW: the crossing carries west', [5, 4.6], 'c'), LOW,
  ] },
  { out: 'd5-fordcrown-mid', src: 'd5-fordcrown-mid-whole', marks: [
    { n: 2, at: [3, 9], off: [14, 0] }, { path: [[2.4, 7], [4.6, 7]], w: 5 }, lbl('MID: the same throw goes east', [5, 4.6], 'c'), MID,
  ] },
  { out: 'd5-highbough', src: 'd5-highbough-whole', scale: 2, marks: [
    { n: 1, at: [37, 4], off: [14, 0] }, lbl('MID, facing left', [37, 5.6], 's', 14),
    { n: 2, at: [30, 6], off: [14, 0] }, lbl('LOW, facing up', [30, 7.6], 's', 14),
    { n: 3, at: [40, 7], off: [14, 0] }, lbl('plant a stake, stand on it\nat LOW, throw again', [41, 8.4], 's', 14),
  ] },
  { out: 'd5-highbough-perch', src: 'd5-highbough-perch-whole', scale: 2, marks: [{ ring: [40, 5] }, LOW] },
  { out: 'd5-longford-held', src: 'd5-longford-held-whole', marks: [
    { ring: [1, 7] }, { ring: [5, 7] }, { ring: [13, 2] }, lbl('key', [13, 1.2], 'n'), lbl('both notches held', [3, 9.4], 'c'),
  ] },
  { out: 'd5-thornvine', src: 'd5-thornvine-fight' },
  { out: 'd5-shrineford', src: 'd5-shrineford-2-whole', scale: 2, marks: [
    { ring: [21, 5] }, lbl('1st stake (HIGH, from the bank)', [21, 3.6], 'n', 14),
    { ring: [19, 5] }, lbl('2nd stake (LOW, from the 1st)', [19, 6.8], 's', 14),
    { ring: [12, 4] }, lbl('Boss Key', [12, 3], 'n', 14), LOW,
  ] },
  { out: 'd5-boss-intro', src: 'd5-boss-intro' },
  { out: 'd5-boss-a', src: 'd5-boss-a' },

  // ---------------------------------------------------------- road to D6
  { out: 'ow6-rod', src: 'ow6-rod' },
  { out: 'ow-leg6', scale: 1, map: { rooms: ow(range(1, 4), range(0, 7)) }, marks: [
    { trail: { from: 1827, to: 1849, every: 8 }, w: 3 },
    { n: 1, at: [4, 7, 4, 1] }, { n: 2, at: [3, 4, 9, 4] }, { n: 3, at: [1, 0, 4, 3] },
  ] },

  // ------------------------------------------------------------------- D6
  { out: 'd6-map-f0', scale: 1, map: { rooms: floorRooms('d6', 0) }, marks: [
    { n: 12, at: [6, 3, 7, 5] }, { n: 13, at: [7, 2, 7, 18] }, { n: 14, at: [5, 3, 7, 5] }, { n: 15, at: [5, 2, 7, 5] },
  ] },
  { out: 'd6-map-f1', scale: 1, map: { rooms: floorRooms('d6', 1) }, marks: [
    { n: 1, at: [4, 6, 7, 7] }, { n: 2, at: [4, 5, 7, 5] }, { n: 3, at: [4, 4, 7, 3] }, { n: 4, at: [2, 4, 7, 6] },
    { n: 5, at: [3, 3, 7, 5] }, { n: 6, at: [4, 3, 7, 6] }, { n: 7, at: [5, 3, 7, 5] }, { n: 8, at: [5, 2, 7, 6] },
    { n: 9, at: [6, 3, 7, 5] }, { n: 10, at: [7, 2, 7, 12] }, { n: 11, at: [6, 2, 7, 5] }, { n: 18, at: [2, 3, 7, 5] },
  ] },
  { out: 'd6-map-f2', scale: 1, map: { rooms: floorRooms('d6', 2) }, marks: [
    { n: 19, at: [4, 5, 14, 12] }, { n: 20, at: [4, 4, 7, 6] }, { n: 21, at: [5, 4, 7, 6] }, { n: 22, at: [2, 5, 7, 6] },
    { n: 23, at: [2, 4, 7, 6] }, { n: 24, at: [3, 4, 7, 6] }, { n: 25, at: [2, 3, 7, 7] }, { n: 26, at: [4, 3, 7, 7] },
    { n: 27, at: [3, 2, 7, 6] }, { n: 28, at: [4, 2, 22, 7] }, { n: 29, at: [3, 0, 12, 7] },
  ] },
  { out: 'd6-drain', src: 'd6-drain-done-whole', marks: [
    { ring: [12, 8] }, { path: [[11.4, 8], [4.6, 8]], w: 4 }, lbl('1 MID: the drain catches it', [8, 9.2], 'c'),
    { path: [[4, 7.4], [4, 3.6]], w: 4 }, lbl('2 HIGH: over the\nsunken wall', [2.2, 6.4], 'c'),
    { path: [[4.6, 3], [6.4, 3]], w: 4 }, lbl('3 LOW: into the well', [10, 3.2], 'c'),
    { path: [[7, 2.6], [7, 1.4]], w: 4 }, lbl('4 MID: onto the plate', [10.4, 1.4], 'c'),
  ] },
  { out: 'd6-kiln', src: 'd6-kiln-lit-whole', marks: [
    { ring: [2, 2] }, { ring: [12, 2] }, { ring: [2, 8] }, { ring: [12, 8] }, lbl('light all four torches\nwith the Kilnshell', [7, 5], 'c'),
  ] },
  { out: 'd6-crypt', src: 'd6-crypt-blow-whole', marks: [{ ring: [5, 4] }, { path: [[7.4, 4], [5.6, 4]], w: 5 }, lbl('blow the wheel at MID', [7, 5.4])] },
  { out: 'd6-dredge-get', src: 'd6-dredge-get' },
  { out: 'd6-slack', src: 'd6-slack-cast-whole', marks: [lbl('cast over the silted ring at MID:\na Piece of Heart comes up', [7, 2.4], 'c'), MID] },
  { out: 'd6-slack-k1', src: 'd6-slack-k1-whole', marks: [
    { ring: [3, 8] }, lbl('MID: the line down the\nwest well brings up a chunk', [3, 6.4], 'c'), { ring: [13, 8] }, lbl('thrown onto the plate:\nthe east shutter opens', [12.6, 9.6], 'e'), MID,
  ] },
  { out: 'd6-weigh', src: 'd6-weigh-whole', marks: [{ ring: [7, 4] }, lbl('MID: cast down the well', [7, 2.4], 'c'), MID] },
  { out: 'd6-weigh-plate', src: 'd6-weigh-plate-whole', marks: [{ ring: [1, 8] }, lbl('throw it onto the plate\nin the nook: the west\nshutter opens', [3.6, 6.4], 'w')] },
  { out: 'd6-garden', src: 'd6-garden-whole', marks: [{ ring: [12, 5] }, lbl('the line takes it back off the plate;\nset it down here, for later', [9, 7.6], 'c')] },
  { out: 'd6-draw', src: 'd6-draw-cast-whole', marks: [lbl('LOW: stand on the shelf and cast\nat the post across the pit', [7, 2.4], 'c'), LOW] },
  { out: 'd6-landing', src: 'd6-landing-whole', marks: [lbl('Seasons\' ice: you slide', [7, 3.4], 'c')] },
  { out: 'd6-rime', src: 'd6-rime-whole', marks: [{ ring: [13, 20] }, lbl('a chunk on the ring', [12.6, 18.4], 'c'), { ring: [11, 6] }, lbl('the plate no throw reaches', [11, 4.4], 'c')] },
  { out: 'd6-sounding', src: 'd6-sounding-whole', marks: [{ ring: [9, 8] }, lbl('the chunk you threw down\nthe Slack Water\'s east well', [9, 6.4], 'c')] },
  { out: 'd6-plumb', src: 'd6-plumb-whole', marks: [{ ring: [7, 4] }, lbl('a chunk on the ring, under\nthe Weighhouse\'s well', [7, 1.4], 'c')] },
  { out: 'd6-tally-k4', src: 'd6-tally-k4-whole', marks: [{ ring: [13, 20] }, lbl('MID: haul it up the south well', [10, 18.4], 'c'), { ring: [11, 6] }, lbl('LOW: drop it down the north well', [9, 4.4], 'c'), MID] },
  { out: 'd6-weigh2', src: 'd6-weigh2-whole', marks: [{ ring: [12, 3] }, lbl('a second chunk up the well,\nset down here', [9, 5.6], 'c')] },
  { out: 'd6-tideshade', src: 'd6-tideshade-fight' },
  { out: 'd6-colonnade', src: 'd6-colonnade-rod-whole', marks: [{ ring: [7, 2] }, lbl('ring the Rod here:\nthe grate lifts', [7, 3.4])] },
  { out: 'd6-shafts', src: 'd6-shafts-cast2-whole', scale: 2, marks: [
    lbl('1: HIGH, cast over the bar', [9, 1.6], 'c', 14), lbl('2: LOW, cast from the shelf', [16, 8.6], 'c', 14),
    { ring: [12, 5] }, { ring: [27, 3] }, lbl('the shafts: holes until HIGH', [24, 9.4], 'c', 14),
  ] },
  { out: 'd6-shafts-k6a', src: 'd6-shafts-k6a-whole', scale: 2, marks: [
    { ring: [12, 5] }, lbl('HIGH: the line brings up\nthe chunk from the Garden', [7, 7.4], 'c', 14), { ring: [15, 1] }, lbl('onto the plate', [15, 3.4], 'c', 14), HIGH,
  ] },
  { out: 'd6-shafts-k6b', src: 'd6-shafts-k6b-whole', scale: 2, marks: [
    { ring: [27, 3] }, { ring: [23, 1] }, lbl('the Weighhouse\'s chunk, onto the far plate', [24, 6.4], 'c', 14), { ring: [21, 5] }, lbl('Boss Key', [21, 7], 's', 14), HIGH,
  ] },
  { out: 'd6-brinehulk', src: 'd6-brinehulk-fight' },
  { out: 'd6-tally-slate', src: 'd6-tally-slate-whole', marks: [
    { ring: [9, 1] }, { ring: [3, 7] }, { ring: [6, 9] }, lbl('MID: cast down each new well\nand a slate comes up', [7, 4.6], 'c'), MID,
  ] },
  { out: 'd6-stairhead', src: 'd6-stairhead-whole', marks: [
    { ring: [7, 3] }, lbl('HIGH', [7, 1.6], 'c'), { ring: [3, 5] }, lbl('HIGH', [1.6, 5], 'c'),
    { ring: [11, 5] }, lbl('LOW', [13.4, 5], 'c'), { ring: [7, 7] }, lbl('MID', [9, 8], 'c'),
  ] },
  { out: 'd6-slot-low', src: 'd6-slot-low-whole', marks: [lbl('dry at LOW: the east slot\nis level with you', [7, 9.4], 'c'), LOW] },
  { out: 'd6-dais', src: 'd6-dais-whole', marks: [{ ring: [7, 5] }, lbl('the King\'s stair', [10, 6.3], 'c')] },
  { out: 'd6-nereth-intro', src: 'd6-nereth-intro' },
  { out: 'd6-nereth-a', src: 'd6-nereth-a' },
  { out: 'd6-nereth-b', src: 'd6-nereth-b' },
  { out: 'd6-end', src: 'd6-end' },
);

// ---------------------------------------------------- every Piece of Heart
const hp = (out, src, tx, ty, extra = []) => ({ out: 'hp-' + out, src, scale: 2, marks: [{ ring: [tx, ty] }, ...extra] });
FIGURES.push(
  hp('bluff', 'cave1-room', 2, 2), hp('reefhollow', 'cave2-low', 2, 2, [LOW]),
  hp('shellflats', 'ow-t1-15-8', 6, 4), hp('outercoral', 'ow-t1-16-4', 5, 5),
  hp('drownedshore', 'ow-t1-0-0', 3, 3), hp('witch', 'ow-t1-1-9', 3, 4),
  // S155's side content: six pieces moved from the open to prizes.
  hp('kite', 'ow-t1-3-6', 7, 1, [lbl('the kite: blow it down', [7, 2.2], 's')]),
  hp('dive', 'ow-t1-11-9', 2, 2, [lbl('Dov', [2, 3.2], 's')]),
  hp('ledger', 'ow-t1-5-9', 8, 2, [lbl('the ledger', [8, 3.2], 's')]),
  hp('slackcave', 'cave6-room', 4, 4), hp('hollowden', 'cave19-room', 6, 2),
  hp('race', 'ow-t1-3-9', 1, 3, [lbl('the kid who races you', [1.6, 4.2], 'nw')]),
  hp('d1den', 'd1map-t1-53', 20, 6), hp('d1gauges', 'd1map-t1-43', 3, 8),
  hp('d2glass', 'd2map-1-4-5', 7, 5), hp('d2whelk', 'd2map-1-5-4', 7, 5),
  hp('d3reed', 'd3map-1-4-4', 7, 8), hp('d3roof', 'd3map-1-2-1', 7, 5),
  hp('d4rung', 'd4map-0-4-5', 9, 4), hp('d4east', 'd4map-0-4-1', 1, 3),
  hp('d5cloister', 'd5map-0-1-5', 7, 4), hp('d5bower', 'd5map-0-5-5', 4, 2),
  hp('d6slack', 'd6map-0-5-3', 7, 5), hp('d6bar', 'd6map-1-2-3', 5, 2),
  // The optional dungeons (S160, S161).
  hp('vault', 'opt-vault-pan', 7, 6), hp('eyrie', 'opt-eyrie-roost', 7, 6),
  hp('palacechapel', 'opt-palace-chapel', 7, 2), hp('palaceeel', 'opt-palace-lair', 7, 6),
);

// ---------------------------------------------------- the secret caves (S191-S193)
const sc = (out, src, tx, ty, label, extra = []) => ({ out: 'sc-' + out, src, scale: 2,
  marks: [{ ring: [tx, ty] }, lbl(label, [tx, ty + 1.2 > 6.5 ? ty - 1.2 : ty + 1.2], ty + 1.2 > 6.5 ? 'n' : 's'), ...extra] });
FIGURES.push(
  sc('oakroot', 'ow-t1-6-3', 5, 1, 'bomb the crack'),
  sc('stump', 'ow-t0-7-5', 5, 3, 'open at LOW', [LOW]),
  sc('brine', 'ow-t1-8-1', 6, 1, 'bomb the crack'),
  sc('spray', 'ow-t1-13-3', 4, 6, 'bomb the crack'),
  sc('chandler', 'ow-t1-14-4', 4, 1, 'bomb the crack'),
  sc('sandglass', 'ow-t1-14-6', 7, 5, 'lift the rock'),
  sc('driftwood', 'ow-t1-14-9', 4, 2, 'cut the bush'),
  sc('netmender', 'ow-t0-7-9', 7, 5, 'open at LOW', [LOW]),
  sc('pot', 'ow-t1-11-3', 6, 6, 'bomb the crack'),
  sc('lantern', 'ow-t0-16-2', 7, 4, 'open at LOW', [LOW]),
  // S201: the quarryman's door (S195) and the lighthouse's cove (S200).
  sc('quarry', 'ow-t1-3-5', 7, 1, 'bomb the crack'),
  sc('cove', 'ow-lit-0-1', 8, 0, 'open once the lamp is lit'),
);

// ---------------------------------------------------- S257: the 1.0 guide's new pictures
const one = (out, src, marks, scale = 2) => ({ out, src, scale, marks });
const LOWB = { tag: 'LOW TIDE', corner: 'bl' }, MIDB = { tag: 'MID TIDE', corner: 'bl' }, HIGHB = { tag: 'HIGH TIDE', corner: 'bl' };
FIGURES.push(
  one('roost', 'n-roost', [
    { ring: [1, 2] }, lbl('GREEN: hearts', [2.2, 1.2], 'w'), { ring: [1, 4] }, lbl('BLUE: errands', [2.2, 5.2], 'w'),
    { ring: [8, 2] }, lbl('RED: the trade', [6.8, 1.2], 'e'), { ring: [8, 4] }, lbl('ORANGE: tips', [6.8, 5.2], 'e'),
  ]),
  one('roost-door', 'ow-t1-7-7', [{ ring: [4, 4] }, lbl('the Parrots\' Roost', [4, 5.2], 's')]),
  one('scrub-seeds', 'n-scrub-cave8', [{ ring: [5, 2] }, lbl('Reefseeds: 10 for 20 rupees', [5, 0.9], 'n')]),
  one('scrub-bombs', 'n-scrub-cave13', [{ ring: [7, 2] }, lbl('Bombs: 10 for 30 rupees', [6, 0.9], 'n')]),
  one('scrub-bottle', 'n-scrub-cave4', [{ ring: [8, 6] }, lbl('Bottled Tide: 30 rupees', [6.5, 4.8], 'n')]),
  one('letter-dunes', 'n-letter-11-6', [{ ring: [9, 3] }, lbl('a letter in a bottle', [7, 4.4], 's'), LOWB]),
  one('letter-anemone', 'n-letter-12-4', [{ ring: [6, 1] }, lbl('a letter in a bottle', [6, 2.2], 's'), LOWB]),
  one('letter-brine', 'n-letter-6-0', [{ ring: [4, 1] }, lbl('a letter in a bottle', [4, 2.2], 's'), LOWB]),
  one('letter-causeway', 'n-letter-2-0', [{ ring: [8, 1] }, lbl('a letter in a bottle', [8, 2.2], 's'), LOWB]),
  one('stakegame', 'ow-t1-7-4', [
    { ring: [6, 1] }, lbl('the Kelper', [7.6, 1.7], 's'),
    { ring: [3, 4] }, { ring: [5, 3] }, { ring: [6, 5] }, lbl('three floats', [4.6, 6.4], 's'),
  ]),
  one('gardener', 'ow-t1-6-8', [{ ring: [5, 3] }, lbl('the gardener', [5, 4.2], 's')]),
  one('netmender', 'ow-t1-13-8', [{ ring: [8, 3] }, lbl('the net-mender', [8, 4.2], 's')]),
  one('court-low', 'n-court-0', [LOW], 3), one('court-mid', 'n-court-1', [MID], 3), one('court-high', 'n-court-2', [HIGH], 3),
  one('soundingway', 'n-soundingway-2', [{ ring: [7, 2] }, lbl('100 rupees: only at HIGH', [7, 3.4], 's'), HIGHB], 3),
  one('floatshaft', 'n-floatshaft-0', [{ ring: [10, 8] }, lbl('100 rupees: only at LOW', [10, 6.6], 'n'), LOWB], 3),
  one('mirror', 'n-mirror-0', [
    { ring: [5, 7] }, lbl('the block', [5, 8.4], 's'), { ring: [9, 1] }, lbl('the statue', [11, 2.4], 's'),
    { ring: [6, 1] }, { ring: [9, 7] }, lbl('plates', [9, 8.4], 's'), LOWB,
  ], 3),
  one('penstock', 'n-penstock-0', [
    { ring: [2, 1] }, lbl('the wheel', [2, 2.4], 's'), { ring: [12, 8] }, lbl('the ice block', [12, 9.4], 's'),
    { ring: [8, 1] }, lbl('the plate', [8, 2.4], 's'), LOWB,
  ], 3),
);

// ---------------------------------------------------- S257: the optional dungeons' maps
FIGURES.push(
  { out: 'vault-map', scale: 1, map: { rooms: floorRooms('vault', 0) }, marks: [
    { n: 1, at: [1, 2, 7, 4] }, { n: 2, at: [1, 1, 3, 5] }, { n: 3, at: [2, 1, 7, 3] }, { n: 4, at: [1, 1, 1, 5] },
    { n: 5, at: [0, 1, 3, 5] }, { n: 6, at: [0, 0, 11, 5] }, { n: 7, at: [1, 0, 7, 5] },
  ] },
  { out: 'eyrie-map', scale: 1, map: { rooms: floorRooms('eyrie', 0) }, marks: [
    { n: 1, at: [1, 2, 7, 7] }, { n: 2, at: [2, 1, 2, 5] }, { n: 3, at: [1, 1, 1, 5] }, { n: 4, at: [0, 1, 3, 6] },
    { n: 5, at: [0, 0, 3, 5] }, { n: 6, at: [1, 0, 7, 5] },
  ] },
  { out: 'palace-map-1f', scale: 1, map: { rooms: floorRooms('palace', 1) }, marks: [
    { n: 1, at: [1, 2, 12, 8] }, { n: 3, at: [0, 1, 8, 5] }, { n: 5, at: [2, 1, 6, 6] }, { n: 7, at: [2, 0, 8, 4] },
    { n: 8, at: [1, 1, 7, 2] }, { n: 9, at: [1, 0, 7, 5] }, { n: 11, at: [0, 2, 7, 8] }, { n: 12, at: [0, 0, 7, 5] },
  ] },
  { out: 'palace-map-b1', scale: 1, map: { rooms: floorRooms('palace', 0) }, marks: [
    { n: 2, at: [1, 1, 7, 5] }, { n: 4, at: [1, 1, 12, 5] }, { n: 6, at: [2, 1, 11, 2] }, { n: 7, at: [2, 0, 8, 5] },
    { n: 10, at: [1, 0, 7, 5] }, { n: 13, at: [2, 1, 8, 7] },
  ] },
);
