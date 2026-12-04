import React from 'react';
import { solveWorldArmTarget } from '@pinla/character-kit/interaction';
import { fromTextAndDuration, sampleMouth } from '@pinla/character-kit/lipsync';
import {
  computeLocomotionPose,
  computeWaveHandsNo,
  getLocomotionCycleDistance,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import { Hung } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { hungDefinition, hungOutfits } from '../../characters/hung';
import { getLowTableSurface } from '../../sets/tra_da_stall/LowTable';
import { STALL_STYLE, TRA_DA_STALL_ANCHORS } from '../../sets/tra_da_stall/anchors';
import { FPS } from '../../series.config';
import { SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import type { ShotRenderContext } from '../../shared/shots';
import type { OutfitSpec } from '../../shared/types';
import { EP03_BEATS } from './dialogue';
import { SCENE1_CUE } from './scene1Timing';
import { EP03_STAGING } from './staging';

type CastProps = CastComponentProps;
type Arm = NonNullable<CastProps['leftArmTarget']>;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const ramp = (value: number, start: number, end: number) => {
  const p = clamp((value - start) / (end - start));
  return p * p * (3 - 2 * p);
};
const hit = (t: number, start: number, peak: number, end: number) =>
  ramp(t, start, peak) * (1 - ramp(t, peak, end));
function beat(id: string) {
  return EP03_BEATS.find((entry) => entry.id === id)!;
}

const b01 = beat('ep03_b01');
const b03 = beat('ep03_b03');
const b04 = beat('ep03_b04');
const b08 = beat('ep03_b08');
const b09 = beat('ep03_b09');
const replay = beat('ep03_pb01');
const HUNG_STAGE = EP03_STAGING.characters.hung;
const WALK_END = b01.startSec! - 0.8;
const PAPER_LAND = SCENE1_CUE.phao + 0.48;
const PAPER_RELEASE = SCENE1_CUE.phao + 0.10;
export const PHONE_SET_DOWN = replay.endSec! + 0.72;
const TABLE = getLowTableSurface(495, 1285, 1.3);
const PHONE_REST = { x: TABLE.rightX - 40, y: TABLE.topY + 21 };
const RIGHT_REST: Arm = { x: 17, y: 74, elbowBend: 0.65 };
const LEFT_REST: Arm = { x: 30, y: 74, elbowBend: 0.55 };
const TUAN_KNEE: Arm = { x: -20, y: 78, elbowBend: -0.65 };

function blendArm(from: Arm, to: Arm, p: number): Arm {
  return {
    x: mix(from.x, to.x, p),
    y: mix(from.y, to.y, p),
    elbowBend: mix(from.elbowBend ?? 0, to.elbowBend ?? 0, p),
  };
}

const FLASHBACK_LINE = 'Ờ. Tụi tao mua tài đấy. Thì sao nào?';
const flashbackMouth = fromTextAndDuration(FLASHBACK_LINE, 0, 82 / FPS);
const replayMouth = fromTextAndDuration(replay.textVn, 0, replay.endSec! - replay.startSec!);
const ep01Seat = TRA_DA_STALL_ANCHORS.table_slot_left;

export const FlashbackHung: React.FC<{ timeSec: number; miniature?: boolean }> = ({
  timeSec,
  miniature = false,
}) => {
  const lowering = ramp(timeSec, 0, 0.32);
  const eyebrow = hit(timeSec, 0.38, 0.83, 2.54);
  return (
    <Hung
      instanceId={miniature ? 'ep03-replay-hung' : 'ep03-flashback-hung'}
      x={ep01Seat.x}
      y={ep01Seat.y - 81}
      scale={1.32}
      view="three_quarter_right"
      gesture="lean_back_feet_up"
      emotion="smug"
      browAsymmetry={7 * eyebrow}
      mouthParams={sampleMouth(miniature ? replayMouth : flashbackMouth, timeSec)}
      rightArmTarget={blendArm(
        { x: 43, y: -30, elbowBend: 0.72 },
        { x: 28, y: 72, elbowBend: 0.55 },
        lowering
      )}
      handGesture="pinch"
      customSlots={miniature ? undefined : { rightHand: <SunflowerSeeds scale={0.52} /> }}
    />
  );
};

const ReplayScreen: React.FC<{ timeSec: number }> = ({ timeSec }) => (
  <g data-screen="ep03-phone-replay">
    <rect width={24} height={40} fill="#202631" />
    <svg width={24} height={33} viewBox="90 970 191 260">
      <rect x={90} y={970} width={191} height={260} fill="#B38B62" />
      <path d="M 90 1020 H 281 M 90 1110 H 281" stroke="#826949" strokeWidth={5} />
      <FlashbackHung timeSec={timeSec} miniature />
    </svg>
    <rect x={2} y={2.2} width={20} height={1.3} rx={0.65} fill="#AFB6C4" />
    <rect x={2} y={2.2} width={20 * clamp(timeSec / (replay.endSec! - replay.startSec!))} height={1.3} rx={0.65} fill="#F9CA55" />
    <path d={timeSec < 0.08 ? 'M 3 30 L 3 33 L 6 31.5 Z' : 'M 3 30 H 4 V 33 H 3 Z M 5 30 H 6 V 33 H 5 Z'} fill="#FFFFFF" />
  </g>
);

export const FourFingers: React.FC<{ skin?: string }> = ({ skin = '#DCAB73' }) => (
  <g data-prop="ep03-four-fingers" transform="translate(-2 0) rotate(-6)">
    <path
      d="M -8 10 C -10 6 -11 1 -11 -5 L -12 -16 Q -12 -20 -9 -20 Q -7 -20 -6 -17 L -5 -8 L -5 -24 Q -5 -28 -2 -28 Q 1 -28 1 -24 L 1 -9 L 3 -26 Q 4 -30 7 -29 Q 9 -28 9 -24 L 7 -8 L 11 -21 Q 12 -25 15 -24 Q 18 -23 17 -19 L 12 -3 Q 11 5 7 10 Z"
      fill={skin}
      stroke={STALL_STYLE.strokeColor}
      strokeWidth={2.7}
      strokeLinejoin="round"
    />
    <path d="M 10 3 Q 6 -4 1 -2 Q -2 0 2 5 L 5 8" fill={skin} stroke={STALL_STYLE.strokeColor} strokeWidth={2.2} strokeLinecap="round" />
  </g>
);

type Point = { x: number; y: number };
const PAPER_HALF_W = 63;
const PAPER_HALVES = [
  { rest: { x: TABLE.leftX + 45, y: TABLE.topY + 15 }, angle: -12 },
  { rest: { x: TABLE.leftX + 100, y: TABLE.topY + 27 }, angle: 16 },
] as const;

const PAPER_LEFT = 'M -63 -54 L 1 -54 L -5 -36 L 4 -21 L -4 -3 L 3 12 L -3 28 L 1 55 L -63 55 Z';
const PAPER_RIGHT = 'M 1 -54 L 63 -54 L 63 55 L 1 55 L -3 28 L 3 12 L -4 -3 L 4 -21 L -5 -36 Z';

function eyeHole(x: number) {
  return `M ${x - 8} -14 a 8 8 0 1 0 16 0 a 8 8 0 1 0 -16 0 Z`;
}

const Newsprint: React.FC<{ side?: 'left' | 'right' }> = ({ side }) => (
  <g fillRule="evenodd" data-prop={side ? `ep03-newspaper-${side}` : 'ep03-newspaper'}>
    <path
      d={side === 'left'
        ? PAPER_LEFT + eyeHole(-20)
        : side === 'right'
          ? PAPER_RIGHT + eyeHole(20)
          : 'M -63 -54 H 63 V 55 H -63 Z' + eyeHole(-20) + eyeHole(20)}
      fill="#E8DEC7"
      stroke={STALL_STYLE.strokeColor}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {side !== 'right' && <path d="M -54 -38 H -10 M -54 2 H -10 M -54 12 H -14 M -54 22 H -10 M -54 32 H -22 M -54 42 H -12" stroke="#857A69" strokeWidth={2} />}
    {side !== 'left' && <path d="M 10 -38 H 54 M 10 2 H 54 M 12 12 H 54 M 10 22 H 54 M 20 32 H 54 M 10 42 H 48" stroke="#857A69" strokeWidth={2} />}
  </g>
);

function paperCenter(t: number, outfit: OutfitSpec) {
  const scan = t < b01.startSec! ? Math.sin(ramp(t, WALK_END + 0.28, b01.startSec!) * Math.PI * 2) : 0;
  const raise = ramp(t, WALK_END + 0.05, WALK_END + 0.39);
  const { worldSockets } = buildCastState(hungDefinition, hungOutfits, {
    ...HUNG_STAGE, view: HUNG_STAGE.view, gesture: 'hunched', outfit,
    bodyLeanOffset: 0, headTiltOffset: scan * 5,
  });
  const face = worldSockets.faceCenter;
  return { x: face.x + 18 + scan * 8, y: face.y + mix(105, 16, raise) };
}

function newspaperAt(t: number, center: Point) {
  if (t < SCENE1_CUE.phao) {
    return <g transform={`translate(${center.x} ${center.y})`}><Newsprint /></g>;
  }

  return PAPER_HALVES.map(({ rest, angle }, index) => {
    const dir = index === 0 ? -1 : 1;
    const centerX = center.x + dir * PAPER_HALF_W * 0.5;
    const tear = ramp(t, SCENE1_CUE.phao, PAPER_RELEASE);
    const flight = clamp((t - PAPER_RELEASE) / (PAPER_LAND - PAPER_RELEASE));
    const settle = ramp(t, PAPER_RELEASE, PAPER_LAND);
    const gather = t >= b04.startSec! ? hit(t, b04.startSec!, b04.startSec! + 0.5, b04.startSec! + 1.22) : 0;
    const x = mix(centerX + dir * 25 * tear, rest.x, settle) + gather * (index === 0 ? -4 : -27);
    const y = mix(center.y, rest.y, settle) - 53 * Math.sin(Math.PI * flight) - gather * 18;
    const angleNow = mix(-dir * 10 * tear, angle, settle);
    return (
      <g key={dir} transform={`translate(${x} ${y}) rotate(${angleNow}) scale(0.83 ${mix(1, 0.24, settle - 0.25 * gather)}) translate(${-dir * PAPER_HALF_W * 0.5} 0)`}>
        <Newsprint side={index === 0 ? 'left' : 'right'} />
      </g>
    );
  });
}

export const Scene1TableNewspaper: React.FC = () => (
  <>{newspaperAt(b04.startSec! + 1.25, { x: 0, y: 0 })}</>
);

function heldPaperArms(center: Point, props: CastProps, span: number) {
  const { appearance, performance } = buildCastState(hungDefinition, hungOutfits, props);
  const where = { x: props.x!, y: props.y!, scale: props.scale! };
  return {
    rightArmTarget: solveWorldArmTarget(
      appearance, performance, where, 'right',
      { x: center.x - span, y: center.y + 28 }, 0.68, { palmInset: 5 }
    ),
    leftArmTarget: solveWorldArmTarget(
      appearance, performance, where, 'left',
      { x: center.x + span, y: center.y + 28 }, 0.62, { palmInset: 5 }
    ),
  };
}

function hungActing(id: string, ctx: ShotRenderContext, outfit: OutfitSpec): CastProps {
  const t = ctx.timeSec;
  const { turnX, isBack } = resolveViewParameters(HUNG_STAGE.view);
  const props: CastProps = { ...HUNG_STAGE, outfit, gesture: 'hunched' };
  const cast = buildCastState(hungDefinition, hungOutfits, props);
  const rest = { leftArmTarget: LEFT_REST, rightArmTarget: RIGHT_REST };
  if (id === 'S03' || id === 'S04') {
    // Four light contacts, then keep the feet stationary while the pelvis settles over the stool.
    const walkStart = WALK_END - 1.5;
    const travel = clamp((t - walkStart) / 1.29);
    const sit = ramp(t, WALK_END - 0.21, WALK_END + 0.22);
    if (sit < 1) {
      const { pose, bounceY } = computeLocomotionPose(
        'walk', travel * ctx.fps * 2, ctx.fps, turnX, isBack, cast.appearance.proportions
      );
      const distance = HUNG_STAGE.x + 87;
      const strideScale = distance /
        (2 * HUNG_STAGE.scale * getLocomotionCycleDistance('walk', cast.appearance.proportions, turnX, isBack));
      const leg = (side: 'left' | 'right') => {
        const key = side === 'left' ? 'leftLegTarget' : 'rightLegTarget';
        const stride = pose[key];
        const seated = cast.performance[key];
        if (!stride || !seated) return seated;
        return {
          x: mix(stride.x * strideScale, seated.x, sit),
          y: mix(stride.y - 4, seated.y, sit),
          kneeBend: mix(stride.kneeBend ?? 0, seated.kneeBend ?? 0, sit),
          ankleAngle: mix(12, 0, sit),
        };
      };
      return {
        ...props,
        x: mix(-87, HUNG_STAGE.x, travel),
        y: HUNG_STAGE.y + mix(-66 + bounceY * 0.45, 0, sit),
        seatDropOverride: (cast.performance.seatDrop ?? 0) * sit,
        bodyLeanOffset: -5 * (1 - sit),
        leftArmTarget: blendArm(pose.leftArmTarget ?? LEFT_REST, LEFT_REST, sit),
        rightArmTarget: blendArm(pose.rightArmTarget ?? RIGHT_REST, RIGHT_REST, sit),
        leftLegTarget: leg('left'),
        rightLegTarget: leg('right'),
      };
    }
  }

  const paperUp = (id === 'S04' && t >= WALK_END + 0.22) || id === 'S05';
  if (paperUp) {
    const tear = ramp(t, SCENE1_CUE.phao, PAPER_RELEASE);
    const recover = ramp(t, PAPER_RELEASE, PAPER_LAND);
    const shock = hit(t, SCENE1_CUE.phao, SCENE1_CUE.phao + 0.07, SCENE1_CUE.phao + 0.48);
    const hold = heldPaperArms(paperCenter(t, outfit), props, PAPER_HALF_W + tear * 22);
    return {
      ...props,
      emotion: t < SCENE1_CUE.phao ? 'suspicious' : 'surprised',
      headTiltOffset: id === 'S04'
        ? Math.sin(ramp(t, WALK_END + 0.28, b01.startSec!) * Math.PI * 2) * 5
        : -5 * shock,
      squashYOffset: 0.038 * shock,
      leftArmTarget: blendArm(hold.leftArmTarget, LEFT_REST, recover),
      rightArmTarget: blendArm(hold.rightArmTarget, RIGHT_REST, recover),
      leftHandGesture: recover > 0.3 ? 'open' : 'pinch',
      handGesture: recover > 0.3 ? 'open' : 'pinch',
    };
  }

  if (id === 'S08') {
    const gather = hit(t, b04.startSec! - 0.05, b04.startSec! + 0.42, b04.startSec! + 1.22);
    const emphasize = ramp(t, SCENE1_CUE.moiTai - 0.19, SCENE1_CUE.moiTai);
    const redirect = ramp(t, SCENE1_CUE.callBacTai - 0.14, SCENE1_CUE.callBacTai);
    const gatherArms = heldPaperArms({ x: TABLE.leftX + 64, y: TABLE.topY - 7 - 15 * gather }, props, 34);
    const point = blendArm({ x: 14, y: -58, elbowBend: 0.68 }, { x: 98, y: 45, elbowBend: 0.52 }, redirect);
    return {
      ...props, emotion: emphasize > 0.7 ? 'smug' : 'surprised',
      leftArmTarget: blendArm(LEFT_REST, gatherArms.leftArmTarget, gather),
      rightArmTarget: blendArm(blendArm(RIGHT_REST, gatherArms.rightArmTarget, gather), point, emphasize),
      leftHandGesture: gather > 0.36 ? 'pinch' : 'idle',
      handGesture: emphasize > 0.55 ? 'point' : gather > 0.36 ? 'pinch' : 'idle',
      rightWristRotationOverride: emphasize > 0.55 ? mix(-86, 19, redirect) : undefined,
      eyeLookX: redirect * 0.85,
      headPitchOffset: 3 * gather + 6 * redirect,
    };
  }

  if (id === 'S10') {
    const life = hit(ctx.shotTimeSec, 0, 0.22, ctx.shotDurationSec);
    const wave = computeWaveHandsNo(ctx.shotTimeSec, { turnX, armLength: cast.appearance.proportions.armLength });
    return {
      ...props, emotion: 'surprised',
      leftArmTarget: blendArm(LEFT_REST, { ...wave.leftArmTarget!, x: wave.leftArmTarget!.x + 15 }, life),
      rightArmTarget: blendArm(RIGHT_REST, { ...wave.rightArmTarget!, x: wave.rightArmTarget!.x - 14 }, life),
      leftHandGesture: life > 0.22 ? 'open' : 'idle',
      handGesture: life > 0.22 ? 'open' : 'idle',
      leftWristRotationOverride: life > 0.22 ? wave.leftWristRotationOverride : undefined,
      rightWristRotationOverride: life > 0.22 ? wave.rightWristRotationOverride : undefined,
      eyeLookX: 0.74 + Math.sin(ctx.shotTimeSec * 25) * life * 0.15,
      headTiltOffset: Math.sin(ctx.shotTimeSec * 25) * life * 4,
    };
  }

  if (id === 'S17' || id === 'S18') {
    const cross = id === 'S18' ? 1 : ramp(ctx.shotTimeSec, -0.09, 0.28);
    const arms = resolvePoseForView('arms_crossed', turnX, cast.appearance.proportions, isBack);
    const { collar } = cast.worldSockets;
    const onChest = (side: 'left' | 'right', x: number, y: number, bend: number) =>
      solveWorldArmTarget(cast.appearance, cast.performance, HUNG_STAGE, side,
        { x: collar.x + x, y: collar.y + y }, bend, { palmInset: 3 });
    return {
      ...props, emotion: 'gritted_defiant',
      armLayerOrder: arms.armLayerOrder,
      farArmOverFarLeg: true,
      leftArmTarget: blendArm(LEFT_REST, onChest('left', -47, 52, 0.65), cross),
      rightArmTarget: blendArm(RIGHT_REST, onChest('right', 35, 68, 0.65), cross),
      eyeLookX: 0.48, headPitchOffset: -5 * cross,
    };
  }

  if (id === 'S15') {
    const glance = ramp(ctx.shotTimeSec, 0, 0.08);
    const turn = ramp(ctx.shotTimeSec, 0.045, 0.24);
    return {
      ...props, ...rest, emotion: 'surprised', eyeLookX: 0.95 * glance,
      eyeLookY: -0.26 * glance, headTiltOffset: 7 * turn, bodyLeanOffset: 4 * turn,
    };
  }

  if (id === 'S16') {
    const turnBack = ramp(ctx.shotTimeSec, 0.04, 0.29);
    return { ...props, ...rest, eyeLookX: mix(0.95, 0.48, turnBack), headTiltOffset: 7 * (1 - turnBack) };
  }

  if (id === 'S01' || id === 'S12' || id === 'S13') {
    return {
      ...props, ...rest, freezePose: true,
      emotion: id === 'S12' ? 'speechless' : 'cay',
      mouthOverride: 'neutral',
      mouthParams: { open: 0, press: 0.85, width: 0.42, round: 0, teeth: 0, tongue: 0, tuck: 0 },
    };
  }

  return { ...props, ...rest, eyeLookX: id === 'S09' || id === 'S11' ? 0.67 : 0.25 };
}

function tuanActing(id: string, ctx: ShotRenderContext, tableArm?: Arm): CastProps {
  const t = ctx.timeSec;
  const holdingUp = ramp(t, replay.startSec! - 0.24, replay.startSec!);
  const turnDown = ramp(t, replay.endSec!, replay.endSec! + 0.4);
  const release = ramp(t, PHONE_SET_DOWN, PHONE_SET_DOWN + 0.23);
  const nearPhone = blendArm(TUAN_KNEE, { x: -102, y: -31, elbowBend: -0.66 }, holdingUp);
  const hand = blendArm(nearPhone, tableArm ?? { x: -104, y: 75, elbowBend: -0.66 }, ramp(t, replay.endSec!, PHONE_SET_DOWN));
  const shout = id === 'S05' ? hit(t, b01.startSec! - 0.07, SCENE1_CUE.phao, b01.endSec! + 0.12) : 0;
  const count = id === 'S06' ? hit(t, SCENE1_CUE.fourMatches - 0.23, SCENE1_CUE.fourMatches, SCENE1_CUE.fourMatches + 1.06) : 0;
  const shake = Math.sin((t - SCENE1_CUE.fourMatches) * 25) * count;
  const phoneVisible = t < PHONE_SET_DOWN;
  const screenVisible = holdingUp > 0.81 && turnDown < 0.5;
  return {
    emotion: id === 'S05' ? 'angry' : 'smug',
    bodyLeanOffset: -16 * shout,
    headTiltOffset: 4 * shout,
    leftArmTarget: blendArm(hand, TUAN_KNEE, release),
    leftHandGesture: phoneVisible ? 'hold' : 'idle',
    leftHandGripMode: screenVisible ? 'grip_back' : 'grip_back',
    rightArmTarget: count > 0
      ? blendArm({ x: -22, y: 72, elbowBend: -0.7 }, { x: -76 + shake * 4, y: -59 + shake * 4, elbowBend: -0.74 }, count)
      : undefined,
    handGesture: count > 0.45 ? 'fist' : undefined,
    customSlots: {
      rightHand: count > 0.45 ? <FourFingers /> : undefined,
      leftHand: phoneVisible ? (
        <g>
          <PhoneCase13
            side={screenVisible ? 'screen' : 'back'}
            rotationDeg={mix(-25, 6, holdingUp) + turnDown * 36}
            scale={0.95}
            screen={screenVisible ? <ReplayScreen timeSec={Math.max(0, t - replay.startSec!)} /> : undefined}
          />
          {id === 'S11' && ctx.shotFrame < 4 && (
            <path d="M -13 -4 Q -13 -9 -7 -11 Q -4 -10 -6 -7 L -10 -4 Z" fill="#DCAB73" stroke={STALL_STYLE.strokeColor} strokeWidth={1.5} />
          )}
        </g>
      ) : undefined,
    },
  };
}

export function scene1Acting(id: string, ctx: ShotRenderContext, outfit: OutfitSpec, tableArm?: Arm) {
  const t = ctx.timeSec;
  const hung = hungActing(id, ctx, outfit);
  const nod = id === 'S07'
    ? hit(t, b03.startSec! + 0.08, b03.startSec! + 0.38, b03.startSec! + 0.83)
    : id === 'S14'
      ? hit(t, b08.startSec!, b08.startSec! + 0.22, b08.startSec! + 0.48) +
        hit(t, b08.startSec! + 0.51, b08.startSec! + 0.75, b08.endSec!)
      : 0;
  const withPaper = t >= WALK_END + 0.22 && id !== 'S02';
  const paper = withPaper ? newspaperAt(t, paperCenter(Math.min(t, SCENE1_CUE.phao), outfit)) : null;
  return {
    hung,
    tuan: tuanActing(id, ctx, tableArm),
    luc: { emotion: 'tired_monday', blinkOverride: 0.35, headPitchOffset: nod * 12 } satisfies CastProps,
    paper,
    phoneOnTable: t >= PHONE_SET_DOWN,
  };
}

export const Scene1TablePhone: React.FC = () => (
  <g data-prop="ep03-phone-on-table" transform={`translate(${PHONE_REST.x} ${PHONE_REST.y}) rotate(-12) scale(1 0.36)`}>
    <PhoneCase13 anchor="center" scale={1.1} />
  </g>
);

export { PHONE_REST };
