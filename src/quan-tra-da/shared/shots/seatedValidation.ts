import type { CharacterId } from '../../characters';
import type { CharacterPerformanceState, ResolvedShot } from './types';

export interface SeatedContactSpec {
  characterId: CharacterId;
  /** Expected pelvis/hip world Y when properly seated on the stool. */
  expectedSeatWorldY: number;
  /** Expected foot world Y when planted on the pavement (ignored while `lean_back_feet_up`). */
  expectedGroundWorldY: number;
  /** Character placement `y` & `scale`. */
  y: number;
  scale: number;
  /** Default `seatDrop` in character space for this character's seated base pose. */
  baseSeatDrop: number;
  /** Default `legLength` in character proportions. */
  legLength: number;
}

export interface SeatedContactViolation {
  shotId: string;
  frame: number;
  characterId: CharacterId;
  kind: 'seat_drift' | 'foot_drift';
  deltaPx: number;
  message: string;
}

/**
 * Validates per frame that every seated character's hip/seat contact stays within ±4 px
 * of their stool seat top and planted feet stay within ±4 px of the ground line.
 */
export function validateSeatedContacts(
  resolvedShots: readonly ResolvedShot[],
  specs: readonly SeatedContactSpec[],
  evalPerformances: (
    shotIdx: number,
    frame: number
  ) => Record<CharacterId, CharacterPerformanceState>,
  tolerancePx: number = 4
): SeatedContactViolation[] {
  const violations: SeatedContactViolation[] = [];

  for (let sIdx = 0; sIdx < resolvedShots.length; sIdx++) {
    const entry = resolvedShots[sIdx];
    const stepFrames = Math.max(1, Math.floor((entry.endFrame - entry.startFrame) / 8));

    for (let f = entry.startFrame; f < entry.endFrame; f += stepFrames) {
      const perfs = evalPerformances(sIdx, f);

      for (const spec of specs) {
        const perf = perfs[spec.characterId];
        const gesture = perf?.gesture ?? 'sit_low_stool';
        const seatDrop = perf?.seatDropOverride ?? spec.baseSeatDrop;
        const pelvisWorldY = spec.y + seatDrop * spec.scale;
        const seatDelta = pelvisWorldY - spec.expectedSeatWorldY;

        if (Math.abs(seatDelta) > tolerancePx) {
          const msg = `[seated] shot=${entry.shot.id} frame=${f} char=${spec.characterId} seat_drift=${seatDelta.toFixed(1)}px`;
          violations.push({
            shotId: entry.shot.id,
            frame: f,
            characterId: spec.characterId,
            kind: 'seat_drift',
            deltaPx: Number(seatDelta.toFixed(1)),
            message: msg,
          });
        }

        // Check planted feet when not propped up on footrest (`lean_back_feet_up`)
        if (gesture !== 'lean_back_feet_up') {
          const footLocalY =
            perf?.leftLegTarget?.y ?? spec.legLength * 0.42;
          const footWorldY = pelvisWorldY + footLocalY * spec.scale;
          const footDelta = footWorldY - spec.expectedGroundWorldY;

          if (Math.abs(footDelta) > tolerancePx) {
            const msg = `[seated] shot=${entry.shot.id} frame=${f} char=${spec.characterId} foot_drift=${footDelta.toFixed(1)}px`;
            violations.push({
              shotId: entry.shot.id,
              frame: f,
              characterId: spec.characterId,
              kind: 'foot_drift',
              deltaPx: Number(footDelta.toFixed(1)),
              message: msg,
            });
          }
        }
      }
    }
  }

  return violations;
}
