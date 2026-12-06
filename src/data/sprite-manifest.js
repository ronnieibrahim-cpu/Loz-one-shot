// The complete list of sprite names the engine asks for, grouped by the data
// pack responsible for drawing them. tools/validate.mjs asserts that every name
// here is registered, so a missing sprite is a build failure rather than a
// coloured placeholder someone notices six hours later.
//
// Sizes: everything is 16x16 unless noted. Larger entries give [w, h].

const seq = (base, n, from = 0) => Array.from({ length: n }, (_, i) => base + (i + from));

export const REQUIRED_SPRITES = {
  // ---- pack: sprites-link.js --------------------------------------------
  link: [
    ...seq('link_walk_down_', 2), ...seq('link_walk_up_', 2), ...seq('link_walk_side_', 2),
    'link_swing0_down', 'link_swing0_up', 'link_swing0_side',
    'link_swing1_down', 'link_swing1_up', 'link_swing1_side',
    ...seq('link_swim_down_', 2), ...seq('link_swim_up_', 2), ...seq('link_swim_side_', 2), ...seq('link_swim2d_', 2),
    'link_carry_down', 'link_carry_up', 'link_carry_side',
    'link_get_1', 'link_get_2',
    'link_push_down', 'link_push_up', 'link_push_side',
    'link_hurt_down', 'link_hurt_up', 'link_hurt_side',
    'link_conch_down', 'link_conch_up', 'link_conch_side',
    ...['link_shwalk1_', 'link_shwalk2_', 'link_shup1_', 'link_shup2_'].flatMap(b =>
      ['down', 'up', 'side'].flatMap(d => [b + d + '_0', b + d + '_1'])),
    // link_dig_* are extracted Link frames that nothing draws any more — the
    // Shovel is gone and the Dredge Line searches the floor instead. They stay
    // required because they are SOURCE-GAME art already cut from the sheet,
    // and re-cutting is the expensive half; deleting them would mean editing
    // tools/rip-link.py to lose art we may well want back.
    ...seq('link_fall_', 3), ...seq('link_dig_', 2), 'link_dive', 'link_lie',
  ],

  fx: [],

  // 32x32 cells cut from Seasons' common sprites (tools/rip-effects.py): the
  // puff, the fall into a hole (S185), the kill puff in both its palettes, and the bomb's blast.
  // fx_sword_*: the sword's eight pictures, cut from Seasons' spr_swords by
  // tools/rip-link.py, the sword object's position at (16, 16).
  fxBig: [...seq('fx_sword_', 8), ...seq('fx_puff', 3), ...seq('fx_hole', 3), ...seq('fx_kill', 5), ...seq('fx_kill', 5).map(n => n + 'b'),
    ...seq('fx_boom', 5), 'o_float0', 'o_svfloat0', 'o_icechunk0', 'o_eyeball0',
    // S217: the clink, the splash and the shards (32x32), and the leaves a cut
    // bush throws, which fly further and are cut 48x48 (fxHuge).
    ...seq('fx_clink', 2), ...seq('fx_wet', 3), ...seq('fx_shards', 4),
    // S218: Seasons' dust (INTERAC_FALLDOWNHOLE's animation 1) and twinkle
    // (INTERAC_SPARKLE), orange and red.
    ...seq('fx_dust', 3), ...seq('fx_twinkle', 4), ...seq('fx_twinkleR', 4),
    // S219: the shadow and the splash at a wader's feet (terrainEffects.s),
    // the bubble (INTERAC_BUBBLE) and an ember seed's fire.
    'fx_shadow0', ...seq('fx_puddle', 4), 'fx_bubble0', ...seq('fx_ember', 3),
    ...seq('fx_beam', 4), ...seq('fx_beam', 4).map(n => n + 'b'),
    // S222: the grass at the feet in tall grass (terrainEffects.s).
    ...seq('fx_grass', 2)],
  fxHuge: [...seq('fx_leaves', 8), ...seq('fx_bossdie', 13)],

  // The status bar's own bold digits and "L-", cut from Seasons' gfx_hud
  // (tools/rip-hud-tiles.py): the level beside a levelled item, the count
  // beside a counted one, on the A/B buttons and in the menu alike.
  hudTiles: [...seq('hud_d', 10), 'hud_lv', 'hud_x', 'hud_key',
    'hud_slot_b', 'hud_slot_a', 'hud_brk_bl', 'hud_brk_tl', 'hud_brk_br', 'hud_brk_tr',
    'menu_cursor_l', 'menu_cursor_r'],

  ui: [
    ...seq('hud_heart', 5), 'hud_rupee',
    'i_sword1', 'i_sword2', 'i_sword3',
    'i_shield1', 'i_shield2', 'i_shield3',
    'i_conch',
    'i_bomb', 'i_bomb_lit',
    'i_cleats', 'i_cleats2',
    'i_chain', 'i_hookhead',
    'i_chart', 'i_unknown',
    'i_lens', 'i_lens2', 'i_bellows', 'i_reefseed', 'i_dredge', 'i_rod', 'i_coin', 'i_bottle',
    'i_anchor', 'o_anchor',
    'i_kilnshell', 'o_kilnshell', 'o_kilnshell_lit0', 'o_kilnshell_lit1',
    // scrimshaw (P7): both hand-drawn, since no Oracle sheet has a bone charm
    'i_charm',
  ],

  // ---- pack: sprites-title.js --------------------------------------------
  title: ['title_splash', 'title_caption', 'title_sub', 'title_conch',
    'title_wordmark', 'title_pill', 'title_press'],

  // ---- pack: sprites-trade.js ------------------------------------------
  // The Coastwise Chain's objects. Hand-drawn: the Seasons trading sheet has
  // trade items on it and every one of them belongs to that game's design.
  trade: [
    'i_t_float', 'i_t_claw', 'i_t_brick', 'i_t_eel', 'i_t_lead', 'i_t_whelk',
    'i_t_pearl', 'i_t_cup', 'i_t_jar', 'i_t_kettle', 'i_t_rope',
  ],

  // ---- pack: sprites-errands.js -----------------------------------------
  // The townsfolk's errands' objects (S155). Hand-drawn for the same reason.
  errands: ['i_e_ledger', 'i_e_kite', 'i_e_jar', 'i_e_salvage', 'i_e_lens', 'i_e_mirror', 'i_e_oil',
    'o_buoy0', 'o_buoy1', 'p_sanddollar'],

  // ---- pack: sprites-keys.js (GENERATED, tools/rip-keys.py) -----------
  // The six dungeon keys: the Oracle cartridges' key-item shapes, our keys.
  keys: ['i_key_d1', 'i_key_d2', 'i_key_d3', 'i_key_d4', 'i_key_d5', 'i_key_d6'],

  // ---- pack: sprites-objects.js (GENERATED, tools/rip-objects.py) -----
  objectsRipped: [
    // S256 tidy: drawn all along, never listed.
    'o_statue_wood', 'o_statue_cistern', 'o_statue_coral', 'o_eyestatue',
    'o_chest', 'o_chest_open', 'o_chestbig', 'o_chestbig_open', 'o_sign',
    'o_torch', ...seq('o_torch_lit', 4),
    'o_block', 'o_switch_up', 'o_switch_down', 'o_iceblock',
    ...['grotto', 'coral', 'bog', 'cistern', 'wood', 'abyss', 'salt', 'eyrie', 'palace'].flatMap(t =>
      ['o_block_' + t, 'o_switch_up_' + t, 'o_switch_down_' + t]),
  ],

  // ---- pack: sprites-treasures.js (GENERATED, tools/rip-treasures.py) --
  // The rupees, hearts, keys, bombs and map lying in the world, the
  // cartridge's own (S155); they used to be hand-drawn in sprites-world.js.
  // The healing fairy joined them at S230 (the drop's own, not a fan sheet's).
  treasures: ['p_rupee', 'p_rupee5', 'p_rupee20', 'p_rupee100', 'p_heart', 'p_fairy', 'p_bomb',
    'p_heartpiece', 'p_heartcontainer', 'p_key', 'p_bosskey', 'i_map', 'p_slate'],

  // ---- pack: sprites-world.js ------------------------------------------
  pickups: [
    'p_tidebell_0', 'p_tidebell_1',
    'p_essence1_0', 'p_essence1_1', 'p_essence1_dim',
    'p_essence2_0', 'p_essence2_1', 'p_essence2_dim',
    'p_essence3_0', 'p_essence3_1', 'p_essence3_dim',
    'p_essence4_0', 'p_essence4_1', 'p_essence4_dim',
    'p_essence5_0', 'p_essence5_1', 'p_essence5_dim',
    'p_essence6_0', 'p_essence6_1', 'p_essence6_dim',
    'p_blank',
  ],

  objects: [
    'o_raft', 'o_valve', 'o_valve_open', 'o_valve_turn', 'o_pot', 'rock16', 'o_coralbud',
  ],

  shots: ['shot', 'shot_rock', 'shot_bubble', 'shot_beam', 'shot_spear', 'shot_orb', 'shot_ink'],

  npcs: [
    'npc_fisher2',   // S256 tidy: the coast fisher, drawn all along, never listed
    'npc_villager', 'npc_villager2', 'npc_fisher', 'npc_child', 'npc_elder',
    'npc_shopkeeper', 'npc_farore_0', 'npc_farore_1', 'npc_farore_book', 'npc_maku', 'maku_face', 'npc_zelda',
    'maku_face_talk', 'maku_face_talk_b', 'maku_face_talk_g', 'maku_face_open', 'maku_face_open_b', 'maku_face_open_g',
    'maku_face_happy', 'maku_face_happy_b', 'maku_face_happy_g',
    'npc_nereth',
    // Seasons' walking townsfolk (S214, rip-npcs.py WALKERS): two frames a
    // way, down, up and right, for the people in the credits' scenes.
    'npc_walk_boy_d0', 'npc_walk_boy_d1', 'npc_walk_boy_u0', 'npc_walk_boy_u1',
    'npc_walk_boy_s0', 'npc_walk_boy_s1', 'npc_walk_lad_d0', 'npc_walk_lad_d1',
    'npc_walk_lad_u0', 'npc_walk_lad_u1', 'npc_walk_lad_s0', 'npc_walk_lad_s1',
    'npc_walk_oldman_d0', 'npc_walk_oldman_d1', 'npc_walk_oldman_u0',
    'npc_walk_oldman_u1', 'npc_walk_oldman_s0', 'npc_walk_oldman_s1',
    'npc_walk_mayor_d0', 'npc_walk_mayor_d1', 'npc_walk_mayor_u0',
    'npc_walk_mayor_u1', 'npc_walk_mayor_s0', 'npc_walk_mayor_s1',
    'npc_walk_hunter_d0', 'npc_walk_hunter_d1', 'npc_walk_hunter_u0',
    'npc_walk_hunter_u1', 'npc_walk_hunter_s0', 'npc_walk_hunter_s1',
    'npc_walk_holly_d0', 'npc_walk_holly_d1', 'npc_walk_holly_u0',
    'npc_walk_holly_u1', 'npc_walk_holly_s0', 'npc_walk_holly_s1',
    // Seasons' townsfolk who stand (S256): Sennit, Wick, and the four
    // parrots of the Roost, each cut from its own interaction (rip-npcs.py
    // STANDERS).
    'npc_seakid_0', 'npc_woodkid_0', 'npc_woodkid_1',
    'npc_parrot_green_0', 'npc_parrot_green_1', 'npc_parrot_blue_0', 'npc_parrot_blue_1',
    'npc_parrot_red_0', 'npc_parrot_red_1', 'npc_parrot_orange_0', 'npc_parrot_orange_1',
    // The business scrub (S256), INTERAC_BUSINESS_SCRUB's oam frames 1-4:
    // up and swaying, and talking.
    'npc_scrub_up_0', 'npc_scrub_up_1', 'npc_scrub_talk_0', 'npc_scrub_talk_1',
    // The yards' gardener and net-mender (S256), INTERAC_FICKLE_OLD_MAN and
    // INTERAC_FICKLE_MAN in their own two-frame idles.
    'npc_gardener_0', 'npc_gardener_1', 'npc_netman_0', 'npc_netman_1',
  ],

  // ---- pack: sprites-races.js ------------------------------------------
  // The four peoples. The hooded ones walk, so they carry _d/_u/_s; the rest
  // are front-facing only, which is what the sheet has and what NPC.frames
  // falls back to.
  races: [
    'npc_salter_d', 'npc_salter_u', 'npc_salter_s',
    'npc_kelper_d', 'npc_kelper_u', 'npc_kelper_s',
    'npc_hood_red', 'npc_hood_blue',
    'npc_brine_d', 'npc_brine_u', 'npc_brinewife',
    'npc_reefkin_d', 'npc_reefkin_u', 'npc_reefkin_r',
  ],

  // ---- pack: sprites-enemies-drawn.js (ours, S243) ----------------------
  enemiesDrawn: [...seq('strider_', 2)],

  // ---- pack: sprites-enemies.js ----------------------------------------
  enemies: [
    // S256 tidy: drawn all along, never listed.
    ...seq('beamos_e', 8), 'darknut_down0', 'darknut_down1', 'darknut_up0', 'darknut_up1', 'darknut_sword_s',
    'leever_rise0', 'leever_rise1', 'pincer_body',
    // Cut by rip-enemies.py and unused since S165 (Seasons has no defeat pose:
    // an enemy dies in PART_ENEMY_DESTROYED's puff). Removing them is a ripper change.
    'darknut_death', 'jellyfish_death', 'leever_death', 'pincer_death', 'urchin_death', 'wizzrobe_death',
    ...seq('octorok_d', 2), ...seq('octorok_u', 2), ...seq('octorok_s', 2),
    ...seq('crab_', 2), ...seq('zol_', 2), ...seq('gel_', 2), ...seq('keese_', 2),
    ...seq('leever_', 2), ...seq('bubble_', 2), ...seq('beamos_', 2), 'beamos_atk',
    ...seq('beetle_d', 2), ...seq('beetle_s', 2), ...seq('tektite_', 2),
    ...seq('wisp_', 2), ...seq('urchin_', 2),
    ...seq('moblin_d', 2), ...seq('moblin_u', 2), ...seq('moblin_s', 2),
    ...seq('stalfos_d', 2), ...seq('stalfos_s', 2),
    ...seq('darknut_d', 2), ...seq('darknut_s', 2),
    ...seq('wizzrobe_', 2), ...seq('anglerfry_', 2), ...seq('barnacle_', 2), 'barnacle_atk',
    ...seq('jellyfish_', 2), ...seq('siren_', 2), ...seq('pincer_', 2), 'pincer_hurt',
    // S146: the flinch and death frames every enemy gained.,
    'urchin_hurt', 'jellyfish_hurt', 'barnacle_hurt',
  ],

  // ---- pack: sprites-bosses.js -----------------------------------------
  // Bosses are 32x32 unless the name ends in _48 (48x48).
  bosses: [
    ...seq('boss_gohmaraq_', 3), ...seq('boss_gohmaraq_open_', 3), 'boss_gohmaraq_hurt',
    ...seq('boss_anemos_', 3), ...seq('boss_anemos_open_', 3), 'boss_anemos_hurt',
    ...seq('boss_gloomtide_', 3), 'boss_gloomtide_hurt',
    ...seq('boss_wyverna_', 2), 'boss_wyverna_open_0', 'boss_wyverna_hurt',
    ...seq('boss_rootmaw_', 3), ...seq('boss_rootmaw_open_', 2), 'boss_rootmaw_hurt',
    ...seq('boss_brinehulk_', 3), ...seq('boss_brinehulk_open_', 2), 'boss_brinehulk_hurt',
    ...seq('boss_thalassor_', 3), 'boss_thalassor_hurt',
    ...seq('boss_nereth_', 4), ...seq('boss_nereth_open_', 2), 'boss_nereth_hurt',
  ],

  minibosses: [
    ...seq('mini_clawcrab_', 2), ...seq('mini_ironknight_', 2),
    ...seq('mini_bogmaw_', 2), ...seq('mini_gustharpy_', 2),
    ...seq('mini_thornvine_', 2), ...seq('mini_saltwraith_', 2),
    ...seq('mini_reefguard_', 2), ...seq('mini_tideshade_', 2),
  ],
};

