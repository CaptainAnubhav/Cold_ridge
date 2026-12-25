// Every outside asset the game uses. fetch.mjs downloads these; the convert scripts turn them into the small files in assets/.
// Poly Haven is CC0. Microsoft Rocketbox is MIT. Add a line here, run `npm run assets`, and credit it in assets/CREDITS.md.

/** Photo-scanned surfaces. key = material name in the game, id = Poly Haven texture, size = colour/normal pixels. */
export const SURFACES = {
  concrete: { id: 'concrete_wall_008', size: 1024 },
  slab: { id: 'grey_plaster_02', size: 1024 },
  metal: { id: 'worn_corrugated_iron', size: 1024 },
  brick: { id: 'factory_brick', size: 1024 },
  wood: { id: 'weathered_brown_planks', size: 1024 },
  asphalt: { id: 'asphalt_02', size: 1024, q: 60 },
  floor: { id: 'concrete_floor_worn_001', size: 1024 },
  plaster: { id: 'white_plaster_02', size: 1024 },
  paint: { id: 'green_metal_rust', size: 1024 },
  grass: { id: 'withered_grass', size: 1024, q: 60 },
  forest: { id: 'forrest_ground_01', size: 1024, q: 60 },
  mud: { id: 'brown_mud_03', size: 1024, q: 60 },
  gravel: { id: 'rocky_trail', size: 1024, q: 60 },
  snow: { id: 'snow_02', size: 1024 },
  rock: { id: 'rock_face_03', size: 1024 },
  cloth: { id: 'rough_linen', size: 512 },
  bark: { id: 'pine_bark', size: 512 },
};

/** The table top of the opening scene, seen from close by. */
export const TABLE = { id: 'wood_table_worn', size: 1024 };

/** Real skies. The sun or moon position is read from the picture itself. */
export const SKIES = { dusk: 'belfast_sunset_puresky', night: 'qwantani_moonrise_puresky', dawn: 'kloppenheim_06_puresky' };

/** Real mountains for the skyline: one valley from the public elevation tiles. span = metres across, turn = degrees added so the valley lies along sunset and sunrise. */
export const LAND = { lat: 48.2718, lon: -121.3969, zoom: 12, span: 22000, size: 768, turn: 132 };

