import React from 'react';
import type { CharacterId } from '../characters';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../characters/base';
import {
  computeSpeakerTagLayout, resolveActiveSpeakerTag, SPEAKER_NAME_TAGS, SpeakerNameTag,
} from '../episodes/ep02-tien-bo/nameTags';
import { HEIGHT, WIDTH } from '../series.config';
import type { DialogueBeat, OutfitSpec } from './types';

/**
 * Series speaker name tag (GEMINI.md: every Quán Trà Đá episode shows it while a character speaks).
 * Same look, labels and timing as EP02/EP03 (`ep02-tien-bo/nameTags.ts`): 4-frame pop-in, 6-frame fade-out,
 * pill above the speaker's head with a pointer, constant SCREEN size, kept inside the Shorts safe area and off
 * other faces. Hidden when the speaker's head is off frame, for inner-monologue / playback beats and for
 * speakers without a tag (off-screen phone voices).
 *
 * Render it INSIDE the shot's stage `<svg viewBox=…>` (as the last child, above the foreground) and pass the
 * same viewBox: it maps itself back to screen space, so camera zoom never changes its size.
 */
export interface StageSpeakerHead {
  id: CharacterId;
  definition: CharacterDefinition;
  outfits: Record<string, OutfitSpec>;
  /** The character's final world props for this frame (position, scale, view, lean, seat, gesture…). */
  props: CastComponentProps & { scale?: number };
}

export interface StageSpeakerTagProps {
  beats: readonly DialogueBeat[];
  timeSec: number;
  fps: number;
  /** The stage svg's viewBox ("x y w h"), default preserveAspectRatio (xMidYMid meet). */
  viewBox: string;
  heads: readonly StageSpeakerHead[];
}

export const StageSpeakerTag: React.FC<StageSpeakerTagProps> = ({ beats, timeSec, fps, viewBox, heads }) => {
  const spoken = beats.filter((beat) => !beat.inner && !beat.playbackOf &&
    beat.startSec !== undefined && beat.endSec !== undefined);
  const active = resolveActiveSpeakerTag(spoken, timeSec, fps);
  if (!active) return null;

  const [vx, vy, vw, vh] = viewBox.split(/[\s,]+/).map(Number);
  const k = Math.min(WIDTH / vw, HEIGHT / vh);
  const ox = (WIDTH - vw * k) / 2;
  const oy = (HEIGHT - vh * k) / 2;
  const toX = (x: number) => ox + (x - vx) * k;
  const toY = (y: number) => oy + (y - vy) * k;

  const screenHeads = heads.map(({ id, definition, outfits, props }) => {
    const { worldSockets, appearance } = buildCastState(definition, outfits, props);
    const radius = appearance.proportions.headRadius * (props.scale ?? 1);
    const headwear = appearance.accessories.hat || appearance.accessories.halfHelmet;
    const top = worldSockets.headTop;
    const face = worldSockets.faceCenter;
    return {
      id, cx: toX(face.x), cy: toY(face.y), r: radius * k,
      topX: toX(top.x), topY: toY(top.y - radius * (headwear ? 0.5 : 0.22)),
    };
  });

  const head = screenHeads.find(({ id }) => id === active.speakerId);
  if (!head || head.cx < -20 || head.cx > WIDTH + 20 || head.cy < -20 || head.cy > HEIGHT + 20) return null;
  const layout = computeSpeakerTagLayout(SPEAKER_NAME_TAGS[active.speakerId].label, head.topX, head.topY,
    head.cy, head.r, screenHeads.filter(({ id }) => id !== active.speakerId));

  return (
    <g data-ui="stage-speaker-tag" transform={`translate(${vx - ox / k} ${vy - oy / k}) scale(${1 / k})`}>
      <SpeakerNameTag {...active} layout={layout} />
    </g>
  );
};
