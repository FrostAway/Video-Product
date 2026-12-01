/**
 * Mouth shapes follow the Rhubarb Lip Sync set (A–H + X) so its output maps 1:1.
 *   A  closed lips: P, B, M            B  teeth together, lips apart: K, S, T, EE
 *   C  open: EH, AE                    D  wide open: AA
 *   E  rounded: AO, ER                 F  puckered: UW, OW, W
 *   G  upper teeth on lower lip: F, V  H  tongue up: L
 *   X  idle / silence
 * Each shape is a set of numbers so shapes can be blended and smoothed.
 */
export type VisemeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';

export const VISEME_IDS: readonly VisemeId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'];

export interface MouthParams {
  /** 0 closed .. 1 wide open (vertical gap) */
  open: number;
  /** 0 narrow .. 1 wide (horizontal stretch) */
  width: number;
  /** 0 .. 1 lips rounded / puckered */
  round: number;
  /** 0 .. 1 upper teeth visible */
  teeth: number;
  /** 0 .. 1 tongue visible / raised */
  tongue: number;
  /** 0 .. 1 lips pressed flat together */
  press: number;
  /** 0 .. 1 lower lip tucked under upper teeth (F/V) */
  tuck: number;
}

export const VISEME_PARAMS: Record<VisemeId, MouthParams> = {
  X: {open: 0.04, width: 0.5, round: 0, teeth: 0, tongue: 0, press: 0, tuck: 0},
  A: {open: 0, width: 0.45, round: 0, teeth: 0, tongue: 0, press: 1, tuck: 0},
  B: {open: 0.18, width: 0.65, round: 0, teeth: 0.85, tongue: 0, press: 0, tuck: 0},
  C: {open: 0.5, width: 0.6, round: 0.1, teeth: 0.4, tongue: 0.1, press: 0, tuck: 0},
  D: {open: 0.95, width: 0.55, round: 0.15, teeth: 0.3, tongue: 0.25, press: 0, tuck: 0},
  E: {open: 0.5, width: 0.35, round: 0.7, teeth: 0.1, tongue: 0, press: 0, tuck: 0},
  F: {open: 0.2, width: 0.2, round: 1, teeth: 0, tongue: 0, press: 0, tuck: 0},
  G: {open: 0.15, width: 0.55, round: 0, teeth: 1, tongue: 0, press: 0, tuck: 1},
  H: {open: 0.4, width: 0.55, round: 0, teeth: 0.5, tongue: 1, press: 0, tuck: 0},
};

export const NEUTRAL_MOUTH: MouthParams = VISEME_PARAMS.X;
