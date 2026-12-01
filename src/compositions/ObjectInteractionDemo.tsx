import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { Character } from '@pinla/character-kit/Character';
import {
  getCharacterWorldSockets,
  interpolateAttachment,
  solveWorldArmTarget,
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

// ============================================================================
// TIER-2 SCENE PROPS (100% outside Character Kit — pure Scene SVG)
// ============================================================================

const SceneCapSvg: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    {/* Crown dome */}
    <path
      d="M -38 8 C -40 -26, -18 -40, 2 -40 C 24 -40, 38 -24, 38 8 Z"
      fill="#DC2626"
      stroke={STROKE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    {/* Front white panel accent */}
    <path
      d="M 4 -39 C 22 -38, 35 -23, 36 8 L 6 8 C 8 -14, 7 -28, 4 -39 Z"
      fill="#FEF2F2"
      stroke={STROKE}
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
    {/* Top button */}
    <ellipse
      cx={2}
      cy={-41}
      rx={5.5}
      ry={3.2}
      fill="#991B1B"
      stroke={STROKE}
      strokeWidth={2.6}
    />
    {/* Curved visor pointing right */}
    <path
      d="M -36 8 C -8 12, 26 11, 56 14 C 58 14, 58 19, 51 20 C 22 22, -10 18, -36 14 Z"
      fill="#B91C1C"
      stroke={STROKE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
  </g>
);

const SceneHeadphonesSvg: React.FC<{
  spread?: number;
  headRadius?: number;
}> = ({ spread = 0, headRadius = 56 }) => {
  const earX = headRadius * 0.94 + spread;
  const bandTopY = -headRadius * 1.42;
  return (
    <g>
      {/* Headband arch */}
      <path
        d={`M ${-earX} -4 C ${-earX - 6} ${bandTopY + 12}, ${-earX * 0.45} ${bandTopY}, 0 ${bandTopY} C ${earX * 0.45} ${bandTopY}, ${earX + 6} ${bandTopY + 12}, ${earX} -4`}
        fill="none"
        stroke={STROKE}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <path
        d={`M ${-earX} -4 C ${-earX - 6} ${bandTopY + 12}, ${-earX * 0.45} ${bandTopY}, 0 ${bandTopY} C ${earX * 0.45} ${bandTopY}, ${earX + 6} ${bandTopY + 12}, ${earX} -4`}
        fill="none"
        stroke="#0EA5E9"
        strokeWidth={7.5}
        strokeLinecap="round"
      />
      {/* Top cushion highlight */}
      <path
        d={`M -22 ${bandTopY + 1} Q 0 ${bandTopY - 3} 22 ${bandTopY + 1}`}
        fill="none"
        stroke="#38BDF8"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* Left Earcup */}
      <g transform={`translate(${-earX}, 4)`}>
        <rect
          x={-9}
          y={-21}
          width={14}
          height={42}
          rx={7}
          fill="#0284C7"
          stroke={STROKE}
          strokeWidth={3}
        />
        <rect
          x={2}
          y={-18}
          width={8}
          height={36}
          rx={4}
          fill="#1E293B"
          stroke={STROKE}
          strokeWidth={2.4}
        />
      </g>
      {/* Right Earcup */}
      <g transform={`translate(${earX}, 4)`}>
        <rect
          x={-5}
          y={-21}
          width={14}
          height={42}
          rx={7}
          fill="#0284C7"
          stroke={STROKE}
          strokeWidth={3}
        />
        <rect
          x={-10}
          y={-18}
          width={8}
          height={36}
          rx={4}
          fill="#1E293B"
          stroke={STROKE}
          strokeWidth={2.4}
        />
      </g>
    </g>
  );
};

const SceneParcelBoxSvg: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <rect
      x={-18}
      y={-18}
      width={36}
      height={32}
      rx={6}
      fill="#F59E0B"
      stroke={STROKE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    {/* Ribbon tape */}
    <rect
      x={-4.5}
      y={-18}
      width={9}
      height={32}
      fill="#FEF3C7"
      stroke={STROKE}
      strokeWidth={2.2}
    />
    <line
      x1={-18}
      y1={-6}
      x2={18}
      y2={-6}
      stroke={STROKE}
      strokeWidth={2.4}
    />
    {/* Small top handle loop */}
    <path
      d="M -7 -18 C -7 -26, 7 -26, 7 -18"
      fill="none"
      stroke={STROKE}
      strokeWidth={2.8}
      strokeLinecap="round"
    />
  </g>
);

// ============================================================================
// PANEL FRAME WRAPPER
// ============================================================================

interface InteractionPanelProps {
  title: string;
  subtitle: string;
  badge: string;
  phaseLabel: string;
  children: React.ReactNode;
}

const InteractionPanel: React.FC<InteractionPanelProps> = ({
  title,
  subtitle,
  badge,
  phaseLabel,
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
        padding: '14px 20px 10px',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <div
          style={{
            fontSize: 19,
            fontWeight: 800,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 12.5,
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
          {phaseLabel}
        </div>
      </div>
    </div>
    <div style={{ flex: 1, position: 'relative' }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 860 400"
        style={{ display: 'block' }}
      >
        {/* Floor line */}
        <line
          x1={70}
          y1={368}
          x2={790}
          y2={368}
          stroke="#CBD5E1"
          strokeWidth={3}
          strokeDasharray="8 8"
        />
        {children}
      </svg>
    </div>
  </div>
);

// ============================================================================
// MAIN 4-PANEL DEMO COMPOSITION
// ============================================================================

export const ObjectInteractionDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const CHAR_SCALE = 0.72;
  const CHAR_Y = 248;

  // Base neutral appearances (NO built-in hat/props — 100% clean Tier 1!)
  const capChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'demo-put-on-cap',
    styles: {
      headShape: 'oval',
      hairStyle: 'side_part',
      outfitStyle: 'hoodie',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#3B82F6',
      accent: '#DBEAFE',
      pants: '#1E293B',
      shoes: '#B45309',
    },
    accessories: {
      hat: null,
      glasses: null,
      necklace: null,
      leftWrist: null,
      rightWrist: null,
    },
  };

  const headphoneChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'demo-headphones',
    styles: {
      headShape: 'oval',
      hairStyle: 'middle_part',
      outfitStyle: 'tshirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#312E81',
      shirt: '#8B5CF6',
      accent: '#EDE9FE',
      pants: '#1E293B',
      shoes: '#475569',
    },
    accessories: {
      hat: null,
      glasses: null,
      necklace: null,
      leftWrist: null,
      rightWrist: null,
    },
  };

  const doorChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'demo-pull-door',
    styles: {
      headShape: 'square_jaw',
      hairStyle: 'short_spiky',
      outfitStyle: 'open_jacket',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      shirt: '#0F766E',
      accent: '#F8FAFC',
      pants: '#1E293B',
      shoes: '#78350F',
    },
    accessories: {
      hat: null,
      glasses: null,
      necklace: null,
      leftWrist: null,
      rightWrist: null,
    },
  };

  const pickChar: CharacterAppearance = {
    ...DEFAULT_CHARACTER,
    id: 'demo-pick-place',
    styles: {
      headShape: 'round',
      hairStyle: 'wolf_cut',
      outfitStyle: 'collared_shirt',
    },
    colors: {
      ...DEFAULT_CHARACTER.colors,
      hair: '#3F2E26',
      shirt: '#10B981',
      accent: '#ECFDF5',
      pants: '#334155',
      shoes: '#1D4ED8',
    },
    accessories: {
      hat: null,
      glasses: null,
      necklace: null,
      leftWrist: null,
      rightWrist: null,
    },
  };

  // ==========================================================================
  // PANEL 1: PUT ON CAP (Table -> customSlots.rightHand -> customSlots.head)
  // ==========================================================================
  const capCharX = 368;
  const capTransform = { x: capCharX, y: CHAR_Y, scale: CHAR_SCALE };
  const capIdlePose = resolvePoseForView('idle', 0.5, capChar.proportions);

  const p1Reach = smooth(frame, 8, 36);
  const p1Lift = smooth(frame, 44, 98);
  const p1Lower = smooth(frame, 114, 152);
  const capParent: 'table' | 'hand' | 'head' =
    frame < 38 ? 'table' : frame < 102 ? 'hand' : 'head';

  const p1Lean =
    interpolate(p1Reach, [0, 1], [0, 6]) * (1 - p1Lift) +
    interpolate(p1Lift, [0, 0.5, 1], [0, -2, 0]);
  const p1HeadTilt =
    p1Lift * (1 - p1Lower) * 9 +
    (frame >= 145 ? Math.sin((frame - 145) * 0.25) * 4 : 0);

  const p1BasePerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: frame >= 102 ? 'happy' : 'neutral',
    mouthOverride: frame >= 102 ? 'smile' : 'neutral',
    ...capIdlePose,
    bodyLean: p1Lean,
    headTilt: p1HeadTilt,
  };

  // Query world sockets dynamically from Tier-1 Kit
  const p1Sockets = getCharacterWorldSockets(capChar, p1BasePerf, capTransform);
  const tableCapWorld = { x: 432, y: 214 };
  const headBrimWorld = {
    x: p1Sockets.headTop.x + 14,
    y: p1Sockets.headTop.y + 18,
  };

  // Compute moving world target for rightArm along natural arc
  const idleRightWorld = p1Sockets.rightPalm;
  let p1RightTarget = capIdlePose.rightArmTarget;
  let p1RightGesture: HandGesture = 'open';

  if (frame < 44) {
    const reachPos = interpolateAttachment(
      idleRightWorld,
      tableCapWorld,
      p1Reach
    );
    p1RightTarget = solveWorldArmTarget(
      capChar,
      p1BasePerf,
      capTransform,
      'right',
      reachPos,
      0.24
    );
    p1RightGesture = frame >= 34 ? 'pinch' : 'open';
  } else if (frame < 114) {
    const arcLiftY = -Math.sin(p1Lift * Math.PI) * 28;
    const arcOutX = Math.sin(p1Lift * Math.PI) * 18;
    const liftPos = interpolateAttachment(tableCapWorld, headBrimWorld, p1Lift);
    p1RightTarget = solveWorldArmTarget(
      capChar,
      p1BasePerf,
      capTransform,
      'right',
      { x: liftPos.x + arcOutX, y: liftPos.y + arcLiftY },
      0.34
    );
    p1RightGesture = frame < 102 ? 'pinch' : 'palm_push';
  } else {
    const retPos = interpolateAttachment(
      headBrimWorld,
      idleRightWorld,
      p1Lower
    );
    p1RightTarget = solveWorldArmTarget(
      capChar,
      p1BasePerf,
      capTransform,
      'right',
      retPos,
      0.22
    );
    p1RightGesture = p1Lower < 0.25 ? 'palm_push' : 'open';
  }

  const p1Perf: CharacterPerformance = {
    ...p1BasePerf,
    rightArmTarget: p1RightTarget,
    rightHand: p1RightGesture,
  };

  const p1Phase =
    capParent === 'table'
      ? 'Parent: Scene Table'
      : capParent === 'hand'
        ? 'Parent: customSlots.rightHand'
        : 'Parent: customSlots.head';

  // ==========================================================================
  // PANEL 2: PUT ON HEADPHONES (Pinch -> customSlots.ears + Raised Arms Z-Order)
  // ==========================================================================
  const hpCharX = 430;
  const hpTransform = { x: hpCharX, y: CHAR_Y, scale: CHAR_SCALE };
  const hpIdlePose = resolvePoseForView('idle', 0, headphoneChar.proportions);

  const p2Prep = smooth(frame, 6, 30);
  const p2Lift = smooth(frame, 34, 92);
  const p2Lower = smooth(frame, 112, 148);
  const hpOnEars = frame >= 94;
  const hpGroove = frame >= 145 ? Math.sin((frame - 145) * 0.28) : 0;

  const p2BasePerf: CharacterPerformance = {
    view: 'front',
    emotion: frame >= 125 ? 'dreamy' : 'happy',
    mouthOverride: 'smile',
    ...hpIdlePose,
    bodyLean: hpGroove * 2.5,
    headTilt: hpGroove * 6,
  };

  const p2Sockets = getCharacterWorldSockets(
    headphoneChar,
    p2BasePerf,
    hpTransform
  );

  // Hold headphones cleanly by the two earcups at lower chest (x = ±earX * scale = ±38px),
  // lift smoothly straight up to leftEar / rightEar with synchronized earcup spread.
  const earCupHalfWorld = headphoneChar.proportions.headRadius * 0.94 * CHAR_SCALE;
  const chestStartLeft = { x: hpCharX + earCupHalfWorld, y: 214 };
  const chestStartRight = { x: hpCharX - earCupHalfWorld, y: 214 };
  const chestReadyLeft = { x: hpCharX + earCupHalfWorld, y: 194 };
  const chestReadyRight = { x: hpCharX - earCupHalfWorld, y: 194 };
  const earLeftWorld = {
    x: p2Sockets.leftEar.x + 6,
    y: p2Sockets.leftEar.y + 4,
  };
  const earRightWorld = {
    x: p2Sockets.rightEar.x - 6,
    y: p2Sockets.rightEar.y + 4,
  };

  const hpSpreadLocal = Math.sin(p2Lift * Math.PI) * 14;
  const arcSpreadWorld = hpSpreadLocal * CHAR_SCALE;

  let p2LeftWorld: { x: number; y: number } = chestStartLeft;
  let p2RightWorld: { x: number; y: number } = chestStartRight;
  let p2HandGesture: HandGesture = 'pinch';

  if (frame < 34) {
    p2LeftWorld = interpolateAttachment(chestStartLeft, chestReadyLeft, p2Prep);
    p2RightWorld = interpolateAttachment(
      chestStartRight,
      chestReadyRight,
      p2Prep
    );
    p2HandGesture = 'pinch';
  } else if (frame < 112) {
    const lBase = interpolateAttachment(chestReadyLeft, earLeftWorld, p2Lift);
    const rBase = interpolateAttachment(chestReadyRight, earRightWorld, p2Lift);
    p2LeftWorld = { x: lBase.x + arcSpreadWorld, y: lBase.y };
    p2RightWorld = { x: rBase.x - arcSpreadWorld, y: rBase.y };
    p2HandGesture = hpOnEars ? 'palm_push' : 'pinch';
  } else {
    p2LeftWorld = interpolateAttachment(
      earLeftWorld,
      p2Sockets.leftPalm,
      p2Lower
    );
    p2RightWorld = interpolateAttachment(
      earRightWorld,
      p2Sockets.rightPalm,
      p2Lower
    );
    p2HandGesture = p2Lower < 0.2 ? 'palm_push' : 'open';
  }

  // Tier-1 solveWorldArmTarget handles anti-chicken-wing & 2.5D forearm foreshortening automatically!
  const p2Perf: CharacterPerformance = {
    ...p2BasePerf,
    leftArmTarget: solveWorldArmTarget(
      headphoneChar,
      p2BasePerf,
      hpTransform,
      'left',
      p2LeftWorld,
      0.38
    ),
    rightArmTarget: solveWorldArmTarget(
      headphoneChar,
      p2BasePerf,
      hpTransform,
      'right',
      p2RightWorld,
      -0.38
    ),
    leftHand: p2HandGesture,
    rightHand: p2HandGesture,
  };

  const p2Phase = !hpOnEars
    ? 'customSlots.twoHand + Anti-Chicken-Wing IK'
    : frame < 112
      ? 'customSlots.ears + Raised Arms (Z=69/70)'
      : 'Locked to customSlots.ears';

  // ==========================================================================
  // PANEL 3: PULL OPEN DOOR (World-Space IK Pinning + grab_pull · Zero Slip)
  // ==========================================================================
  const p3Reach = smooth(frame, 8, 36);
  const p3HandleTurn = smooth(frame, 38, 52);
  const p3Pull = smooth(frame, 54, 134);
  const p3Release = smooth(frame, 148, 172);

  // Character steps/leans backward while pulling the hinged door open (comfortably inside arm reach)
  const doorCharX = interpolate(p3Pull, [0, 1], [444, 404]);
  const doorCharLean =
    interpolate(p3Reach, [0, 1], [0, 5]) * (1 - p3Pull) +
    interpolate(p3Pull, [0, 1], [0, -11]) * (1 - p3Release * 0.7);
  const doorCharSquash =
    1 - Math.sin(p3Pull * Math.PI) * 0.045;

  // Door leaf geometry: hinge on right wall x=575, swings inward toward character
  const doorHingeX = 588;
  const doorWidthClosed = 82;
  // As door opens toward camera/left, its visible edge swings toward the character
  const doorLeafWidth = interpolate(p3Pull, [0, 1], [doorWidthClosed, 134]);
  const doorLeadingEdgeX = doorHingeX - doorLeafWidth;
  const handleWorld = {
    x: doorLeadingEdgeX + 14,
    y: 196 + p3HandleTurn * 4 * (1 - p3Release),
  };

  const doorTransform = { x: doorCharX, y: CHAR_Y, scale: CHAR_SCALE };
  const doorIdlePose = resolvePoseForView('idle', 1.0, doorChar.proportions);
  const p3BasePerf: CharacterPerformance = {
    view: 'side_right',
    emotion: frame >= 120 ? 'happy' : frame >= 54 ? 'neutral' : 'neutral',
    mouthOverride: frame >= 120 ? 'smile' : 'neutral',
    ...doorIdlePose,
    bodyLean: doorCharLean,
    squashY: doorCharSquash,
    headTilt: p3Pull * 4,
    // Brace near leg slightly forward for realistic pulling stance
    rightLegTarget: {
      ...doorIdlePose.rightLegTarget,
      x: doorIdlePose.rightLegTarget.x + p3Pull * 16,
      kneeBend: 0.14 + p3Pull * 0.1,
    },
    leftLegTarget: {
      ...doorIdlePose.leftLegTarget,
      x: doorIdlePose.leftLegTarget.x - p3Pull * 18,
      kneeBend: 0.12 + p3Pull * 0.12,
    },
  };

  const p3IdleSockets = getCharacterWorldSockets(
    doorChar,
    p3BasePerf,
    doorTransform
  );

  let p3ArmWorld = handleWorld;
  let p3HandGesture: HandGesture = 'grab_pull';
  if (frame < 36) {
    p3ArmWorld = interpolateAttachment(
      p3IdleSockets.rightPalm,
      handleWorld,
      p3Reach
    );
    p3HandGesture = p3Reach > 0.85 ? 'grab_pull' : 'open';
  } else if (frame >= 148) {
    p3ArmWorld = interpolateAttachment(
      handleWorld,
      p3IdleSockets.rightPalm,
      p3Release
    );
    p3HandGesture = p3Release < 0.2 ? 'grab_pull' : 'open';
  }

  const p3Perf: CharacterPerformance = {
    ...p3BasePerf,
    rightArmTarget: solveWorldArmTarget(
      doorChar,
      p3BasePerf,
      doorTransform,
      'right',
      p3ArmWorld,
      0.32 - p3Pull * 0.14,
      8
    ),
    rightHand: p3HandGesture,
  };

  const p3LiveSockets = getCharacterWorldSockets(
    doorChar,
    p3Perf,
    doorTransform
  );
  const pinDriftPx =
    frame >= 36 && frame < 148
      ? Math.hypot(
          p3LiveSockets.rightPalm.x - handleWorld.x,
          p3LiveSockets.rightPalm.y - handleWorld.y
        )
      : 0;

  const p3Phase =
    frame < 36
      ? 'Reach Handle'
      : frame < 148
        ? `IK Pin Active · Drift ${pinDriftPx.toFixed(1)}px`
        : 'Release & Stand';

  // ==========================================================================
  // PANEL 4: PICK & PLACE (Shelf A -> customSlots.rightHand -> Table B + Push)
  // ==========================================================================
  const pickCharX = 362;
  const pickTransform = { x: pickCharX, y: CHAR_Y, scale: CHAR_SCALE };
  const pickIdlePose = resolvePoseForView('idle', 0.5, pickChar.proportions);

  const p4ReachShelf = smooth(frame, 8, 36);
  const p4Carry = smooth(frame, 44, 96);
  const p4Push = smooth(frame, 108, 134);
  const p4Return = smooth(frame, 142, 170);

  const shelfBoxPos = { x: 424, y: 146 };
  const tableDropPos = { x: 416, y: 218 };
  const tablePushedPos = { x: 440, y: 218 };

  const boxParent: 'shelf' | 'hand' | 'table' =
    frame < 38 ? 'shelf' : frame < 100 ? 'hand' : 'table';

  const currentTableBoxPos = interpolateAttachment(
    tableDropPos,
    tablePushedPos,
    p4Push
  );

  const p4Lean =
    p4ReachShelf * (1 - p4Carry) * 4 +
    p4Carry * 3 +
    p4Push * 4 * (1 - p4Return);

  const p4BasePerf: CharacterPerformance = {
    view: 'three_quarter_right',
    emotion: frame >= 134 ? 'happy' : 'neutral',
    mouthOverride: frame >= 134 ? 'smile' : 'neutral',
    ...pickIdlePose,
    bodyLean: p4Lean,
    headTilt: frame < 55 ? -6 * p4ReachShelf : 6 * (1 - p4Return),
  };

  const p4IdleSockets = getCharacterWorldSockets(
    pickChar,
    p4BasePerf,
    pickTransform
  );

  let p4ArmWorld: { x: number; y: number } = p4IdleSockets.rightPalm;
  let p4HandGesture: HandGesture = 'open';

  if (frame < 44) {
    p4ArmWorld = interpolateAttachment(
      p4IdleSockets.rightPalm,
      shelfBoxPos,
      p4ReachShelf
    );
    p4HandGesture = frame >= 34 ? 'pinch' : 'open';
  } else if (frame < 104) {
    const carryPos = interpolateAttachment(shelfBoxPos, tableDropPos, p4Carry);
    p4ArmWorld = {
      x: carryPos.x - Math.sin(p4Carry * Math.PI) * 14,
      y: carryPos.y,
    };
    p4HandGesture = frame < 100 ? 'pinch' : 'open';
  } else if (frame < 142) {
    // Push left face of box smoothly across Table B using palm_push!
    p4ArmWorld = {
      x: currentTableBoxPos.x - 16,
      y: currentTableBoxPos.y + 2,
    };
    p4HandGesture = 'palm_push';
  } else {
    p4ArmWorld = interpolateAttachment(
      { x: tablePushedPos.x - 16, y: tablePushedPos.y + 2 },
      p4IdleSockets.rightPalm,
      p4Return
    );
    p4HandGesture = p4Return < 0.25 ? 'palm_push' : 'open';
  }

  const p4Perf: CharacterPerformance = {
    ...p4BasePerf,
    rightArmTarget: solveWorldArmTarget(
      pickChar,
      p4BasePerf,
      pickTransform,
      'right',
      p4ArmWorld,
      0.26
    ),
    rightHand: p4HandGesture,
  };

  const p4Phase =
    boxParent === 'shelf'
      ? 'Reach Shelf A (pinch)'
      : boxParent === 'hand'
        ? 'Carry via customSlots.rightHand'
        : frame < 142
          ? 'Place & Slide on Table B (palm_push)'
          : 'Done · Placed on Table B';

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
            fontSize: 27,
            fontWeight: 900,
            color: '#0F172A',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          Character-Kit · Universal Object Interaction (Kiến trúc 3 tầng)
        </span>
        <span
          style={{
            fontSize: 14.5,
            fontWeight: 600,
            color: '#475569',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          Frame {frame} / 180 · Zero Prop Logic in Tier-1 Kit · customSlots +
          World IK + pinch/grab_pull/palm_push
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
        {/* PANEL 1: PUT ON CAP */}
        <InteractionPanel
          title="1. Put On Cap (Đội mũ từ bàn lên đầu)"
          subtitle="Parent-Switch: Table SVG → customSlots.rightHand → customSlots.head"
          badge="Parent-Switch"
          phaseLabel={p1Phase}
        >
          <ellipse
            cx={capCharX}
            cy={368}
            rx={68}
            ry={10}
            fill="#E2E8F0"
            opacity={0.85}
          />
          {/* Wooden Side Table */}
          <g>
            <rect
              x={402}
              y={228}
              width={118}
              height={14}
              rx={5}
              fill="#D97706"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={414}
              y={242}
              width={12}
              height={126}
              fill="#B45309"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={496}
              y={242}
              width={12}
              height={126}
              fill="#B45309"
              stroke={STROKE}
              strokeWidth={3}
            />
            <text
              x={461}
              y={268}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              fill="#64748B"
              fontFamily="ui-monospace, monospace"
            >
              TABLE
            </text>
          </g>

          {/* Cap sitting on Table before pickup */}
          {capParent === 'table' && (
            <g transform={`translate(${tableCapWorld.x}, ${tableCapWorld.y})`}>
              <SceneCapSvg scale={0.72} />
            </g>
          )}

          <Character
            appearance={capChar}
            performance={p1Perf}
            x={capCharX}
            y={CHAR_Y}
            scale={CHAR_SCALE}
            customSlots={{
              rightHand:
                capParent === 'hand' ? (
                  <g transform="translate(-14, -10) rotate(-14)">
                    <SceneCapSvg scale={1} />
                  </g>
                ) : undefined,
              head:
                capParent === 'head' ? (
                  <g transform="translate(2, 24)">
                    <SceneCapSvg scale={1.12} />
                  </g>
                ) : undefined,
            }}
          />
        </InteractionPanel>

        {/* PANEL 2: PUT ON HEADPHONES */}
        <InteractionPanel
          title="2. Put On Headphones (Đeo tai nghe bằng 2 tay)"
          subtitle="Head → Hair → customSlots.ears → Raised Arms (Z=69/70) + pinch/palm_push"
          badge="ears Slot + Z-Order"
          phaseLabel={p2Phase}
        >
          <ellipse
            cx={hpCharX}
            cy={368}
            rx={74}
            ry={10}
            fill="#E2E8F0"
            opacity={0.85}
          />

          <Character
            appearance={headphoneChar}
            performance={p2Perf}
            x={hpCharX}
            y={CHAR_Y}
            scale={CHAR_SCALE}
            customSlots={{
              twoHand: !hpOnEars ? (
                <g transform="translate(0, -4)">
                  <SceneHeadphonesSvg
                    spread={hpSpreadLocal}
                    headRadius={headphoneChar.proportions.headRadius}
                  />
                </g>
              ) : undefined,
              ears: hpOnEars ? (
                <SceneHeadphonesSvg
                  spread={0}
                  headRadius={headphoneChar.proportions.headRadius}
                />
              ) : undefined,
            }}
          />

          {/* Subtle musical notes once wearing headphones */}
          {frame >= 145 && (
            <g opacity={smooth(frame, 145, 160)}>
              <text
                x={hpCharX + 74}
                y={82 - Math.sin((frame - 145) * 0.2) * 8}
                fontSize={24}
                fontWeight={900}
                fill="#0EA5E9"
              >
                ♪
              </text>
              <text
                x={hpCharX - 96}
                y={96 - Math.cos((frame - 145) * 0.2) * 8}
                fontSize={22}
                fontWeight={900}
                fill="#8B5CF6"
              >
                ♫
              </text>
            </g>
          )}
        </InteractionPanel>

        {/* PANEL 3: PULL OPEN DOOR */}
        <InteractionPanel
          title="3. Pull Open Door (Nắm & kéo mở cửa không trượt tay)"
          subtitle="solveWorldArmTarget() pins grab_pull palm to handle while character leans & steps back"
          badge="World IK Pin"
          phaseLabel={p3Phase}
        >
          <ellipse
            cx={doorCharX}
            cy={368}
            rx={72}
            ry={10}
            fill="#E2E8F0"
            opacity={0.85}
          />

          {/* Door Wall & Opening Reveal */}
          <g>
            {/* Dark doorway reveal behind swinging door */}
            <rect
              x={510}
              y={52}
              width={86}
              height={316}
              fill="#CBD5E1"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={522}
              y={64}
              width={62}
              height={304}
              fill="#E2E8F0"
            />
            {/* Wall to right of door */}
            <rect
              x={596}
              y={40}
              width={130}
              height={328}
              fill="#F1F5F9"
              stroke={STROKE}
              strokeWidth={3}
            />
            {/* Swinging Wooden Door Leaf */}
            <path
              d={`M ${doorHingeX} 62 L ${doorLeadingEdgeX} ${62 + p3Pull * 14} L ${doorLeadingEdgeX} ${368 + p3Pull * 4} L ${doorHingeX} 368 Z`}
              fill="#D97706"
              stroke={STROKE}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            {/* Door inner trim panels */}
            <path
              d={`M ${doorHingeX - 12} 84 L ${doorLeadingEdgeX + 12} ${84 + p3Pull * 11} L ${doorLeadingEdgeX + 12} 182 L ${doorHingeX - 12} 182 Z`}
              fill="#B45309"
              opacity={0.35}
            />
            <path
              d={`M ${doorHingeX - 12} 218 L ${doorLeadingEdgeX + 12} 218 L ${doorLeadingEdgeX + 12} 342 L ${doorHingeX - 12} 342 Z`}
              fill="#B45309"
              opacity={0.35}
            />
            {/* Brass Door Handle Plate & Lever */}
            <g
              transform={`translate(${handleWorld.x}, ${handleWorld.y})`}
            >
              <rect
                x={-6}
                y={-18}
                width={12}
                height={36}
                rx={4}
                fill="#F59E0B"
                stroke={STROKE}
                strokeWidth={2.4}
              />
              <g transform={`rotate(${p3HandleTurn * 22 * (1 - p3Release)})`}>
                <rect
                  x={-16}
                  y={-4.5}
                  width={22}
                  height={9}
                  rx={4.5}
                  fill="#FBBF24"
                  stroke={STROKE}
                  strokeWidth={2.6}
                />
              </g>
            </g>
          </g>

          <Character
            appearance={doorChar}
            performance={p3Perf}
            x={doorCharX}
            y={CHAR_Y}
            scale={CHAR_SCALE}
          />

          {/* Subtle IK Pin indicator reticle on door handle while gripping */}
          {frame >= 36 && frame < 148 && (
            <g transform={`translate(${handleWorld.x}, ${handleWorld.y})`}>
              <circle
                cx={0}
                cy={0}
                r={13}
                fill="none"
                stroke="#0284C7"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
              <circle cx={0} cy={0} r={3} fill="#0284C7" />
            </g>
          )}
        </InteractionPanel>

        {/* PANEL 4: PICK & PLACE + PUSH */}
        <InteractionPanel
          title="4. Pick & Place Object (Nhặt kệ A → đặt & đẩy trên bàn B)"
          subtitle="Shelf A (pinch) → customSlots.rightHand → Table B slide (palm_push)"
          badge="pinch + palm_push"
          phaseLabel={p4Phase}
        >
          <ellipse
            cx={pickCharX}
            cy={368}
            rx={68}
            ry={10}
            fill="#E2E8F0"
            opacity={0.85}
          />

          {/* High Wall Shelf A */}
          <g>
            <rect
              x={402}
              y={158}
              width={106}
              height={12}
              rx={4}
              fill="#64748B"
              stroke={STROKE}
              strokeWidth={3}
            />
            <path
              d="M 416 170 L 416 184 L 428 170 Z M 492 170 L 492 184 L 480 170 Z"
              fill="#475569"
              stroke={STROKE}
              strokeWidth={2}
            />
            <text
              x={455}
              y={150}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="#64748B"
              fontFamily="ui-monospace, monospace"
            >
              SHELF A
            </text>
          </g>

          {/* Low Table B */}
          <g>
            <rect
              x={396}
              y={230}
              width={124}
              height={14}
              rx={5}
              fill="#0D9488"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={408}
              y={244}
              width={12}
              height={124}
              fill="#0F766E"
              stroke={STROKE}
              strokeWidth={3}
            />
            <rect
              x={496}
              y={244}
              width={12}
              height={124}
              fill="#0F766E"
              stroke={STROKE}
              strokeWidth={3}
            />
            <text
              x={458}
              y={268}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="#64748B"
              fontFamily="ui-monospace, monospace"
            >
              TABLE B
            </text>
          </g>

          {/* Parcel on Shelf A before pickup */}
          {boxParent === 'shelf' && (
            <g transform={`translate(${shelfBoxPos.x}, ${shelfBoxPos.y})`}>
              <SceneParcelBoxSvg scale={0.78} />
            </g>
          )}

          {/* Parcel on Table B after drop (slides rightward under palm_push) */}
          {boxParent === 'table' && (
            <g
              transform={`translate(${currentTableBoxPos.x}, ${currentTableBoxPos.y})`}
            >
              <SceneParcelBoxSvg scale={0.78} />
            </g>
          )}

          <Character
            appearance={pickChar}
            performance={p4Perf}
            x={pickCharX}
            y={CHAR_Y}
            scale={CHAR_SCALE}
            customSlots={{
              rightHand:
                boxParent === 'hand' ? (
                  <g transform="translate(8, 12)">
                    <SceneParcelBoxSvg scale={1.08} />
                  </g>
                ) : undefined,
            }}
          />
        </InteractionPanel>
      </div>
    </AbsoluteFill>
  );
};
