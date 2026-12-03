import {
  TRA_DA_STALL_ANCHORS,
  type CounterItemsLayout,
  type StallStoolPlacement,
} from '../../sets/TraDaStall';

/**
 * Episode 1 ("Mùa Tái") character & furniture staging coordinates (1080x1920).
 * Owned by `ep01-mua-tai` — keeps the shared `TraDaStall` set completely character-agnostic.
 *
 * Direction lock:
 * - "character's left/right" = character's own body side.
 * - "screen-left/right" = viewer's side.
 * - Front view: character's left = screen-right, character's right = screen-left.
 * - Back view: character's left = screen-left.
 */
export const EP01_STAGING = {
  /** Stool placements passed to `TraDaStall` / `PlasticStool`. */
  stools: [
    { slot: 'table_slot_left', color: '#D63A2F', scale: 1.3 },
    { slot: 'table_slot_right', color: '#2F6FD1', scale: 1.3 },
    { slot: 'table_slot_back', color: '#D63A2F', scale: 1.3 },
  ] as readonly StallStoolPlacement[],

  /**
   * Counter layout override so all items sit to screen-left of Chú Bảy (x=755)
   * — no jar, teapot, or thermos blocks his face or chest.
   */
  counterLayout: {
    thermos: { x: 385, y: 900, visible: true },
    candyJars: { x: 445, y: 900, count: 2, visible: true },
    cupTray: { x: 585, y: 900, visible: true },
    teapot: { x: 605, y: 892, visible: true },
  } satisfies CounterItemsLayout,

  /** Resting placement of Chú Bảy's `hand_fan` on the counter top when lowered (S10b, S30+). */
  counterFanPosition: {
    x: 798,
    y: 896,
    rotationDeg: 78,
    scale: 0.68,
  },

  /** Overflowing tea glass placed on the counter in front of Chú Bảy, slightly screen-left (within right-hand reach). */
  counterPourGlass: {
    x: 674,
    y: 900,
    scale: 0.92,
  },

  characters: {
    /**
     * Hùng at `table_slot_left`: three_quarter_right (facing screen-right;
     * character's right side faces the camera). Scaled x1.22 (1.08 -> 1.32) around seat contact
     * so tabletop edge aligns with belly/navel height; footrest re-anchors from ankle sockets.
     */
    hung: {
      x: TRA_DA_STALL_ANCHORS.table_slot_left.x,
      y: TRA_DA_STALL_ANCHORS.table_slot_left.y - 81,
      scale: 1.32,
      view: 'three_quarter_right' as const,
      stoolColor: '#D63A2F',
    },
    /**
     * Tuấn at `table_slot_right`: three_quarter_left (facing screen-left;
     * character's left side faces the camera). Scaled x1.22 (1.08 -> 1.32) around seat contact
     * and shifted 35px toward screen-left (x=770, with his stool) so body & raised arms stay <= 920px.
     */
    tuan: {
      x: TRA_DA_STALL_ANCHORS.table_slot_right.x - 35,
      y: TRA_DA_STALL_ANCHORS.table_slot_right.y - 119,
      scale: 1.32,
      view: 'three_quarter_left' as const,
      stoolColor: '#2F6FD1',
    },
    /**
     * Lực at `table_slot_back`: front view (character's left = screen-right).
     * Kept at x1.12 (scale 1.18) for background depth behind the table.
     */
    luc: {
      x: TRA_DA_STALL_ANCHORS.table_slot_back.x,
      y: 1125,
      scale: 1.18,
      view: 'front' as const,
      stoolColor: '#D63A2F',
      stoolY: 1224,
      footShadowY: 1312,
    },
    /**
     * Chú Bảy at `counter_back_right`: front view (character's left = screen-right,
     * character's right = screen-left), squatting behind counter.
     * Scaled x1.22 (0.65 -> 0.79) at `x: 772, y: 974` (`seatDropOverride: 0`) so chest-up shows
     * above counter (900), head & raised fan keep >= 40px air below valance (728) and clear hanging packets.
     */
    chu_bay: {
      x: TRA_DA_STALL_ANCHORS.counter_back_right.x + 17,
      y: 974,
      scale: 0.79,
      view: 'front' as const,
    },
  },
} as const;
