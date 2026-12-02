/**
 * ArchOffice camera setups (world coordinates), each with a FULL pose (1920 frame) and a HALF pose for Mai's
 * frame-right split half (half sees screen x ∈ [960, 1920], so cam.x = subjectCentre − 480 / zoom).
 * `mai` = preview placement; `occluder` = L4 soft foreground element; `motions` = ≥ 3 in-world motions.
 */
import type { CameraPose } from '../../core/VirtualCamera';
import type { CastView } from '../../cast/CastMember';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import type { EmotionType } from '@pinla/character-kit/types';
import type { MaiOutfit } from '../../cast/looks';
import type { ArchOfficeVariant } from './variants';
import { GLASS_HERO, MAI_CHAIR, OFFICE_DOOR, STAIR_BIN, STUDIO, stairStep } from './geometry';

export type ArchOfficeSetup =
  | 'officeDoor'
  | 'maiDesk'
  | 'glassECU'
  | 'officeWide'
  | 'stairsWide'
  | 'stairsMid'
  | 'binECU';

export const ARCH_OFFICE_SETUPS: readonly ArchOfficeSetup[] = [
  'officeDoor',
  'maiDesk',
  'glassECU',
  'officeWide',
  'stairsWide',
  'stairsMid',
  'binECU',
];

export type ArchOfficeOccluder = 'monitorEdge' | 'modelEdge' | 'plantLeaf' | 'doorFrame' | 'stairRail';

export interface OfficeMaiPlacement {
  pose: PosePresetName;
  view: CastView;
  outfit: MaiOutfit;
  emotion: EmotionType;
  x: number;
  floorY?: number;
  y?: number;
  gaze?: { x: number; y: number };
  lean?: number;
  headTilt?: number;
  /** Preview action helper: push open door, sit at desk (forearms over desk), sit on stairs w/ phone. */
  action?: 'doorPush' | 'deskSit' | 'stairsPhone';
  phone?: 'desk' | 'both';
}

export interface ArchOfficeSetupSpec {
  label: string;
  shots: string;
  full: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  half: Pick<CameraPose, 'x' | 'y' | 'zoom'>;
  mainVariant: ArchOfficeVariant;
  mai: OfficeMaiPlacement | null;
  occluder: { shape: ArchOfficeOccluder; side: 'frame-left' | 'frame-right' } | null;
  motions: string;
}

export const MAI_OFFICE_SCALE = 1.28;
export const MAI_STAIRS_SCALE = 0.92;

/** Frame-right split half framing: subject centre at screen x = 1440 (+480 right of screen centre). */
const halfRight = (cx: number, y: number, zoom: number) => ({ x: cx - 480 / zoom, y, zoom });

const STEP_3 = stairStep(3);

