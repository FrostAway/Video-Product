import React from 'react';
import type { CharacterView } from '@pinla/character-kit/types';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  BacTai,
  type BacTaiExpressionId,
  Hung,
  Luc,
  Tuan,
} from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { CayFx, computeCayFxState } from './fx/CayFx';
import { FlashbackFilter } from './fx/FlashbackFilter';
import { ThoughtBubble } from './fx/ThoughtBubble';
import { buildHungEp03Outfit, buildLucEp03Outfit } from './outfits';
import { LucDrapedShirt } from './props/LucDrapedShirt';
import { ExhaustSmoke, TaiMotorbike } from './props/TaiMotorbike';

export const EP03_REVIEW_SHEET_FRAMES = 450; // 15s @ 30fps

const BAC_TAI_VIEWS: ReadonlyArray<{
  view: CharacterView;
  label: string;
  charRightNote: string;
}> = [
  { view: 'front', label: 'front', charRightNote: 'CHAR-R: L' },
  {
    view: 'three_quarter_left',
    label: '3/4 left (S-L)',
    charRightNote: 'CHAR-R: L (far)',
  },
  {
    view: 'three_quarter_right',
    label: '3/4 right (S-R)',
    charRightNote: 'CHAR-R: L (near)',
  },
  { view: 'side_right', label: 'side_right', charRightNote: 'CHAR-R: near' },
  { view: 'back', label: 'back', charRightNote: 'CHAR-R: R' },
];

const BAC_TAI_EXPRS: readonly BacTaiExpressionId[] = [
  'neutral_grumpy',
  'curious_hopeful',
  'squint',
  'deadpan',
];

/**
 * Episode 3 ("Trả góp điểm") visual review sheet (`ep03-review-sheet`, 1080x1920, 30fps, 15s):
 * - 0–5s (0..149f): bac_tai 5 views + 4 expression head close-ups
 * - 5–9s (150..269f): TaiMotorbike parked -> idle -> riding + ExhaustSmoke + ride_straddle betweenLegs
 * - 9–12s (270..359f): hung disguise states side-by-side + luc outer_state on -> off -> half + poof
 * - 12–15s (360..449f): CayFx on hung & tuan + ThoughtBubble + 1s FlashbackFilter sample
 */
