import React from 'react';

export type TeamColorSpec =
  | { kind: 'solid'; color: string }
  | { kind: 'split'; colorA: string; colorB: string }
  | { kind: 'stripes'; colorA: string; colorB: string };

/**
 * Reusable team color bars (colors only, never club logos).
 * - `solid`: single vertical bar
 * - `split`: 2 colors split vertically
 * - `stripes`: 3 thin vertical stripes
 */
export const TEAM_COLORS: Record<string, TeamColorSpec> = {
  ARSENAL: { kind: 'split', colorA: '#D7263D', colorB: '#FFFFFF' },
  TOTTENHAM: { kind: 'split', colorA: '#FFFFFF', colorB: '#1B2A4A' },
  'MAN CITY': { kind: 'solid', color: '#7EC8F0' },
  BRENTFORD: { kind: 'stripes', colorA: '#D7263D', colorB: '#FFFFFF' },
  MU: { kind: 'split', colorA: '#A3192A', colorB: '#151515' },
  'MAN UTD': { kind: 'split', colorA: '#A3192A', colorB: '#151515' },
  COVENTRY: { kind: 'solid', color: '#6CB4E4' },
  NEWCASTLE: { kind: 'stripes', colorA: '#1A1A1A', colorB: '#F5F5F5' },
  SUNDERLAND: { kind: 'stripes', colorA: '#D7263D', colorB: '#FFFFFF' },
  'ASTON VILLA': { kind: 'split', colorA: '#7A1F3D', colorB: '#95BFE5' },
  'CRYSTAL PALACE': { kind: 'split', colorA: '#1B458F', colorB: '#C4122E' },
  BOURNEMOUTH: { kind: 'split', colorA: '#DA291C', colorB: '#1A1A1A' },
  HULL: { kind: 'split', colorA: '#F5A12D', colorB: '#1A1A1A' },
  LIVERPOOL: { kind: 'solid', color: '#C8102E' },
  CHELSEA: { kind: 'solid', color: '#2457C5' },
  BRIGHTON: { kind: 'split', colorA: '#0057B8', colorB: '#FFFFFF' },
  BARCELONA: { kind: 'split', colorA: '#1F4FA0', colorB: '#A3193A' },
  'ATLÉTICO MADRID': { kind: 'stripes', colorA: '#CB3524', colorB: '#FFFFFF' },
  'REAL MADRID': { kind: 'split', colorA: '#FFFFFF', colorB: '#E3B341' },
  'REAL SOCIEDAD': { kind: 'split', colorA: '#0067B1', colorB: '#FFFFFF' },
  'CELTA VIGO': { kind: 'split', colorA: '#8AC3EE', colorB: '#FFFFFF' },
  'ATHLETIC BILBAO': { kind: 'stripes', colorA: '#D7263D', colorB: '#FFFFFF' },
};

export function resolveTeamColor(teamName: string): TeamColorSpec {
  const key = teamName.trim().toUpperCase();
  return TEAM_COLORS[key] ?? { kind: 'solid', color: '#8A9399' };
}

/** Vertical team color bar SVG primitive. */
export const TeamColorBar: React.FC<{
  team: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
}> = ({ team, x, y, width, height, rx = 3 }) => {
  const spec = resolveTeamColor(team);
  const clipId = React.useId();

  return (
    <g data-team-bar={team}>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={width} height={height} rx={rx} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {spec.kind === 'solid' && (
          <rect x={x} y={y} width={width} height={height} fill={spec.color} />
        )}
        {spec.kind === 'split' && (
          <>
            <rect x={x} y={y} width={width / 2} height={height} fill={spec.colorA} />
            <rect x={x + width / 2} y={y} width={width / 2} height={height} fill={spec.colorB} />
          </>
        )}
        {spec.kind === 'stripes' && (
          <>
            <rect x={x} y={y} width={width / 3} height={height} fill={spec.colorA} />
            <rect x={x + width / 3} y={y} width={width / 3} height={height} fill={spec.colorB} />
            <rect x={x + (2 * width) / 3} y={y} width={width / 3} height={height} fill={spec.colorA} />
          </>
        )}
      </g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill="none"
        stroke="#1E1A18"
        strokeWidth={2}
      />
    </g>
  );
};