/** Scanned props. tris = triangle budget after simplifying, tex = texture pixels, only = keep just the matching parts, cover = brand names to paint over: [part of the texture's name, [x0, y0, x1, y1, copy-from offset x, y] ...], flat = raised letters to press flat: [x0, y0, z0, x1, y1, z1, new height, u, v]. */
export const PROPS = {
  barrel_red: { id: 'Barrel_01', tris: 900, tex: 512 },
  barrel_old: { id: 'barrel_03', tris: 700, tex: 512 },
  crate: { id: 'wooden_crate_01', tris: 1200, tex: 512 },
  crate_army: { id: 'old_military_crate', tris: 2200, tex: 512, only: /_(lid|loop|latch)_a$|crate_a$/ },
  ammo: { id: 'ammo_box', tris: 900, tex: 256 },
  carton: { id: 'cardboard_box_01', tris: 1000, tex: 512 },
  barrier: { id: 'concrete_road_barrier', tris: 1500, tex: 512 },
  barrier_plain: { id: 'concrete_road_barrier_02', tris: 1500, tex: 512 },
  desk: { id: 'metal_office_desk', tris: 1500, tex: 512 },
  stool: { id: 'metal_stool_01', tris: 1400, tex: 256 },
  shelves: { id: 'steel_frame_shelves_03', tris: 2200, tex: 512 },
  laptop: { id: 'classic_laptop', tris: 2200, tex: 512 },
  binder: { id: 'binder_notebook', tris: 1200, tex: 256, only: /notebook$/ },
  clipboard: { id: 'clipboard', tris: 900, tex: 256 },
  radio: { id: 'vintage_radio_transceiver', tris: 7000, tex: 512 },
  generator: { id: 'portable_generator', tris: 5000, tex: 512 },
  camera: { id: 'security_camera_01', tris: 2200, tex: 256 },
  utility: { id: 'utility_box_02', tris: 1600, tex: 512 },
  powerbox: { id: 'power_box_01', tris: 3000, tex: 512 },
  walllamp: { id: 'industrial_wall_lamp', tris: 1200, tex: 256 },
  medbox: { id: 'medical_box', tris: 1400, tex: 512 },
  bed: { id: 'old_bed_frame', tris: 5000, tex: 512 },
  covered_car: { id: 'covered_car', tris: 5000, tex: 1024 },
  tyre: { id: 'old_tyre', tris: 1000, tex: 256 },
  jerrycan: { id: 'metal_jerrycan_green', tris: 1200, tex: 256 },
  aircon: { id: 'exterior_aircon_unit', tris: 2600, tex: 512, only: /rusted$/ },
  rock_a: { id: 'rock_07', tris: 900, tex: 512 },
  rock_b: { id: 'rock_09', tris: 900, tex: 512 },
  boulder: { id: 'boulder_01', tris: 2600, tex: 1024, error: .5, weld: true },
  stump: { id: 'tree_stump_01', tris: 1500, tex: 512 },
  log: { id: 'dead_tree_trunk', tris: 1800, tex: 512 },
  tv: { id: 'television_02', tris: 1400, tex: 256 },
  lamp: { id: 'hanging_industrial_lamp', tris: 5000, tex: 512 },
  chair: { id: 'SchoolChair_01', tris: 3000, tex: 512 },
  recorder: { id: 'cassette_player', tris: 4830, tex: 1024, cover: ['body_diff', [.362, .770, .532, .806, 0, .045]] },
  thermos: { id: 'plastic_thermos', tris: 2600, tex: 512, cover: ['', [.788, .903, .910, .946, 0, -.040]], flat: [-.0215, .319, -.0065, .0215, .33, .0065, .3196, .848, .885] },
  /* Ward's house */
  nightstand: { id: 'painted_wooden_nightstand', tris: 900, tex: 512 },
  alarm: { id: 'alarm_clock_01', tris: 5200, tex: 1024, noglass: true, only: /^alarm_clock_01$/ },
  pipelamp: { id: 'industrial_pipe_lamp', tris: 3600, tex: 512 },
  frame: { id: 'standing_picture_frame_01', tris: 700, tex: 512, noglass: true },
  stove: { id: 'electric_stove', tris: 2600, tex: 1024 },
  pan: { id: 'brass_pan_01', tris: 2400, tex: 512 },
  pot: { id: 'pot_enamel_01', tris: 2400, tex: 512 },
  cupboard: { id: 'painted_wooden_cabinet', tris: 1500, tex: 1024 },
  kettle: { id: 'vintage_electric_kettle', tris: 3400, tex: 512, noglass: true },
  board: { id: 'wooden_cutting_board', tris: 500, tex: 512 },
  croissant: { id: 'croissant', tris: 1000, tex: 512 },
  boombox: { id: 'boombox', tris: 4600, tex: 1024 },
  broom: { id: 'wooden_broom', tris: 2600, tex: 512 },
  toolcart: { id: 'tool_cart', tris: 3000, tex: 512 },
  toolchest: { id: 'metal_tool_chest', tris: 3200, tex: 1024 },
  drillpress: { id: 'drill_press_01', tris: 3400, tex: 512 },
  vice: { id: 'bench_vice_01', tris: 2200, tex: 512 },
  ladder: { id: 'wooden_ladder', tris: 1100, tex: 512 },
  rack: { id: 'worn_metal_rack', tris: 900, tex: 512 },
  bucket: { id: 'wooden_bucket_01', tris: 2200, tex: 512 },
  shutter: { id: 'rollershutter_door', tris: 1400, tex: 1024 },
  armchair: { id: 'modern_arm_chair_01', tris: 3600, tex: 1024 },
  sidetable: { id: 'side_table_01', tris: 700, tex: 512 },
  bookshelf: { id: 'wooden_bookshelf_worn', tris: 1100, tex: 512 },
  heater: { id: 'scandinavian_masonry_heater', tris: 3800, tex: 1024 },
  painting: { id: 'fancy_picture_frame_01', tris: 1500, tex: 512 },
  ukulele: { id: 'Ukulele_01', tris: 2400, tex: 512 },
  /* the street */
  streetlamp: { id: 'street_lamp_01', tris: 2800, tex: 512 },
  manhole: { id: 'water_manhole_cover', tris: 500, tex: 512 },
  trashcan: { id: 'metal_trash_can', tris: 2400, tex: 512 },
};

/** Heavy plant models, only used to render flat pictures for the light in-game plants. */
export const PLANTS = { fir: 'fir_sapling', grass: 'grass_medium_02' };

/** Rigged people, from Microsoft Rocketbox. */
export const PEOPLE = {
  trooper: { id: 'Military_Male_04', tag: 'sm005', color: ['body_color_acu', 'equipment_color_acu', 'head_color', 'helmet_color_acu'], normal: ['body_normal', 'equipment_normal', 'head_normal', 'helmet_normal'] },
  gunner: { id: 'Military_Male_03', tag: 'sm004', color: ['body_color_acu', 'equipment_color_acu', 'head_color', 'helmet_color_acu', 'pistol_color'], normal: ['body_normal', 'equipment_normal', 'head_normal', 'helmet_normal'] },
  officer: { id: 'Military_Male_02', tag: 'sm024', color: ['body_color_acu', 'head_color_acu'], normal: ['body_normal', 'head_normal'] },
  sergeant: { id: 'Military_Male_05', tag: 'sm022', color: ['body_color_acu', 'head_color_acu'], normal: ['body_normal', 'head_normal'] },
};

