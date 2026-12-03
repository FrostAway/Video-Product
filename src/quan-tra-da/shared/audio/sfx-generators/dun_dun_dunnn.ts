import {
  addPannedSample,
  adsrEnvelope,
  applyBiquad,
  applyReverb,
  createBuffer,
  createRng,
  expDecay,
  midiToHz,
  SAMPLE_RATE,
  saw,
  sine,
  softLimit,
  whiteNoise,
  type StereoBuffer,
} from '../dsp';

export const DUN_DUN_DUNNN_SPEC = {
  id: 'dun_dun_dunnn',
  durationSec: 2.5,
  seed: 1001,
  notesMidi: [55, 53, 49], // G3 -> F3 -> Db3
} as const;

/**
 * Comedic dramatic hit: 3 descending minor brass stabs (G3 -> F3 -> Db3 held ~1.4s)
 * + timpani pitch-drop punch + 0.8s reverb tail.
 */
export function generateDunDunDunnn(
  sampleRate: number = SAMPLE_RATE
): StereoBuffer {
  const rng = createRng(DUN_DUN_DUNNN_SPEC.seed);
  const buf = createBuffer(DUN_DUN_DUNNN_SPEC.durationSec, sampleRate);
  const brassLayer = createBuffer(DUN_DUN_DUNNN_SPEC.durationSec, sampleRate);

  const stabs = [
    { startSec: 0.0, holdSec: 0.22, releaseSec: 0.14, midi: 55, gain: 0.72 }, // G3
    { startSec: 0.34, holdSec: 0.22, releaseSec: 0.14, midi: 53, gain: 0.78 }, // F3
    { startSec: 0.68, holdSec: 1.15, releaseSec: 0.55, midi: 49, gain: 0.92 }, // Db3
  ];

  const detunes = [-0.012, -0.005, 0, 0.005, 0.012];

  for (const stab of stabs) {
    const baseHz = midiToHz(stab.midi);
    const totalDur = 0.018 + 0.08 + stab.holdSec + stab.releaseSec;
    const startIdx = Math.round(stab.startSec * sampleRate);
    const numSamples = Math.round(totalDur * sampleRate);
    const phases = detunes.map(() => rng() * Math.PI * 2);
    const subPhase = { p: 0 };
    const timpPhase = { p: 0 };

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const env = adsrEnvelope(t, {
        attackSec: 0.018,
        decaySec: 0.08,
        sustainLevel: 0.78,
        holdSec: stab.holdSec,
        releaseSec: stab.releaseSec,
      });

      // Stacked detuned brass saws + octave lower support
      let brass = 0;
      for (let d = 0; d < detunes.length; d++) {
        const hz = baseHz * (1 + detunes[d]);
        phases[d] += (2 * Math.PI * hz) / sampleRate;
        brass += saw(phases[d]) * 0.18;
      }
      subPhase.p += (2 * Math.PI * (baseHz * 0.5)) / sampleRate;
      brass += saw(subPhase.p) * 0.26;
      addPannedSample(brassLayer, startIdx + i, brass * env * stab.gain, 0);

      // Timpani layer: sine with fast downward pitch drop + short mallet noise burst
      const timpHz = baseHz * 0.5 * (1 + 0.85 * expDecay(t, 0.045));
      timpPhase.p += (2 * Math.PI * timpHz) / sampleRate;
      const timpEnv = expDecay(t, 0.22);
      const mallet = whiteNoise(rng) * expDecay(t, 0.012) * 0.28;
      const timpSample = (sine(timpPhase.p) * 0.58 * timpEnv + mallet) * stab.gain;
      addPannedSample(buf, startIdx + i, timpSample, 0);
    }
  }

  // Warm brass low-pass
  applyBiquad(brassLayer, 'lowpass', 1450, 0.9);
  for (let i = 0; i < buf.left.length; i++) {
    buf.left[i] += brassLayer.left[i];
    buf.right[i] += brassLayer.right[i];
  }

  applyReverb(buf, { wet: 0.34, decaySec: 0.8 });
  return softLimit(buf);
}
