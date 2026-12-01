/**
 * ALLF-GapTests (studio only): one 4-second loop per gap item (PLAN.md §3) and per KR-07 action.
 * Each test is labelled with the verdict recorded in VERDICTS after checking stills.
 * ALLF-IdleLife: Huy and Mai standing still side by side for 10 s — judge whether they feel alive.
 */
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { getCharacterWorldSockets } from '@pinla/character-kit/interaction';
import { fromTextAndDuration, sampleMouth } from '@pinla/character-kit/lipsync';
import {
  computeLocomotionPose,
  computeSuitcasePullWalk,
  computeWipeTearsArm,
  resolvePoseForView,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters } from '@pinla/character-kit/rigMath';
import { getHeldPropAnchors } from '@pinla/character-kit';
import { SuitcaseTrolley, getSuitcaseHandleGrip } from '@pinla/character-kit/props/SuitcaseTrolley';
import { act } from '../cast/acting';
import { CAST_VIEW_TO_KIT, type CastView } from '../cast/CastMember';
import { Crowd, jostle } from '../cast/crowd/Crowd';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { drapeSweater, handsOnGlass, headOnShoulder, hug } from '../cast/interaction';
import { HUY_LOOKS, MAI_LOOKS } from '../cast/looks';
import { buildMai, Mai, type MaiProps } from '../cast/Mai';
import { Phone } from '../cast/props/Phone';
import { FRAMES_PER_BEAT, pulse } from '../timeline/beat';

export const GAP_TEST_LEN = 120; // 4 s loops
export const IDLE_LIFE_LEN = 300; // 10 s

type Verdict = 'PASS' | 'FAIL' | 'PENDING';
interface TestDef {
  id: string;
  title: string;
  render: (f: number, fps: number) => React.ReactNode;
}

/** Recorded after reviewing stills (see report). */
export const VERDICTS: Record<string, { v: Verdict; note?: string }> = {
  'drape-sweater': { v: 'PASS', note: 'Round 1 FAIL (front-view sleeves hidden by the arms) → sleeves now hang inside the shoulders.' },
  'hug-3/4': { v: 'PASS', note: 'Arms wrap both backs; Mai’s foreground arm layers over Huy.' },
  'phone-to-ear': { v: 'PASS', note: 'Round 1 FAIL (front: forearm across the face) → kit elbowBend sign fixed.' },
  'sit-stairs': { v: 'PASS', note: 'Front view knees read lower than 3/4 — stage stairs shots at 3/4 or profile.' },
  'bed-blanket': { v: 'PASS', note: 'Free arm hangs below the blanket edge; tuck it with a pose override in the shot.' },
  'crowd-jostle': { v: 'PASS', note: 'Round 1 FAIL (oversized heads, no arms, strap not at the hand) → fixed. Final colours come from set palettes.' },
  'voice-record': { v: 'PASS', note: 'Round 1 FAIL (phone hidden behind the hands in front view) → larger landscape phone, raised.' },
  'wipe-tears': { v: 'PASS', note: 'Fist is large at close range; reads as rubbing the eye.' },
  'present-two-hands': { v: 'PASS' },
  'suitcase-pull': { v: 'PASS', note: 'Handle follows the trailing palm; wheels spin with distance.' },
  'run-cadence': { v: 'PASS' },
  'cook-noodles': { v: 'PASS', note: 'Placeholder steam; craft/atmos Steam replaces it in Phase 3.' },
  'head-on-shoulder': { v: 'PASS', note: 'Standing, Mai’s head meets Huy’s neck/shoulder line; seated shots read better.' },
  'hands-on-glass': { v: 'PASS', note: 'Round 1 FAIL (Mai’s palm short of the pane) → stand within one arm-length of the glass.' },
  whispers: { v: 'PASS', note: 'Deliberately subtle (open × 0.4); visible in close-ups only.' },
  'emotion-switch': { v: 'PASS' },
  'carry-folded': { v: 'PASS' },
  'drape-over-mai': { v: 'PASS' },
  'mai-draped-views': { v: 'PASS', note: 'Back view uses the wrapper overlay (kit slots cannot draw over the back).' },
};

const FONT = '"Segoe UI", Arial, sans-serif';
const FLOOR = 960;
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });

