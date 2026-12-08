import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { STALL_STYLE } from '../sets/tra_da_stall/anchors';
import { TeaGlass } from '../sets/tra_da_stall/TeaGlass';
import { FONT_DISPLAY, FONT_UI } from './fonts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export interface BranchLogoProps {
  /** Center X of the logo assembly. */
  x?: number;
  /** Center Y of the logo assembly. */
  y?: number;
  /** Overall scale (1.0 fits cleanly on 1920x1080 TitleCard/EndCard). */
  scale?: number;
  /** Pop-in progress 0..1 for "TIN NÓNG NHƯ TRÀ…" (default 1 = fully visible). */
  mainProgress?: number;
  /** Drop-in progress 0..1 for "ĐÁ" (default 1 = fully visible). */
  iceProgress?: number;
  /** Hot steam opacity 0..1 rising from the iced-tea glass (default 0). */
  steamOpacity?: number;
  /** Falling ice cube drop progress 0..1 into the glass (undefined = not dropping). */
  cubeDropProgress?: number;
  /** Time in seconds for subtle flame flicker / steam rise. */
  timeSec?: number;
}

/**
 * Branch logo: "TIN NÓNG NHƯ TRÀ… ĐÁ" with enlarged grooved iced-tea glass on the left.
 */
export const BranchLogo: React.FC<BranchLogoProps> = ({
  x = 960,
  y = 480,
  scale = 1,
  mainProgress = 1,
  iceProgress = 1,
  steamOpacity = 0,
  cubeDropProgress,
  timeSec = 0,
}) => {
  const gradId = React.useId();
  const stroke = STALL_STYLE.strokeColor;
  const mainScale = mainProgress >= 1 ? 1 : mainProgress <= 0 ? 0 : easeOutBack(clamp01(mainProgress));
  const iceYOffset = iceProgress >= 1 ? 0 : (1 - clamp01(iceProgress)) * -140;
  const iceOpacity = clamp01(iceProgress * 2.2);
  const flameBob = Math.sin(timeSec * 12) * 3;

  return (
    <g
      data-component="ban_tin_branch_logo"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E4572E" />
          <stop offset="100%" stopColor="#FFB627" />
        </linearGradient>
      </defs>

      {/* Enlarged grooved iced-tea glass on the left (reusing set's TeaGlass) */}
      <g transform="translate(-390, 96)">
        {/* Optional hot steam wisps before ice drops */}
        {steamOpacity > 0.01 && (
          <g opacity={steamOpacity} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round">
            {[-26, 0, 26].map((sx, idx) => {
              const drift = Math.sin(timeSec * 6 + idx * 1.6) * 8;
              return (
                <path
                  key={idx}
                  d={`M ${sx} -160 Q ${sx + drift} -205, ${sx - drift * 0.6} -250`}
                  opacity={0.75}
                />
              );
            })}
          </g>
        )}

        {/* Optional falling ice cube dropping into the glass */}
        {cubeDropProgress !== undefined && cubeDropProgress > 0 && cubeDropProgress < 1 && (
          <g
            transform={`translate(${(1 - cubeDropProgress) * 14}, ${-330 + cubeDropProgress * 210}) rotate(${cubeDropProgress * 125})`}
          >
            <rect
              x={-18}
              y={-18}
              width={36}
              height={36}
              rx={7}
              fill="#EAF6FB"
              stroke="#7FC8F8"
              strokeWidth={4}
            />
          </g>
        )}

        <TeaGlass x={0} y={0} scale={3.1} fill={0.82} />
      </g>

      {/* 2-line logo typography */}
      <g transform={`translate(70, 0) scale(${mainScale})`}>
        {/* Line 1: "TIN NÓNG" gradient #E4572E -> #FFB627, black outline ~7% of 136px (~10px) */}
        <text
          x={0}
          y={-18}
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize={138}
          fontWeight={800}
          fill={`url(#${gradId})`}
          stroke={stroke}
          strokeWidth={18}
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          TIN NÓNG
        </text>

        {/* 3 small flame tongues above the "N" and the "G" */}
        {[
          { fx: -158, fy: -124, s: 0.95 },
          { fx: 256, fy: -126, s: 1.05 },
          { fx: 288, fy: -112, s: 0.78 },
        ].map((fl, idx) => (
          <path
            key={idx}
            d="M 0 0 C -14 -8, -12 -28, 2 -42 C 2 -26, 16 -24, 14 -6 C 12 2, 4 4, 0 0 Z"
            transform={`translate(${fl.fx}, ${fl.fy + flameBob * (idx % 2 === 0 ? 1 : -1)}) scale(${fl.s})`}
            fill="#FFB627"
            stroke={stroke}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        ))}

        {/* Line 2 part A: "NHƯ TRÀ…" tea brown #8B5A2B */}
        <text
          x={-110}
          y={104}
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize={106}
          fontWeight={800}
          fill="#8B5A2B"
          stroke={stroke}
          strokeWidth={15}
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          NHƯ TRÀ…
        </text>

        {/* Line 2 part B: "ĐÁ" ice blue #7FC8F8 + thick white outline + frost + 2 ice cubes */}
        <g transform={`translate(226, ${104 + iceYOffset})`} opacity={iceOpacity}>
          {/* Outer black outline */}
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontSize={114}
            fontWeight={800}
            fill="none"
            stroke={stroke}
            strokeWidth={24}
            strokeLinejoin="round"
          >
            ĐÁ
          </text>
          {/* Thick white frost outline + ice blue fill */}
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={FONT_DISPLAY}
            fontSize={114}
            fontWeight={800}
            fill="#7FC8F8"
            stroke="#FFFFFF"
            strokeWidth={11}
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            ĐÁ
          </text>
          {/* Frost highlight layer #EAF6FB on top edge */}
          <path
            d="M -62 -66 Q -28 -78, 8 -68 Q 38 -78, 66 -66"
            fill="none"
            stroke="#EAF6FB"
            strokeWidth={7}
            strokeLinecap="round"
          />
          {/* 2 small ice cubes stuck at base of the letters */}
          <rect
            x={-68}
            y={-8}
            width={28}
            height={28}
            rx={6}
            transform="rotate(-14 -54 6)"
            fill="#EAF6FB"
            stroke={stroke}
            strokeWidth={3.5}
          />
          <rect
            x={48}
            y={-6}
            width={24}
            height={24}
            rx={5}
            transform="rotate(18 60 6)"
            fill="#EAF6FB"
            stroke={stroke}
            strokeWidth={3.5}
          />
        </g>
      </g>
    </g>
  );
};

