import React from 'react';
import { STALL_STYLE } from '../sets/tra_da_stall/anchors';
import { FONT_DISPLAY, FONT_UI } from './fonts';
import { TeamColorBar } from './teamColors';

export type NewsPanelMode = 'full' | 'compact' | 'hidden';
export type NewsPanelTheme = 'default' | 'breaking' | 'europe';

export interface ScoreRowData {
  home: string;
  homeScore: number;
  away: string;
  awayScore: number;
  sub?: string;
  tag?: string;
}

export interface StandingsRowData {
  rank: number | 'ellipsis';
  team?: string;
  played?: number;
  points?: number;
  highlightRed?: boolean;
  /** Absolute time in seconds when this row slides in (optional). */
  appearAtSec?: number;
}

export interface FixtureRowData {
  dateLabel: string;
  home: string;
  away: string;
  tag?: { text: string; variant: 'ucl' | 'relegation' };
  /** Absolute time in seconds when this row slides in (optional). */
  appearAtSec?: number;
  /** Blink a red outline at 2 Hz. */
  blinkRed?: boolean;
}

export type NewsPanelContent =
  | {
      kind: 'singleScore';
      header?: string;
      row: ScoreRowData;
      ballsIntoNet?: number;
    }
  | {
      kind: 'doubleScore';
      header?: string;
      rows: readonly [ScoreRowData, ScoreRowData];
      sub?: string;
    }
  | {
      kind: 'alertLine';
      header?: string;
      lines: readonly [string] | readonly [string, string];
    }
  | {
      kind: 'bigText';
      header?: string;
      text: string;
    }
  | {
      kind: 'standings';
      header?: string;
      rows: readonly StandingsRowData[];
    }
  | {
      kind: 'fixtures';
      header?: string;
      rows: readonly FixtureRowData[];
      scale?: number;
    };