const Floor: React.FC<{ y?: number; color?: string }> = ({ y = FLOOR, color = '#B8AE9C' }) => <line x1={0} y1={y} x2={1920} y2={y} stroke={color} strokeWidth={3} />;

// ---------------------------------------------------------------------------------------------
const TESTS: TestDef[] = [
  {
    id: 'drape-sweater',
    title: 'Drape sweater over own shoulders (shots 7, 22)',
    render: (f, fps) => {
      const t = ramp(f, 5, 100);
      const base: HuyProps = { id: 'gt-drape', view: '3/4-frame-right', pose: t < 0.75 ? 'carry_two_hands' : 'idle', x: 960, floorY: FLOOR };
      const b = buildHuy(base, f, fps);
      const d = drapeSweater(b, b, t);
      return <Huy {...base} performance={d.giver} sweater={d.giverHoldsFolded ? { state: 'folded' } : { state: 'draped', progress: d.receiverDrape }} />;
    },
  },
  {
    id: 'hug-3/4',
    title: 'Hug at 3/4 view (shot 36) — Mai behind_desk · Huy · Mai near_arm_front',
    render: (f, fps) => {
      const t = ramp(f, 10, 70);
      const hp: HuyProps = { id: 'gt-hug', outfit: 'airport', view: '3/4-frame-right', pose: 'hug_reunion', x: 900, floorY: FLOOR, emotion: 'relieved_exhale' };
      const mp: MaiProps = { id: 'gt-hug', outfit: 'airport', view: '3/4-frame-left', pose: 'hug_reunion', x: 1010, floorY: FLOOR, emotion: 'laugh_through_tears' };
      const h = hug(buildHuy(hp, f, fps), buildMai(mp, f, fps), t);
      return (
        <>
          <Mai {...mp} renderLayer="behind_desk" performance={h.b} />
          <Huy {...hp} performance={h.a} />
          <Mai {...mp} renderLayer="near_arm_front" performance={h.b} />
        </>
      );
    },
  },
  {
    id: 'phone-to-ear',
    title: 'Phone to ear (front · 3/4-frame-right · profile-frame-right)',
    render: (f) => (
      <>
        {(['front', '3/4-frame-right', 'profile-frame-right'] as CastView[]).map((v, i) => (
          <Huy key={v} id={`gt-ear-${i}`} view={v} pose="phone_to_ear" emotion="longing_gaze" x={560 + i * 400} floorY={FLOOR} handNodes={{ frameLeft: <Phone screen="call" width={18} frame={f} timer={`00:${String(12 + Math.floor(f / 30)).padStart(2, '0')}`} /> }} />
        ))}
      </>
    ),
  },
  {
    id: 'sit-stairs',
    title: 'Sitting on stairs, phone between the hands (Mai, seatDrop auto)',
    render: (f, fps) => (
      <>
        {(['front', '3/4-frame-left', 'profile-frame-left'] as CastView[]).map((v, i) => {
          const p: MaiProps = { id: `gt-stairs-${i}`, outfit: 'outdoor', view: v, pose: 'sit_stairs', emotion: 'tired_monday', x: 560 + i * 400, floorY: FLOOR, handNodes: { both: <Phone screen="chat" width={16} frame={f} /> } };
          const b = buildMai(p, f, fps);
          const seatTop = b.transform.y + (b.performance.seatDrop ?? 0) * (b.transform.scale ?? 1) + 14;
          return (
            <g key={v}>
              <rect x={p.x - 140} y={seatTop} width={260} height={FLOOR - seatTop} fill="#B9A992" stroke="#7E6F5B" strokeWidth={3} />
              <rect x={p.x - 140} y={FLOOR} width={400} height={60} fill="#A8987F" stroke="#7E6F5B" strokeWidth={3} />
              <Mai {...p} />
            </g>
          );
        })}
      </>
    ),
  },
  {
    id: 'bed-blanket',
    title: 'Lying in bed with blanket (rotation −88, asleep life)',
    render: () => (
      <>
        <rect x={560} y={700} width={860} height={120} rx={10} fill="#5B6C8E" stroke="#2E3A55" strokeWidth={4} />
        <rect x={560} y={660} width={860} height={50} rx={14} fill="#DCE3EE" stroke="#2E3A55" strokeWidth={3} />
        <ellipse cx={680} cy={640} rx={110} ry={34} fill="#F2F4F8" stroke="#2E3A55" strokeWidth={3} />
        <Huy id="gt-bed" view="front" pose="lying_sleep" emotion="peaceful_sleep" x={980} y={660} rotation={-88} life={{ state: 'asleep' }} />
        <path d="M 840 600 Q 1000 560, 1180 590 Q 1330 600, 1420 650 L 1420 712 L 820 712 Q 800 650, 840 600 Z" fill="#8EA6CC" stroke="#2E3A55" strokeWidth={4} strokeLinejoin="round" />
        <path d="M 880 640 Q 1040 610, 1200 630 M 1000 680 Q 1150 660, 1320 690" fill="none" stroke="#6F88B0" strokeWidth={3} />
      </>
    ),
  },
  {
    id: 'crowd-jostle',
    title: 'Crowded train, jostled (Mai between crowd rows; shared jostle())',
    render: (f, fps) => {
      const j = jostle(f, 'train-test', fps);
      const frontRail = resolvePoseForView('train_hold_rail', 0, MAI_LOOKS.outdoor.proportions, false);
      const palette = ['#D9734E', '#8A6E5A', '#5B6C8E', '#9A8F7E', '#C49A6C', '#6E7F6A'];
      return (
        <>
          <rect x={0} y={0} width={1920} height={1080} fill="#E6DCCB" />
          <line x1={0} y1={330} x2={1920} y2={330} stroke="#9A8F7E" strokeWidth={8} />
          <Crowd seed="gt-train" palette={palette} x0={200} x1={1720} floorY={FLOOR} rows={[0, 1]} mode="train" height={420} />
          {(() => {
            const mp: MaiProps = { id: 'gt-train', outfit: 'outdoor', view: 'front', poseConfig: { ...frontRail, bodyLean: frontRail.bodyLean + j * 6 }, emotion: 'tired_monday', x: 960 + j * 8, floorY: FLOOR };
            const b = buildMai(mp, f, fps);
            const sk = getCharacterWorldSockets(b.appearance, b.performance, b.transform);
            const hand = sk.leftPalm.y < sk.rightPalm.y ? sk.leftPalm : sk.rightPalm;
            return (
              <>
                <line x1={hand.x} y1={330} x2={hand.x} y2={hand.y - 8} stroke="#7A6E62" strokeWidth={4} />
                <rect x={hand.x - 9} y={hand.y - 14} width={18} height={10} rx={4} fill="none" stroke="#7A6E62" strokeWidth={3} />
                <Mai {...mp} />
              </>
            );
          })()}
          <Crowd seed="gt-train" palette={palette} x0={200} x1={1720} floorY={FLOOR + 60} rows={[2]} counts={[0, 0, 3]} mode="train" height={430} />
        </>
      );
    },
  },
  {
    id: 'voice-record',
    title: 'Press-and-hold voice recording (KR-07 voice_record_hold, landscape phone)',
    render: (f) => (
      <>
        {(['front', '3/4-frame-right', 'profile-frame-right'] as CastView[]).map((v, i) => (
          <Huy key={v} id={`gt-voice-${i}`} view={v} pose="voice_record_hold" emotion="longing_gaze" gaze={{ x: 0, y: 0.6 }} x={560 + i * 400} floorY={FLOOR} handNodes={{ both: <g transform="translate(0,-14)"><Phone screen="voice" width={24} frame={f} landscape /></g> }} />
        ))}
      </>
    ),
  },
  {
    id: 'wipe-tears',
    title: 'Wipe tears (KR-07 action, 24 f) + choked_up with chinWobble',
    render: (f) => (
      <>
        {(['front', '3/4-frame-right'] as CastView[]).map((v, i) => {
          const { turnX, isBack } = resolveViewParameters(CAST_VIEW_TO_KIT[v]);
          const rest = resolvePoseForView('idle', turnX, MAI_LOOKS.indoor.proportions, isBack);
          const pose = { ...rest, ...computeWipeTearsArm(f % 40, 'right', rest, turnX, MAI_LOOKS.indoor.proportions) };
          return <Mai key={v} id={`gt-wipe-${i}`} view={v} poseConfig={pose} emotion="choked_up" performance={{ secondary: { chinWobble: 0.8 } }} x={720 + i * 480} y={620} scale={1.3} />;
        })}
      </>
    ),
  },
  {
    id: 'present-two-hands',
    title: 'Holding up a sketch (Huy) / a house model (Mai) — present_two_hands',
    render: () => (
      <>
        <Huy id="gt-sketch-f" view="front" pose="present_two_hands" hold={{ both: 'sketch_paper' }} emotion="soft_smile" x={520} floorY={FLOOR} />
        <Huy id="gt-sketch-q" view="3/4-frame-right" pose="present_two_hands" hold={{ both: 'sketch_paper' }} emotion="soft_smile" x={860} floorY={FLOOR} />
        <Mai id="gt-house-q" view="3/4-frame-left" pose="present_two_hands" hold={{ both: 'house_model' }} emotion="radiant_happy" x={1200} floorY={FLOOR} />
        <Mai id="gt-house-f" view="front" pose="present_two_hands" hold={{ both: 'house_model' }} emotion="radiant_happy" x={1520} floorY={FLOOR} />
      </>
    ),
  },
  {
    id: 'suitcase-pull',
    title: 'Pulling a suitcase (KR-07 suitcase_pull_walk + KR-09 trolley, feet locked to ground)',
    render: (f, fps) => {
      const view: CastView = 'profile-frame-right';
      const look = MAI_LOOKS.airport;
      const scale = 0.9;
      const dist = f * 2.4;
      const { turnX, isBack } = resolveViewParameters(CAST_VIEW_TO_KIT[view]);
      const walk = computeLocomotionPose('walk', f, fps, turnX, isBack, look.proportions, look.accessories, 0, dist / scale);
      const pose = computeSuitcasePullWalk(walk.pose, turnX, look.proportions, 'right');
      const p: MaiProps = { id: 'gt-pull', outfit: 'airport', view, poseConfig: pose, emotion: 'soft_smile', x: 700 + dist, y: FLOOR - (look.proportions.legLength + 14) * scale + walk.bounceY * scale, scale, life: { weight: 0 } };
      const b = buildMai(p, f, fps);
      const palm = getCharacterWorldSockets(b.appearance, b.performance, b.transform).rightPalm;
      const grip = getSuitcaseHandleGrip({ handleExtend: 0.85, scale: 1, view: 'side', dir: 1, tilt: 12 });
      return (
        <>
          <SuitcaseTrolley x={palm.x - grip.x} y={FLOOR} view="side" dir={1} tilt={12} handleExtend={0.85} distanceTraveled={dist} tagSway={Math.sin(f / 5)} />
          <Mai {...p} />
        </>
      );
    },
  },
  {
    id: 'run-cadence',
    title: 'Run with cadenceScale 0.952 → one footfall per half-beat at 100 BPM (shot 34) vs default',
    render: (f, fps) => {
      const look = HUY_LOOKS.airport;
      const { turnX, isBack } = resolveViewParameters('side_right');
      return (
        <>
          {[1, 0.952].map((c, i) => {
            const run = computeLocomotionPose('run', f, fps, turnX, isBack, look.proportions, look.accessories, 0, undefined, c);
            return (
              <g key={c}>
                <text x={620 + i * 680} y={200} textAnchor="middle" fontSize={20} fontFamily={FONT} fill="#4A443C">cadenceScale {c}</text>
                <Huy id={`gt-run-${i}`} outfit="airport" view="profile-frame-right" poseConfig={run.pose} emotion="radiant_happy" x={620 + i * 680} y={FLOOR - (look.proportions.legLength + 14) + run.bounceY} />
              </g>
            );
          })}
          <circle cx={960} cy={140} r={20 + pulse(f, 0.4) * 14} fill="#D9734E" opacity={0.3 + 0.7 * pulse(f, 0.4)} />
          <text x={960} y={100} textAnchor="middle" fontSize={16} fontFamily={FONT} fill="#4A443C">beat ({FRAMES_PER_BEAT} f)</text>
        </>
      );
    },
  },
  {
    id: 'cook-noodles',
    title: 'Cup noodles with steam from getHeldPropAnchors (Huy home)',
    render: (f, fps) => {
      const p: HuyProps = { id: 'gt-noodle', view: '3/4-frame-right', hold: { frameRight: 'cup_noodles' }, emotion: 'sleepy_heavy', x: 960, floorY: FLOOR };
      const b = buildHuy(p, f, fps);
      const palm = getCharacterWorldSockets(b.appearance, b.performance, b.transform).leftPalm; // frame-right hand = kit left
      const anchor = getHeldPropAnchors('cup_noodles').steamAnchor ?? { x: 0, y: -20 };
      const s = b.transform.scale ?? 1;
      return (
        <>
          <Huy {...p} />
          {[0, 1, 2, 3].map((i) => {
            const life = ((f + i * 30) % 120) / 120;
            return (
              <circle
                key={i}
                cx={palm.x + anchor.x * s + Math.sin(life * 6 + i) * 8}
                cy={palm.y + anchor.y * s - life * 90}
                r={6 + life * 14}
                fill="#FFFFFF"
                opacity={(1 - life) * 0.45}
              />
            );
          })}
        </>
      );
    },
  },
  {
    id: 'head-on-shoulder',
    title: 'Head on shoulder (Mai → Huy)',
    render: (f, fps) => {
      const t = ramp(f, 10, 70);
      const hp: HuyProps = { id: 'gt-hos', outfit: 'outside', view: '3/4-frame-right', x: 900, floorY: FLOOR, emotion: 'soft_smile' };
      const mp: MaiProps = { id: 'gt-hos', outfit: 'outdoor', view: '3/4-frame-left', x: 1060, floorY: FLOOR, emotion: 'longing_gaze' };
      const r = headOnShoulder(buildMai(mp, f, fps), buildHuy(hp, f, fps), t);
      return (
        <>
          <Huy {...hp} performance={r.partner} />
          <Mai {...mp} x={mp.x + r.leanerDx} performance={r.leaner} />
        </>
      );
    },
  },
  {
    id: 'hands-on-glass',
    title: 'Hands on glass, mirrored across the pane (DreamRoom 13–16)',
    render: (f, fps) => {
      const t = ramp(f, 10, 60);
      const hp: HuyProps = { id: 'gt-glass', view: '3/4-frame-right', x: 850, floorY: FLOOR, emotion: 'longing_gaze' };
      const mp: MaiProps = { id: 'gt-glass', view: '3/4-frame-left', x: 1065, floorY: FLOOR, emotion: 'longing_gaze' };
      const g = handsOnGlass(buildHuy(hp, f, fps), buildMai(mp, f, fps), 960, 560, t);
      return (
        <>
          <Huy {...hp} performance={g.left} />
          <Mai {...mp} performance={g.right} />
          <rect x={952} y={120} width={16} height={840} fill="#CFE3F2" opacity={0.55} stroke="#8FAFC8" strokeWidth={2} />
        </>
      );
    },
  },
  {
    id: 'whispers',
    title: 'Silent whispers: Huy "good night" + Mai "good morning" (open × 0.4, shot 28)',
    render: (f, fps) => {
      const mouth = (text: string, start: number) => {
        const m = sampleMouth(fromTextAndDuration(text, start, 1.1), f / fps);
        return { ...m, open: m.open * 0.4 };
      };
      return (
        <>
          <Huy id="gt-wh" view="3/4-frame-right" emotion="longing_gaze" x={720} y={700} scale={1.5} performance={{ mouthParams: mouth('good night', 0.8) }} />
          <Mai id="gt-wh" view="3/4-frame-left" emotion="longing_gaze" x={1200} y={700} scale={1.5} performance={{ mouthParams: mouth('good morning', 0.8) }} />
        </>
      );
    },
  },
  {
    id: 'emotion-switch',
    title: 'switchEmotion on a blink: sleepy_heavy → worried_soft → relieved_exhale (acting.act)',
    render: (f) => {
      const a = act(
        f,
        [
          { at: 0, pose: 'idle', emotion: 'sleepy_heavy' },
          { at: 40, pose: 'crossed_arms', emotion: 'worried_soft', blend: 12 },
          { at: 80, pose: 'idle', emotion: 'relieved_exhale', blend: 14, snappy: true },
        ],
        { appearance: HUY_LOOKS.home, view: 'front' }
      );
      return <Huy id="gt-emo" view="front" poseConfig={a.pose} emotion={a.emotion} performance={a.face} x={960} y={620} scale={1.3} />;
    },
  },
  {
    id: 'carry-folded',
    title: 'Carrying the sweater folded (shot 34)',
    render: () => (
      <>
        {(['front', '3/4-frame-right', 'profile-frame-right'] as CastView[]).map((v, i) => (
          <Huy key={v} id={`gt-carry-${i}`} outfit="airport" view={v} pose="carry_two_hands" sweater={{ state: 'folded' }} emotion="soft_smile" x={560 + i * 400} floorY={FLOOR} />
        ))}
      </>
    ),
  },
  {
    id: 'drape-over-mai',
    title: 'Huy drapes the sweater over Mai (shot 37)',
    render: (f, fps) => {
      const t = ramp(f, 5, 105);
      const hp: HuyProps = { id: 'gt-dm', outfit: 'airport', view: '3/4-frame-right', pose: 'carry_two_hands', x: 860, floorY: FLOOR, emotion: 'soft_smile' };
      const mp: MaiProps = { id: 'gt-dm', outfit: 'airport', view: '3/4-frame-left', x: 1030, floorY: FLOOR, emotion: 'overwhelmed_joy' };
      const d = drapeSweater(buildHuy(hp, f, fps), buildMai(mp, f, fps), t);
      return (
        <>
          <Mai {...mp} sweater={d.receiverDrape > 0 ? { state: 'draped', progress: d.receiverDrape } : undefined} />
          <Huy {...hp} performance={d.giver} sweater={d.giverHoldsFolded ? { state: 'folded' } : undefined} />
        </>
      );
    },
  },
  {
    id: 'mai-draped-views',
    title: 'Mai wearing the draped sweater (shots 38–39), 4 views incl. back overlay',
    render: () => (
      <>
        {(['front', '3/4-frame-left', 'profile-frame-left', 'back'] as CastView[]).map((v, i) => (
          <Mai key={v} id={`gt-mdv-${i}`} outfit="airport" view={v} sweater={{ state: 'draped' }} emotion="laugh_through_tears" x={420 + i * 360} floorY={FLOOR} />
        ))}
      </>
    ),
  },
];

