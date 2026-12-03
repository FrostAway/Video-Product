import type { StereoBuffer } from './core';

/**
 * Encodes a StereoBuffer into a standard 16-bit PCM WAV file buffer (48 kHz stereo).
 */
export function encodeWav16Bit(buf: StereoBuffer): Buffer {
  const numChannels = 2;
  const bitsPerSample = 16;
  const numFrames = buf.left.length;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = buf.sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const out = Buffer.alloc(44 + dataSize);

  out.write('RIFF', 0);
  out.writeUInt32LE(36 + dataSize, 4);
  out.write('WAVE', 8);
  out.write('fmt ', 12);
  out.writeUInt32LE(16, 16); // PCM chunk size
  out.writeUInt16LE(1, 20); // PCM format
  out.writeUInt16LE(numChannels, 22);
  out.writeUInt32LE(buf.sampleRate, 24);
  out.writeUInt32LE(byteRate, 28);
  out.writeUInt16LE(blockAlign, 32);
  out.writeUInt16LE(bitsPerSample, 34);
  out.write('data', 36);
  out.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, buf.left[i]));
    const r = Math.max(-1, Math.min(1, buf.right[i]));
    out.writeInt16LE(Math.round(l * 32767), offset);
    out.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  return out;
}