export interface NewsPanelProps {
  /** Current mode: `full` (x 60–97%, y 8–70%), `compact` (x 74–97%, y 5–38%, scaled 0.62), `hidden` (slides off SCREEN-RIGHT). */
  mode: NewsPanelMode;
  /** Previous mode for 0.3 s smooth transition. */
  prevMode?: NewsPanelMode;
  /** Time (s) when mode changed. */
  modeChangeSec?: number;
  /** Current content to display. */
  content: NewsPanelContent | null;
  /** Previous content for flip animation (old slides up + fades, new slides up from below). */
  prevContent?: NewsPanelContent | null;
  /** Time (s) when content changed. */
  contentChangeSec?: number;
  /** Use 0.12 s fast flip instead of 0.25 s. */
  fastFlip?: boolean;
  /** Visual theme: `'default'`, `'breaking'`, or `'europe'`. */
  theme?: NewsPanelTheme;
  /** Optional bottom ticker band ("TIN NHANH" + scrolling white text). */
  tickerText?: string | null;
  /** Optional open-from-tablet light streak transition. */
  fromTablet?: { x: number; y: number; openAtSec: number };
  /** Current playback time in seconds. */
  timeSec: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const LOGICAL_W = 820;
const LOGICAL_H = 680;
const FULL_RECT = { x: 38, y: 65, w: 730, h: 605 }; // x 2–40%, y 6–62% (~1% gap to TV at 41%)
const COMPACT_RECT = { x: 38, y: 32, w: 346, h: 227 }; // x 2–20%, y 3–24%
const HIDDEN_RECT = { x: -780, y: 65, w: 730, h: 605 }; // slides fully out past SCREEN-LEFT

function rectForMode(mode: NewsPanelMode) {
  if (mode === 'compact') return COMPACT_RECT;
  if (mode === 'hidden') return HIDDEN_RECT;
  return FULL_RECT;
}

/**
 * Fits a team name inside `maxWidth` (keeping >= 12px padding from the team color bar and score).
 * Auto-shrinks font size down to 70% before wrapping to 2 lines.
 */
function layoutTeamName(name: string, maxWidth = 236): { lines: string[]; fontSize: number } {
  const upper = name.trim().toUpperCase();
  const baseSingle = 44;
  const minSingle = Math.round(baseSingle * 0.7); // 31px (70%)
  const charW = 0.58;

  const neededSingle = upper.length * baseSingle * charW;
  if (neededSingle <= maxWidth) {
    return { lines: [upper], fontSize: baseSingle };
  }
  const shrunk = Math.floor(maxWidth / Math.max(1, upper.length * charW));
  if (shrunk >= minSingle || !upper.includes(' ')) {
    return { lines: [upper], fontSize: Math.max(24, shrunk) };
  }

  // Wrap to 2 lines and auto-shrink if needed
  const parts = upper.split(' ');
  const mid = Math.ceil(parts.length / 2);
  const lines = [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  const longest = Math.max(lines[0].length, lines[1].length);
  const baseWrap = 38;
  const fittedWrap = Math.min(baseWrap, Math.floor(maxWidth / Math.max(1, longest * charW)));
  return { lines, fontSize: Math.max(24, fittedWrap) };
}

/** Reusable single-score row in logical panel coordinates (width = 820). */
const SingleScoreBlock: React.FC<{
  row: ScoreRowData;
  centerY: number;
  scale?: number;
  textColor: string;
  subColor: string;
}> = ({ row, centerY, scale = 1, textColor, subColor }) => {
  // Home bar: x -374..-356 (+12px padding -> -344); score digits reach ~ -100 -> center -222, maxWidth 236
  const homeLayout = layoutTeamName(row.home, 236);
  const awayLayout = layoutTeamName(row.away, 236);

  return (
    <g transform={`translate(410, ${centerY}) scale(${scale})`}>
      {/* Optional left tag ("GIỮA TUẦN" / "CUỐI TUẦN") */}
      {row.tag && (
        <g transform="translate(-366, -104)">
          <rect x={0} y={0} width={164} height={36} rx={8} fill="#1F2A44" />
          <text
            x={82}
            y={25}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT_UI}
            fontSize={22}
            fontWeight={700}
          >
            {row.tag}
          </text>
        </g>
      )}

      {/* Home color bar (left) */}
      <TeamColorBar team={row.home} x={-374} y={-52} width={18} height={104} />
      {/* Home team name (never overlaps bar; >= 12px padding) */}
      {homeLayout.lines.map((line, idx) => (
        <text
          key={idx}
          x={-222}
          y={homeLayout.lines.length === 1 ? 14 : idx === 0 ? -8 : 38}
          textAnchor="middle"
          fill={textColor}
          fontFamily={FONT_DISPLAY}
          fontSize={homeLayout.fontSize}
          fontWeight={800}
        >
          {line}
        </text>
      ))}

      {/* Big score (centered, slightly larger) */}
      <text
        x={-54}
        y={38}
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONT_DISPLAY}
        fontSize={126}
        fontWeight={800}
      >
        {row.homeScore}
      </text>
      <text
        x={0}
        y={32}
        textAnchor="middle"
        fill="#9A9A9A"
        fontFamily={FONT_DISPLAY}
        fontSize={98}
        fontWeight={800}
      >
        –
      </text>
      <text
        x={54}
        y={38}
        textAnchor="middle"
        fill={textColor}
        fontFamily={FONT_DISPLAY}
        fontSize={126}
        fontWeight={800}
      >
        {row.awayScore}
      </text>

      {/* Away team name */}
      {awayLayout.lines.map((line, idx) => (
        <text
          key={idx}
          x={222}
          y={awayLayout.lines.length === 1 ? 14 : idx === 0 ? -8 : 38}
          textAnchor="middle"
          fill={textColor}
          fontFamily={FONT_DISPLAY}
          fontSize={awayLayout.fontSize}
          fontWeight={800}
        >
          {line}
        </text>
      ))}
      {/* Away color bar (right) */}
      <TeamColorBar team={row.away} x={356} y={-52} width={18} height={104} />

      {/* Optional sub line (Be Vietnam Pro 32px) */}
      {row.sub && (
        <text
          x={0}
          y={104}
          textAnchor="middle"
          fill={subColor}
          fontFamily={FONT_UI}
          fontSize={32}
          fontWeight={700}
        >
          {row.sub}
        </text>
      )}
    </g>
  );
};