// ---------------------------------------------------------------------------------------------
const TestFrame: React.FC<{ def: TestDef; index: number }> = ({ def, index }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const verdict = VERDICTS[def.id] ?? { v: 'PENDING' as Verdict };
  const color = verdict.v === 'PASS' ? '#2F8F4E' : verdict.v === 'FAIL' ? '#C0392B' : '#8C8577';
  return (
    <AbsoluteFill style={{ backgroundColor: '#EFEBE3' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Floor />
        {def.render(f, fps)}
        <rect x={0} y={0} width={1920} height={64} fill="#FFFFFF" opacity={0.85} />
        <text x={24} y={42} fontSize={26} fontFamily={FONT} fill="#2A2622">
          {index + 1}/{TESTS.length} · {def.title}
        </text>
        <rect x={1700} y={12} width={196} height={40} rx={8} fill={color} />
        <text x={1798} y={41} textAnchor="middle" fontSize={24} fontFamily={FONT} fill="#FFFFFF" fontWeight={700}>
          {verdict.v}
        </text>
        {verdict.note && (
          <text x={24} y={1060} fontSize={20} fontFamily={FONT} fill={color}>
            {verdict.note}
          </text>
        )}
      </svg>
    </AbsoluteFill>
  );
};

export const GAP_TEST_IDS = TESTS.map((t) => t.id);
export const GAP_TESTS_TOTAL = TESTS.length * GAP_TEST_LEN;

export const GapTests: React.FC = () => (
  <AbsoluteFill>
    {TESTS.map((t, i) => (
      <Sequence key={t.id} from={i * GAP_TEST_LEN} durationInFrames={GAP_TEST_LEN} name={t.id}>
        <TestFrame def={t} index={i} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

/** 10 s, no acting at all: are they alive? (breathing, weight shift, head drift, saccades, blinks, hair sway) */
export const IdleLife: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#EFEBE3' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Floor y={1000} />
        <Huy id="idle" view="front" x={760} floorY={1000} scale={1.9} />
        <Mai id="idle" view="front" x={1180} floorY={1000} scale={1.9} />
        <text x={24} y={40} fontSize={22} fontFamily={FONT} fill="#4A443C">
          IdleLife · frame {f} · no acting — only cast/life.ts
        </text>
      </svg>
    </AbsoluteFill>
  );
};
