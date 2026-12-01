import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import { useAutoLipSync } from '@pinla/character-kit/lipsync/useAutoLipSync';
import {
  blendPoses,
  DEFAULT_CHARACTER,
  PoseConfig,
  PosePresetName,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import {
  BeardStyle,
  CharacterAppearance,
  CharacterPerformance,
  CharacterView,
  EmotionType,
} from '@pinla/character-kit/types';

export type RigShowcaseProps = {
  showHat: boolean;
  showGlasses: boolean;
  showNecklace: boolean;
  showLeftWatch: boolean;
  hairStyle: CharacterAppearance['styles']['hairStyle'];
  beardStyle: BeardStyle;
  browAsymmetry?: number;
};

export const DEFAULT_RIG_SHOWCASE_PROPS: RigShowcaseProps = {
  showHat: true,
  showGlasses: true,
  showNecklace: true,
  showLeftWatch: true,
  hairStyle: 'side_part',
  beardStyle: 'chin_strap',
  browAsymmetry: 0,
};

const SAMPLE_DIALOGUE_SRT = `1
00:00:01,200 --> 00:00:03,000
[Hero]: Xin chào cả nhà! Hôm nay mình thử nghiệm hệ thống nhân vật mới nhé!

2
00:00:03,050 --> 00:00:04,500
[Hero]: Góc nghiêng ba phần tư vẫn nói chuyện rất mượt mà luôn!

3
00:00:04,600 --> 00:00:06,000
[Khach]: Tuyệt vời quá bạn ơi!`;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const RigShowcase: React.FC<RigShowcaseProps> = ({
  showHat = true,
  showGlasses = true,
  showNecklace = true,
  showLeftWatch = true,
  hairStyle = 'side_part',
  beardStyle = 'chin_strap',
  browAsymmetry = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const autoMouth = useAutoLipSync({
    srtContent: SAMPLE_DIALOGUE_SRT,
    speaker: 'hero',
  });

  const appearance: CharacterAppearance = useMemo(
    () => ({
      ...DEFAULT_CHARACTER,
      styles: {
        ...DEFAULT_CHARACTER.styles,
        hairStyle,
        beardStyle,
        browAsymmetry,
      },
      accessories: {
        ...DEFAULT_CHARACTER.accessories,
        hat: showHat ? 'cap' : null,
        glasses: showGlasses ? 'round' : null,
        necklace: showNecklace ? 'pendant' : null,
        leftWrist: showLeftWatch ? 'watch' : null,
      },
    }),
    [
      showHat,
      showGlasses,
      showNecklace,
      showLeftWatch,
      hairStyle,
      beardStyle,
      browAsymmetry,
    ]
  );

  const props = appearance.proportions;

  const sp = (startFrame: number, damping = 14, stiffness = 95) =>
    spring({
      frame: Math.max(0, frame - startFrame),
      fps,
      config: { damping, stiffness },
    });

  // Continuous natural breathing squash & stretch
  const breath = Math.sin((frame / fps) * Math.PI * 2 * 0.72);
  const breathSquash = breath * 0.026;

  // Timeline segments (15s = 450 frames @ 30fps):
  // 0..90    (0.0s–3.0s): front — idle breathing -> wave_right (happy)
  // 90..180  (3.0s–6.0s): three_quarter_left -> side_left — point_forward (smug)
  // 180..270 (6.0s–9.0s): back — relaxed vertical idle arms
  // 270..360 (9.0s–12.0s): side_right -> three_quarter_right — thinking (suspicious)
  // 360..450 (12.0s–15.0s): front — surprised_jump (surprised) -> hands_on_hips (laugh)

  let view: CharacterView = 'front';
  let customTurnX: number | undefined = undefined;
  let emotion: EmotionType = 'neutral';
  let activePoseName: PosePresetName = 'idle';
  let pose: PoseConfig = resolvePoseForView('idle', 0, props, false);
  let jumpOffsetY = 0;

  if (frame < 90) {
    // 0.0s – 3.0s: front, idle -> wave_right (happy) + SRT lip-sync
    view = 'front';
    customTurnX = 0;
    const waveBlend = frame >= 36 ? sp(36) : 0;
    const idleFront = resolvePoseForView('idle', 0, props, false);
    const waveFront = resolvePoseForView('wave_right', 0, props, false);
    pose = blendPoses(idleFront, waveFront, waveBlend);
    activePoseName = waveBlend > 0.5 ? 'wave_right' : 'idle';
    emotion = frame >= 36 ? 'happy' : 'neutral';

    if (waveBlend > 0.1) {
      const waveOsc = Math.sin(((frame - 36) / fps) * Math.PI * 2 * 2.5);
      pose = {
        ...pose,
        rightArmTarget: {
          ...pose.rightArmTarget,
          x: pose.rightArmTarget.x + waveOsc * 20 * waveBlend,
          y: pose.rightArmTarget.y + Math.abs(waveOsc) * 6 * waveBlend,
          elbowBend: pose.rightArmTarget.elbowBend - waveOsc * 0.12 * waveBlend,
        },
        headTilt: pose.headTilt + waveOsc * 2.5 * waveBlend,
      };
    }
  } else if (frame < 180) {
    // 3.0s – 6.0s: three_quarter_left -> side_left, point_forward (smug) + SRT lip-sync in 3/4 left
    const tTo3Q = sp(90, 15, 85);
    const tToSide = frame >= 135 ? sp(135, 15, 85) : 0;

    view = frame >= 135 ? 'side_left' : 'three_quarter_left';
    customTurnX =
      frame >= 135 ? lerp(-0.5, -1.0, tToSide) : lerp(0, -0.5, tTo3Q);

    const fromWave = resolvePoseForView('wave_right', 0, props, false);
    const pointLeft = resolvePoseForView(
      'point_forward',
      customTurnX,
      props,
      false
    );
    pose = blendPoses(fromWave, pointLeft, tTo3Q);
    activePoseName = 'point_forward';
    emotion = 'smug';
  } else if (frame < 270) {
    // 6.0s – 9.0s: back view — relaxed vertical idle arms at the sides
    view = 'back';
    customTurnX = 0;
    const tBack = sp(180, 15, 90);
    const fromPoint = resolvePoseForView('point_forward', -1.0, props, true);
    const idleBack = resolvePoseForView('idle', 0, props, true);
    pose = blendPoses(fromPoint, idleBack, tBack);
    activePoseName = 'idle';
    emotion = 'neutral';
  } else if (frame < 360) {
    // 9.0s – 12.0s: side_right -> three_quarter_right, thinking (suspicious)
    const tToSideR = sp(270, 15, 85);
    const tTo3QR = frame >= 315 ? sp(315, 15, 85) : 0;

    view = frame >= 315 ? 'three_quarter_right' : 'side_right';
    customTurnX =
      frame >= 315 ? lerp(1.0, 0.5, tTo3QR) : lerp(0.85, 1.0, tToSideR);

    const fromIdle = resolvePoseForView('idle', customTurnX, props, false);
    const thinkingRight = resolvePoseForView(
      'thinking',
      customTurnX,
      props,
      false
    );
    pose = blendPoses(fromIdle, thinkingRight, tToSideR);
    activePoseName = 'thinking';
    emotion = 'suspicious';
  } else {
    // 12.0s – 15.0s: front, surprised_jump (surprised) -> hands_on_hips (laugh)
    view = 'front';
    const tReturnFront = sp(360, 14, 100);
    customTurnX = lerp(0.5, 0, tReturnFront);

    const thinkingStart = resolvePoseForView('thinking', 0.5, props, false);
    const jumpPose = resolvePoseForView('surprised_jump', 0, props, false);
    const hipsPose = resolvePoseForView('hands_on_hips', 0, props, false);

    if (frame < 405) {
      const tJump = sp(362, 11, 130);
      pose = blendPoses(thinkingStart, jumpPose, tJump);
      activePoseName = 'surprised_jump';
      emotion = 'surprised';
      const jumpProgress = Math.min(1, Math.max(0, (frame - 362) / 36));
      jumpOffsetY = -Math.sin(jumpProgress * Math.PI) * 58;
    } else {
      const tSettle = sp(405, 13, 105);
      pose = blendPoses(jumpPose, hipsPose, tSettle);
      activePoseName = 'hands_on_hips';
      emotion = 'laugh';
    }
  }

  const performance: CharacterPerformance = {
    view,
    customTurnX,
    emotion,
    mouthOverride: autoMouth,
    bodyLean: pose.bodyLean + breath * 1.0,
    squashY: pose.squashY + breathSquash,
    headTilt: pose.headTilt,
    leftArmTarget: pose.leftArmTarget,
    rightArmTarget: pose.rightArmTarget,
    leftLegTarget: pose.leftLegTarget,
    rightLegTarget: pose.rightLegTarget,
    leftHand: pose.leftHand,
    rightHand: pose.rightHand,
  };

  const resolved = resolveViewParameters(view, customTurnX);
  const shadowScale =
    Math.max(0.65, 1 + jumpOffsetY / 180) *
    (1 / Math.sqrt(performance.squashY));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F4F6FA',
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      }}
    >
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <pattern
            id="studio-grid"
            width={64}
            height={64}
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={1.5}
            />
          </pattern>
        </defs>

        <rect width={1920} height={1080} fill="url(#studio-grid)" />

        {/* Subtle ground shadow ellipse beneath character's feet */}
        <ellipse
          cx={960}
          cy={838}
          rx={136 * shadowScale}
          ry={20 * shadowScale}
          fill="#CBD5E1"
          opacity={0.78}
        />

        {/* Master 3-Pass SVG Character Rig */}
        <Character
          appearance={appearance}
          performance={performance}
          x={960}
          y={608 + jumpOffsetY}
          scale={1.55}
        />
      </svg>

      {/* Minimal Top-Left Studio HUD */}
      <div
        style={{
          position: 'absolute',
          top: 36,
          left: 44,
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          border: '2.5px solid #18181B',
          borderRadius: 14,
          padding: '16px 22px',
          boxShadow: '4px 4px 0px #18181B',
          minWidth: 270,
          color: '#18181B',
          fontSize: 15,
          lineHeight: 1.65,
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: '#4A7CFF',
            marginBottom: 6,
          }}
        >
          RigShowcase · {(frame / fps).toFixed(2)}s
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <span style={{ color: '#64748B', fontWeight: 600 }}>View</span>
          <span style={{ fontWeight: 800 }}>{view}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <span style={{ color: '#64748B', fontWeight: 600 }}>Emotion</span>
          <span style={{ fontWeight: 800 }}>{emotion}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <span style={{ color: '#64748B', fontWeight: 600 }}>Pose</span>
          <span style={{ fontWeight: 800 }}>{activePoseName}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <span style={{ color: '#64748B', fontWeight: 600 }}>turnX</span>
          <span
            style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}
          >
            {resolved.turnX.toFixed(2)}
            {resolved.isBack ? ' (back)' : ''}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <span style={{ color: '#64748B', fontWeight: 600 }}>Mouth</span>
          <span style={{ fontWeight: 800 }}>
            {autoMouth ?? 'emotion default'}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