/** Motion-captured clips from Rocketbox. key = clip name in the game. Clips that travel live in the library's xy folder. */
export const MOTION = {
  idle: 'static/m_idle_breathe_01', look: 'static/m_idle_look_around_01', nervous: 'static/m_idle_nervous_03', crouch: 'static/m_crouch_idle', sit: 'static/m_sit_chair_breathe_01', talk: 'static/m_gestic_talk_neutral_01',
  walk: 'xy/m_walk_neutral_01', stroll: 'xy/m_walk_stroll_01', walkfast: 'xy/m_walk_fast_01', jog: 'xy/m_run_slow_01', run: 'xy/m_run_neutral_01', hurt: 'xy/m_run_injured', limp: 'xy/m_walk_bruised',
};

/** Real flags, unit patches and name tapes on the uniforms, to be covered: [x0, y0, x1, y1, copy-from offset x, y] as fractions of the texture. boots: leather areas. */
export const PATCHES = {
  trooper: { body: [[.126, .520, .208, .630, -.080, .012], [.798, .524, .876, .632, .078, .012], [.466, .352, .539, .378, 0, -.047], [.553, .920, .584, .954, -.036, 0]], helmet: [[.600, .548, .676, .594, 0, -.052]], boots: [[.05, .43, .24, .49], [.77, .40, .97, .49], [.21, .70, .345, 1], [.665, .70, .80, 1]] },
  gunner: { body: [[.134, .492, .218, .596, -.086, .02], [.784, .498, .860, .596, .078, .02], [.466, .350, .534, .376, 0, -.047], [.551, .930, .588, .966, -.04, 0]], helmet: [[.600, .548, .676, .594, 0, -.052]], boots: [[.03, 0, .24, .06], [.74, 0, .97, .06], [.20, .70, .40, 1], [.59, .70, .79, 1]] },
  officer: { body: [[.130, .526, .208, .632, -.078, .01], [.796, .524, .874, .632, .078, .01], [.392, .542, .450, .570, 0, .036], [.484, .583, .524, .622, .045, .01]], head: [[.848, .574, .934, .610, 0, .045]], boots: [[.03, .38, .25, .47], [.75, .38, .95, .47], [.21, .70, .42, 1], [.58, .70, .78, 1]] },
  sergeant: { body: [[.126, .503, .208, .616, -.078, .012], [.792, .504, .874, .616, .078, .012], [.394, .542, .459, .570, 0, .036], [.533, .536, .611, .570, 0, .042], [.484, .583, .524, .622, .045, .01]], head: [[.852, .574, .928, .610, 0, .045]], boots: [[.21, .69, .42, .855], [.58, .69, .78, .855], [.226, .855, .42, 1], [.58, .855, .774, 1]] },
};

