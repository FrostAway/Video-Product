import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  useParametricLipSync,
  type ParametricLipSyncResult,
} from '@pinla/character-kit/lipsync/useAutoLipSync';
import {
  TEN_CHARACTER_PRESETS_BATCH_2,
  TEN_CHARACTER_PRESETS_BATCH_3,
} from '@pinla/character-kit/presets/characters';
import {
  blendPoses,
  computeLocomotionPose,
  LocomotionGait,
  PoseConfig,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
const THAO = TEN_CHARACTER_PRESETS_BATCH_2.find(
  (p) => p.appearance.id === 'preset-13-thao'
)!;
const AN = TEN_CHARACTER_PRESETS_BATCH_3.find(
  (p) => p.appearance.id === 'preset-28-an'
)!;

const ACTOR_SCALE = 1.25;
const FLOOR_Y = 900;
const THAO_STOP_X = 780;
const AN_X = 1200;

// ---------------------------------------------------------------------------
// Script (30s) — "Bí mật cà phê gia truyền"
// ---------------------------------------------------------------------------
interface DialogueLine {
  start: number;
  end: number;
  speaker: 'thao' | 'an';
  text: string;
}

const DIALOGUE: DialogueLine[] = [
  { start: 4.0, end: 5.6, speaker: 'thao', text: 'Chào bác An! Nghe nói quán bác có công thức bí mật?' },
  { start: 5.8, end: 7.4, speaker: 'an', text: 'Ha ha, tin đồn thôi cháu ơi!' },
  { start: 7.8, end: 10.0, speaker: 'thao', text: 'Nhưng cháu có nguồn tin... bác trộn muối vào cà phê!' },
  { start: 10.2, end: 11.8, speaker: 'an', text: 'Cái gì?! Ai nói với cháu?!' },
  { start: 12.0, end: 14.0, speaker: 'an', text: 'Đó là bí quyết gia truyền ba đời nhà bác!' },
  { start: 14.4, end: 16.2, speaker: 'thao', text: 'Bình tĩnh bác ơi! Cháu chỉ muốn nếm thử thôi mà!' },
  { start: 16.6, end: 18.2, speaker: 'an', text: 'Hừm... được, nếm thử đi.' },
  { start: 21.0, end: 22.9, speaker: 'thao', text: 'Ôi trời! Ngon quá... mặn mặn ngọt ngọt!' },
  { start: 23.2, end: 24.8, speaker: 'an', text: 'Thấy chưa! Gia truyền mà!' },
  { start: 25.2, end: 26.8, speaker: 'thao', text: 'Cháu phải đăng bài ngay! Chạy đây!' },
  { start: 27.2, end: 28.4, speaker: 'an', text: 'Ê, khoan! Trả tiền đã!' },
  { start: 28.8, end: 29.9, speaker: 'an', text: 'Thôi... quảng cáo miễn phí vậy.' },
];

const SPEAKER_LABEL: Record<DialogueLine['speaker'], string> = {
  thao: 'Thảo',
  an: 'An',
};
const SPEAKER_COLOR: Record<DialogueLine['speaker'], string> = {
  thao: '#B84A62',
  an: '#8C5A1C',
};

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
const toSrtTime = (sec: number) => {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
};

const DIALOGUE_SRT = DIALOGUE.map(
  (d, i) =>
    `${i + 1}\n${toSrtTime(d.start)} --> ${toSrtTime(d.end)}\n[${SPEAKER_LABEL[d.speaker]}]: ${d.text}`
).join('\n\n');

// ---------------------------------------------------------------------------
// Per-actor timelines (seconds). Each segment sets view + pose/gait + emotion.
// ---------------------------------------------------------------------------
interface Segment {
  t: number;
  view: CharacterView;
  emotion: EmotionType;
  pose?: PosePresetName;
  gait?: LocomotionGait;
}

const THAO_SEGMENTS: Segment[] = [
  { t: 0, view: 'side_right', gait: 'walk', emotion: 'happy' },
  { t: 3.18, view: 'three_quarter_right', pose: 'idle', emotion: 'happy' },
  { t: 4.0, view: 'three_quarter_right', pose: 'wave_right', emotion: 'happy' },
  { t: 5.8, view: 'three_quarter_right', pose: 'thinking', emotion: 'suspicious' },
  { t: 7.6, view: 'three_quarter_right', pose: 'point_forward', emotion: 'suspicious' },
  { t: 10.0, view: 'three_quarter_right', pose: 'idle', emotion: 'surprised' },
  { t: 12.0, view: 'three_quarter_right', pose: 'idle', emotion: 'panicked' },
  { t: 14.2, view: 'three_quarter_right', pose: 'wave_right', emotion: 'panicked' },
  { t: 16.4, view: 'three_quarter_right', pose: 'hands_clasped', emotion: 'happy' },
  { t: 18.4, view: 'three_quarter_right', pose: 'thinking', emotion: 'suspicious' },
  { t: 21.0, view: 'three_quarter_right', pose: 'surprised_jump', emotion: 'surprised' },
  { t: 21.8, view: 'three_quarter_right', pose: 'hands_clasped', emotion: 'happy' },
  { t: 23.0, view: 'three_quarter_right', pose: 'idle', emotion: 'laugh' },
  { t: 25.0, view: 'three_quarter_right', pose: 'point_forward', emotion: 'happy' },
  { t: 27.0, view: 'side_left', gait: 'run', emotion: 'laugh' },
];

const AN_SEGMENTS: Segment[] = [
  { t: 0, view: 'front', pose: 'idle', emotion: 'happy' },
  { t: 3.0, view: 'three_quarter_left', pose: 'idle', emotion: 'happy' },
  { t: 5.6, view: 'three_quarter_left', pose: 'wave_right', emotion: 'laugh' },
  { t: 7.6, view: 'three_quarter_left', pose: 'idle', emotion: 'neutral' },
  { t: 9.4, view: 'three_quarter_left', pose: 'idle', emotion: 'surprised' },
  { t: 10.2, view: 'three_quarter_left', pose: 'point_forward', emotion: 'surprised' },
  { t: 11.2, view: 'three_quarter_left', pose: 'point_forward', emotion: 'angry' },
  { t: 12.0, view: 'three_quarter_left', pose: 'hands_on_hips', emotion: 'angry' },
  { t: 14.2, view: 'three_quarter_left', pose: 'thinking', emotion: 'suspicious' },
  { t: 16.4, view: 'three_quarter_left', pose: 'hands_on_hips', emotion: 'smug' },
  { t: 18.4, view: 'back', pose: 'idle', emotion: 'neutral' },
  { t: 20.6, view: 'three_quarter_left', pose: 'hands_on_hips', emotion: 'smug' },
  { t: 23.0, view: 'three_quarter_left', pose: 'hands_on_hips', emotion: 'laugh' },
  { t: 25.0, view: 'three_quarter_left', pose: 'idle', emotion: 'happy' },
  { t: 27.0, view: 'three_quarter_left', pose: 'point_forward', emotion: 'angry' },
  { t: 28.6, view: 'front', pose: 'idle', emotion: 'sad' },
  { t: 29.3, view: 'front', pose: 'wave_right', emotion: 'laugh' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const viewFromTurn = (turnX: number, isBack: boolean): CharacterView => {
  if (isBack) return 'back';
  if (turnX <= -0.85) return 'side_left';
  if (turnX <= -0.25) return 'three_quarter_left';
  if (turnX < 0.25) return 'front';
  if (turnX < 0.85) return 'three_quarter_right';
  return 'side_right';
};

const BLEND_FRAMES = 14;

interface ActorState {
  performance: CharacterPerformance;
  bounceY: number;
  label: string;
}

function evaluateActor(
  appearance: CharacterAppearance,
  segments: Segment[],
  frame: number,
  fps: number,
  lipSync: ParametricLipSyncResult,
  distanceTraveledPx?: number
): ActorState {
  let idx = 0;
  for (let i = 0; i < segments.length; i++) {
    if (frame >= Math.round(segments[i].t * fps)) idx = i;
  }
  const cur = segments[idx];
  const prev = segments[Math.max(0, idx - 1)];
  const startFrame = Math.round(cur.t * fps);
  // Shorter 8-frame settle when transitioning out of walk/run into a static pose so feet plant promptly
  const blendLen = prev.gait && !cur.gait ? 8 : BLEND_FRAMES;
  const u = idx === 0 ? 1 : smoothstep((frame - startFrame) / blendLen);

  const prevP = resolveViewParameters(prev.view);
  const curP = resolveViewParameters(cur.view);
  const isBack = u < 0.5 ? prevP.isBack : curP.isBack;
  const turnX = isBack
    ? 0
    : lerp(
        prevP.isBack ? 0 : prevP.turnX,
        curP.isBack ? 0 : curP.turnX,
        u
      );

  const poseAt = (seg: Segment): { pose: PoseConfig; bounceY: number } => {
    if (seg.gait) {
      const r = computeLocomotionPose(
        seg.gait,
        frame,
        fps,
        turnX,
        isBack,
        appearance.proportions,
        appearance.accessories,
        0,
        distanceTraveledPx
      );
      return { pose: r.pose, bounceY: r.bounceY };
    }
    return {
      pose: resolvePoseForView(
        seg.pose ?? 'idle',
        turnX,
        appearance.proportions,
        isBack,
        appearance.accessories
      ),
      bounceY: 0,
    };
  };

  const a = poseAt(prev);
  const b = poseAt(cur);
  const blended = blendPoses(a.pose, b.pose, u);

  let bounceY = lerp(a.bounceY, b.bounceY, u);
  if (cur.pose === 'surprised_jump') {
    const p = clamp01((frame - startFrame) / (0.75 * fps));
    bounceY += -Math.sin(p * Math.PI) * 55;
  }

  const sec = frame / fps;
  const breath = Math.sin(sec * Math.PI * 2 * 0.72);
  const isGait = Boolean(cur.gait);
  const speaking = lipSync.speechCoupling.isSpeaking;
  const talkBob = speaking ? Math.sin(frame * 0.36) : 0;

  const performance: CharacterPerformance = {
    view: viewFromTurn(turnX, isBack),
    customTurnX: isBack ? undefined : turnX,
    emotion: cur.emotion,
    mouthParams: lipSync.mouthParams,
    speechCoupling: lipSync.speechCoupling,
    ...blended,
    squashY: blended.squashY + (isGait ? 0 : breath * 0.02),
    bodyLean:
      blended.bodyLean + (isGait ? 0 : breath * 0.9) + talkBob * 0.9,
    headTilt: blended.headTilt + talkBob * 1.2,
  };

  return {
    performance,
    bounceY,
    label: `${cur.gait ?? cur.pose} · ${cur.emotion}`,
  };
}

const easeOutQuad = (t: number) => 1 - (1 - clamp01(t)) * (1 - clamp01(t));

const thaoX = (sec: number): number => {
  if (sec < 2.75) return -100 + 295 * sec;
  if (sec < 3.4) {
    const startX = -100 + 295 * 2.75;
    return startX + (THAO_STOP_X - startX) * easeOutQuad((sec - 2.75) / 0.65);
  }
  if (sec < 27.0) return THAO_STOP_X;
  const d = sec - 27.0;
  return THAO_STOP_X - 580 * d - 380 * d * d;
};

/** Exact character-space distance traveled by Thảo so stride phase stays locked 1:1 with ground speed */
const thaoDistanceInCharSpace = (sec: number): number => {
  const x = thaoX(sec);
  if (sec < 27.0) {
    return Math.max(0, x - -100) / ACTOR_SCALE;
  }
  return Math.max(0, THAO_STOP_X - x) / ACTOR_SCALE;
};

// ---------------------------------------------------------------------------
// Background — cozy coffee shop
// ---------------------------------------------------------------------------
const CoffeeShopBackground: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#EADCC6" />
        <stop offset="1" stopColor="#D9C4A4" />
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A5E3B" />
        <stop offset="1" stopColor="#6B4527" />
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.75" />
        <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Wall + wainscot */}
    <rect x={-400} y={0} width={2720} height={FLOOR_Y} fill="url(#wall)" />
    <rect x={-400} y={640} width={2720} height={FLOOR_Y - 640} fill="#B98F63" />
    <rect x={-400} y={634} width={2720} height={12} fill="#8C6A44" />

    {/* Window */}
    <g>
      <rect x={140} y={150} width={420} height={380} rx={10} fill="#8C6A44" />
      <rect x={156} y={166} width={388} height={348} rx={4} fill="#BFE0EF" />
      <rect x={156} y={166} width={388} height={150} fill="#D9EEF7" />
      <rect x={190} y={330} width={60} height={184} fill="#9DB4C0" />
      <rect x={262} y={290} width={80} height={224} fill="#8FA7B4" />
      <rect x={356} y={350} width={56} height={164} fill="#A5BBC7" />
      <rect x={424} y={310} width={90} height={204} fill="#93ABB8" />
      <rect x={346} y={166} width={8} height={348} fill="#8C6A44" />
      <rect x={156} y={336} width={388} height={8} fill="#8C6A44" />
    </g>

    {/* Back shelves with cups */}
    <g>
      <rect x={760} y={250} width={520} height={12} fill="#6E4A2B" />
      <rect x={760} y={380} width={520} height={12} fill="#6E4A2B" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={`cup-a-${i}`}>
          <rect
            x={790 + i * 62}
            y={222}
            width={30}
            height={28}
            rx={6}
            fill={['#F1F5F9', '#C98A2C', '#A62B38', '#2E5A88'][i % 4]}
            stroke="#18181B"
            strokeWidth={2}
          />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={`jar-${i}`}>
          <rect
            x={800 + i * 96}
            y={322}
            width={52}
            height={58}
            rx={8}
            fill="#5E3019"
            stroke="#18181B"
            strokeWidth={2}
          />
          <rect x={806 + i * 96} y={312} width={40} height={12} rx={3} fill="#D9C4A4" stroke="#18181B" strokeWidth={2} />
        </g>
      ))}
    </g>

    {/* Hanging lamps */}
    {[640, 960, 1280, 1600].map((lx) => (
      <g key={`lamp-${lx}`}>
        <circle cx={lx} cy={190} r={110} fill="url(#lampGlow)" />
        <line x1={lx} y1={0} x2={lx} y2={120} stroke="#3B2A22" strokeWidth={3} />
        <path
          d={`M ${lx - 34} 160 Q ${lx} 90 ${lx + 34} 160 Z`}
          fill="#C98A2C"
          stroke="#18181B"
          strokeWidth={3}
        />
        <circle cx={lx} cy={162} r={9} fill="#FFE9A8" />
      </g>
    ))}

    {/* Sign */}
    <g>
      <rect x={1330} y={120} width={300} height={90} rx={12} fill="#2C384A" stroke="#18181B" strokeWidth={4} />
      <text
        x={1480}
        y={178}
        textAnchor="middle"
        fontSize={44}
        fontWeight={900}
        fill="#E2C07D"
        letterSpacing={3}
      >
        AN COFFEE
      </text>
    </g>

    {/* Counter + espresso machine (right side) */}
    <g>
      <rect x={1520} y={650} width={420} height={FLOOR_Y - 650} fill="#5E3019" stroke="#18181B" strokeWidth={4} />
      <rect x={1510} y={632} width={440} height={26} rx={6} fill="#8C5A1C" stroke="#18181B" strokeWidth={4} />
      <rect x={1580} y={540} width={170} height={92} rx={10} fill="#9AA5B1" stroke="#18181B" strokeWidth={4} />
      <rect x={1600} y={560} width={60} height={34} rx={4} fill="#2C384A" />
      <rect x={1700} y={600} width={26} height={32} fill="#18181B" />
      <rect x={1790} y={598} width={36} height={34} rx={6} fill="#F1F5F9" stroke="#18181B" strokeWidth={3} />
      <rect x={1850} y={602} width={36} height={30} rx={6} fill="#A62B38" stroke="#18181B" strokeWidth={3} />
    </g>

    {/* Plant */}
    <g>
      <rect x={30} y={760} width={74} height={FLOOR_Y - 760} rx={10} fill="#A84E1E" stroke="#18181B" strokeWidth={4} />
      <path d="M 67 760 Q 10 690 20 620 Q 55 680 67 760 Z" fill="#2D6A4F" stroke="#18181B" strokeWidth={3} />
      <path d="M 67 760 Q 120 680 112 610 Q 80 680 67 760 Z" fill="#40916C" stroke="#18181B" strokeWidth={3} />
      <path d="M 67 760 Q 62 660 70 580 Q 84 670 67 760 Z" fill="#2D6A4F" stroke="#18181B" strokeWidth={3} />
    </g>

    {/* Door hint (left, where Thảo enters) */}
    <rect x={-400} y={200} width={420} height={FLOOR_Y - 200} fill="#8C5A1C" opacity={0.35} />

    {/* Floor */}
    <rect x={-400} y={FLOOR_Y - 6} width={2720} height={400} fill="url(#floor)" />
    {Array.from({ length: 24 }).map((_, i) => (
      <line
        key={`plank-${i}`}
        x1={-400 + i * 120}
        y1={FLOOR_Y - 6}
        x2={-520 + i * 150}
        y2={1080}
        stroke="#4F331B"
        strokeWidth={2}
        opacity={0.5}
      />
    ))}
    <rect x={-400} y={FLOOR_Y - 8} width={2720} height={6} fill="#4F331B" />
  </g>
);

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------
export const DialogueScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sec = frame / fps;

  const thaoLipSync = useParametricLipSync({
    srtContent: DIALOGUE_SRT,
    speaker: 'thao',
  });
  const anLipSync = useParametricLipSync({
    srtContent: DIALOGUE_SRT,
    speaker: 'an',
  });

  const thao = useMemo(() => THAO.appearance, []);
  const an = useMemo(() => AN.appearance, []);

  const thaoState = evaluateActor(
    thao,
    THAO_SEGMENTS,
    frame,
    fps,
    thaoLipSync,
    thaoDistanceInCharSpace(sec)
  );
  const anState = evaluateActor(an, AN_SEGMENTS, frame, fps, anLipSync);

  const px = thaoX(sec);
  const thaoPelvisY =
    FLOOR_Y -
    thao.proportions.legLength * ACTOR_SCALE -
    12 +
    thaoState.bounceY * ACTOR_SCALE;
  const anPelvisY =
    FLOOR_Y -
    an.proportions.legLength * ACTOR_SCALE -
    12 +
    anState.bounceY * ACTOR_SCALE;

  // Cinematic push-ins on the big emotional beats
  const camKeys = [0, 9.0, 10.2, 14.0, 15.0, 20.8, 21.4, 23.2, 24.0, 26.8, 28.6, 30].map(
    (s) => s * fps
  );
  const zoom = interpolate(
    frame,
    camKeys,
    [1, 1, 1.16, 1.16, 1, 1, 1.18, 1.18, 1, 1, 1.14, 1.14],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const focusX = interpolate(
    frame,
    camKeys,
    [960, 960, 1200, 1200, 960, 960, 780, 780, 960, 960, 1200, 1200],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const focusY = 620;

  const activeLine = DIALOGUE.find((d) => sec >= d.start && sec <= d.end);

  const titleOpacity = interpolate(sec, [0.2, 0.8, 2.6, 3.4], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const thaoVisible = px > -400 && px < 2300;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1B38', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g
          transform={`translate(${focusX},${focusY}) scale(${zoom}) translate(${-focusX},${-focusY})`}
        >
          <CoffeeShopBackground />

          {/* Ground shadows */}
          <ellipse cx={AN_X} cy={FLOOR_Y} rx={92} ry={13} fill="#2B1A0E" opacity={0.35} />
          {thaoVisible && (
            <ellipse
              cx={px}
              cy={FLOOR_Y}
              rx={84 * Math.max(0.75, 1 + thaoState.bounceY / 160)}
              ry={12}
              fill="#2B1A0E"
              opacity={0.35}
            />
          )}

          <Character
            appearance={an}
            performance={anState.performance}
            x={AN_X}
            y={anPelvisY}
            scale={ACTOR_SCALE}
          />
          {thaoVisible && (
            <Character
              appearance={thao}
              performance={thaoState.performance}
              x={px}
              y={thaoPelvisY}
              scale={ACTOR_SCALE}
            />
          )}

          {/* Demo tags under each actor: pose · emotion */}
          <g>
            <rect x={AN_X - 100} y={FLOOR_Y + 22} width={200} height={30} rx={8} fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
            <text x={AN_X} y={FLOOR_Y + 43} textAnchor="middle" fontSize={15} fontWeight={800} fill="#18181B">
              {anState.label}
            </text>
            {thaoVisible && (
              <>
                <rect x={px - 100} y={FLOOR_Y + 22} width={200} height={30} rx={8} fill="#FFFFFF" stroke="#18181B" strokeWidth={2} />
                <text x={px} y={FLOOR_Y + 43} textAnchor="middle" fontSize={15} fontWeight={800} fill="#18181B">
                  {thaoState.label}
                </text>
              </>
            )}
          </g>
        </g>
      </svg>

      {/* Letterbox bars */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 56, background: '#0B0A18' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 56, background: '#0B0A18' }} />

      {/* HUD */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 40,
          right: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#F8FAFC',
          fontWeight: 800,
          fontSize: 22,
        }}
      >
        <div>Bí mật cà phê gia truyền · Dialogue Demo</div>
        <div style={{ fontVariantNumeric: 'tabular-nums', fontSize: 20 }}>
          {pad(Math.floor(sec / 60))}:{pad(Math.floor(sec % 60))} / 00:30
        </div>
      </div>

      {/* Opening title */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: titleOpacity,
          color: '#2C384A',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: 2 }}>
          CÀ PHÊ GIA TRUYỀN
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, opacity: 0.8 }}>
          Thảo (phóng viên) × Bác An (chủ quán)
        </div>
      </div>

      {/* Subtitle */}
      {activeLine && (
        <div
          style={{
            position: 'absolute',
            bottom: 86,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              background: 'rgba(15,23,42,0.88)',
              border: '2px solid #F8FAFC',
              borderRadius: 14,
              padding: '12px 26px',
              maxWidth: 1500,
            }}
          >
            <div
              style={{
                background: SPEAKER_COLOR[activeLine.speaker],
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: 22,
                borderRadius: 8,
                padding: '4px 14px',
              }}
            >
              {SPEAKER_LABEL[activeLine.speaker]}
            </div>
            <div style={{ color: '#F8FAFC', fontSize: 34, fontWeight: 700 }}>
              {activeLine.text}
            </div>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 6,
          width: `${(frame / durationInFrames) * 100}%`,
          background: '#E2C07D',
        }}
      />
    </AbsoluteFill>
  );
};