export interface TitleCardProps {
  /** Elapsed time inside the 3.0 s title card (seconds). */
  elapsedSec: number;
  /** Issue number (e.g. 1 -> "SỐ 1"). */
  issueNumber: number;
  /** Week label (e.g. "TUẦN 01–07/12/2026"). */
  weekLabel: string;
}

/**
 * 3.0 s TitleCard (S04):
 * - Wall-yellow #E9C46A with faint awning-stripe pattern.
 * - Glass steams (0..0.55s) -> ice cube drops in (0.45..0.85s) -> "TIN NÓNG NHƯ TRÀ…" pops in (0.85..1.25s) -> "ĐÁ" drops in half a beat later (1.25..1.65s).
 */
export const TitleCard: React.FC<TitleCardProps> = ({
  elapsedSec,
  issueNumber,
  weekLabel,
}) => {
  const steamOp = elapsedSec < 0.75 ? Math.min(1, elapsedSec / 0.25) : Math.max(0, 1 - (elapsedSec - 0.75) / 0.3);
  const cubeDrop = elapsedSec >= 0.4 && elapsedSec <= 0.85 ? (elapsedSec - 0.4) / 0.45 : undefined;
  const mainP = clamp01((elapsedSec - 0.8) / 0.42);
  const iceP = clamp01((elapsedSec - 1.28) / 0.35);
  const subOp = clamp01((elapsedSec - 1.55) / 0.35);

  return (
    <svg
      viewBox="0 0 1920 1080"
      width="100%"
      height="100%"
      style={{ display: 'block', backgroundColor: '#E9C46A' }}
      data-card="ban_tin_title"
    >
      {/* Faded wall yellow + faint awning-stripe pattern */}
      <rect x={0} y={0} width={1920} height={1080} fill="#E9C46A" />
      <g opacity={0.11}>
        {Array.from({ length: 16 }, (_, i) => (
          <rect
            key={i}
            x={i * 120}
            y={0}
            width={60}
            height={1080}
            fill={i % 2 === 0 ? '#2F80C9' : '#FFFFFF'}
          />
        ))}
      </g>

      <BranchLogo
        x={960}
        y={470}
        scale={1.08}
        mainProgress={mainP}
        iceProgress={iceP}
        steamOpacity={steamOp}
        cubeDropProgress={cubeDrop}
        timeSec={elapsedSec}
      />

      {/* Small line below: "SỐ 1 · TUẦN 01–07/12/2026" */}
      <text
        x={960}
        y={748}
        textAnchor="middle"
        fill="#3A3A3A"
        fontFamily={FONT_UI}
        fontSize={38}
        fontWeight={700}
        letterSpacing="0.04em"
        opacity={subOp}
      >
        {`SỐ ${issueNumber} · ${weekLabel}`}
      </text>
    </svg>
  );
};

