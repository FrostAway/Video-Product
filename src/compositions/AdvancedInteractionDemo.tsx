import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  CharacterWorldTransform,
  getCharacterWorldSockets,
  interpolateAttachment,
  solveWorldArmTarget,
  solveWorldLegTarget,
} from '@pinla/character-kit/interaction';
import {
  DEFAULT_CHARACTER,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import {
  CharacterAppearance,
  CharacterPerformance,
  HandGesture,
} from '@pinla/character-kit/types';

const STROKE = '#18181B';

const smooth = (
  frame: number,
  inStart: number,
  inEnd: number,
  outStart = 0,
  outEnd = 1
) =>
  interpolate(frame, [inStart, inEnd], [outStart, outEnd], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

interface PanelProps {
  title: string;
  subtitle: string;
  badge: string;
  statusText: string;
  children: React.ReactNode;
}

const DemoPanel: React.FC<PanelProps> = ({
  title,
  subtitle,
  badge,
  statusText,
  children,
}) => (
  <div
    style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 22,
      border: '2px solid #E2E8F0',
      boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      minHeight: 0,
    }}
  >
    <div
      style={{
        padding: '13px 20px 10px',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <div
          style={{
            fontSize: 18.5,
            fontWeight: 800,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 12.2,
            color: '#64748B',
            fontFamily: 'system-ui, sans-serif',
            marginTop: 2,
          }}
        >
          {subtitle}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#0369A1',
            backgroundColor: '#E0F2FE',
            padding: '3px 10px',
            borderRadius: 999,
            fontFamily: 'ui-monospace, monospace',
            display: 'inline-block',
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            color: '#334155',
            fontFamily: 'ui-monospace, monospace',
            marginTop: 5,
          }}
        >
          {statusText}
        </div>
      </div>
    </div>
    <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 860 400"
        style={{ display: 'block' }}
      >
        {children}
      </svg>
    </div>
  </div>
);

