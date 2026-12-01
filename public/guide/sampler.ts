import {NEUTRAL_MOUTH, VISEME_PARAMS, type MouthParams} from './visemes';
import type {VisemeTrack} from './track';
import {mixRecords} from '../../core/blend';

export interface SamplerOptions {
  /**
   * Half-width (seconds) of the smoothing kernel. Larger = softer, more co-articulation.
   * ~0.06–0.09 looks natural at 30 fps; peak slope is 1/halfWidth per second, which bounds the per-frame jump.
   */
  halfWidth: number;
  /** Seconds the mouth moves AHEAD of the audio (visible speech leads sound). */
  lead: number;
}

export const DEFAULT_SAMPLER: SamplerOptions = {halfWidth: 0.075, lead: 0.04};

/** Integral of the raised-cosine kernel from -inf to x (kernel support [-w, w], mass 1). */
function kernelCdf(x: number, w: number): number {
  if (x <= -w) return 0;
  if (x >= w) return 1;
  return 0.5 + x / (2 * w) + Math.sin((Math.PI * x) / w) / (2 * Math.PI);
}

/**
 * Mouth parameters at time t (seconds). Pure and stateless: each cue contributes in
 * proportion to how much of the smoothing window it covers; uncovered time counts as idle (X).
 * This yields smooth transitions, co-articulation and anticipation with no frame history.
 */
export function sampleMouth(
  track: VisemeTrack,
  t: number,
  options: SamplerOptions = DEFAULT_SAMPLER,
): MouthParams {
  const {halfWidth: w, lead} = options;
  const center = t + lead;
  const cues = track.cues;

  // binary search: first cue whose end >= center - w
  let lo = 0;
  let hi = cues.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((cues[mid]?.end ?? Infinity) < center - w) lo = mid + 1;
    else hi = mid;
  }

  const entries: Array<{value: MouthParams; weight: number}> = [];
  let covered = 0;
  for (let i = lo; i < cues.length; i++) {
    const cue = cues[i];
    if (!cue || cue.start > center + w) break;
    const weight = kernelCdf(cue.end - center, w) - kernelCdf(cue.start - center, w);
    if (weight > 0) {
      entries.push({value: VISEME_PARAMS[cue.viseme], weight});
      covered += weight;
    }
  }
  const idle = Math.max(0, 1 - covered);
  if (idle > 1e-9) entries.push({value: NEUTRAL_MOUTH, weight: idle});
  return mixRecords(entries, NEUTRAL_MOUTH);
}