export const Ep03ReviewSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;

  const isSeg1 = frame < 150;
  const isSeg2 = frame >= 150 && frame < 270;
  const isSeg3 = frame >= 270 && frame < 360;
  const isSeg4 = frame >= 360;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F3EFE6' }}>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ display: 'block' }}
      >
        {/* Header banner */}
        <rect x={0} y={0} width={WIDTH} height={96} fill="#1E1A18" />
        <text
          x={WIDTH * 0.5}
          y={60}
          textAnchor="middle"
          fill="#FFD600"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={32}
          fontWeight={800}
        >
          {isSeg1 && 'EP03 REVIEW (0–5s): bac_tai 5 views + 4 expressions'}
          {isSeg2 && 'EP03 REVIEW (5–9s): TaiMotorbike states + betweenLegs'}
          {isSeg3 && 'EP03 REVIEW (9–12s): hung disguise + luc outer_state'}
          {isSeg4 && 'EP03 REVIEW (12–15s): CayFx + ThoughtBubble + FlashbackFilter'}
        </text>

        {/* SEGMENT 1 (0–5s): bac_tai 5 views + 4 expressions */}
        {isSeg1 && (
          <g>
            {BAC_TAI_VIEWS.map((item, idx) => {
              const cx = 112 + idx * 214;
              const cy = 620;
              return (
                <g key={item.view}>
                  <BacTai
                    instanceId={`rev-bt-${item.view}`}
                    x={cx}
                    y={cy}
                    scale={0.78}
                    view={item.view}
                    gesture="idle"
                    expressionId="neutral_grumpy"
                  />
                  <text
                    x={cx}
                    y={845}
                    textAnchor="middle"
                    fill="#1E1A18"
                    fontFamily={VIETNAMESE_FONT_FAMILY}
                    fontSize={22}
                    fontWeight={800}
                  >
                    {item.label}
                  </text>
                  <text
                    x={cx}
                    y={876}
                    textAnchor="middle"
                    fill="#B91C1C"
                    fontFamily={VIETNAMESE_FONT_FAMILY}
                    fontSize={19}
                    fontWeight={700}
                  >
                    {item.charRightNote}
                  </text>
                </g>
              );
            })}

            {/* 4 expression head close-ups */}
            {BAC_TAI_EXPRS.map((exprId, idx) => {
              const cx = 150 + idx * 260;
              const cy = 1280;
              const clipId = `bt-expr-clip-${idx}`;
              return (
                <g key={exprId}>
                  <defs>
                    <clipPath id={clipId}>
                      <rect x={cx - 110} y={cy - 180} width={220} height={260} rx={20} />
                    </clipPath>
                  </defs>
                  <rect
                    x={cx - 110}
                    y={cy - 180}
                    width={220}
                    height={260}
                    rx={20}
                    fill="#E5DEC9"
                    stroke="#1E1A18"
                    strokeWidth={3}
                  />
                  <g clipPath={`url(#${clipId})`}>
                    <BacTai
                      instanceId={`rev-bt-expr-${exprId}`}
                      x={cx}
                      y={cy + 145}
                      scale={1.45}
                      view="three_quarter_right"
                      gesture="idle"
                      expressionId={exprId}
                      showKeyBunch={false}
                    />
                  </g>
                  <text
                    x={cx}
                    y={cy + 118}
                    textAnchor="middle"
                    fill="#1E1A18"
                    fontFamily={VIETNAMESE_FONT_FAMILY}
                    fontSize={23}
                    fontWeight={800}
                  >
                    {exprId}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* SEGMENT 2 (5–9s): TaiMotorbike parked -> idle (2s) -> riding + ExhaustSmoke + betweenLegs */}
        {isSeg2 && (() => {
          const segT = (frame - 150) / 30; // 0..4s
          const bikeState =
            segT < 1.0 ? 'parked' : segT < 3.0 ? 'idle' : 'riding';
          const rideT = Math.max(0, segT - 3.0);
          return (
            <g>
              {/* Top: parked / idle / riding toward SCREEN-LEFT */}
              <TaiMotorbike
                x={540}
                y={640}
                scale={1.0}
                facing="left"
                state={bikeState}
                timeSec={timeSec}
                rideTimeSec={rideT}
              />
              {bikeState !== 'riding' && (
                <BacTai
                  instanceId="rev-bt-sideways"
                  x={558}
                  y={544}
                  scale={1.0}
                  view="three_quarter_right"
                  gesture="sit_sideways_crossed"
                  expressionId="neutral_grumpy"
                />
              )}
              {bikeState === 'riding' && (
                <ExhaustSmoke
                  x={640}
                  y={590}
                  timeSec={rideT}
                  drift={{ x: 240, y: -70 }}
                  scale={1.15}
                />
              )}
              <text
                x={540}
                y={740}
                textAnchor="middle"
                fill="#1E1A18"
                fontFamily={VIETNAMESE_FONT_FAMILY}
                fontSize={26}
                fontWeight={800}
              >
                {`TaiMotorbike state: ${bikeState}`}
              </text>

              {/* Bottom: ride_straddle at three_quarter_left (facing SCREEN-LEFT) with hands on grips & betweenLegs */}
              <BacTai
                instanceId="rev-bt-straddle"
                x={540}
                y={1280}
                scale={1.05}
                view="three_quarter_left"
                gesture="ride_straddle"
                expressionId="deadpan"
                handGesture="hold"
                leftHandGesture="hold"
                leftHandGripMode="grip_back"
                rightHandGripMode="grip_back"
                leftArmTarget={{ x: -124, y: 72, elbowBend: -0.6 }}
                rightArmTarget={{ x: -108, y: 78, elbowBend: -0.6 }}
                customSlots={{
                  betweenLegs: (
                    <TaiMotorbike
                      x={-14}
                      y={102}
                      scale={1.0}
                      facing="left"
                      state="idle"
                      timeSec={timeSec}
                    />
                  ),
                }}
              />
              <text
                x={540}
                y={1520}
                textAnchor="middle"
                fill="#1E1A18"
                fontFamily={VIETNAMESE_FONT_FAMILY}
                fontSize={24}
                fontWeight={800}
              >
                ride_straddle + world IK grips + betweenLegs (3/4 left)
              </text>
            </g>
          );
        })()}

        {/* SEGMENT 3 (9–12s): hung disguise states + luc outer_state on -> off -> half + poof */}
        {isSeg3 && (() => {
          const segT = (frame - 270) / 30; // 0..3s
          const poofP =
            segT > 0.7 && segT < 1.3
              ? (segT - 0.7) / 0.6
              : segT > 1.7 && segT < 2.3
                ? (segT - 1.7) / 0.6
                : 0;
          const hungStates = [
            {
              label: '(on, normal)',
              outfit: buildHungEp03Outfit({
                maskPosition: 'on',
                glassesPosition: 'normal',
                soot: 0,
                hairFrazzled: 0,
              }),
            },
            {
              label: '(chin, low)',
              outfit: buildHungEp03Outfit({
                maskPosition: 'chin',
                glassesPosition: 'low',
                soot: 0,
                hairFrazzled: 0,
              }),
            },
            {
              label: '(chin, askew, soot 1)',
              outfit: buildHungEp03Outfit({
                maskPosition: 'chin',
                glassesPosition: 'askew',
                soot: 1,
                hairFrazzled: 1,
              }),
            },
          ];

          const lucStates = [
            { label: 'outer: on', state: 'on' as const, poof: 0 },
            { label: 'outer: off + draped', state: 'off' as const, poof: poofP },
            { label: 'outer: half (CHAR-R)', state: 'half' as const, poof: poofP },
          ];

          return (
            <g>
              {hungStates.map((hs, idx) => {
                const cx = 200 + idx * 340;
                return (
                  <g key={hs.label}>
                    <Hung
                      instanceId={`rev-hung-${idx}`}
                      x={cx}
                      y={580}
                      scale={0.95}
                      view="three_quarter_right"
                      outfit={hs.outfit}
                      gesture="idle"
                    />
                    <text
                      x={cx}
                      y={830}
                      textAnchor="middle"
                      fill="#1E1A18"
                      fontFamily={VIETNAMESE_FONT_FAMILY}
                      fontSize={22}
                      fontWeight={800}
                    >
                      {hs.label}
                    </text>
                  </g>
                );
              })}

              {lucStates.map((ls, idx) => {
                const cx = 200 + idx * 340;
                return (
                  <g key={ls.label}>
                    <Luc
                      instanceId={`rev-luc-${idx}`}
                      x={cx}
                      y={1280}
                      scale={0.95}
                      view="front"
                      outfit={buildLucEp03Outfit(ls.state, ls.poof)}
                      gesture="sit_low_stool"
                    />
                    {ls.state === 'off' && (
                      <LucDrapedShirt x={cx} y={1360} scale={1.1} />
                    )}
                    <text
                      x={cx}
                      y={1520}
                      textAnchor="middle"
                      fill="#1E1A18"
                      fontFamily={VIETNAMESE_FONT_FAMILY}
                      fontSize={22}
                      fontWeight={800}
                    >
                      {ls.label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* SEGMENT 4 (12–15s): CayFx on hung & tuan + ThoughtBubble + 1s FlashbackFilter */}
        {isSeg4 && (() => {
          const isFlashback = frame >= 420;
          const cayHung = computeCayFxState(frame, 360, 50, 30, 'default');
          const cayTuan = computeCayFxState(frame, 360, 50, 30, 'tuan');

          if (isFlashback) {
            return (
              <FlashbackFilter timeSec={timeSec}>
                <rect x={0} y={96} width={WIDTH} height={HEIGHT - 96} fill="#DCE7F0" />
                <Hung
                  instanceId="rev-hung-flashback"
                  x={540}
                  y={1260}
                  scale={2.4}
                  view="three_quarter_right"
                  outfit="default"
                  emotion="smug"
                  gesture="idle"
                />
                <text
                  x={540}
                  y={1760}
                  textAnchor="middle"
                  fill="#FFD600"
                  stroke="#1E1A18"
                  strokeWidth={6}
                  paintOrder="stroke"
                  fontFamily={VIETNAMESE_FONT_FAMILY}
                  fontSize={32}
                  fontWeight={900}
                >
                  FlashbackFilter (1s sample)
                </text>
              </FlashbackFilter>
            );
          }

          return (
            <g>
              {/* Left: Hùng with CayFx (default) + ThoughtBubble */}
              <Hung
                instanceId="rev-hung-cay"
                x={300}
                y={760}
                scale={1.15}
                view="three_quarter_right"
                outfit={buildHungEp03Outfit({
                  maskPosition: 'chin',
                  glassesPosition: 'low',
                  soot: 0,
                  hairFrazzled: 0,
                  faceFlush: cayHung.faceFlush,
                  faceFlushColor: cayHung.faceFlushColor,
                })}
                emotion={cayHung.useCayEmotion ? 'cay' : 'angry'}
                gesture="idle"
              />
              <CayFx
                anchor={{ x: 300, y: 540, headRadius: 52 * 1.15 }}
                hasCap
                startFrame={360}
                durationFrames={50}
                variant="default"
                frame={frame}
              />
              <ThoughtBubble
                anchor={{ x: 300, y: 540 }}
                side="screen-right"
                text="Cay thế nhỉ…"
                startFrame={360}
                durationFrames={60}
                frame={frame}
              />

              {/* Right: Tuấn with CayFx (variant='tuan' + red-hot DevilFacePrint, scarf tails thrown back) */}
              <Tuan
                instanceId="rev-tuan-cay"
                x={760}
                y={1360}
                scale={1.15}
                view="three_quarter_left"
                outfit={{
                  scarf: null,
                  faceFlush: cayTuan.faceFlush,
                  faceFlushColor: cayTuan.faceFlushColor,
                }}
                tshirtPrint={{
                  component: (
                    <DevilFacePrint
                      hot={cayTuan.hotDevilPrint}
                      timeSec={timeSec}
                    />
                  ),
                  wear: 0.25,
                  scale: 0.95,
                  offsetY: -6,
                }}
                emotion={cayTuan.useCayEmotion ? 'cay' : 'angry'}
                gesture="idle"
                customSlots={{
                  behindBody: (
                    <g data-prop="tuan_scarf_behind_shoulders">
                      <path
                        d="M -26 -270 Q -40 -230, -34 -188 L -18 -190 Q -22 -228, -12 -268 Z"
                        fill="#B5332E"
                        stroke="#1E1A18"
                        strokeWidth={3.5}
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 16 -270 Q 34 -226, 30 -184 L 46 -186 Q 48 -230, 30 -268 Z"
                        fill="#1E1A18"
                        stroke="#1E1A18"
                        strokeWidth={3.5}
                        strokeLinejoin="round"
                      />
                    </g>
                  ),
                  torsoFront: (
                    <path
                      d="M -22 -2 Q 0 10, 22 -2 Q 0 2, -22 -2 Z"
                      fill="#B5332E"
                      stroke="#1E1A18"
                      strokeWidth={3}
                    />
                  ),
                }}
              />
              <CayFx
                anchor={{ x: 760, y: 1140, headRadius: 52 * 1.15 }}
                startFrame={360}
                durationFrames={50}
                variant="tuan"
                frame={frame}
              />
            </g>
          );
        })()}
      </svg>
    </AbsoluteFill>
  );
};