export interface EndCardProps {
  /** Data cutoff date string (e.g. "07/12/2026"). */
  dataDate: string;
}

/**
 * 2.0 s EndCard (S61): same branch logo + "Hẹn tuần sau" + date & fan disclaimer (#5A5A5A, 26px).
 */
export const EndCard: React.FC<EndCardProps> = ({ dataDate }) => {
  return (
    <svg
      viewBox="0 0 1920 1080"
      width="100%"
      height="100%"
      style={{ display: 'block', backgroundColor: '#E9C46A' }}
      data-card="ban_tin_end"
    >
      <rect x={0} y={0} width={1920} height={1080} fill="#E9C46A" />
      <g opacity={0.09}>
        {Array.from({ length: 16 }, (_, i) => (
          <rect
            key={i}
            x={i * 120}
            y={0}
            width={60}
            height={1080}
            fill={i % 2 === 0 ? '#2F80C9' : '#FFFFFF'}
          />
        ))}
      </g>

      <BranchLogo x={960} y={395} scale={0.86} />

      <text
        x={960}
        y={650}
        textAnchor="middle"
        fill="#1C1C1C"
        fontFamily={FONT_DISPLAY}
        fontSize={58}
        fontWeight={800}
      >
        Hẹn tuần sau
      </text>

      <text
        x={960}
        y={790}
        textAnchor="middle"
        fill="#5A5A5A"
        fontFamily={FONT_UI}
        fontSize={26}
        fontWeight={700}
      >
        {`Số liệu tính đến ngày ${dataDate}.`}
      </text>
      <text
        x={960}
        y={832}
        textAnchor="middle"
        fill="#5A5A5A"
        fontFamily={FONT_UI}
        fontSize={26}
        fontWeight={700}
      >
        Kênh giải trí do fan làm, không liên kết với CLB hay giải đấu nào.
      </text>
    </svg>
  );
};

/**
 * Small looping TV-screen version of the branch logo (4 s loop) with faint CRT horizontal scanlines.
 * Fits inside `SmallTv`'s `100x68` screen viewport.
 */
export const TvLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loopSec = 4;
  const t = ((frame / fps) % loopSec + loopSec) % loopSec;
  const pulse = 1 + Math.sin((t / loopSec) * Math.PI * 2) * 0.04;

  return (
    <g data-screen="ban_tin_tv_loop">
      <rect x={0} y={0} width={100} height={68} fill="#E9C46A" />
      <g transform={`translate(50, 34) scale(${0.072 * pulse}) translate(-960, -480)`}>
        <BranchLogo x={960} y={480} scale={1} timeSec={t} />
      </g>
      {/* Faint horizontal CRT scanlines */}
      <g opacity={0.18} pointerEvents="none">
        {Array.from({ length: 17 }, (_, i) => (
          <line key={i} x1={0} y1={i * 4 + 1} x2={100} y2={i * 4 + 1} stroke="#0B1220" strokeWidth={1.2} />
        ))}
      </g>
    </g>
  );
};