/** N small white/black soccer balls (Ø46px) bouncing one by one (0.25 s apart) into a white net. */
export const BallsIntoNetOverlay: React.FC<{
  count: number;
  elapsedSec: number;
  centerX?: number;
  netY?: number;
}> = ({ count, elapsedSec, centerX = 410, netY = 510 }) => {
  const netW = 280;
  const netH = 84;
  return (
    <g data-overlay="balls_into_net">
      {/* Thin white goal net under score */}
      <rect
        x={centerX - netW / 2}
        y={netY - netH / 2}
        width={netW}
        height={netH}
        rx={8}
        fill="rgba(255,255,255,0.22)"
        stroke="#FFFFFF"
        strokeWidth={4}
      />
      <g stroke="#FFFFFF" strokeWidth={1.8} opacity={0.75}>
        {[-100, -50, 0, 50, 100].map((dx) => (
          <line key={dx} x1={centerX + dx} y1={netY - netH / 2} x2={centerX + dx} y2={netY + netH / 2} />
        ))}
        {[-18, 12].map((dy) => (
          <line key={dy} x1={centerX - netW / 2} y1={netY + dy} x2={centerX + netW / 2} y2={netY + dy} />
        ))}
      </g>

      {/* Bouncing Ø46px balls (r=23), 0.25 s apart */}
      {Array.from({ length: count }, (_, idx) => {
        const delay = idx * 0.25;
        const p = clamp01((elapsedSec - delay) / 0.35);
        if (elapsedSec < delay) return null;
        const targetX = centerX + (idx - (count - 1) / 2) * 74;
        const bx = lerp(targetX - 180, targetX, easeOut(p));
        const bounce = Math.abs(Math.sin(p * Math.PI * 1.5)) * (1 - p * 0.7) * 70;
        const by = netY + 8 - bounce;
        return (
          <g key={idx} transform={`translate(${bx}, ${by}) rotate(${p * 360})`}>
            <circle r={23} fill="#FFFFFF" stroke="#1C1C1E" strokeWidth={3} />
            <polygon points="0,-9 8,-3 5,7 -5,7 -8,-3" fill="#1C1C1E" />
            <circle cx={0} cy={-18} r={4} fill="#1C1C1E" />
            <circle cx={16} cy={6} r={4} fill="#1C1C1E" />
            <circle cx={-16} cy={6} r={4} fill="#1C1C1E" />
          </g>
        );
      })}
    </g>
  );
};