export const ARCH_OFFICE_SETUPS_MAP: Readonly<Record<ArchOfficeSetup, ArchOfficeSetupSpec>> = {
  officeDoor: {
    label: 'officeDoor — studio glass entrance door from inside; Mai pushes it open walking in',
    shots: '8 (match cut with Huy door), imagined walk-in',
    full: { x: 640, y: 840, zoom: 1.28 },
    half: halfRight(580, 840, 1.18),
    mainVariant: 'rainyMorning',
    mai: {
      pose: 'reach_door_handle',
      view: '3/4-frame-right',
      outfit: 'outdoor',
      emotion: 'soft_smile',
      x: OFFICE_DOOR.x + 210,
      floorY: STUDIO.standY,
      gaze: { x: 0.45, y: 0.05 },
      action: 'doorPush',
    },
    occluder: { shape: 'doorFrame', side: 'frame-right' },
    motions: 'rain on glass · snake plant 137 · pendant 199 · plotter 311 · coworkers',
  },
  maiDesk: {
    label: 'maiDesk — Mai at her desk, front-3/4 toward camera, rain window behind, phone leaning on cup',
    shots: '10, 11, 18, 20, 21, 25',
    full: { x: 2360, y: 780, zoom: 1.38 },
    half: halfRight(2360, 780, 1.32),
    mainVariant: 'rainyMorning',
    mai: {
      pose: 'sitting_chin_rest',
      view: '3/4-frame-left',
      outfit: 'indoor',
      emotion: 'soft_smile',
      x: MAI_CHAIR.x,
      floorY: STUDIO.standY + 6,
      gaze: { x: -0.35, y: 0.55 },
      action: 'deskSit',
      phone: 'desk',
    },
    occluder: { shape: 'monitorEdge', side: 'frame-right' },
    motions: 'rain on glass · phin drip 73 · HN clock · scarf sway 163 · CN beacon 67 · streetcar 449',
  },
  glassECU: {
    label: 'glassECU — extreme close-up of a raindrop on the factory window with blurred Toronto behind',
    shots: '12',
    full: { x: GLASS_HERO.x, y: GLASS_HERO.y, zoom: 3.8 },
    half: halfRight(GLASS_HERO.x, GLASS_HERO.y, 3.8),
    mainVariant: 'rainyMorning',
    mai: null,
    occluder: null,
    motions: 'rain on glass · hero drop 83 · CN Tower beacon 67 · streetcar 449',
  },
  officeWide: {
    label: 'officeWide — studio establishing, Mai small at her desk, coworkers around',
    shots: 'establishing, act 2 coldness',
    full: { x: 1840, y: 760, zoom: 0.64 },
    half: halfRight(2080, 780, 0.72),
    mainVariant: 'crack',
    mai: {
      pose: 'sit_typing',
      view: '3/4-frame-left',
      outfit: 'indoor',
      emotion: 'tired_monday',
      x: MAI_CHAIR.x,
      floorY: STUDIO.standY + 6,
      gaze: { x: -0.3, y: 0.35 },
      action: 'deskSit',
      phone: 'desk',
    },
    occluder: { shape: 'plantLeaf', side: 'frame-right' },
    motions: 'rain on glass · plotter 311 · monstera 109 · snake plant 137 · phin drip 73 · coworkers · CN beacon 67',
  },
  stairsWide: {
    label: 'stairsWide — stairwell from landing above, Mai small on the steps below, EXIT sign glowing',
    shots: '29',
    full: { x: 960, y: 540, zoom: 1.0 },
    half: halfRight(1020, 560, 0.92),
    mainVariant: 'stairsCold',
    mai: {
      pose: 'sit_stairs',
      view: '3/4-frame-left',
      outfit: 'indoor',
      emotion: 'wistful_sad',
      x: STEP_3.x + 86,
      y: STEP_3.y - 36,
      gaze: { x: -0.2, y: 0.85 },
      lean: -6,
      headTilt: -8,
      action: 'stairsPhone',
      phone: 'both',
    },
    occluder: { shape: 'stairRail', side: 'frame-right' },
    motions: 'fluorescent flicker · window snow · ceiling drip 113 · dust motes · bin note 181',
  },
  stairsMid: {
    label: 'stairsMid — Mai on the stairs (sit_stairs), phone in both hands, leaning toward frame-left seam',
    shots: '22–23, 30–32',
    full: { x: STEP_3.x + 90, y: STEP_3.y - 120, zoom: 1.68 },
    // in frame-right half, sit slightly left of half-centre (screen x ≈ 1320) leaning toward the seam at x = 960
    half: { x: STEP_3.x + 90 - 360 / 1.55, y: STEP_3.y - 120, zoom: 1.55 },
    mainVariant: 'stairsCold',
    mai: {
      pose: 'sit_stairs',
      view: '3/4-frame-left',
      outfit: 'indoor',
      emotion: 'choked_up',
      x: STEP_3.x + 86,
      y: STEP_3.y - 36,
      gaze: { x: -0.15, y: 0.9 },
      lean: -6,
      headTilt: -8,
      action: 'stairsPhone',
      phone: 'both',
    },
    occluder: { shape: 'stairRail', side: 'frame-right' },
    motions: 'fluorescent flicker · window snow · ceiling drip 113 · dust motes · phone pulse',
  },
  binECU: {
    label: 'binECU — close-up of Mai’s rejected house model in the recycling bin with red "X" note',
    shots: '29',
    full: { x: STAIR_BIN.x + STAIR_BIN.w / 2 - 20, y: STAIR_BIN.y + 34, zoom: 3.2 },
    half: halfRight(STAIR_BIN.x + STAIR_BIN.w / 2, STAIR_BIN.y + 34, 3.2),
    mainVariant: 'stairsCold',
    mai: null,
    occluder: null,
    motions: 'ceiling drip 113 · bin note draft 181 · fluorescent flicker · dust motes',
  },
};
