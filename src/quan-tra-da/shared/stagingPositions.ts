import { TRA_DA_STALL_ANCHORS } from '../sets/TraDaStall';

/**
 * Shared episode staging positions expressed as offsets from `TRA_DA_STALL_ANCHORS`.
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
} as const;
