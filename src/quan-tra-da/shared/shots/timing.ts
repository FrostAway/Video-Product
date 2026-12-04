import { FPS } from '../../series.config';
import type { DialogueBeat } from '../types';
import type { Anchor, ResolvedShot, Shot } from './types';

function findBeat(
  beats: readonly DialogueBeat[],
  beatId: string,
  context: string
): DialogueBeat {
  const beat = beats.find((b) => b.id === beatId);
  if (!beat) {
    throw new Error(`[shots] Unknown beat id "${beatId}" referenced in ${context}.`);
  }
  if (beat.startSec === undefined || beat.endSec === undefined) {
    throw new Error(
      `[shots] Beat "${beatId}" (${context}) is missing startSec/endSec timings.`
    );
  }
  return beat;
}

/**
 * Resolves a beat-relative `Anchor` to an absolute timestamp in seconds.
 */
export function resolveAnchorSec(
  anchor: Anchor,
  beats: readonly DialogueBeat[],
  context: string = 'anchor'
): number {
  const beat = findBeat(beats, anchor.beat, context);
  const startSec = beat.startSec!;
  const endSec = beat.endSec!;

  let baseSec: number;
  switch (anchor.at) {
    case 'start':
      baseSec = startSec;
      break;
    case 'end':
      baseSec = endSec;
      break;
    case 'pauseEnd':
      baseSec = endSec + beat.pauseAfterSec + (beat.extraGapAfterSec ?? 0);
      break;
  }

  return baseSec + (anchor.offsetSec ?? 0);
}

/**
 * Estimates the global timestamp (seconds) of a keyword inside a beat's Vietnamese text:
 * `beat.startSec + (keywordCharOffset / textVn.length) * (beat.endSec - beat.startSec)`.
 */
export function atKeyword(
  beats: readonly DialogueBeat[],
  beatId: string,
  keyword: string,
  occurrence: number = 0
): number {
  const beat = findBeat(beats, beatId, `atKeyword("${beatId}", "${keyword}")`);
  const startSec = beat.startSec!;
  const endSec = beat.endSec!;
  const duration = Math.max(0, endSec - startSec);
  const text = beat.textVn;

  if (!text.length || !keyword.length) {
    return startSec;
  }

  const lowerText = text.toLowerCase();
  const lowerKw = keyword.toLowerCase();
  let searchFrom = 0;
  let idx = -1;
  for (let n = 0; n <= occurrence; n++) {
    const exact = text.indexOf(keyword, searchFrom);
    idx = exact >= 0 ? exact : lowerText.indexOf(lowerKw, searchFrom);
    if (idx < 0) break;
    searchFrom = idx + keyword.length;
  }

  if (idx < 0) {
    throw new Error(
      `[shots] Keyword "${keyword}" (occurrence=${occurrence}) not found in beat "${beatId}" textVn ("${text}").`
    );
  }

  return startSec + (idx / text.length) * duration;
}

/**
 * Curried helper bound to a specific episode's beats array.
 */
export function createAtKeyword(beats: readonly DialogueBeat[]) {
  return (beatId: string, keyword: string, occurrence: number = 0): number =>
    atKeyword(beats, beatId, keyword, occurrence);
}

const EDGE_TOLERANCE_SEC = 0.05;

/**
 * Resolves all shots to seconds & frames from `beats` and validates:
 * 1. Every beat ID referenced in `start`, `end`, and `cues` exists.
 * 2. Every shot has positive duration (`endSec > startSec`).
 * 3. Continuous coverage with zero gaps or overlaps from `0` to `totalDurationSec`.
 */
export function resolveAndValidateShots(
  shots: readonly Shot[],
  beats: readonly DialogueBeat[],
  totalDurationSec: number,
  fps: number = FPS
): ResolvedShot[] {
  if (shots.length === 0) {
    throw new Error('[shots] Shot list is empty; cannot build episode timeline.');
  }

  const totalFrames = Math.max(1, Math.round(totalDurationSec * fps));
  const resolved: ResolvedShot[] = [];

  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    const startSec = resolveAnchorSec(shot.start, beats, `shot ${shot.id}.start`);
    const endSec = resolveAnchorSec(shot.end, beats, `shot ${shot.id}.end`);

    if (endSec <= startSec) {
      throw new Error(
        `[shots] Shot "${shot.id}" has non-positive duration (${startSec.toFixed(3)}s -> ${endSec.toFixed(3)}s).`
      );
    }

    // Validate all cue anchors exist
    if (shot.cues) {
      for (const cue of shot.cues) {
        resolveAnchorSec(cue.at, beats, `shot ${shot.id}.cue("${cue.id}")`);
      }
    }

    if (i === 0 && Math.abs(startSec) > EDGE_TOLERANCE_SEC) {
      throw new Error(
        `[shots] First shot "${shot.id}" starts at ${startSec.toFixed(3)}s instead of 0.000s.`
      );
    }

    if (i > 0) {
      const prev = resolved[i - 1];
      const delta = startSec - prev.endSec;
      if (delta > EDGE_TOLERANCE_SEC) {
        throw new Error(
          `[shots] Gap of ${delta.toFixed(3)}s between "${prev.shot.id}" (ends ${prev.endSec.toFixed(3)}s) and "${shot.id}" (starts ${startSec.toFixed(3)}s).`
        );
      }
      if (delta < -EDGE_TOLERANCE_SEC) {
        throw new Error(
          `[shots] Overlap of ${Math.abs(delta).toFixed(3)}s between "${prev.shot.id}" (ends ${prev.endSec.toFixed(3)}s) and "${shot.id}" (starts ${startSec.toFixed(3)}s).`
        );
      }
    }

    const startFrame = i === 0 ? 0 : resolved[i - 1].endFrame;
    const isLast = i === shots.length - 1;
    const endFrame = isLast
      ? totalFrames
      : Math.max(startFrame + 1, Math.round(endSec * fps));

    resolved.push({
      shot,
      startSec,
      endSec,
      startFrame,
      endFrame,
      durationFrames: Math.max(1, endFrame - startFrame),
    });
  }

  const last = resolved[resolved.length - 1];
  const endDiff = Math.abs(last.endSec - totalDurationSec);
  if (endDiff > 0.25) {
    throw new Error(
      `[shots] Final shot "${last.shot.id}" ends at ${last.endSec.toFixed(2)}s, expected timeline total ${totalDurationSec.toFixed(2)}s (diff ${endDiff.toFixed(2)}s).`
    );
  }

  return resolved;
}
