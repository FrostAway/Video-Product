import type { StereoBuffer } from '../dsp';
import { generateSadTromboneShort, SAD_TROMBONE_SHORT_SPEC } from './sad_trombone_short';
import { generateIceSpill, ICE_SPILL_SPEC } from './ice_spill';
import { generatePageFlipFast, PAGE_FLIP_FAST_SPEC } from './page_flip_fast';
import { generateTingSparkle, TING_SPARKLE_SPEC } from './ting_sparkle';
import { generateLightOffClick, LIGHT_OFF_CLICK_SPEC } from './light_off_click';
import { generateGulp, GULP_SPEC } from './gulp';
import { generateWireCreak, WIRE_CREAK_SPEC } from './wire_creak';
import { generateBookOpen, BOOK_OPEN_SPEC } from './book_open';
import { generateHighlightDing, HIGHLIGHT_DING_SPEC } from './highlight_ding';
import { generateThighSlap, THIGH_SLAP_SPEC } from './thigh_slap';
import { generateBriefcaseClick, BRIEFCASE_CLICK_SPEC } from './briefcase_click';
import { generateWalletSlap, WALLET_SLAP_SPEC } from './wallet_slap';
import { generateFanTap, FAN_TAP_SPEC } from './fan_tap';
import { generateChairScrapeShort, CHAIR_SCRAPE_SHORT_SPEC } from './chair_scrape_short';
import { generatePaperTap, PAPER_TAP_SPEC } from './paper_tap';
import { generateSweatDrip, SWEAT_DRIP_SPEC } from './sweat_drip';
import { CAP_CLICK_SPEC, generateCapClick } from './cap_click';
import { ZOOM_BOING_SPEC, generateZoomBoing } from './zoom_boing';
import { CAMERA_SHUTTER_SPEC, generateCameraShutter } from './camera_shutter';
import { FOOTSTEPS_SOFT_SPEC, generateFootstepsSoft } from './footsteps_soft';
import { BIG_DRUM_HIT_SPEC, generateBigDrumHit } from './big_drum_hit';
import { BLING_SPEC, generateBling } from './bling';
import { BOOK_SLAM_SPEC, generateBookSlam } from './book_slam';
import { CANE_TAP_SPEC, generateCaneTap } from './cane_tap';
import { CHEST_THUMP_SPEC, generateChestThump } from './chest_thump';
import { CINEMATIC_BASS_HIT_SPEC, generateCinematicBassHit } from './cinematic_bass_hit';
import { COMEDIC_STING_SPEC, generateComedicSting } from './comedic_sting';
import { CRICKETS_SPEC, generateCrickets } from './crickets';
import { CROW_CAW_SPEC, generateCrowCaw } from './crow_caw';
import { DEFLATE_WHISTLE_SPEC, generateDeflateWhistle } from './deflate_whistle';
import { DING_SPEC, generateDing } from './ding';
import { DUN_DUN_DUNNN_SPEC, generateDunDunDunnn } from './dun_dun_dunnn';
import { ENGINE_PASS_BY_SPEC, generateEnginePassBy } from './engine_pass_by';
import { ENGINE_REV_SPEC, generateEngineRev } from './engine_rev';
import { generateGlassSetDown, GLASS_SET_DOWN_SPEC } from './glass_set_down';
import { generateGlassSlide, GLASS_SLIDE_SPEC } from './glass_slide';
import { generateGlassShatter, GLASS_SHATTER_SPEC } from './glass_shatter';
import { generateGrandWarehouseReveal, GRAND_WAREHOUSE_REVEAL_SPEC } from './grand_warehouse_reveal';
import { generateKettleWhistle, KETTLE_WHISTLE_SPEC } from './kettle_whistle';
import { generateMarkerSqueak, MARKER_SQUEAK_SPEC } from './marker_squeak';
import { generateNightInsects, NIGHT_INSECTS_SPEC } from './night_insects';
import { generatePenScratch, PEN_SCRATCH_SPEC } from './pen_scratch';
import { generatePlasticStoolCreak, PLASTIC_STOOL_CREAK_SPEC } from './plastic_stool_creak';
import { generatePop, POP_SPEC } from './pop';
import { generatePourSpill, POUR_SPILL_SPEC } from './pour_spill';
import { generatePowerOff, POWER_OFF_SPEC } from './power_off';
import { generateRadioStatic, RADIO_STATIC_SPEC } from './radio_static';
import { generateRefereeWhistleFinal, REFEREE_WHISTLE_FINAL_SPEC } from './referee_whistle_final';
import { generateRunningSteps, RUNNING_STEPS_SPEC } from './running_steps';
import { generateSeedCrack, SEED_CRACK_SPEC } from './seed_crack';
import { generateSeedDrop, SEED_DROP_SPEC } from './seed_drop';
import { generateShoeSkid, SHOE_SKID_SPEC } from './shoe_skid';
import { generateShoppingCartRoll, SHOPPING_CART_ROLL_SPEC } from './shopping_cart_roll';
import { generateStadiumCheer, STADIUM_CHEER_SPEC } from './stadium_cheer';
import { generateStopClick, STOP_CLICK_SPEC } from './stop_click';
import { generateStreetAmbience, STREET_AMBIENCE_SPEC } from './street_ambience';
import { generateSuitcaseWheels, SUITCASE_WHEELS_SPEC } from './suitcase_wheels';
import { generateSwoosh, SWOOSH_SPEC } from './swoosh';
import { generateSynchronizedSigh, SYNCHRONIZED_SIGH_SPEC } from './synchronized_sigh';
import { generateTableSlap, TABLE_SLAP_SPEC } from './table_slap';
import { generatePaperMoneySlap, PAPER_MONEY_SLAP_SPEC } from './paper_money_slap';
import { generateTinySlide, TINY_SLIDE_SPEC } from './tiny_slide';
import { generateTinyTick, TINY_TICK_SPEC } from './tiny_tick';
import { generateTragicStrings, TRAGIC_STRINGS_SPEC } from './tragic_strings';
import { generateTriumphFanfare, TRIUMPH_FANFARE_SPEC } from './triumph_fanfare';
import { generateTvFootballAmbience, TV_FOOTBALL_AMBIENCE_SPEC } from './tv_football_ambience';
import { generateVehicleHorn, VEHICLE_HORN_SPEC } from './vehicle_horn';
import {
  generateWarmFriendshipPiano,
  WARM_FRIENDSHIP_PIANO_SPEC,
} from './warm_friendship_piano';
import { generateWarehouseShutter, WAREHOUSE_SHUTTER_SPEC } from './warehouse_shutter';
import { generateWhipTurn, WHIP_TURN_SPEC } from './whip_turn';
import { generateWhooshRise, WHOOSH_RISE_SPEC } from './whoosh_rise';