/** The car of the film: a concept car without any maker's badge, from the Khronos sample models. groups: parts that move or are painted alike. */
export const CAR = { url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-WEBP/', files: ['CarConcept.gltf', 'CarConcept.data.bin'], tris: 46000 };
/** The people of the film, from Rocketbox. Heads: a face with hair, eyes and face shapes. drop: hair that is cut off, as rectangles of the hair picture. */
export const HEADS = {
  ward: { id: 'Male_Adult_08', set: 'Adults', tag: 'm014' },
  marsh: { id: 'Business_Female_04', set: 'Professions', tag: 'f020' },
  /* Ben Whitaker, in the films, in the base and in the newspaper */
  ben: { id: 'Military_Male_05', set: 'Professions', tag: 'sm022', acu: true, px: [1536, 1024] },
  /* any other soldier. Seen for a few seconds only: small pictures */
  grunt: { id: 'Military_Male_04', set: 'Professions', tag: 'sm005', px: [1024, 512], shapes: ['AK_25_JawOpen', 'AK_09_EyeBlinkLeft', 'AK_10_EyeBlinkRight'] },
};
/** What they wear. Any head fits on any of these. parts: materials of the library model, px: colour and normal pixels. */
export const CLOTHES = {
  ward_tee: { id: 'Male_Adult_09', set: 'Adults', tag: 'm017', parts: ['body'], px: [1280, 1024], face: 'ward' },
  /* what they left him */ben_rags: { id: 'Male_Adult_09', set: 'Adults', tag: 'm017', parts: ['body'], px: [1280, 1024], face: 'ben' },
  ward_linen: { id: 'Male_Adult_08', set: 'Adults', tag: 'm014', parts: ['body'], px: [1280, 1024], face: 'ward' },
  ward_coat: { id: 'Male_Adult_07', set: 'Adults', tag: 'm013', parts: ['body'], px: [1536, 1024], face: 'ward' },
  ward_ops: { id: 'Police_Male_02', set: 'Professions', tag: 'm158', parts: ['body', 'equipment'], px: [1536, 1024], face: 'ward' },
  ward_war: { id: 'Military_Male_04', set: 'Professions', tag: 'sm005', parts: ['body', 'equipment', 'helmet'], px: [1024, 1024], acu: true, face: 'ward', /* the night sight in front of the eye */drop: { helmet: [-1, 1, 1.5, 1.748, .10, 1] } },
  marsh_coat: { id: 'Security_Female_01', set: 'Professions', tag: 'f170', parts: ['body', 'pistol'], px: [1280, 1024], face: 'marsh' },
};
/** Their motions, for a man and for a woman: name in the game -> [library folder, clip, from second, to second]. Clips from the xy folder travel; the converter takes the travel out and writes the metres of one round behind the name, unless the last word is 'stay'. */
export const MOVES = {
  m: { breathe: ['static', 'm_sit_table_breathe_01'], down: ['xyz', 'm_sit_down_table_left'], stand: ['static', 'm_idle_breathe_01'], chair: ['static', 'm_sit_chair_breathe_01'], chairdown: ['xyz', 'm_sit_down_chair_01'], chairup: ['xyz', 'm_sit_stand_up_chair_01'], work: ['static', 'm_work_mid'], look: ['static', 'm_idle_look_around_01'], stretch: ['static', 'm_idle_stretch_arms_01'], walk: ['xy', 'm_walk_neutral_01'], stroll: ['xy', 'm_walk_stroll_01'], run: ['xy', 'm_run_neutral_01'], sprint: ['xy', 'm_run_fast_01'], crouch: ['static', 'm_crouch_idle'], relaxed: ['static', 'm_sit_chair_idle_relaxed_01', 0, 13], upright: ['static', 'm_sit_chair_idle_relaxed_01', 33, 36.4], slow: ['xy', 'm_walk_slow_01'], bruised: ['xy', 'm_walk_bruised'], hurt: ['xy', 'm_run_injured'], kneel: ['static', 'm_crouch_gestic'], kneeldown: ['xy', 'm_crouch_in', 0, 0, 'stay'], kneelup: ['xy', 'm_crouch_out', 0, 0, 'stay'], cup: ['static', 'm_drink_idle', 0, 16], drink: ['static', 'm_drink_drinking', 0, 13], turnl: ['xyz', 'm_turn_left_90'], turnr: ['xyz', 'm_turn_right_90'], stop: ['xy', 'm_walk_stop', 0, 0, 'stay'] },
  f: { breathe: ['static', 'f_sit_table_breathe_01'], listen: ['static', 'f_gestic_listen_neutral_01'], stand: ['static', 'f_idle_breathe_01'], wait: ['static', 'f_idle_waiting_01'], walk: ['xy', 'f_walk_neutral_01'], run: ['xy', 'f_run_neutral_01'], talk: ['static', 'f_gestic_talk_neutral_01'], cup: ['static', 'f_drink_idle', 0, 16], slow: ['xy', 'f_walk_slow_01'], work: ['static', 'f_work_table'], sad: ['static', 'f_gestic_talk_sad_01', 0, 16] },
};
/** Face shapes the film needs: speech, lids, brows, mouth corners. */
export const FACE = ['AA_VI_01_PP', 'AA_VI_02_FF', 'AA_VI_03_TH', 'AA_VI_04_DD', 'AA_VI_05_KK', 'AA_VI_06_CH', 'AA_VI_07_SS', 'AA_VI_08_nn', 'AA_VI_09_RR', 'AA_VI_10_aa', 'AA_VI_11_E', 'AA_VI_12_I', 'AA_VI_13_O', 'AA_VI_14_U', 'AK_01_BrowDownLeft', 'AK_02_BrowDownRight', 'AK_03_BrowInnerUp', 'AK_04_BrowOuterUpLeft', 'AK_05_BrowOuterUpRight', 'AK_07_CheekSquintLeft', 'AK_08_CheekSquintRight', 'AK_09_EyeBlinkLeft', 'AK_10_EyeBlinkRight', 'AK_19_EyeSquintLeft', 'AK_20_EyeSquintRight', 'AK_21_EyeWideLeft', 'AK_22_EyeWideRight', 'AK_25_JawOpen', 'AK_30_MouthFrownLeft', 'AK_31_MouthFrownRight', 'AK_36_MouthPressLeft', 'AK_37_MouthPressRight', 'AK_44_MouthSmileLeft', 'AK_45_MouthSmileRight'];
