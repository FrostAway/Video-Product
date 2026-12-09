import React from 'react';
import { interpolate } from 'remotion';
import { solveWorldArmTarget, solveWorldLegTarget } from '@pinla/character-kit/interaction';
import { computeCharacterRig, HEAD_TURNAROUND_GUIDES } from '@pinla/character-kit/rigMath';
import { NEUTRAL_MOUTH } from '@pinla/character-kit/lipsync';
import { ChuBay, Hung, Luc, Minh, TuanLegacy as Tuan, hungDefinition, hungOutfits, lucDefinition, lucOutfits,
  minhDefinition, minhOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { naturalElbowBend } from '../../shared/shots/armIk';
import { CayFx, computeCayFxState, getCayFxBounds } from '../ep03-tra-gop-diem/fx/CayFx';
import { ThoughtBubble } from '../ep03-tra-gop-diem/fx/ThoughtBubble';
import { expressions, luc_ep05_outfit } from './appearance';
import { TeaSpitFx } from './Effects';
import { ServiceNotebook, WarrantyCallScreen } from './Props';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { CannonPrint } from '../../shared/prints/CannonPrint';

const ease = (n: number) => {
  const p = Math.max(0, Math.min(1, n));
  return p * p * (3 - 2 * p);
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const lerpPoint = (a: { x: number; y: number }, b: { x: number; y: number }, p: number) =>
  ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) });

const center = { x: 540, y: 1055, scale: 2.7, view: 'front', gesture: 'sit_low_stool' } as const;
const left = { ...center, x: 304 };
const right = { ...center, x: 774 };
const stool = (pose: { x: number; y: number; scale: number } = center) =>
  <PlasticStool x={pose.x} y={pose.y + 91 * pose.scale} scale={pose.scale * 0.83} />;

type Side = 'left' | 'right';
type CastState = ReturnType<typeof buildCastState>;
type Placement = { x: number; y: number; scale: number; view: NonNullable<CastComponentProps['view']> };

function target(cast: CastState, pose: Placement, side: Side, to: { x: number; y: number }) {
  return solveWorldArmTarget(cast.appearance, cast.performance, pose, side, to,
    naturalElbowBend(pose.view, side, 0.52), { palmInset: 0 });
}

export const SipReview: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const leftFacing = { ...center, x: 620, view: 'side_left' as const };
  const withdraw = ease((frame - 30) / 5);
  const lower = ease((frame - 49) / 12);
  const raise = ease((frame - 8) / 14);
  const startled = frame >= 26 && frame < 50;
  const pose = { ...leftFacing, outfit: luc_ep05_outfit,
    ...(startled ? expressions.luc.startled : expressions.luc.sleepy),
    blinkOverride: Math.max(0, 1 - Math.abs(frame - 56) / 3),
    leftWristRotationOverride: 0, farArmOverFarLeg: false,
  };
  const cast = buildCastState(lucDefinition, lucOutfits, pose);
  const rig = computeCharacterRig(cast.appearance, cast.performance);
  const radius = cast.appearance.proportions.headRadius;
  const angle = rig.effectiveHeadTiltDeg * Math.PI / 180;
  // Match the profile mouth coordinates in the kit's FaceFeatures.
  const lipX = -0.7 * radius;
  const lipY = HEAD_TURNAROUND_GUIDES.mouthCenterY * radius;
  const mouth = {
    x: pose.x + (rig.headCenter.x + lipX * Math.cos(angle) - lipY * Math.sin(angle)) * pose.scale,
    y: pose.y + ((cast.performance.seatDrop ?? 0) + rig.headCenter.y
      + lipX * Math.sin(angle) + lipY * Math.cos(angle)) * pose.scale,
  };
  const table = { x: 457, y: 1288 };
  const approach = { x: mouth.x - 23, y: mouth.y + 44 };
  const withdrawn = { x: mouth.x + 8, y: mouth.y + 132 };
  const bottom = lerpPoint(lerpPoint(lerpPoint(table, approach, raise), withdrawn, withdraw), table, lower);
  const close = raise * (1 - withdraw);
  const solved = target(cast, pose, 'left', { x: bottom.x + 14, y: bottom.y - 16 });
  const arm = { ...solved, elbowPoint: { x: mix(-38, -17, close), y: mix(59, 35, close) } };
  const held = frame >= 8 && frame < 61;
  const rigProps = { ...pose, leftArmTarget: held ? arm : undefined, leftHandGesture: held ? 'hold' as const : 'idle' as const,
    leftHandGripMode: held ? 'grip_palm' as const : undefined };
  const solvedPalm = buildCastState(lucDefinition, lucOutfits, rigProps).worldSockets.leftPalm;
  return <>
    {stool(leftFacing)}
    <path d="M 235 1288 H 474 L 503 1318 H 211 Z" fill="#AAB0B2" stroke="#32383C" strokeWidth={5} />
    <Luc {...rigProps} instanceId="ep05-sip" freezePose
      customSlots={held ? { leftHand: <g transform={`rotate(${-solvedPalm.rotation}) translate(-5 6)`}><TeaGlass scale={0.43} /></g> } : undefined} />
    {!held && <TeaGlass x={table.x} y={table.y} scale={pose.scale * 0.43} />}
    <TeaSpitFx origin={mouth} direction={-1} elapsed={(frame - 35) / fps} />
  </>;
};