export interface SfxGeneratorEntry {
  id: string;
  kind: 'sfx' | 'ambience';
  durationSec: number;
  loop: boolean;
  gainDb: number;
  spec: Record<string, unknown>;
  generate: (sampleRate?: number) => StereoBuffer;
}

export const SFX_GENERATORS: Record<string, SfxGeneratorEntry> = {
  dun_dun_dunnn: {
    id: 'dun_dun_dunnn',
    kind: 'sfx',
    durationSec: DUN_DUN_DUNNN_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...DUN_DUN_DUNNN_SPEC },
    generate: generateDunDunDunnn,
  },
  pour_spill: {
    id: 'pour_spill',
    kind: 'sfx',
    durationSec: POUR_SPILL_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...POUR_SPILL_SPEC },
    generate: generatePourSpill,
  },
  table_slap: {
    id: 'table_slap',
    kind: 'sfx',
    durationSec: TABLE_SLAP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...TABLE_SLAP_SPEC },
    generate: generateTableSlap,
  },
  glass_shatter: {
    id: 'glass_shatter',
    kind: 'sfx',
    durationSec: GLASS_SHATTER_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...GLASS_SHATTER_SPEC },
    generate: generateGlassShatter,
  },
  power_off: {
    id: 'power_off',
    kind: 'sfx',
    durationSec: POWER_OFF_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...POWER_OFF_SPEC },
    generate: generatePowerOff,
  },
  crickets: {
    id: 'crickets',
    kind: 'sfx',
    durationSec: CRICKETS_SPEC.durationSec,
    loop: false,
    gainDb: -12,
    spec: { ...CRICKETS_SPEC },
    generate: generateCrickets,
  },
  street_ambience: {
    id: 'street_ambience',
    kind: 'ambience',
    durationSec: STREET_AMBIENCE_SPEC.durationSec,
    loop: true,
    gainDb: -24,
    spec: { ...STREET_AMBIENCE_SPEC },
    generate: generateStreetAmbience,
  },
  night_insects: {
    id: 'night_insects',
    kind: 'ambience',
    durationSec: NIGHT_INSECTS_SPEC.durationSec,
    loop: true,
    gainDb: -22,
    spec: { ...NIGHT_INSECTS_SPEC },
    generate: generateNightInsects,
  },
  running_steps: {
    id: 'running_steps',
    kind: 'sfx',
    durationSec: RUNNING_STEPS_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...RUNNING_STEPS_SPEC },
    generate: generateRunningSteps,
  },
  crow_caw: {
    id: 'crow_caw',
    kind: 'sfx',
    durationSec: CROW_CAW_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...CROW_CAW_SPEC },
    generate: generateCrowCaw,
  },
  marker_squeak: {
    id: 'marker_squeak',
    kind: 'sfx',
    durationSec: MARKER_SQUEAK_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...MARKER_SQUEAK_SPEC },
    generate: generateMarkerSqueak,
  },
  whoosh_rise: {
    id: 'whoosh_rise',
    kind: 'sfx',
    durationSec: WHOOSH_RISE_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...WHOOSH_RISE_SPEC },
    generate: generateWhooshRise,
  },
  ding: {
    id: 'ding',
    kind: 'sfx',
    durationSec: DING_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...DING_SPEC },
    generate: generateDing,
  },
  bling: {
    id: 'bling',
    kind: 'sfx',
    durationSec: BLING_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...BLING_SPEC },
    generate: generateBling,
  },
  radio_static: {
    id: 'radio_static',
    kind: 'sfx',
    durationSec: RADIO_STATIC_SPEC.durationSec,
    loop: false,
    gainDb: -22,
    spec: { ...RADIO_STATIC_SPEC },
    generate: generateRadioStatic,
  },
  cane_tap: {
    id: 'cane_tap',
    kind: 'sfx',
    durationSec: CANE_TAP_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...CANE_TAP_SPEC },
    generate: generateCaneTap,
  },
  swoosh: {
    id: 'swoosh',
    kind: 'sfx',
    durationSec: SWOOSH_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...SWOOSH_SPEC },
    generate: generateSwoosh,
  },
  book_slam: {
    id: 'book_slam',
    kind: 'sfx',
    durationSec: BOOK_SLAM_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...BOOK_SLAM_SPEC },
    generate: generateBookSlam,
  },
  comedic_sting: {
    id: 'comedic_sting',
    kind: 'sfx',
    durationSec: COMEDIC_STING_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...COMEDIC_STING_SPEC },
    generate: generateComedicSting,
  },
  pen_scratch: {
    id: 'pen_scratch',
    kind: 'sfx',
    durationSec: PEN_SCRATCH_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...PEN_SCRATCH_SPEC },
    generate: generatePenScratch,
  },
  kettle_whistle: {
    id: 'kettle_whistle',
    kind: 'sfx',
    durationSec: KETTLE_WHISTLE_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...KETTLE_WHISTLE_SPEC },
    generate: generateKettleWhistle,
  },
  pop: {
    id: 'pop',
    kind: 'sfx',
    durationSec: POP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...POP_SPEC },
    generate: generatePop,
  },
  engine_rev: {
    id: 'engine_rev',
    kind: 'sfx',
    durationSec: ENGINE_REV_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...ENGINE_REV_SPEC },
    generate: generateEngineRev,
  },
  engine_pass_by: {
    id: 'engine_pass_by',
    kind: 'sfx',
    durationSec: ENGINE_PASS_BY_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...ENGINE_PASS_BY_SPEC },
    generate: generateEnginePassBy,
  },
  shoe_skid: {
    id: 'shoe_skid',
    kind: 'sfx',
    durationSec: SHOE_SKID_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...SHOE_SKID_SPEC },
    generate: generateShoeSkid,
  },
  stadium_cheer: {
    id: 'stadium_cheer',
    kind: 'sfx',
    durationSec: STADIUM_CHEER_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...STADIUM_CHEER_SPEC },
    generate: generateStadiumCheer,
  },
  triumph_fanfare: {
    id: 'triumph_fanfare',
    kind: 'sfx',
    durationSec: TRIUMPH_FANFARE_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...TRIUMPH_FANFARE_SPEC },
    generate: generateTriumphFanfare,
  },
  referee_whistle_final: {
    id: 'referee_whistle_final',
    kind: 'sfx',
    durationSec: REFEREE_WHISTLE_FINAL_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...REFEREE_WHISTLE_FINAL_SPEC },
    generate: generateRefereeWhistleFinal,
  },
  vehicle_horn: {
    id: 'vehicle_horn',
    kind: 'sfx',
    durationSec: VEHICLE_HORN_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...VEHICLE_HORN_SPEC },
    generate: generateVehicleHorn,
  },
  tragic_strings: {
    id: 'tragic_strings',
    kind: 'sfx',
    durationSec: TRAGIC_STRINGS_SPEC.durationSec,
    loop: false,
    gainDb: -11,
    spec: { ...TRAGIC_STRINGS_SPEC },
    generate: generateTragicStrings,
  },
  tv_football_ambience: {
    id: 'tv_football_ambience',
    kind: 'ambience',
    durationSec: TV_FOOTBALL_AMBIENCE_SPEC.durationSec,
    loop: true,
    gainDb: -22,
    spec: { ...TV_FOOTBALL_AMBIENCE_SPEC },
    generate: generateTvFootballAmbience,
  },
  warm_friendship_piano: {
    id: 'warm_friendship_piano',
    kind: 'sfx',
    durationSec: WARM_FRIENDSHIP_PIANO_SPEC.durationSec,
    loop: false,
    gainDb: -11,
    spec: { ...WARM_FRIENDSHIP_PIANO_SPEC },
    generate: generateWarmFriendshipPiano,
  },
  synchronized_sigh: {
    id: 'synchronized_sigh',
    kind: 'sfx',
    durationSec: SYNCHRONIZED_SIGH_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...SYNCHRONIZED_SIGH_SPEC },
    generate: generateSynchronizedSigh,
  },
  plastic_stool_creak: {
    id: 'plastic_stool_creak',
    kind: 'sfx',
    durationSec: PLASTIC_STOOL_CREAK_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...PLASTIC_STOOL_CREAK_SPEC },
    generate: generatePlasticStoolCreak,
  },
  cinematic_bass_hit: {
    id: 'cinematic_bass_hit',
    kind: 'sfx',
    durationSec: CINEMATIC_BASS_HIT_SPEC.durationSec,
    loop: false,
    gainDb: -5,
    spec: { ...CINEMATIC_BASS_HIT_SPEC },
    generate: generateCinematicBassHit,
  },
  warehouse_shutter: {
    id: 'warehouse_shutter',
    kind: 'sfx',
    durationSec: WAREHOUSE_SHUTTER_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...WAREHOUSE_SHUTTER_SPEC },
    generate: generateWarehouseShutter,
  },
  grand_warehouse_reveal: {
    id: 'grand_warehouse_reveal',
    kind: 'sfx',
    durationSec: GRAND_WAREHOUSE_REVEAL_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...GRAND_WAREHOUSE_REVEAL_SPEC },
    generate: generateGrandWarehouseReveal,
  },
  shopping_cart_roll: {
    id: 'shopping_cart_roll',
    kind: 'sfx',
    durationSec: SHOPPING_CART_ROLL_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...SHOPPING_CART_ROLL_SPEC },
    generate: generateShoppingCartRoll,
  },
  seed_drop: {
    id: 'seed_drop',
    kind: 'sfx',
    durationSec: SEED_DROP_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...SEED_DROP_SPEC },
    generate: generateSeedDrop,
  },
  big_drum_hit: {
    id: 'big_drum_hit',
    kind: 'sfx',
    durationSec: BIG_DRUM_HIT_SPEC.durationSec,
    loop: false,
    gainDb: -4,
    spec: { ...BIG_DRUM_HIT_SPEC },
    generate: generateBigDrumHit,
  },
  suitcase_wheels: {
    id: 'suitcase_wheels',
    kind: 'sfx',
    durationSec: SUITCASE_WHEELS_SPEC.durationSec,
    loop: true,
    gainDb: -12,
    spec: { ...SUITCASE_WHEELS_SPEC },
    generate: generateSuitcaseWheels,
  },
  stop_click: {
    id: 'stop_click',
    kind: 'sfx',
    durationSec: STOP_CLICK_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...STOP_CLICK_SPEC },
    generate: generateStopClick,
  },
  tiny_tick: {
    id: 'tiny_tick',
    kind: 'sfx',
    durationSec: TINY_TICK_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...TINY_TICK_SPEC },
    generate: generateTinyTick,
  },
  chest_thump: {
    id: 'chest_thump',
    kind: 'sfx',
    durationSec: CHEST_THUMP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...CHEST_THUMP_SPEC },
    generate: generateChestThump,
  },
  glass_set_down: {
    id: 'glass_set_down',
    kind: 'sfx',
    durationSec: GLASS_SET_DOWN_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...GLASS_SET_DOWN_SPEC },
    generate: generateGlassSetDown,
  },
  glass_slide: {
    id: 'glass_slide',
    kind: 'sfx',
    durationSec: GLASS_SLIDE_SPEC.durationSec,
    loop: false,
    gainDb: -10,
    spec: { ...GLASS_SLIDE_SPEC },
    generate: generateGlassSlide,
  },
  whip_turn: {
    id: 'whip_turn',
    kind: 'sfx',
    durationSec: WHIP_TURN_SPEC.durationSec,
    loop: false,
    gainDb: -9,
    spec: { ...WHIP_TURN_SPEC },
    generate: generateWhipTurn,
  },
  seed_crack: {
    id: 'seed_crack',
    kind: 'sfx',
    durationSec: SEED_CRACK_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...SEED_CRACK_SPEC },
    generate: generateSeedCrack,
  },
  deflate_whistle: {
    id: 'deflate_whistle',
    kind: 'sfx',
    durationSec: DEFLATE_WHISTLE_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...DEFLATE_WHISTLE_SPEC },
    generate: generateDeflateWhistle,
  },
  tiny_slide: {
    id: 'tiny_slide',
    kind: 'sfx',
    durationSec: TINY_SLIDE_SPEC.durationSec,
    loop: false,
    gainDb: -11,
    spec: { ...TINY_SLIDE_SPEC },
    generate: generateTinySlide,
  },
  paper_money_slap: {
    id: 'paper_money_slap',
    kind: 'sfx',
    durationSec: PAPER_MONEY_SLAP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...PAPER_MONEY_SLAP_SPEC },
    generate: generatePaperMoneySlap,
  },
  sad_trombone_short: {
    id: 'sad_trombone_short',
    kind: 'sfx',
    durationSec: SAD_TROMBONE_SHORT_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...SAD_TROMBONE_SHORT_SPEC },
    generate: generateSadTromboneShort,
  },
  ice_spill: {
    id: 'ice_spill',
    kind: 'sfx',
    durationSec: ICE_SPILL_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...ICE_SPILL_SPEC },
    generate: generateIceSpill,
  },
  page_flip_fast: {
    id: 'page_flip_fast',
    kind: 'sfx',
    durationSec: PAGE_FLIP_FAST_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...PAGE_FLIP_FAST_SPEC },
    generate: generatePageFlipFast,
  },
  ting_sparkle: {
    id: 'ting_sparkle',
    kind: 'sfx',
    durationSec: TING_SPARKLE_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...TING_SPARKLE_SPEC },
    generate: generateTingSparkle,
  },
  light_off_click: {
    id: 'light_off_click',
    kind: 'sfx',
    durationSec: LIGHT_OFF_CLICK_SPEC.durationSec,
    loop: false,
    gainDb: -5,
    spec: { ...LIGHT_OFF_CLICK_SPEC },
    generate: generateLightOffClick,
  },
  gulp: {
    id: 'gulp',
    kind: 'sfx',
    durationSec: GULP_SPEC.durationSec,
    loop: false,
    gainDb: -4,
    spec: { ...GULP_SPEC },
    generate: generateGulp,
  },
  wire_creak: {
    id: 'wire_creak',
    kind: 'sfx',
    durationSec: WIRE_CREAK_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...WIRE_CREAK_SPEC },
    generate: generateWireCreak,
  },
  book_open: {
    id: 'book_open',
    kind: 'sfx',
    durationSec: BOOK_OPEN_SPEC.durationSec,
    loop: false,
    gainDb: -5,
    spec: { ...BOOK_OPEN_SPEC },
    generate: generateBookOpen,
  },
  highlight_ding: {
    id: 'highlight_ding',
    kind: 'sfx',
    durationSec: HIGHLIGHT_DING_SPEC.durationSec,
    loop: false,
    gainDb: -7,
    spec: { ...HIGHLIGHT_DING_SPEC },
    generate: generateHighlightDing,
  },
  thigh_slap: {
    id: 'thigh_slap',
    kind: 'sfx',
    durationSec: THIGH_SLAP_SPEC.durationSec,
    loop: false,
    gainDb: -4,
    spec: { ...THIGH_SLAP_SPEC },
    generate: generateThighSlap,
  },
  briefcase_click: {
    id: 'briefcase_click',
    kind: 'sfx',
    durationSec: BRIEFCASE_CLICK_SPEC.durationSec,
    loop: false,
    gainDb: -5,
    spec: { ...BRIEFCASE_CLICK_SPEC },
    generate: generateBriefcaseClick,
  },
  wallet_slap: {
    id: 'wallet_slap',
    kind: 'sfx',
    durationSec: WALLET_SLAP_SPEC.durationSec,
    loop: false,
    gainDb: -3,
    spec: { ...WALLET_SLAP_SPEC },
    generate: generateWalletSlap,
  },
  fan_tap: {
    id: 'fan_tap',
    kind: 'sfx',
    durationSec: FAN_TAP_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...FAN_TAP_SPEC },
    generate: generateFanTap,
  },
  zoom_boing: {
    id: 'zoom_boing',
    kind: 'sfx',
    durationSec: ZOOM_BOING_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...ZOOM_BOING_SPEC },
    generate: generateZoomBoing,
  },
  cap_click: {
    id: 'cap_click',
    kind: 'sfx',
    durationSec: CAP_CLICK_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...CAP_CLICK_SPEC },
    generate: generateCapClick,
  },
  camera_shutter: {
    id: 'camera_shutter',
    kind: 'sfx',
    durationSec: CAMERA_SHUTTER_SPEC.durationSec,
    loop: false,
    gainDb: -6,
    spec: { ...CAMERA_SHUTTER_SPEC },
    generate: generateCameraShutter,
  },
  footsteps_soft: {
    id: 'footsteps_soft',
    kind: 'sfx',
    durationSec: FOOTSTEPS_SOFT_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...FOOTSTEPS_SOFT_SPEC },
    generate: generateFootstepsSoft,
  },
  chair_scrape_short: {
    id: 'chair_scrape_short',
    kind: 'sfx',
    durationSec: CHAIR_SCRAPE_SHORT_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...CHAIR_SCRAPE_SHORT_SPEC },
    generate: generateChairScrapeShort,
  },
  paper_tap: {
    id: 'paper_tap',
    kind: 'sfx',
    durationSec: PAPER_TAP_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...PAPER_TAP_SPEC },
    generate: generatePaperTap,
  },
  sweat_drip: {
    id: 'sweat_drip',
    kind: 'sfx',
    durationSec: SWEAT_DRIP_SPEC.durationSec,
    loop: false,
    gainDb: -8,
    spec: { ...SWEAT_DRIP_SPEC },
    generate: generateSweatDrip,
  },
};

export type SfxAssetId = keyof typeof SFX_GENERATORS;
