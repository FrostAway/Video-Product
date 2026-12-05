import React from 'react';
import type { CharacterView } from '@pinla/character-kit/types';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Khai, Luc, Minh, OngSau } from '../../characters';
import { HEIGHT, WIDTH } from '../../series.config';
import { resolveCharacterMood } from '../../shared/shots/expressionMap';
import { LucEp02Overlay } from './LucEp02Overlay';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { MagpiePrint } from './prints/MagpiePrint';
import { XuNgheBackPrint } from './prints/XuNgheBackPrint';
import { BambooCane } from './props/BambooCane';
import { LeatherBriefcase } from '../../shared/props/LeatherBriefcase';
import { LUC_EP02_OUTFIT } from './staging';

export const EP02_CHARACTER_SHEET_FRAMES = 300; // 10s @ 30fps

const TURNAROUND_VIEWS: ReadonlyArray<{
  view: CharacterView;
  label: string;
  charRightNote: string;
}> = [
  { view: 'front', label: 'front', charRightNote: 'CHAR-R: L' },
  {
    view: 'three_quarter_left',
    label: '3/4 left',
    charRightNote: 'CHAR-R: L (far)',
  },
  {
    view: 'three_quarter_right',
    label: '3/4 right',
    charRightNote: 'CHAR-R: L (near)',
  },
  { view: 'side_right', label: 'side_right', charRightNote: 'CHAR-R: near' },
  { view: 'back', label: 'back', charRightNote: 'CHAR-R: R' },
];

const COL_X = [132, 336, 540, 744, 948] as const;

const ROW_CONFIG = [
  { id: 'minh', title: 'MINH (Liverpool fan)', y: 378, scale: 0.56 },
  { id: 'khai', title: 'KHẢI (Man City fan)', y: 808, scale: 0.56 },
  { id: 'ong_sau', title: 'ÔNG SÁU (SLNA fan)', y: 1238, scale: 0.58 },
  { id: 'luc_ep02', title: 'LỰC — EP02 OUTFIT (Newcastle outer)', y: 1668, scale: 0.58 },
] as const;

const EXPRESSION_ROWS: ReadonlyArray<{
  characterId: 'minh' | 'khai' | 'ong_sau';
  title: string;
  rowY: number;
  expressions: readonly string[];
}> = [
  {
    characterId: 'minh',
    title: 'MINH — Expressions',
    rowY: 470,
    expressions: ['proud_chanting', 'amused', 'curious', 'neutral'],
  },
  {
    characterId: 'khai',
    title: 'KHẢI — Expressions (jewelryGlint 0→1→0 / 8f)',
    rowY: 1030,
    expressions: ['businesslike_approving', 'smug_neutral', 'amused'],
  },
  {
    characterId: 'ong_sau',
    title: 'ÔNG SÁU — Expressions',
    rowY: 1590,
    expressions: ['grumpy', 'listening', 'disapproving', 'neutral'],
  },
];

/**
 * Episode 2 Character Sheet (`Quan-Tra-Da/ep02-tien-bo/ep02-character-sheet`, 1080x1920 @ 30fps, 10s).
 * - 0..5s (frames 0..149): 4 rows (minh, khai, ong_sau, luc-ep02) x 5 standing turnaround views
 *   with CHAR-RIGHT screen-side labels.
 * - 5..10s (frames 150..299): head close-ups of each new character's expression set.
 */
