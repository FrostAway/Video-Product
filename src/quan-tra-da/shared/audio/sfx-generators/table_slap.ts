import {
  addPannedSample,
  createBuffer,
  createRng,
  expDecay,
  SAMPLE_RATE,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const TABLE_SLAP_SPEC = {
  id: 'table_slap',
  durationSec: 1.0,
  seed: 1003,
} as const;

/**
 * Palm slap on thin aluminum table:
 * - 15ms broadband noise burst + 110 Hz sine thump (120ms decay)
 * - Inharmonic aluminum partials (~780, 1270, 2150 Hz, 250ms decay)
 * - 5 glass/ice rattles scattered over 0.05–0.6s
 */
export function generateTableSlap(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(TABLE_SLAP_SPEC.seed);
  const buf = createBuffer(TABLE_SLAP_SPEC.durationSec, sampleRate);
  const len = buf.left.length;

  let thumpPhase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;

    // 1. Palm slap broadband burst (15ms)
    const slapNoise = whiteNoise(rng) * expDecay(t, 0.009) * 0.72;

    // 2. Low thump (~110 Hz with fast punch drop, 120ms decay)
    const thumpHz = 110 + 75 * expDecay(t, 0.015);
    thumpPhase += (2 * Math.PI * thumpHz) / sampleRate;
    const thump = sine(thumpPhase) * expDecay(t, 0.055) * 0.75;

    // 3. Thin aluminum metallic ring (inharmonic partials)
    const ringEnv = expDecay(t, 0.11);
    const ring =
      (sine(2 * Math.PI * 780 * t) * 0.24 +
        sine(2 * Math.PI * 1270 * t) * 0.18 +
        sine(2 * Math.PI * 2150 * t) * 0.12) *
      ringEnv;

    addPannedSample(buf, i, slapNoise + thump + ring, 0);
  }

  // 4. 5 scattered glass/ice rattles over 0.05..0.6s
  const rattles = [0.06, 0.14, 0.25, 0.39, 0.54];
  for (let r = 0; r < rattles.length; r++) {
    const startIdx = Math.round(rattles[r] * sampleRate);
    const hz = 2900 + rng() * 2400;
    const pan = (rng() - 0.5) * 0.65;
    const amp = 0.26 * (1 - r * 0.14);
    const durSamples = Math.round(0.045 * sampleRate);
    for (let i = 0; i < durSamples; i++) {
      const t = i / sampleRate;
      const click =
        (sine(2 * Math.PI * hz * t) * 0.65 +
          sine(2 * Math.PI * hz * 1.48 * t) * 0.35 +
          whiteNoise(rng) * 0.25) *
        expDecay(t, 0.008) *
        amp;
      addPannedSample(buf, startIdx + i, click, pan);
    }
  }

  return softLimit(buf);
}
