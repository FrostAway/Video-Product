import { TRA_DA_STALL_ANCHORS } from '../sets/TraDaStall';
import { FOREGROUND_BIKE_ORIGIN } from '../sets/tra_da_stall/ForegroundBike';
import { TAI_MOTORBIKE_FOREGROUND_SIGN_TIE } from './props/TaiMotorbike';

/**
 * Shared episode staging positions expressed as offsets from `TRA_DA_STALL_ANCHORS`
 * or `FOREGROUND_BIKE_ORIGIN`.
 * Keeps the shared `TraDaStall` set character-agnostic while allowing multiple episodes
 * to reuse recurring side/extra positions.
 */
export const SHARED_STAGING_POSITIONS = {
  /**
   * SCREEN-RIGHT behind table/Tuấn (`ep_side_right_mid`):
   * x = 896 (0.83 * 1080, face right edge ~956 < 0.89 * 1080 = 961).
   * Reserved for Khải (blue backrest chair #2F6FD1 + yellow cushion), three_quarter_left, scale 1.15.
   */
  ep_side_right_mid: {
    slot: 'ep_side_right_mid' as const,
    x: TRA_DA_STALL_ANCHORS.table_slot_right.x + 91, // 896
    y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 185, // 1135
    chairY: TRA_DA_STALL_ANCHORS.table_slot_right.y - 100, // 1220
    chairColor: '#2F6FD1',
    cushionColor: '#F2C94C',
    cushionShade: '#D9A62E',
    scale: 1.15,
    view: 'three_quarter_left' as const,
  },
  /**
   * `ep_peek_right`: Bác Tài leans in from the SCREEN-RIGHT edge just above the visible handlebar,
   * scale 1.45, `side_left` (turned toward SCREEN-LEFT -> CHAR-LEFT side nearer camera).
   * Only the head (with helmet) + optionally the CHAR-LEFT hand enter the frame; shoulders/body stay
   * outside the right edge (whole-body rotation leans him in). Place the face just above the
   * bike's visible grip on the same parallax layer, using the parked position as a stable anchor.
   */
  ep_peek_right: {
    slot: 'ep_peek_right' as const,
    faceX: FOREGROUND_BIKE_ORIGIN.x + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.x + 14,
    faceY: FOREGROUND_BIKE_ORIGIN.y + TAI_MOTORBIKE_FOREGROUND_SIGN_TIE.y - 174,
    scale: 1.45,
    view: 'side_left' as const,
    /** Whole-body rotation (deg, negative = top toward SCREEN-LEFT). */
    rotation: -42,
    /** Counter head tilt so the face stays readable while the body leans in. */
    headTiltOffset: 28,
    /** Offset applied when fully withdrawn (amount = 0): out past the SCREEN-RIGHT edge. */
    withdrawDx: 300,
    withdrawDy: 70,
  },
} as const;
