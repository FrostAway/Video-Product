import fs from 'node:fs';
import path from 'node:path';
import {
  generateSfxWavBytes,
  SFX_SAMPLE_RATE,
  STARTER_SFX_GENERATORS,
} from '../src/office-english-series/sfx/sfxGenerator.ts';
import type { OfficeSfxType } from '../src/office-english-series/types.ts';

const OUT_DIR = path.resolve(process.cwd(), 'public/office-english/sfx');

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const sfxTypes = Object.keys(STARTER_SFX_GENERATORS) as OfficeSfxType[];
  for (const type of sfxTypes) {
    const wavBytes = generateSfxWavBytes(type, undefined, SFX_SAMPLE_RATE);
    const dest = path.join(OUT_DIR, `${type}.wav`);
    fs.writeFileSync(dest, wavBytes);
    const approxSec = ((wavBytes.byteLength - 44) / 2 / SFX_SAMPLE_RATE).toFixed(
      2
    );
    console.log(`Generated ${dest} (${approxSec}s)`);
  }
}

main();
