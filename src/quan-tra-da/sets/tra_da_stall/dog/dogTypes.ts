import type { StallLighting } from '../anchors';

/** Generic id of the resident shop dog (no character names in code). */
export const SHOP_DOG_ID = 'shop_dog';

/** Parallax depth of the dog layer: between L3 counter (0.85) and L4 floor objects (1.0). */
export const SHOP_DOG_DEPTH = 0.9;

export type DogPose = 'sleep' | 'alert';

export type DogPlacement = 'fan_foot' | 'counter_right' | 'hidden';

/** `camera` = facing out of the screen; `frame_left` / `frame_right` = frame directions. */
export type DogLookTarget = 'camera' | 'frame_left' | 'frame_right';

export type DogActionType = 'wake' | 'sleep' | 'look' | 'bark' | 'wag';

export interface DogAction {
  /** Seconds from the start of the enclosing composition / `<Sequence>`. */
  atSec: number;
  type: DogActionType;
  /** Only for `look`. */
  target?: DogLookTarget;
  /** `wag`: wag length (default 1.5 s). `bark`: repeats one bark every 0.35 s for this long (default 1 bark). */
  durationSec?: number;
}

export interface ShopDogSetProps {
  /** Show the resident shop dog (default `true`). */
  showDog?: boolean;
  /** Starting pose (default `'sleep'`). */
  dogPose?: DogPose;
  /** Where the dog lies (default `'fan_foot'`). */
  dogPlacement?: DogPlacement;
  /** Timed actions (wake / sleep / look / bark / wag). Ambient idles follow the set's `ambient` prop. */
  dogActions?: readonly DogAction[];
}

export interface ShopDogProps extends ShopDogSetProps {
  lighting?: StallLighting;
}

/**
 * Frame placements (1080x1920 master-shot coordinates). `(x, y)` = dog origin on the ground line,
 * lying size ≈ 15% of frame width x 5% of frame height. `mirror` flips the dog so its head is on the frame-RIGHT.
 * - `fan_foot` (default): curled at the foot of the stand fan (frame-LEFT, fan at x 112), head on the
 *   frame-RIGHT side toward the table, tail toward the tree. The fan pole stands in front of it.
 * - `counter_right`: against the counter base at its frame-RIGHT end (x 67–82%, y 51–57%), head frame-LEFT.
 */
export const SHOP_DOG_PLACEMENTS: Record<
  Exclude<DogPlacement, 'hidden'>,
  { x: number; y: number; scale: number; mirror: boolean }
> = {
  fan_foot: { x: 140, y: 1088, scale: 0.88, mirror: true },
  counter_right: { x: 955, y: 1092, scale: 0.88, mirror: false },
};