export const CayReview: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const fx = computeCayFxState(frame, 4, 70, fps);
  const pose = { ...center, x: 359, mouthParams: NEUTRAL_MOUTH, eyeLookX: frame >= 68 ? 0.65 : 0,
    emotion: fx.useCayEmotion ? 'cay' as const : 'surprised' as const,
    outfit: { faceFlush: fx.faceFlush, faceFlushColor: fx.faceFlushColor } };
  const cast = buildCastState(minhDefinition, minhOutfits, pose);
  const { faceCenter, leftEar, rightEar } = cast.worldSockets;
  const anchor = { x: faceCenter.x, y: faceCenter.y, headRadius: pose.scale * cast.appearance.proportions.headRadius };
  const ears = [leftEar, rightEar].sort((a, b) => a.x - b.x);
  return <>
    {stool(pose)}
    <Minh {...pose} instanceId="ep05-cay" freezePose
      tshirtPrint={{ component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 }} />
    <CayFx anchor={anchor} ears={ears} startFrame={4} durationFrames={70} frame={frame} fps={fps} />
    <ThoughtBubble anchor={anchor} headRadius={anchor.headRadius} side="screen-right" text="Cay thế nhỉ…"
      startFrame={31} durationFrames={42} frame={frame} fps={fps} keepOut={[getCayFxBounds(anchor)]} />
    {frame >= 64 && <Luc {...right} scale={1.9} y={1115} outfit={luc_ep05_outfit}
      instanceId="ep05-cay-luc" freezePose {...expressions.luc.innocent_helpful} />}
  </>;
};

const seated = buildCastState(minhDefinition, minhOutfits, center);
const seatedY = center.y + (seated.performance.seatDrop ?? 0) * center.scale;
const sole = (side: Side) => {
  const ankle = side === 'left' ? seated.worldSockets.leftAnkle : seated.worldSockets.rightAnkle;
  return { x: ankle.x, y: ankle.y + 14 * center.scale };
};

export const RiseReview: React.FC<{ frame: number }> = ({ frame }) => {
  const weight = ease((frame - 14) / 15);
  const rise = ease((frame - 26) / 22);
  if (!weight) return <>{stool()}<Minh {...center} instanceId="ep05-rise" freezePose /></>;
  const pose = { ...center, gesture: 'idle', seatDropOverride: 0, y: seatedY - 140 * rise,
    bodyLeanOffset: 14 * weight * (1 - rise), freezePose: true } as const;
  const cast = buildCastState(minhDefinition, minhOutfits, pose);
  const foot = (side: Side) => solveWorldLegTarget(cast.appearance, cast.performance, pose, side,
    sole(side), { soleOffsetY: 14, kneeBend: mix(0.75, 0.23, rise) });
  return <>{stool()}<Minh {...pose} instanceId="ep05-rise"
    leftLegTarget={foot('left')} rightLegTarget={foot('right')} /></>;
};