export const Ep02CharacterSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const showExpressions = frame >= 150;

  // Khải's jewelryGlint triangle wave 0 -> 1 -> 0 over 8 frames (repeating every 24 frames)
  const localExprFrame = Math.max(0, frame - 150);
  const glintCycle = localExprFrame % 24;
  const jewelryGlint =
    glintCycle <= 4
      ? glintCycle / 4
      : glintCycle <= 8
        ? (8 - glintCycle) / 4
        : 0;

  return (
    <AbsoluteFill>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{
          display: 'block',
          backgroundColor: '#F4F1EA',
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        {/* Header bar */}
        <rect x={0} y={0} width={WIDTH} height={96} fill="#1E1A18" />
        <text
          x={44}
          y={50}
          fill="#F7E9C8"
          fontSize={30}
          fontWeight={800}
          letterSpacing={0.6}
        >
          QUÁN TRÀ ĐÁ — EP02 CHARACTER SHEET
        </text>
        <text x={44} y={78} fill="#B8B2A6" fontSize={18} fontWeight={500}>
          {showExpressions
            ? 'PAGE 2 / 2 (5–10s): New Cast Expression Close-Ups'
            : 'PAGE 1 / 2 (0–5s): Standing Turnarounds — CHAR-RIGHT side verified per view'}
        </text>

        {!showExpressions ? (
          /* ================= PAGE 1: 4 x 5 STANDING TURNAROUNDS ================= */
          <g data-sheet-page="turnarounds">
            {ROW_CONFIG.map((row) => (
              <g key={row.id}>
                {/* Row band header */}
                <rect
                  x={28}
                  y={row.y - 256}
                  width={WIDTH - 56}
                  height={34}
                  rx={6}
                  fill="#E5DEC9"
                />
                <text
                  x={44}
                  y={row.y - 233}
                  fill="#1E1A18"
                  fontSize={20}
                  fontWeight={800}
                >
                  {row.title}
                </text>

                {/* Floor guide */}
                <line
                  x1={44}
                  y1={row.y + 108}
                  x2={WIDTH - 44}
                  y2={row.y + 108}
                  stroke="#C9C1B0"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                />

                {TURNAROUND_VIEWS.map((v, colIdx) => {
                  const cx = COL_X[colIdx];
                  return (
                    <g key={`${row.id}-${v.view}`}>
                      {row.id === 'minh' && (
                        <Minh
                          instanceId={`sheet-minh-${v.view}`}
                          x={cx}
                          y={row.y}
                          scale={row.scale}
                          view={v.view}
                          gesture="idle"
                          emotion="neutral"
                          freezePose
                          tshirtPrint={{
                            component: <LongNeckBirdPrint />,
                            scale: 1,
                            wear: 0.2,
                          }}
                        />
                      )}
                      {row.id === 'khai' && (
                        <Khai
                          instanceId={`sheet-khai-${v.view}`}
                          x={cx}
                          y={row.y}
                          scale={row.scale}
                          view={v.view}
                          gesture="idle"
                          emotion="smug"
                          freezePose
                          leftHandGripMode={
                            v.view === 'three_quarter_left'
                              ? 'grip_back'
                              : 'grip_palm_open'
                          }
                          customSlots={{
                            leftHand: <LeatherBriefcase scale={0.95} />,
                          }}
                        />
                      )}
                      {row.id === 'ong_sau' && (
                        <OngSau
                          instanceId={`sheet-ongsau-${v.view}`}
                          x={cx}
                          y={row.y}
                          scale={row.scale}
                          view={v.view}
                          gesture="idle"
                          emotion="cold_pro"
                          freezePose
                          tshirtBackPrint={{
                            component: <XuNgheBackPrint />,
                            scale: 1,
                            wear: 0.35,
                          }}
                          customSlots={{
                            leftHand: <BambooCane scale={0.92} />,
                          }}
                        />
                      )}
                      {row.id === 'luc_ep02' && (
                        <>
                          <Luc
                            instanceId={`sheet-luc-${v.view}`}
                            outfit={LUC_EP02_OUTFIT}
                            x={cx}
                            y={row.y}
                            scale={row.scale}
                            view={v.view}
                            gesture="idle"
                            emotion="sleepy_heavy"
                            freezePose
                            tshirtPrint={{
                              component: <MagpiePrint />,
                              scale: 1,
                              wear: 0.1,
                            }}
                          />
                          <LucEp02Overlay
                            instanceId={`sheet-luc-${v.view}`}
                            x={cx}
                            y={row.y}
                            scale={row.scale}
                            view={v.view}
                            gesture="idle"
                          />
                        </>
                      )}

                      {/* View label + CHAR-RIGHT side note */}
                      <text
                        x={cx}
                        y={row.y + 132}
                        textAnchor="middle"
                        fill="#1E1A18"
                        fontSize={16}
                        fontWeight={700}
                      >
                        {v.label}
                      </text>
                      <text
                        x={cx}
                        y={row.y + 152}
                        textAnchor="middle"
                        fill="#6B5E4F"
                        fontSize={14}
                        fontWeight={600}
                      >
                        {v.charRightNote}
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        ) : (
          /* ================= PAGE 2: EXPRESSION HEAD CLOSE-UPS ================= */
          <g data-sheet-page="expressions">
            {EXPRESSION_ROWS.map((row) => {
              const count = row.expressions.length;
              const cardW = 224;
              const cardH = 340;
              const gap = 24;
              const totalW = count * cardW + (count - 1) * gap;
              const startX = (WIDTH - totalW) * 0.5;

              return (
                <g key={row.characterId}>
                  <rect
                    x={36}
                    y={row.rowY - 295}
                    width={WIDTH - 72}
                    height={40}
                    rx={8}
                    fill="#E5DEC9"
                  />
                  <text
                    x={54}
                    y={row.rowY - 268}
                    fill="#1E1A18"
                    fontSize={22}
                    fontWeight={800}
                  >
                    {row.title}
                  </text>

                  {row.expressions.map((exprId, idx) => {
                    const cardX = startX + idx * (cardW + gap);
                    const cardY = row.rowY - 235;
                    const cx = cardX + cardW * 0.5;
                    const clipId = `expr-clip-${row.characterId}-${exprId}`;
                    const mapped = resolveCharacterMood(
                      row.characterId,
                      exprId
                    );

                    return (
                      <g key={`${row.characterId}-${exprId}`}>
                        <defs>
                          <clipPath id={clipId}>
                            <rect
                              x={cardX}
                              y={cardY}
                              width={cardW}
                              height={cardH - 54}
                              rx={14}
                            />
                          </clipPath>
                        </defs>

                        {/* Card frame */}
                        <rect
                          x={cardX}
                          y={cardY}
                          width={cardW}
                          height={cardH}
                          rx={14}
                          fill="#FFFFFF"
                          stroke="#1E1A18"
                          strokeWidth={3}
                        />

                        {/* Clipped head close-up */}
                        <g clipPath={`url(#${clipId})`}>
                          {row.characterId === 'minh' && (
                            <Minh
                              instanceId={`expr-minh-${exprId}`}
                              x={cx}
                              y={cardY + 415}
                              scale={1.42}
                              view="front"
                              gesture="idle"
                              emotion={mapped.emotion}
                              eyeLookX={mapped.eyeLookX}
                              eyeLookY={mapped.eyeLookY}
                              blinkOverride={mapped.blinkOverride}
                              mouthOverride={mapped.mouthOverride}
                              blushIntensity={mapped.blushIntensity ?? 0}
                              freezePose
                            />
                          )}
                          {row.characterId === 'khai' && (
                            <Khai
                              instanceId={`expr-khai-${exprId}`}
                              x={cx}
                              y={cardY + 410}
                              scale={1.42}
                              view="front"
                              gesture="idle"
                              emotion={mapped.emotion}
                              eyeLookX={mapped.eyeLookX}
                              eyeLookY={mapped.eyeLookY}
                              blinkOverride={mapped.blinkOverride}
                              secondary={
                                exprId === 'businesslike_approving'
                                  ? { jewelryGlint }
                                  : undefined
                              }
                              freezePose
                            />
                          )}
                          {row.characterId === 'ong_sau' && (
                            <OngSau
                              instanceId={`expr-ongsau-${exprId}`}
                              x={cx}
                              y={cardY + 395}
                              scale={1.45}
                              view="front"
                              gesture="idle"
                              emotion={mapped.emotion}
                              eyeLookX={mapped.eyeLookX}
                              eyeLookY={mapped.eyeLookY}
                              blinkOverride={mapped.blinkOverride}
                              freezePose
                            />
                          )}
                        </g>

                        {/* Label strip */}
                        <line
                          x1={cardX}
                          y1={cardY + cardH - 54}
                          x2={cardX + cardW}
                          y2={cardY + cardH - 54}
                          stroke="#D6CFC0"
                          strokeWidth={2}
                        />
                        <text
                          x={cx}
                          y={cardY + cardH - 22}
                          textAnchor="middle"
                          fill="#1E1A18"
                          fontSize={16}
                          fontWeight={800}
                        >
                          {exprId}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