/** Canvas of each boss built from Seasons' boss graphics (tools/rip-bosses.py,
 *  or drawn over them by hand in sprites-bosses.js). */
const SEASONS_BOSS_CANVAS = {
  boss_gohmaraq: [48, 32],   // Gohma, body and claw
  boss_anemos: [32, 52],     // Medusa Head's crown on Manhandla's stalk
  boss_wyverna: [55, 67],    // Aquamentus given fins (drawn over, sprites-bosses.js)
  boss_rootmaw: [62, 60],    // a Seasons tree clump given a trunk and a maw
  boss_brinehulk: [48, 48],  // a salt golem with Seasons' boulders for fists
  boss_nereth: [43, 48],     // General Onox crowned and drowned
  boss_gloomtide: [48, 45],  // Digdogger turned to muck (drawn over, sprites-bosses.js)
  boss_thalassor: [24, 56],  // Syger's face on Gleeok's neck out of Omuai's spiral, an Ages lure (S159)
  mini_gustharpy: [32, 28],  // Ages' Swoop in Mothula's teal, Vire's face (S159)
  mini_saltwraith: [32, 43], // Ages' Giant Ghini gone pale, Frypolar's cold flame (S159)
};

/** Expected pixel size for a sprite name, used by the validator. */
export function expectedSize(name) {
  // The darknut holding its sword past its cell, down or up, at the size the
  // sheet draws it (tools/rip-enemies.py TALL, S152).
  const darknut = { darknut_down0: [16, 23], darknut_down1: [16, 25], darknut_up0: [16, 24], darknut_up1: [16, 26] }[name];
  if (darknut) return darknut;
  // The other enemy frames cut at their sheet box's own size (rip-enemies.py TALL, S247).
  const tallFoe = { moblin_d1: [16, 25], moblin_u1: [16, 26], stalfos_s0: [26, 16], stalfos_s1: [26, 16],
    urchin_0: [16, 20], urchin_1: [16, 20], urchin_death: [16, 20] }[name];
  if (tallFoe) return tallFoe;
  // Townsfolk taller than the cell, cut at the sheet's own height (rip-npcs.py, S247).
  if (name === 'npc_child') return [16, 28];
  if (name === 'npc_zelda') return [16, 23];
  if (REQUIRED_SPRITES.fxBig.includes(name)) return [32, 32];
  if (REQUIRED_SPRITES.fxHuge.includes(name)) return [48, 48];
  // A boss assembled from Seasons' own graphics (tools/rip-bosses.py) is drawn
  // at the cartridge's size, not ours: every frame of one boss shares one
  // canvas, stated here by hand so a ripper change that moves it is a failure.
  const seasonsBoss = SEASONS_BOSS_CANVAS[name.split('@')[0].replace(/_(open_)?(\d+|hurt)$/, '')];
  if (seasonsBoss) return seasonsBoss;
  if (name.startsWith('boss_')) return name.endsWith('_48') ? [48, 48] : [32, 32];
  const miniSize = { mini_clawcrab: [44, 28], mini_ironknight: [34, 30], mini_thornvine: [30, 40], mini_reefguard: [32, 34], mini_bogmaw: [40, 30], mini_tideshade: [30, 34] }[name.split('@')[0].replace(/_\d+$/, '')];
  if (miniSize) return miniSize;  // S152: drawn around Seasons parts, at their own size
  if (name.startsWith('mini_')) return [24, 24];
  if (name.startsWith('maku_face')) return [64, 48];  // the eyes, nose and leaf over the trunk
  if (name === 'o_raft') return [16, 16];      // drawn twice, mirrored, to make 32
  if (name === 'i_chain' || name === 'i_hookhead') return [8, 8];
  if (name.startsWith('shot')) return [8, 8];
  if (name.startsWith('hud_')) return [8, 8];
  if (name === 'menu_cursor_l' || name === 'menu_cursor_r') return [8, 16];   // one 8x16 hardware sprite each
  // The title screen's seven pieces, at the sizes sprites-title.js actually
  // assembles them to. Stated here rather than imported from that module on
  // purpose: an edit to a glyph table that changes a piece's size has to be a
  // build failure, and a number derived from the thing it is checking would
  // agree with any mistake. If one of these fails, look at the art before you
  // change the number — and remember the layout in title.js is built from
  // TITLE_LAYOUT, so the pieces move together but PRESS START does not.
  if (name === 'title_splash') return [129, 67];
  if (name === 'title_caption') return [75, 9];
  if (name === 'title_sub') return [53, 9];
  if (name === 'title_conch') return [32, 35];
  if (name === 'title_wordmark') return [99, 28];
  if (name === 'title_pill') return [86, 24];
  if (name === 'title_press') return [65, 9];
  return [16, 16];
}

export function allRequired() {
  return Object.values(REQUIRED_SPRITES).flat();
}
