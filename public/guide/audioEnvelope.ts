import {cleanTrack, type VisemeCue, type VisemeTrack} from './track';
import type {VisemeId} from './visemes';

export interface WavData {
  sampleRate: number;
  samples: Float32Array;
}

/**
 * Parses a standard 16-bit PCM WAV buffer into normalized mono Float32Array samples in [-1, 1].
 */
export function parseWavPcm16(buffer: Uint8Array): WavData {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  if (buffer.byteLength < 44) {
    throw new Error('parseWavPcm16: buffer too short to be a WAV file');
  }
  const riff =
    String.fromCharCode(view.getUint8(0)) +
    String.fromCharCode(view.getUint8(1)) +
    String.fromCharCode(view.getUint8(2)) +
    String.fromCharCode(view.getUint8(3));
  if (riff !== 'RIFF') {
    throw new Error('parseWavPcm16: missing RIFF header');
  }

  let offset = 12;
  let numChannels = 1;
  let sampleRate = 16000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataLength = 0;

  while (offset + 8 <= buffer.byteLength) {
    const chunkId =
      String.fromCharCode(view.getUint8(offset)) +
      String.fromCharCode(view.getUint8(offset + 1)) +
      String.fromCharCode(view.getUint8(offset + 2)) +
      String.fromCharCode(view.getUint8(offset + 3));
    const chunkSize = view.getUint32(offset + 4, true);

    if (chunkId === 'fmt ') {
      const audioFormat = view.getUint16(offset + 8, true);
      if (audioFormat !== 1) {
        throw new Error(`parseWavPcm16: unsupported WAV format ${audioFormat} (expected PCM=1)`);
      }
      numChannels = view.getUint16(offset + 10, true);
      sampleRate = view.getUint32(offset + 12, true);
      bitsPerSample = view.getUint16(offset + 22, true);
      if (bitsPerSample !== 16) {
        throw new Error(`parseWavPcm16: expected 16-bit PCM, got ${bitsPerSample}-bit`);
      }
    } else if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataLength = Math.min(chunkSize, buffer.byteLength - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0) {
    throw new Error('parseWavPcm16: missing data chunk');
  }

  const bytesPerFrame = numChannels * 2;
  const totalFrames = Math.floor(dataLength / bytesPerFrame);
  const samples = new Float32Array(totalFrames);

  for (let i = 0; i < totalFrames; i++) {
    let sum = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const s = view.getInt16(dataOffset + (i * numChannels + ch) * 2, true);
      sum += s / 32768;
    }
    samples[i] = sum / numChannels;
  }

  return {sampleRate, samples};
}

/**
 * Analyzes mono PCM audio samples into a `VisemeTrack` using 20ms RMS windows (10ms hop),
 * 95th-percentile normalization, and zero-crossing rate (docs/04).
 */
export function fromAudioSamples(
  samples: Float32Array,
  sampleRate: number,
): VisemeTrack {
  const windowSec = 0.02;
  const hopSec = 0.01;
  const winSamples = Math.max(1, Math.round(windowSec * sampleRate));
  const hopSamples = Math.max(1, Math.round(hopSec * sampleRate));
  const duration = samples.length / sampleRate;

  if (samples.length === 0) {
    return {version: 1, duration: 0, cues: []};
  }

  const rmsList: number[] = [];
  const zcrList: number[] = [];

  for (let start = 0; start < samples.length; start += hopSamples) {
    const end = Math.min(samples.length, start + winSamples);
    const count = end - start;
    let sumSq = 0;
    let zeroCrossings = 0;

    for (let i = start; i < end; i++) {
      const v = samples[i]!;
      sumSq += v * v;
      if (i > start) {
        const prev = samples[i - 1]!;
        if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) {
          zeroCrossings++;
        }
      }
    }

    rmsList.push(Math.sqrt(sumSq / count));
    zcrList.push(zeroCrossings / count);
  }

  const sortedRms = [...rmsList].sort((a, b) => a - b);
  const p95Idx = Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.95));
  const p95 = Math.max(1e-5, sortedRms[p95Idx] ?? 1);

  const rawCues: VisemeCue[] = [];
  let prevEnergy = 0;

  for (let w = 0; w < rmsList.length; w++) {
    const t0 = w * hopSec;
    const t1 = Math.min(duration, (w + 1) * hopSec);
    if (t1 <= t0) continue;

    const e = Math.min(1.2, (rmsList[w] ?? 0) / p95);
    const zcr = zcrList[w] ?? 0;

    let viseme: VisemeId = 'X';
    if (e < 0.08) {
      viseme = 'X';
    } else if (prevEnergy < 0.08 && e >= 0.25) {
      // Plosive/bilabial attack from silence
      viseme = 'A';
    } else if (e < 0.25) {
      viseme = 'B';
    } else if (e < 0.55) {
      viseme = zcr > 0.16 ? 'C' : 'E';
    } else {
      viseme = 'D';
    }

    rawCues.push({
      start: Number(t0.toFixed(4)),
      end: Number(t1.toFixed(4)),
      viseme,
    });
    prevEnergy = e;
  }

  return cleanTrack(
    {
      version: 1,
      duration: Number(duration.toFixed(4)),
      cues: rawCues,
    },
    {minDuration: 0.05},
  );
}