export const AdvancedInteractionDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const CHAR_SCALE = 0.72;

  const baseCleanAcc = {
    hat: null,
    glasses: null,
    necklace: null,
    leftWrist: null,
    rightWrist: null,
  } as const;

  const stairChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'adv-stair-climber',
    styles: {
      headShape: 'oval',
      hairStyle: 'short_spiky',
      outfitStyle: 'hoodie',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#2563EB',
      accent: '#DBEAFE',
      pants: '#1E293B',
      shoes: '#DC2626',
    },
    accessories: baseCleanAcc,
  };

  const bedChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'adv-bed-sleeper',
    styles: {
      headShape: 'round',
      hairStyle: 'wolf_cut',
      outfitStyle: 'tshirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#312E81',
      shirt: '#A855F7',
      accent: '#F3E8FF',
      pants: '#334155',
      shoes: '#64748B',
    },
    accessories: baseCleanAcc,
  };

  const boxChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'adv-box-carrier',
    styles: {
      headShape: 'square_jaw',
      hairStyle: 'side_part',
      outfitStyle: 'collared_shirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#0D9488',
      accent: '#CCFBF1',
      pants: '#1E293B',
      shoes: '#92400E',
    },
    accessories: baseCleanAcc,
  };

  const driverChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'adv-car-driver',
    styles: {
      headShape: 'oval',
      hairStyle: 'pompadour',
      outfitStyle: 'open_jacket',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#F97316',
      accent: '#FFF7ED',
      pants: '#1E293B',
      shoes: '#334155',
    },
    accessories: baseCleanAcc,
  };

  // ==========================================================================
  // PANEL 1: CLIMB STAIRS (solveWorldLegTarget — zero foot slip on steps!)
  // ==========================================================================
  const floorY = 368;
  const step1Y = 332;
  const step1X = 432;

  const s1LiftR = smooth(frame, 10, 48);
  const s1ShiftUp = smooth(frame, 52, 102);
  const s1LiftL = smooth(frame, 106, 152);

  // Pelvis moves smoothly while both feet stay pinned to Floor and Step 1
  const p1CharX =
    396 + s1ShiftUp * 36 + s1LiftL * 24;
  const p1CharY =
    252 -
    Math.sin(s1LiftR * Math.PI) * 4 +
    s1ShiftUp * 10 -
    s1LiftL * 38;
  const p1Transform: CharacterWorldTransform = {
    x: p1CharX,
    y: p1CharY,
    scale: CHAR_SCALE,
  };

  const leftFootStart = { x: 394, y: floorY };
  const leftFootEnd = { x: 452, y: step1Y };
  const rightFootStart = { x: 404, y: floorY };
  const rightFootStep = { x: 466, y: step1Y };

  const p1RightFootWorld =
    frame < 48
      ? {
          x: interpolateAttachment(rightFootStart, rightFootStep, s1LiftR).x,
          y:
            interpolateAttachment(rightFootStart, rightFootStep, s1LiftR).y -
            Math.sin(s1LiftR * Math.PI) * 26,
        }
      : rightFootStep;

  const p1LeftFootWorld =
    frame < 106
      ? leftFootStart
      : {
          x: interpolateAttachment(leftFootStart, leftFootEnd, s1LiftL).x,
          y:
            interpolateAttachment(leftFootStart, leftFootEnd, s1LiftL).y -
            Math.sin(s1LiftL * Math.PI) * 26,
        };

  const stairIdle = resolvePoseForView('idle', 1.0, stairChar.proportions);
  const p1BasePerf: CharacterPerformance = {
    view: 'side_right',
    emotion: frame >= 140 ? 'happy' : 'neutral',
    mouthOverride: frame >= 140 ? 'smile' : 'neutral',
    ...stairIdle,
    bodyLean: 3 + s1ShiftUp * 8 * (1 - s1LiftL * 0.7),
    headTilt: 4 * (1 - s1LiftL),
    rightArmTarget: {
      x: 16 + Math.sin(s1LiftR * Math.PI) * 18 - s1LiftL * 10,
      y: 96,
      elbowBend: 0.25,
    },
    leftArmTarget: {
      x: -14 + s1LiftL * 22,
      y: 96,
      elbowBend: 0.22,
    },
  };

  const p1Perf: CharacterPerformance = {
    ...p1BasePerf,
    rightLegTarget: solveWorldLegTarget(
      stairChar,
      p1BasePerf,
      p1Transform,
      'right',
      p1RightFootWorld
    ),
    leftLegTarget: solveWorldLegTarget(
      stairChar,
      p1BasePerf,
      p1Transform,
      'left',
      p1LeftFootWorld
    ),
  };

  const p1LiveSockets = getCharacterWorldSockets(stairChar, p1Perf, p1Transform);
  const rFootDrift = Math.hypot(
    p1LiveSockets.rightAnkle.x - p1RightFootWorld.x,
    p1LiveSockets.rightAnkle.y - (p1RightFootWorld.y - 14 * CHAR_SCALE)
  );
  const p1Status =
    frame < 48
      ? 'Step Right Foot onto Tread'
      : frame < 106
        ? `Both Feet Pinned · Drift ${rFootDrift.toFixed(1)}px`
        : `Right Planted (Drift ${rFootDrift.toFixed(1)}px)`;

  // ==========================================================================
  // PANEL 2: LYING IN BED + ALARM CLOCK (rotationDeg + customSlots.torsoFront)
  // ==========================================================================
  const bedTransform: CharacterWorldTransform = {
    x: 446,
    y: 288,
    scale: CHAR_SCALE,
    rotationDeg: -88,
  };
  const bedIdle = resolvePoseForView('idle', 1.0, bedChar.proportions);
  const p2ReachClock = smooth(frame, 24, 72);
  const p2Press = smooth(frame, 74, 88);
  const p2Return = smooth(frame, 102, 146);
  const alarmStopped = frame >= 84;
  const alarmShake = !alarmStopped ? Math.sin(frame * 1.4) * 4 : 0;

  const clockBtnWorld = { x: 326, y: 196 + p2Press * 4 * (1 - p2Return) };
  const restHandWorld = { x: 392, y: 248 };

  const p2BasePerf: CharacterPerformance = {
    view: 'side_right',
    emotion: alarmStopped ? 'dreamy' : 'surprised',
    mouthOverride: alarmStopped ? 'smile' : undefined,
    ...bedIdle,
    bodyLean: 0,
    headTilt: alarmStopped ? 0 : -6,
    // Legs slightly relaxed under the blanket
    rightLegTarget: { x: 6, y: 146, kneeBend: 0.12 },
    leftLegTarget: { x: -4, y: 144, kneeBend: 0.1 },
  };

  let p2HandWorld = restHandWorld;
  let p2HandGesture: HandGesture = 'open';
  if (frame < 24) {
    p2HandWorld = restHandWorld;
  } else if (frame < 102) {
    p2HandWorld = interpolateAttachment(
      restHandWorld,
      clockBtnWorld,
      p2ReachClock
    );
    p2HandGesture = frame >= 66 ? 'palm_push' : 'open';
  } else {
    p2HandWorld = interpolateAttachment(clockBtnWorld, restHandWorld, p2Return);
    p2HandGesture = p2Return < 0.25 ? 'palm_push' : 'open';
  }

  const p2Perf: CharacterPerformance = {
    ...p2BasePerf,
    rightArmTarget: solveWorldArmTarget(
      bedChar,
      p2BasePerf,
      bedTransform,
      'right',
      p2HandWorld,
      0.34,
      { palmInset: 8 }
    ),
    rightHand: p2HandGesture,
  };

  const p2LiveSockets = getCharacterWorldSockets(bedChar, p2Perf, bedTransform);
  const clockDrift =
    frame >= 72 && frame <= 100
      ? Math.hypot(
          p2LiveSockets.rightPalm.x - clockBtnWorld.x,
          p2LiveSockets.rightPalm.y - clockBtnWorld.y
        )
      : 0;
  const p2Status = alarmStopped
    ? `rotation=-88° · Alarm Off (Drift ${clockDrift.toFixed(1)}px)`
    : `rotation=-88° · Reaching Clock`;

  // ==========================================================================
  // PANEL 3: CARRY LARGE BOX IN 3/4 VIEW (customSlots.twoHand 3D Sandwich)
  // ==========================================================================
  const boxBob = Math.sin(frame * 0.1) * 14;
  const boxCharX = 398;
  const boxCharY = 250 + Math.sin(frame * 0.1) * 3;
  const boxTransform: CharacterWorldTransform = {
    x: boxCharX,
    y: boxCharY,
    scale: CHAR_SCALE,
  };
  const boxIdle = resolvePoseForView('idle', 0.5, boxChar.proportions);
  const p3BasePerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'happy',
    mouthOverride: 'smile',
    ...boxIdle,
    bodyLean: -4 - Math.sin(frame * 0.1) * 2.5,
    headTilt: 3,
    squashY: 0.97 + Math.sin(frame * 0.1) * 0.02,
  };

  // Both hands hold opposite sides of a large shipping carton in 3/4 view!
  const boxCenterWorld = { x: boxCharX + 46, y: 192 + boxBob };
  const farHandBoxWorld = { x: boxCenterWorld.x + 26, y: boxCenterWorld.y + 4 };
  const nearHandBoxWorld = { x: boxCenterWorld.x - 16, y: boxCenterWorld.y + 8 };

  const p3Perf: CharacterPerformance = {
    ...p3BasePerf,
    leftArmTarget: solveWorldArmTarget(
      boxChar,
      p3BasePerf,
      boxTransform,
      'left',
      farHandBoxWorld,
      0.34
    ),
    rightArmTarget: solveWorldArmTarget(
      boxChar,
      p3BasePerf,
      boxTransform,
      'right',
      nearHandBoxWorld,
      0.38
    ),
    leftHand: 'grab_pull',
    rightHand: 'grab_pull',
  };

  // ==========================================================================
  // PANEL 4: CAR SEATBELT + 3/4 ELLIPTICAL STEERING WHEEL + PEDALS
  // ==========================================================================
  const steerDeg = Math.sin(frame * 0.09) * 32;
  const steerRad = (steerDeg * Math.PI) / 180;
  const wheelCenter = { x: 432, y: 194 };
  const wheelRx = 11.5;
  const wheelRy = 28;
  const wheelTiltDeg = 22;
  const wheelTiltRad = (wheelTiltDeg * Math.PI) / 180;

  // Map an angle on the tilted 3/4 steering wheel ellipse into Scene world coordinates
  const wheelPointAt = (theta: number) => {
    const lx = Math.cos(theta) * wheelRx;
    const ly = Math.sin(theta) * wheelRy;
    return {
      x:
        wheelCenter.x +
        lx * Math.cos(wheelTiltRad) -
        ly * Math.sin(wheelTiltRad),
      y:
        wheelCenter.y +
        lx * Math.sin(wheelTiltRad) +
        ly * Math.cos(wheelTiltRad),
    };
  };

  // Far hand (behind wheel via behind_desk) holds upper-far rim (~10 o'clock);
  // Near hand (in front of wheel via near_arm_front) holds lower-near rim (~4 o'clock)
  const farWheelWorld = wheelPointAt(-Math.PI * 0.52 + steerRad);
  const nearWheelWorld = wheelPointAt(Math.PI * 0.44 + steerRad);
  const topStripePt = wheelPointAt(-Math.PI * 0.5 + steerRad);
  const spokeLeftPt = wheelPointAt(Math.PI + steerRad);
  const spokeRightPt = wheelPointAt(steerRad);
  const spokeBottomPt = wheelPointAt(Math.PI * 0.5 + steerRad);

  const carFloorY = 342;
  const gasPress = Math.sin(frame * 0.07) * 3;
  const rightPedalWorld = { x: 454 + gasPress, y: 328 + gasPress * 0.4 };
  const leftFloorWorld = { x: 432, y: carFloorY };

  const drvTransform: CharacterWorldTransform = {
    x: 368,
    y: 256,
    scale: CHAR_SCALE,
  };
  const sitBase = resolvePoseForView('sit_chair', 0.5, driverChar.proportions);
  const p4BasePerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: 'happy',
    mouthOverride: 'smile',
    ...sitBase,
    bodyLean: -5,
    headTilt: steerDeg * 0.1,
  };

  const p4Perf: CharacterPerformance = {
    ...p4BasePerf,
    leftArmTarget: solveWorldArmTarget(
      driverChar,
      p4BasePerf,
      drvTransform,
      'left',
      farWheelWorld,
      0.32,
      8
    ),
    rightArmTarget: solveWorldArmTarget(
      driverChar,
      p4BasePerf,
      drvTransform,
      'right',
      nearWheelWorld,
      0.36,
      8
    ),
    leftLegTarget: solveWorldLegTarget(
      driverChar,
      p4BasePerf,
      drvTransform,
      'left',
      leftFloorWorld,
      { kneeBend: 0.48, surfaceSlopeDeg: 0 }
    ),
    rightLegTarget: solveWorldLegTarget(
      driverChar,
      p4BasePerf,
      drvTransform,
      'right',
      rightPedalWorld,
      { kneeBend: 0.42, surfaceSlopeDeg: -26 }
    ),
    leftHand: 'grab_pull',
    rightHand: 'grab_pull',
  };

  const p4LiveSockets = getCharacterWorldSockets(driverChar, p4Perf, drvTransform);
  const wheelDrift = Math.hypot(
    p4LiveSockets.rightPalm.x - nearWheelWorld.x,
    p4LiveSockets.rightPalm.y - nearWheelWorld.y
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        padding: '20px 32px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <span
          style={{
            fontSize: 26,
            fontWeight: 900,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          Character-Kit · Advanced Interaction Suite (3 Mảnh ghép Hoàn thiện)
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#475569',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          Frame {frame} / 180 · solveWorldLegTarget + rotationDeg +
          customSlots.torsoFront + 3/4 twoHand
        </span>
      </div>

      {/* 2x2 Panel Grid */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridTemplateRows: 'repeat(2, 1fr)',
          gap: 16,
        }}
      >
        {/* PANEL 1: CLIMB STAIRS */}
        <DemoPanel
          title="1. Climb Stairs (Khóa bàn chân lên sàn & bậc thang)"
          subtitle="solveWorldLegTarget() locks feet flush on Floor & Step 1 with auto knee bend"
          badge="World Foot IK"
          statusText={p1Status}
        >
          {/* Floor & Concrete Steps */}
          <line
            x1={70}
            y1={floorY}
            x2={790}
            y2={floorY}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeDasharray="8 8"
          />
          <path
            d={`M ${step1X} ${floorY} L ${step1X} ${step1Y} L 560 ${step1Y} L 560 ${step1Y - 36} L 700 ${step1Y - 36} L 700 ${floorY} Z`}
            fill="#E2E8F0"
            stroke={STROKE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <text
            x={496}
            y={step1Y + 24}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#64748B"
            fontFamily="ui-monospace, monospace"
          >
            STEP 1
          </text>
          <text
            x={630}
            y={step1Y - 12}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#64748B"
            fontFamily="ui-monospace, monospace"
          >
            STEP 2
          </text>

          <Character
            appearance={stairChar}
            performance={p1Perf}
            x={p1Transform.x}
            y={p1Transform.y}
            scale={CHAR_SCALE}
          />

          {/* Foot pin markers */}
          <circle
            cx={p1RightFootWorld.x}
            cy={p1RightFootWorld.y}
            r={4}
            fill="#0284C7"
          />
          <circle
            cx={p1LeftFootWorld.x}
            cy={p1LeftFootWorld.y}
            r={4}
            fill="#0284C7"
          />
        </DemoPanel>

        {/* PANEL 2: LYING IN BED + ALARM CLOCK */}
        <DemoPanel
          title="2. Lying in Bed & Turn Off Alarm (Xoay toàn thân + Đắp chăn)"
          subtitle="rotation={-88} + rotationDeg IK + customSlots.torsoFront blanket under arm"
          badge="rotationDeg + torsoFront"
          statusText={p2Status}
        >
          {/* Bedroom Floor */}
          <line
            x1={70}
            y1={368}
            x2={790}
            y2={368}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeDasharray="8 8"
          />

          {/* Nightstand behind head with ringing alarm clock */}
          <g>
            <rect
              x={276}
              y={224}
              width={92}
              height={144}
              rx={6}
              fill="#D97706"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={288}
              y={238}
              width={68}
              height={38}
              rx={4}
              fill="#B45309"
              stroke={STROKE}
              strokeWidth={2.2}
            />
            <circle cx={322} cy={257} r={4} fill="#FDE68A" stroke={STROKE} strokeWidth={2} />

            {/* Alarm Clock */}
            <g transform={`translate(${clockBtnWorld.x}, 212) rotate(${alarmShake})`}>
              {/* Top snooze button */}
              <rect
                x={-8}
                y={-20 + p2Press * 4 * (1 - p2Return)}
                width={16}
                height={6}
                rx={3}
                fill="#F59E0B"
                stroke={STROKE}
                strokeWidth={2.4}
              />
              {/* Clock body */}
              <circle
                cx={0}
                cy={0}
                r={16}
                fill="#EF4444"
                stroke={STROKE}
                strokeWidth={2.8}
              />
              <circle
                cx={0}
                cy={0}
                r={11.5}
                fill="#FFFFFF"
                stroke={STROKE}
                strokeWidth={1.8}
              />
              <line x1={0} y1={0} x2={0} y2={-7} stroke={STROKE} strokeWidth={2} strokeLinecap="round" />
              <line x1={0} y1={0} x2={5} y2={2} stroke={STROKE} strokeWidth={2} strokeLinecap="round" />
            </g>
            {!alarmStopped && (
              <text
                x={clockBtnWorld.x + 26}
                y={192}
                fontSize={16}
                fontWeight={900}
                fill="#EF4444"
                fontFamily="system-ui, sans-serif"
              >
                RING!
              </text>
            )}
          </g>

          {/* Bed Frame, Headboard, Mattress & Pillow */}
          <g>
            {/* Headboard */}
            <rect
              x={208}
              y={240}
              width={20}
              height={128}
              rx={6}
              fill="#78350F"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Footboard */}
            <rect
              x={624}
              y={278}
              width={18}
              height={90}
              rx={5}
              fill="#78350F"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Mattress */}
            <rect
              x={228}
              y={292}
              width={396}
              height={42}
              rx={10}
              fill="#F1F5F9"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Bed frame rail */}
            <rect
              x={224}
              y={324}
              width={404}
              height={18}
              rx={4}
              fill="#92400E"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Pillow under head */}
            <ellipse
              cx={276}
              cy={286}
              rx={42}
              ry={16}
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth={2.8}
            />
          </g>

          {/* Character lying horizontally (rotation=-88°) with blanket inside customSlots.torsoFront! */}
          <Character
            appearance={bedChar}
            performance={p2Perf}
            x={bedTransform.x}
            y={bedTransform.y}
            scale={CHAR_SCALE}
            rotation={bedTransform.rotationDeg}
            customSlots={{
              torsoFront: (
                /* Local to rig.chest: +Y runs down from chest toward feet; +X is UP toward ceiling when rotation=-88°! */
                <g>
                  <path
                    d="M -38 24 C -40 80, -42 220, -36 276 L 54 276 C 60 210, 56 80, 44 24 Z"
                    fill="#38BDF8"
                    stroke={STROKE}
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                  />
                  {/* Folded white blanket collar edge */}
                  <path
                    d="M -40 18 L 46 18 C 50 26, 48 36, 44 40 L -38 40 C -42 34, -42 24, -40 18 Z"
                    fill="#E0F2FE"
                    stroke={STROKE}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                </g>
              ),
            }}
          />
        </DemoPanel>

        {/* PANEL 3: CARRY LARGE BOX IN 3/4 VIEW */}
        <DemoPanel
          title="3. Carry Heavy Box in 3/4 (Z-Order kẹp 3D giữa 2 tay)"
          subtitle="far_arm (z=15) → Torso → Box (customSlots.twoHand) → near_arm (z=45)"
          badge="3/4 twoHand 3D"
          statusText="near_arm & nearHand wrap over Box"
        >
          <line
            x1={70}
            y1={368}
            x2={790}
            y2={368}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeDasharray="8 8"
          />
          <ellipse
            cx={boxCharX}
            cy={368}
            rx={78}
            ry={10}
            fill="#E2E8F0"
            opacity={0.85}
          />

          <Character
            appearance={boxChar}
            performance={p3Perf}
            x={boxTransform.x}
            y={boxTransform.y}
            scale={CHAR_SCALE}
            customSlots={{
              twoHand: (
                <g transform="translate(8, -6)">
                  {/* 3/4 Cardboard Shipping Box */}
                  <rect
                    x={-48}
                    y={-40}
                    width={96}
                    height={78}
                    rx={6}
                    fill="#D97706"
                    stroke={STROKE}
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                  />
                  {/* Top lid bevel */}
                  <path
                    d="M -48 -40 L -32 -54 L 62 -54 L 48 -40 Z"
                    fill="#F59E0B"
                    stroke={STROKE}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                  {/* Right side face */}
                  <path
                    d="M 48 -40 L 62 -54 L 62 24 L 48 38 Z"
                    fill="#B45309"
                    stroke={STROKE}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                  {/* Packing tape & fragile mark */}
                  <rect
                    x={-12}
                    y={-40}
                    width={24}
                    height={16}
                    fill="#FEF3C7"
                    stroke={STROKE}
                    strokeWidth={2.2}
                  />
                  <text
                    x={0}
                    y={8}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={900}
                    fill="#78350F"
                    fontFamily="ui-monospace, monospace"
                  >
                    HEAVY
                  </text>
                </g>
              ),
            }}
          />
        </DemoPanel>

        {/* PANEL 4: CAR SEATBELT + STEERING WHEEL */}
        <DemoPanel
          title="4. Car Seatbelt & Driving (torsoFront + Vô-lăng quay)"
          subtitle="Diagonal seatbelt in torsoFront (below near_arm) + 2 hands pinned to wheel"
          badge="torsoFront + Wheel IK"
          statusText={`Steer ${steerDeg.toFixed(0)}° · Drift ${wheelDrift.toFixed(1)}px`}
        >
          {/* Car Interior Background */}
          <line
            x1={70}
            y1={368}
            x2={790}
            y2={368}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeDasharray="8 8"
          />

          {/* Car Cabin Floor, Seat, Dashboard & Gas Pedal (Layer 1: Behind Character) */}
          <g>
            {/* Cabin Floor & Footwell Wall */}
            <path
              d={`M 294 ${carFloorY} L 466 ${carFloorY} L 500 310 L 566 310 L 566 368 L 294 368 Z`}
              fill="#CBD5E1"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Gas Pedal angled on footwell slope */}
            <g
              transform={`translate(${rightPedalWorld.x + 12}, ${rightPedalWorld.y - 4}) rotate(${-26 + gasPress * 1.4})`}
            >
              <line
                x1={8}
                y1={-22}
                x2={2}
                y2={0}
                stroke="#334155"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <rect
                x={-8}
                y={-5}
                width={18}
                height={8}
                rx={2.5}
                fill="#1E293B"
                stroke={STROKE}
                strokeWidth={2.2}
              />
            </g>

            {/* Car Seat behind character */}
            <path
              d="M 304 128 C 304 114, 326 114, 328 128 L 340 278 L 414 278 C 424 278, 424 300, 412 302 L 320 302 L 304 128 Z"
              fill="#334155"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Headrest */}
            <rect
              x={298}
              y={88}
              width={26}
              height={36}
              rx={10}
              fill="#1E293B"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Seat base pedestal resting on car floor */}
            <rect
              x={338}
              y={302}
              width={48}
              height={carFloorY - 302}
              fill="#475569"
              stroke={STROKE}
              strokeWidth={3}
            />

            {/* Upper Dashboard & Recessed Footwell Space */}
            <path
              d="M 468 176 L 566 176 L 566 310 L 500 310 L 500 248 L 460 232 Z"
              fill="#475569"
              stroke={STROKE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Steering column shaft */}
            <line
              x1={474}
              y1={206}
              x2={wheelCenter.x + 2}
              y2={wheelCenter.y}
              stroke="#1E293B"
              strokeWidth={9}
              strokeLinecap="round"
            />
          </g>

          {/* Layer 2: Character body, far_arm (holding far rim behind wheel), legs on pedals, & seatbelt in torsoFront */}
          <Character
            appearance={driverChar}
            performance={p4Perf}
            x={drvTransform.x}
            y={drvTransform.y}
            scale={CHAR_SCALE}
            renderLayer="behind_desk"
            customSlots={{
              torsoFront: (
                <g>
                  {/* Diagonal shoulder-to-hip seatbelt */}
                  <path
                    d="M -28 8 L 28 118 L 16 124 L -38 14 Z"
                    fill="#1E293B"
                    stroke={STROKE}
                    strokeWidth={2.6}
                    strokeLinejoin="round"
                  />
                  {/* Metallic silver buckle accent */}
                  <rect
                    x={14}
                    y={114}
                    width={14}
                    height={12}
                    rx={2.5}
                    fill="#CBD5E1"
                    stroke={STROKE}
                    strokeWidth={2.2}
                  />
                </g>
              ),
            }}
          />

          {/* Layer 3: Foreshortened 3/4 Elliptical Steering Wheel (strictly IN FRONT of far_arm, BEHIND near_arm!) */}
          <g>
            {/* Rotating spokes projected onto the tilted 3/4 ellipse */}
            <line
              x1={spokeLeftPt.x}
              y1={spokeLeftPt.y}
              x2={spokeRightPt.x}
              y2={spokeRightPt.y}
              stroke="#334155"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line
              x1={wheelCenter.x}
              y1={wheelCenter.y}
              x2={spokeBottomPt.x}
              y2={spokeBottomPt.y}
              stroke="#334155"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {/* Elliptical rim */}
            <ellipse
              cx={wheelCenter.x}
              cy={wheelCenter.y}
              rx={wheelRx}
              ry={wheelRy}
              transform={`rotate(${wheelTiltDeg}, ${wheelCenter.x}, ${wheelCenter.y})`}
              fill="none"
              stroke="#1E293B"
              strokeWidth={7}
            />
            {/* Center horn hub */}
            <ellipse
              cx={wheelCenter.x}
              cy={wheelCenter.y}
              rx={5}
              ry={8}
              transform={`rotate(${wheelTiltDeg}, ${wheelCenter.x}, ${wheelCenter.y})`}
              fill="#64748B"
              stroke={STROKE}
              strokeWidth={2.2}
            />
            {/* Red top-center stripe moving along rim */}
            <circle
              cx={topStripePt.x}
              cy={topStripePt.y}
              r={3.5}
              fill="#EF4444"
            />
          </g>

          {/* Layer 4: Near arm & near hand wrapping IN FRONT of the steering wheel rim & seatbelt */}
          <Character
            appearance={driverChar}
            performance={p4Perf}
            x={drvTransform.x}
            y={drvTransform.y}
            scale={CHAR_SCALE}
            renderLayer="near_arm_front"
          />
        </DemoPanel>
      </div>
    </AbsoluteFill>
  );
};