export const GestureReview: React.FC<{ frame: number }> = ({ frame }) => {
  const section = Math.floor(frame / 60);
  const phase = frame % 60;
  const pulse = Math.sin(Math.PI * ease(phase / 60));
  if (section === 0) {
    const cast = buildCastState(hungDefinition, hungOutfits, center);
    return <>{stool()}<Hung {...center} instanceId="ep05-pinch" freezePose handGesture="pinch"
      rightArmTarget={target(cast, center, 'right', { x: 355, y: 782 })}
      tshirtPrint={{ component: <CannonPrint flipX /> }} /></>;
  }
  if (section === 1) {
    const cast = buildCastState(hungDefinition, hungOutfits, center);
    const bookGrip = target(cast, center, 'right', { x: 425 + 100 * pulse, y: 1090 - 24 * pulse });
    return <>{stool()}<Hung {...center} instanceId="ep05-book-grip" freezePose handGesture="hold"
      rightArmTarget={{ ...bookGrip, elbowPoint: { x: -24, y: 49 } }}
      rightWristRotationOverride={0} rightHandGripMode="grip_palm"
      tshirtPrint={{ component: <CannonPrint flipX />, wear: 0.3 }}
      customSlots={{ rightHand: <g transform="translate(0 -20)"><ServiceNotebook state={phase < 30 ? 'opening' : 'held_out'}
        progress={ease(phase / 24)} /></g> }} /></>;
  }
  if (section === 2) {
    const pose = { ...center, view: 'three_quarter_right' as const };
    return <>{stool()}<Hung {...pose} instanceId="ep05-phone-grip" freezePose
      {...expressions.hung.professional_helpful} farArmOverFarLeg={false}
      handGesture="hold" rightHandGripMode="grip_palm" rightWristRotationOverride={0}
      tshirtPrint={{ component: <CannonPrint flipX />, wear: 0.3 }}
      rightArmTarget={{ x: 55, y: 50, elbowBend: naturalElbowBend(pose.view, 'right', 0.57) }}
      customSlots={{ rightHand: <PhoneCase13 side="screen" rotationDeg={0}
        screen={<WarrantyCallScreen state={phase < 22 ? 'dialing' : phase < 40 ? 'connected' : 'speaker_on'} />} /> }} /></>;
  }
  if (section === 3) {
    const cast = buildCastState(minhDefinition, minhOutfits, left);
    const head = cast.worldSockets.faceCenter;
    const covering = phase >= 38;
    const cover = target(cast, left, 'right', { x: head.x - 16, y: head.y + 55 });
    return <>{stool(left)}{stool(right)}
      <Minh {...left} instanceId="ep05-head-hands" freezePose emotion="stressed" handGesture="open" leftHandGesture="open"
        armLayerOrder={covering ? 'right_over_left' : undefined}
        rightWristRotationOverride={covering ? -18 : undefined}
        leftArmTarget={covering ? undefined : target(cast, left, 'left', { x: head.x + 140, y: head.y - 88 })}
        rightArmTarget={covering ? { ...cover, elbowPoint: { x: -36, y: 29 } }
          : target(cast, left, 'right', { x: head.x - 140, y: head.y - 88 })} />
      <Tuan {...right} instanceId="ep05-laugh" freezePose
        {...expressions.tuan.holding_back_laughter} bodyLeanOffset={8 + pulse * 3}
        squashYOffset={-0.014 * pulse * Math.sin(phase * 0.75)}
        tshirtPrint={{ component: <DevilFacePrint />, wear: 0.25 }} />
    </>;
  }
  const breath = interpolate(phase, [0, 25, 59], [0, 1, 0]);
  return <>{stool()}<ChuBay {...center} instanceId="ep05-breath" freezePose
    emotion="relieved_exhale" squashYOffset={0.035 * breath} headPitchOffset={-5 * breath}
    mouthParams={{ ...NEUTRAL_MOUTH, open: 0.2 * (1 - breath) }} /></>;
};
