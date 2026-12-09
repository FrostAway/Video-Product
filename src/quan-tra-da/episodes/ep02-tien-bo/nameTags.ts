import React from 'react';
import { MANH_NAME_TAG, type CharacterId } from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import type { DialogueBeat } from '../../shared/types';

export interface SpeakerNameTagSpec {
  label: string;
  bg: string;
  border: string;
  text: string;
}

/**
 * Canonical speaker name-tag styles for Episode 2 (kept in one map for reuse in later episodes).
 */
export const SPEAKER_NAME_TAGS: Record<CharacterId, SpeakerNameTagSpec> = {
  tuan: {
    label: 'Tuấn "Xỉa"',
    bg: '#1F1F23',
    border: '#D12E2E',
    text: '#FFFFFF',
  },
  hung: {
    label: 'Hùng "Pháo"',
    bg: '#C8453B',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  luc: {
    label: 'Lực "Lọ Mọ"',
    bg: '#5C6B73',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  chu_bay: {
    label: 'Chú Bảy',
    bg: '#8B6A4A',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  minh: {
    label: 'Minh "Kop"',
    bg: '#E0202E',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  khai: {
    label: 'Khải "Sổ Sách"',
    bg: '#7EC8F0',
    border: '#1A1A1A',
    text: '#1A1A1A',
  },
  ong_sau: {
    label: 'Ông Sáu "Xứ Nghệ"',
    bg: '#E8C547',
    border: '#1A1A1A',
    text: '#1A1A1A',
  },
  bac_tai: {
    label: 'Bác Tài',
    bg: '#5F6B45',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  cuong: {
    label: 'Cường',
    bg: '#1B2A4A',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
  manh: MANH_NAME_TAG,
  phong: {
    label: 'Phong "Đủ Cúp"',
    bg: '#173A8C',
    border: '#1A1A1A',
    text: '#FFFFFF',
  },
};

export interface ActiveSpeakerTagState {
  speakerId: CharacterId;
  opacity: number;
  scale: number;
}

interface SpeakerRun {
  speakerId: CharacterId;
  startSec: number;
  endSec: number;
}

function buildSpeakerRuns(beats: readonly DialogueBeat[]): SpeakerRun[] {
  const runs: SpeakerRun[] = [];
  for (const beat of beats) {
    if (beat.startSec === undefined || beat.endSec === undefined) continue;
    const speakerId = beat.speakerId as CharacterId;
    if (!(speakerId in SPEAKER_NAME_TAGS)) continue;

    const prev = runs[runs.length - 1];
    if (
      prev &&
      prev.speakerId === speakerId &&
      beat.startSec - prev.endSec < 0.5
    ) {
      prev.endSec = beat.endSec;
    } else {
      runs.push({
        speakerId,
        startSec: beat.startSec,
        endSec: beat.endSec,
      });
    }
  }
  return runs;
}

/**
 * Resolves the currently active speaker name tag with 4-frame pop-in (`scale 0.85->1`, `opacity 0->1`)
 * and 6-frame fade-out (`opacity 1->0`). Consecutive same-speaker beats with gap `< 0.5 s` stay on.
 */
export function resolveActiveSpeakerTag(
  beats: readonly DialogueBeat[],
  timeSec: number,
  fps: number
): ActiveSpeakerTagState | null {
  const runs = buildSpeakerRuns(beats);
  const popInDur = 4 / fps;
  const fadeOutDur = 6 / fps;

  for (let i = 0; i < runs.length; i++) {
    const run = runs[i];
    const nextRun = runs[i + 1];
    // Never bleed past the start of the next speaker run
    const maxEnd = nextRun
      ? Math.min(run.endSec + fadeOutDur, nextRun.startSec)
      : run.endSec + fadeOutDur;

    if (timeSec >= run.startSec && timeSec < maxEnd) {
      if (timeSec < run.startSec + popInDur) {
        const u = Math.max(0, Math.min(1, (timeSec - run.startSec) / popInDur));
        return {
          speakerId: run.speakerId,
          opacity: u,
          scale: 0.85 + 0.15 * u,
        };
      }
      if (timeSec <= run.endSec) {
        return {
          speakerId: run.speakerId,
          opacity: 1,
          scale: 1,
        };
      }
      const fadeU = Math.max(
        0,
        Math.min(1, 1 - (timeSec - run.endSec) / fadeOutDur)
      );
      if (fadeU <= 0) return null;
      return {
        speakerId: run.speakerId,
        opacity: fadeU,
        scale: 1,
      };
    }
  }
  return null;
}

export interface ScreenFaceCircle {
  id: CharacterId;
  cx: number;
  cy: number;
  r: number;
}

export interface SpeakerTagLayout {
  /** Center X of the pill in 1080x1920 screen coordinates. */
  pillCenterX: number;
  /** Center Y of the pill in 1080x1920 screen coordinates. */
  pillCenterY: number;
  pillWidth: number;
  pillHeight: number;
  /** Pointer tip in screen coordinates (toward head). */
  pointerTipX: number;
  pointerTipY: number;
  placement: 'above' | 'left' | 'right';
}

const SAFE_MIN_X = 40;
const SAFE_MAX_X = WIDTH - 140; // 940 (Shorts right UI)
const SAFE_MIN_Y = 60;
const SAFE_MAX_Y = HEIGHT * 0.8; // 1536 (bottom 20% safe zone)

function rectsOverlapCircle(
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  cx: number,
  cy: number,
  cr: number
): boolean {
  const nearestX = Math.max(rx, Math.min(cx, rx + rw));
  const nearestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < cr * cr;
}

/**
 * Computes screen-space position for the speaker name tag:
 * - Default: centered horizontally on head, bottom `16 px` above head-top.
 * - If too close to top edge (`< 60 px`), places beside the head on the side with more room.
 * - Nudges sideways if it would overlap any character's face, and clamps to safe area.
 */
export function computeSpeakerTagLayout(
  label: string,
  headTopX: number,
  headTopY: number,
  headCenterY: number,
  headScreenRadius: number,
  otherFaces: readonly ScreenFaceCircle[]
): SpeakerTagLayout {
  const pillWidth = Math.max(144, Math.round(label.length * 19.5 + 42));
  const pillHeight = 52;
  const gap = 16;

  const minCenterX = SAFE_MIN_X + pillWidth * 0.5;
  const maxCenterX = SAFE_MAX_X - pillWidth * 0.5;
  const minCenterY = SAFE_MIN_Y + pillHeight * 0.5;
  const maxCenterY = SAFE_MAX_Y - pillHeight * 0.5;

  const clampX = (x: number) => Math.max(minCenterX, Math.min(maxCenterX, x));
  const clampY = (y: number) => Math.max(minCenterY, Math.min(maxCenterY, y));

  const desiredAboveCenterY = headTopY - gap - pillHeight * 0.5;
  const tooCloseToTop = desiredAboveCenterY < minCenterY;

  let placement: 'above' | 'left' | 'right' = 'above';
  let cx = clampX(headTopX);
  let cy = clampY(desiredAboveCenterY);

  if (tooCloseToTop) {
    const roomLeft = headTopX - headScreenRadius - SAFE_MIN_X;
    const roomRight = SAFE_MAX_X - (headTopX + headScreenRadius);
    if (roomRight >= roomLeft) {
      placement = 'right';
      cx = clampX(headTopX + headScreenRadius + gap + pillWidth * 0.5);
    } else {
      placement = 'left';
      cx = clampX(headTopX - headScreenRadius - gap - pillWidth * 0.5);
    }
    cy = clampY(headCenterY);
  }

  // Avoid covering any character's face by nudging sideways inside safe bounds
  const overlapsAnyFace = (testCx: number, testCy: number) =>
    otherFaces.some((f) =>
      rectsOverlapCircle(
        testCx - pillWidth * 0.5,
        testCy - pillHeight * 0.5,
        pillWidth,
        pillHeight,
        f.cx,
        f.cy,
        f.r * 0.92
      )
    );

  if (overlapsAnyFace(cx, cy)) {
    for (let step = 20; step <= 260; step += 20) {
      const rightTry = clampX(cx + step);
      if (!overlapsAnyFace(rightTry, cy)) {
        cx = rightTry;
        break;
      }
      const leftTry = clampX(cx - step);
      if (!overlapsAnyFace(leftTry, cy)) {
        cx = leftTry;
        break;
      }
    }
  }

  let pointerTipX = Math.max(
    cx - pillWidth * 0.35,
    Math.min(cx + pillWidth * 0.35, headTopX)
  );
  let pointerTipY = cy + pillHeight * 0.5 + 10;

  if (placement === 'left') {
    pointerTipX = cx + pillWidth * 0.5 + 10;
    pointerTipY = cy;
  } else if (placement === 'right') {
    pointerTipX = cx - pillWidth * 0.5 - 10;
    pointerTipY = cy;
  }

  return {
    pillCenterX: cx,
    pillCenterY: cy,
    pillWidth,
    pillHeight,
    pointerTipX,
    pointerTipY,
    placement,
  };
}

export interface SpeakerNameTagProps {
  speakerId: CharacterId;
  layout: SpeakerTagLayout;
  opacity: number;
  scale: number;
}

/**
 * Screen-space speaker name tag pill (`34 px` bold text, `2 px` `#1A1A1A` outline, pointer toward head).
 */
export const SpeakerNameTag: React.FC<SpeakerNameTagProps> = ({
  speakerId,
  layout,
  opacity,
  scale,
}) => {
  const spec = SPEAKER_NAME_TAGS[speakerId];
  const {
    pillCenterX: cx,
    pillCenterY: cy,
    pillWidth: w,
    pillHeight: h,
    pointerTipX,
    pointerTipY,
    placement,
  } = layout;

  let pointerPoints = `${pointerTipX - 9},${cy + h * 0.5 - 1} ${pointerTipX + 9},${cy + h * 0.5 - 1} ${pointerTipX},${pointerTipY}`;
  if (placement === 'left') {
    pointerPoints = `${cx + w * 0.5 - 1},${cy - 8} ${cx + w * 0.5 - 1},${cy + 8} ${pointerTipX},${pointerTipY}`;
  } else if (placement === 'right') {
    pointerPoints = `${cx - w * 0.5 + 1},${cy - 8} ${cx - w * 0.5 + 1},${cy + 8} ${pointerTipX},${pointerTipY}`;
  }

  return React.createElement(
    'g',
    {
      'data-ui': 'speaker-name-tag',
      'data-speaker': speakerId,
      opacity,
      transform: `translate(${cx}, ${cy}) scale(${scale}) translate(${-cx}, ${-cy})`,
    },
    React.createElement('polygon', {
      points: pointerPoints,
      fill: spec.bg,
      stroke: '#1A1A1A',
      strokeWidth: 2,
      strokeLinejoin: 'round',
    }),
    React.createElement('rect', {
      x: cx - w * 0.5,
      y: cy - h * 0.5,
      width: w,
      height: h,
      rx: 18,
      fill: spec.bg,
      stroke: spec.border,
      strokeWidth: spec.border === '#1A1A1A' ? 2 : 3,
    }),
    spec.border !== '#1A1A1A'
      ? React.createElement('rect', {
          x: cx - w * 0.5 - 1.5,
          y: cy - h * 0.5 - 1.5,
          width: w + 3,
          height: h + 3,
          rx: 19,
          fill: 'none',
          stroke: '#1A1A1A',
          strokeWidth: 2,
        })
      : null,
    React.createElement('polygon', {
      points: pointerPoints,
      fill: spec.bg,
    }),
    React.createElement(
      'text',
      {
        x: cx,
        y: cy + 11.5,
        textAnchor: 'middle',
        fontFamily: VIETNAMESE_FONT_FAMILY,
        fontSize: 34,
        fontWeight: 800,
        fill: spec.text,
      },
      spec.label
    )
  );
};