/** Renders the inner body of a `NewsPanelContent` inside logical 710x670 panel space. */
const NewsPanelBody: React.FC<{
  content: NewsPanelContent;
  theme: NewsPanelTheme;
  elapsedSec: number;
  timeSec: number;
}> = ({ content, theme, elapsedSec, timeSec }) => {
  const isEurope = theme === 'europe';
  const textColor = isEurope ? '#FBF7EC' : '#1C1C1C';
  const subColor = isEurope ? '#E3D9B8' : '#3A3A3A';

  if (content.kind === 'singleScore') {
    return (
      <g>
        <SingleScoreBlock
          row={content.row}
          centerY={content.ballsIntoNet ? 290 : 345}
          textColor={textColor}
          subColor={subColor}
        />
        {content.ballsIntoNet && content.ballsIntoNet > 0 && (
          <BallsIntoNetOverlay count={content.ballsIntoNet} elapsedSec={elapsedSec} />
        )}
      </g>
    );
  }

  if (content.kind === 'doubleScore') {
    return (
      <g>
        <SingleScoreBlock
          row={content.rows[0]}
          centerY={236}
          scale={0.7}
          textColor={textColor}
          subColor={subColor}
        />
        <line
          x1={46}
          y1={362}
          x2={774}
          y2={362}
          stroke={isEurope ? '#3A4B70' : '#D9D2C0'}
          strokeWidth={3}
        />
        <SingleScoreBlock
          row={content.rows[1]}
          centerY={482}
          scale={0.7}
          textColor={textColor}
          subColor={subColor}
        />
        {content.sub && (
          <text
            x={410}
            y={618}
            textAnchor="middle"
            fill={isEurope ? '#E3B341' : '#3A3A3A'}
            fontFamily={FONT_UI}
            fontSize={30}
            fontWeight={700}
          >
            {content.sub}
          </text>
        )}
      </g>
    );
  }

  if (content.kind === 'alertLine') {
    return (
      <g transform="translate(46, 250)">
        <rect x={0} y={0} width={728} height={190} rx={18} fill="#D7263D" />
        {content.lines.map((line, idx) => (
          <text
            key={idx}
            x={364}
            y={content.lines.length === 1 ? 110 : idx === 0 ? 82 : 144}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT_DISPLAY}
            fontSize={44}
            fontWeight={800}
          >
            {line}
          </text>
        ))}
      </g>
    );
  }

  if (content.kind === 'bigText') {
    const shake = elapsedSec < 0.35 ? Math.sin(elapsedSec * 65) * 8 * (1 - elapsedSec / 0.35) : 0;
    return (
      <text
        x={410 + shake}
        y={390}
        textAnchor="middle"
        fill="#D7263D"
        fontFamily={FONT_DISPLAY}
        fontSize={104}
        fontWeight={800}
      >
        {content.text}
      </text>
    );
  }

  if (content.kind === 'standings') {
    return (
      <g transform="translate(32, 118)">
        {/* Column headers */}
        <g fill="#6E6A60" fontFamily={FONT_UI} fontSize={22} fontWeight={700}>
          <text x={38} y={24} textAnchor="middle">HẠNG</text>
          <text x={110} y={24}>ĐỘI</text>
          <text x={596} y={24} textAnchor="middle">TRẬN</text>
          <text x={698} y={24} textAnchor="middle">ĐIỂM</text>
        </g>
        {content.rows.map((r, idx) => {
          const triggerTime = r.appearAtSec ?? timeSec - elapsedSec + idx * 0.08;
          const p = clamp01((timeSec - triggerTime) / 0.22);
          const slideX = (1 - easeOut(p)) * 80;
          const ry = 42 + idx * 74;
          const isEven = idx % 2 === 1;
          if (r.rank === 'ellipsis') {
            return (
              <text
                key={idx}
                x={378}
                y={ry + 44}
                textAnchor="middle"
                fill="#9A9A9A"
                fontFamily={FONT_DISPLAY}
                fontSize={42}
                fontWeight={800}
                opacity={p}
              >
                …
              </text>
            );
          }
          const bg = r.highlightRed ? '#D7263D' : isEven ? '#F1EADB' : 'transparent';
          const fg = r.highlightRed ? '#FFFFFF' : '#1C1C1C';
          return (
            <g key={idx} transform={`translate(${slideX}, ${ry})`} opacity={p}>
              {bg !== 'transparent' && (
                <rect x={0} y={0} width={756} height={64} rx={10} fill={bg} />
              )}
              {/* Gold star on row 1 */}
              {r.rank === 1 && (
                <polygon
                  points="18,18 22,28 33,28 24,35 27,45 18,39 9,45 12,35 3,28 14,28"
                  fill="#E3B341"
                  transform="translate(2, 0)"
                />
              )}
              <text
                x={r.rank === 1 ? 52 : 38}
                y={43}
                textAnchor="middle"
                fill={fg}
                fontFamily={FONT_DISPLAY}
                fontSize={34}
                fontWeight={800}
              >
                {r.rank}
              </text>
              {r.team && (
                <>
                  <TeamColorBar team={r.team} x={86} y={12} width={12} height={40} rx={2} />
                  <text
                    x={110}
                    y={42}
                    fill={fg}
                    fontFamily={FONT_DISPLAY}
                    fontSize={34}
                    fontWeight={800}
                  >
                    {r.team}
                  </text>
                </>
              )}
              {r.played !== undefined && (
                <text
                  x={596}
                  y={42}
                  textAnchor="middle"
                  fill={fg}
                  fontFamily={FONT_UI}
                  fontSize={30}
                  fontWeight={700}
                >
                  {r.played}
                </text>
              )}
              {r.points !== undefined && (
                <text
                  x={698}
                  y={42}
                  textAnchor="middle"
                  fill={fg}
                  fontFamily={FONT_DISPLAY}
                  fontSize={36}
                  fontWeight={800}
                >
                  {r.points}
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  // `fixtures`
  const rowScale = content.scale ?? 1;
  return (
    <g transform={`translate(410, 386) scale(${rowScale}) translate(-410, -260)`}>
      {content.rows.map((f, idx) => {
        const triggerTime = f.appearAtSec ?? timeSec - elapsedSec + idx * 0.14;
        const p = clamp01((timeSec - triggerTime) / 0.24);
        if (p <= 0) return null;
        const slideX = (1 - easeOut(p)) * 110;
        const ry = idx * 102;
        const blinkOn = Boolean(f.blinkRed && Math.floor(timeSec * 4) % 2 === 0); // 2 Hz blink

        return (
          <g key={idx} transform={`translate(${32 + slideX}, ${ry})`} opacity={p}>
            <rect
              x={0}
              y={0}
              width={756}
              height={84}
              rx={14}
              fill={idx % 2 === 0 ? '#F1EADB' : '#FBF7EC'}
              stroke={blinkOn ? '#D7263D' : '#D9D2C0'}
              strokeWidth={blinkOn ? 6 : 2}
            />
            {/* Date box on left */}
            <rect x={10} y={12} width={136} height={60} rx={10} fill="#1F2A44" />
            <text
              x={78}
              y={50}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily={FONT_UI}
              fontSize={24}
              fontWeight={700}
            >
              {f.dateLabel}
            </text>

            {/* Match text */}
            <text
              x={162}
              y={52}
              fill="#1C1C1C"
              fontFamily={FONT_DISPLAY}
              fontSize={30}
              fontWeight={800}
            >
              {`${f.home} – ${f.away}`}
            </text>

            {/* Optional tag badge */}
            {f.tag && (
              <g transform="translate(618, 22)">
                <rect
                  x={0}
                  y={0}
                  width={124}
                  height={40}
                  rx={8}
                  fill={f.tag.variant === 'ucl' ? '#E3B341' : '#D7263D'}
                />
                <text
                  x={61}
                  y={27}
                  textAnchor="middle"
                  fill={f.tag.variant === 'ucl' ? '#1F2A44' : '#FFFFFF'}
                  fontFamily={FONT_UI}
                  fontSize={19}
                  fontWeight={800}
                >
                  {f.tag.text}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Reusable floating news screen (`NewsPanel`) for the "Tin Nóng Như Trà… Đá" branch.
 */
export const NewsPanel: React.FC<NewsPanelProps> = ({
  mode,
  prevMode,
  modeChangeSec = -10,
  content,
  prevContent,
  contentChangeSec = -10,
  fastFlip = false,
  theme = 'default',
  tickerText,
  fromTablet,
  timeSec,
}) => {
  const clipId = React.useId();
  const streakGradId = React.useId();

  // Open-from-tablet light streak (0..0.3s) + panel scale 0.9->1.0 (0.3..0.55s)
  const openElapsed = fromTablet ? timeSec - fromTablet.openAtSec : 999;
  const inStreak = fromTablet !== undefined && openElapsed >= 0 && openElapsed < 0.3;
  const panelOpenScale =
    fromTablet !== undefined && openElapsed < 0.3
      ? 0
      : fromTablet !== undefined && openElapsed < 0.55
        ? lerp(0.9, 1.0, easeOut((openElapsed - 0.3) / 0.25))
        : 1;

  // Mode transition (0.3s ease-in-out)
  const modeP = prevMode && prevMode !== mode ? easeInOut(clamp01((timeSec - modeChangeSec) / 0.3)) : 1;
  const fromR = rectForMode(prevMode ?? mode);
  const toR = rectForMode(mode);
  const rx = lerp(fromR.x, toR.x, modeP);
  const ry = lerp(fromR.y, toR.y, modeP);
  const rw = lerp(fromR.w, toR.w, modeP);
  const rh = lerp(fromR.h, toR.h, modeP);

  // If fully hidden and not animating out, render nothing (except streak if opening)
  if (mode === 'hidden' && modeP >= 1 && !inStreak) return null;

  // Content flip (0.25s normal, 0.12s fast)
  const flipDur = fastFlip ? 0.12 : 0.25;
  const flipElapsed = Math.max(0, timeSec - contentChangeSec);
  const flipP = prevContent ? clamp01(flipElapsed / flipDur) : 1;

  const isEurope = theme === 'europe';
  const isBreaking = theme === 'breaking';
  const screenFill = isEurope ? '#1F2A44' : '#FBF7EC';
  const headerFill = isEurope ? '#E3B341' : isBreaking ? '#D7263D' : '#1F2A44';
  const headerTextColor = isEurope ? '#1F2A44' : '#FFFFFF';
  const headerLabel =
    isEurope
      ? 'GÓC TRỜI ÂU'
      : isBreaking
        ? 'TIN NÓNG'
        : content?.header ?? '';

  const dotBlinkOn = Math.floor(timeSec * 2) % 2 === 0; // 1 Hz blinking white dot
  const panelCenterX = FULL_RECT.x + FULL_RECT.w / 2;
  const panelCenterY = FULL_RECT.y + FULL_RECT.h / 2;

  // Scale internal logical 710x670 content proportionally to current animated panel rect
  const contentScaleX = rw / LOGICAL_W;
  const contentScaleY = rh / LOGICAL_H;

  return (
    <g data-component="ban_tin_news_panel" data-mode={mode}>
      {/* Open transition light streak flying from tablet to panel center (0.3 s) */}
      {inStreak && fromTablet && (() => {
        const sp = clamp01(openElapsed / 0.3);
        const headX = lerp(fromTablet.x, panelCenterX, easeOut(sp));
        const headY = lerp(fromTablet.y, panelCenterY, easeOut(sp));
        const dx = panelCenterX - fromTablet.x;
        const dy = panelCenterY - fromTablet.y;
        const dist = Math.hypot(dx, dy) || 1;
        const tailLen = 120;
        const tailX = headX - (dx / dist) * tailLen;
        const tailY = headY - (dy / dist) * tailLen;
        return (
          <g data-fx="tablet_light_streak" pointerEvents="none">
            <defs>
              <linearGradient
                id={streakGradId}
                gradientUnits="userSpaceOnUse"
                x1={tailX}
                y1={tailY}
                x2={headX}
                y2={headY}
              >
                <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0} />
                <stop offset="65%" stopColor="#FFF3B0" stopOpacity={0.85} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
              </linearGradient>
            </defs>
            <line
              x1={tailX}
              y1={tailY}
              x2={headX}
              y2={headY}
              stroke={`url(#${streakGradId})`}
              strokeWidth={18}
              strokeLinecap="round"
            />
            <circle cx={headX} cy={headY} r={14} fill="#FFFFFF" opacity={0.95} />
          </g>
        );
      })()}

      {panelOpenScale > 0.01 && (
        <g
          transform={`translate(${rx + rw / 2}, ${ry + rh / 2}) scale(${panelOpenScale}) translate(${-rw / 2}, ${-rh / 2})`}
        >
          {/* Soft drop shadow on the wall (#000000 opacity 0.18, offset 12px down-right) */}
          <rect
            x={12}
            y={12}
            width={rw}
            height={rh}
            rx={28}
            fill="#000000"
            opacity={0.18}
          />

          {/* Black device bezel (#1C1C1E, 18px) + kit outer outline */}
          <rect
            x={0}
            y={0}
            width={rw}
            height={rh}
            rx={28}
            fill="#1C1C1E"
            stroke={STALL_STYLE.strokeColor}
            strokeWidth={STALL_STYLE.outlineWidth}
          />

          {/* Inner screen area scaled from logical 710x670 */}
          <g transform={`scale(${contentScaleX}, ${contentScaleY})`}>
            <defs>
              <clipPath id={clipId}>
                <rect x={18} y={18} width={784} height={644} rx={16} />
              </clipPath>
            </defs>

            <g clipPath={`url(#${clipId})`}>
              {/* Screen background */}
              <rect x={18} y={18} width={784} height={644} fill={screenFill} />

              {/* Header bar (top ~12% ≈ 80px) */}
              <rect x={18} y={18} width={784} height={80} fill={headerFill} />
              {isBreaking && (
                <circle
                  cx={66}
                  cy={58}
                  r={11}
                  fill="#FFFFFF"
                  opacity={dotBlinkOn ? 1 : 0.2}
                />
              )}
              <text
                x={isBreaking ? 96 : 410}
                y={71}
                textAnchor={isBreaking ? 'start' : 'middle'}
                fill={headerTextColor}
                fontFamily={FONT_DISPLAY}
                fontSize={40}
                fontWeight={800}
                letterSpacing="0.03em"
              >
                {headerLabel}
              </text>

              {/* Previous content sliding up + fading during flip */}
              {prevContent && flipP < 1 && (
                <g transform={`translate(0, ${-flipP * 75})`} opacity={1 - flipP}>
                  <NewsPanelBody
                    content={prevContent}
                    theme={theme}
                    elapsedSec={1}
                    timeSec={timeSec}
                  />
                </g>
              )}

              {/* Active content sliding up from below */}
              {content && (
                <g transform={`translate(0, ${(1 - easeOut(flipP)) * 75})`} opacity={flipP}>
                  <NewsPanelBody
                    content={content}
                    theme={theme}
                    elapsedSec={flipElapsed}
                    timeSec={timeSec}
                  />
                </g>
              )}

              {/* Optional bottom ticker band (70px tall, full panel width) */}
              {tickerText && (
                <g transform="translate(18, 592)" data-part="news_ticker">
                  <rect x={0} y={0} width={784} height={70} fill="#D7263D" />
                  {/* Scrolling white text right-to-left */}
                  <text
                    x={790 - ((timeSec * 165) % 1360)}
                    y={46}
                    fill="#FFFFFF"
                    fontFamily={FONT_UI}
                    fontSize={28}
                    fontWeight={700}
                  >
                    {tickerText}
                  </text>
                  {/* Yellow block #FFD600 on the left with black "TIN NHANH" */}
                  <rect x={0} y={0} width={174} height={70} fill="#FFD600" />
                  <text
                    x={87}
                    y={46}
                    textAnchor="middle"
                    fill="#1C1C1C"
                    fontFamily={FONT_DISPLAY}
                    fontSize={30}
                    fontWeight={800}
                  >
                    TIN NHANH
                  </text>
                </g>
              )}

              {/* Europe theme inner gold border #E3B341 6px */}
              {isEurope && (
                <rect
                  x={21}
                  y={21}
                  width={778}
                  height={638}
                  rx={14}
                  fill="none"
                  stroke="#E3B341"
                  strokeWidth={6}
                />
              )}
            </g>
          </g>
        </g>
      )}
    </g>
  );
};
