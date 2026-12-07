import React from 'react';
import { HEIGHT, WIDTH } from '../../series.config';
import { STALL_STYLE } from '../../sets/tra_da_stall/anchors';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

export type MatchDeteriorationStage = 1 | 5 | 11;

/**
 * Shared fixed camera viewBox for S04a, S04b, and S04c.
 * CRITICAL: Never change framing, zoom, or camera position between the three jump cuts.
 */
export const MATCH_ROOM_VIEWPORT = `0 0 ${WIDTH} ${HEIGHT}` as const;

/**
 * Spatial anchors for the modest Vietnamese football-watching room (1080x1920).
 */
export const MATCH_ROOM_ANCHORS = {
  /** Floor contact Y for shoes & table legs. */
  floorY: 1470,
  /** Sofa seat cushion top Y where Tuấn's pelvis rests. */
  sofaSeatY: 1248,
  /** Sofa center X for Tuấn's seated placement. */
  sofaSeatX: 655,
  /** Low coffee table surface center. */
  coffeeTable: { x: 340, y: 1315 },
  /** TV screen light origin (screen-left). */
  tvCenter: { x: 96, y: 1135 },
} as const;

export interface MatchRoomSetProps {
  /** Progressive clutter/lighting stage across Match 1 -> Match 5 -> Match 11. */
  stage: MatchDeteriorationStage;
  /** Current frame for subtle TV light flicker. */
  frame: number;
  /** On-screen match label ("TRẬN 1" | "TRẬN 5" | "TRẬN 11"). */
  matchLabel: string;
  /** Optional match score line displayed directly beneath `matchLabel`. */
  matchScore?: string;
  /** Character(s) rendered on the sofa between midground furniture and foreground TV edge. */
  children?: React.ReactNode;
}

const STROKE = STALL_STYLE.strokeColor;
const SW = STALL_STYLE.strokeWidth;

/**
 * Small reusable flat-2D drink bottle (upright or tipped empty).
 */
const DrinkBottle: React.FC<{
  x: number;
  y: number;
  tipped?: boolean;
  tint?: string;
  scale?: number;
}> = ({ x, y, tipped = false, tint = '#8CC5A2', scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) ${tipped ? 'rotate(82)' : ''}`}>
    <rect
      x={-11}
      y={-42}
      width={22}
      height={42}
      rx={6}
      fill={tint}
      fillOpacity={tipped ? 0.42 : 0.78}
      stroke={STROKE}
      strokeWidth={SW * 0.75}
    />
    <rect
      x={-6}
      y={-52}
      width={12}
      height={11}
      rx={2}
      fill="#E5ECEF"
      stroke={STROKE}
      strokeWidth={SW * 0.7}
    />
    <rect
      x={-7}
      y={-56}
      width={14}
      height={5}
      rx={2}
      fill="#D1493E"
      stroke={STROKE}
      strokeWidth={SW * 0.65}
    />
    <rect
      x={-10}
      y={-28}
      width={20}
      height={12}
      fill="#F5F2E8"
      stroke={STROKE}
      strokeWidth={1.8}
    />
  </g>
);

/**
 * Small crumpled snack wrapper prop.
 */
const SnackWrapper: React.FC<{ x: number; y: number; color?: string; rot?: number }> = ({
  x,
  y,
  color = '#E89B3C',
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path
      d="M -18 -6 L -8 -12 L 8 -10 L 18 -14 L 16 4 L 20 12 L 4 8 L -12 12 L -16 2 Z"
      fill={color}
      stroke={STROKE}
      strokeWidth={SW * 0.7}
      strokeLinejoin="round"
    />
    <path d="M -8 -3 L 7 -1 M -6 4 L 8 2" stroke="#FFF4D6" strokeWidth={2.2} strokeLinecap="round" />
  </g>
);

/**
 * Modest Vietnamese living room / football-watching corner for Episode 06 Scene 2 (S04a–S04c).
 * Keeps furniture and camera 100% locked across all 3 stages while subtly escalating clutter
 * and dimming the blue-gray TV room atmosphere from Match 1 -> Match 5 -> Match 11.
 */
export const MatchRoomSet: React.FC<MatchRoomSetProps> = ({
  stage,
  frame,
  matchLabel,
  matchScore,
  children,
}) => {
  const flicker = 0.94 + 0.06 * Math.sin(frame * 0.65) * Math.cos(frame * 0.27);
  const wallTint = stage === 1 ? '#516375' : stage === 5 ? '#415163' : '#313E4E';
  const floorTint = stage === 1 ? '#6A7682' : stage === 5 ? '#586470' : '#46515E';
  const gloomOpacity = stage === 1 ? 0.08 : stage === 5 ? 0.2 : 0.34;
  const calendarTilt = stage === 11 ? 7 : stage === 5 ? 2 : 0;

  return (
    <g data-set="match_room_set" data-stage={stage}>
      <defs>
        <linearGradient id="mr-tv-beam" x1="0%" y1="45%" x2="100%" y2="55%">
          <stop offset="0%" stopColor="#9ED8FF" stopOpacity={0.34 * flicker} />
          <stop offset="55%" stopColor="#7BB4DE" stopOpacity={0.14 * flicker} />
          <stop offset="100%" stopColor="#5D8BB0" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="mr-wall-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={wallTint} />
          <stop offset="100%" stopColor="#2A3644" />
        </linearGradient>
      </defs>

      {/* ---- BACKGROUND LAYER: Wall, window, modest Vietnamese home details, tiled floor ---- */}
      <g data-layer="match_room_bg">
        {/* Main wall */}
        <rect x={0} y={0} width={WIDTH} height={1320} fill="url(#mr-wall-grad)" />
        {/* Lower wall wainscot / ceramic tile dado */}
        <rect
          x={0}
          y={1040}
          width={WIDTH}
          height={280}
          fill="#3E4E5E"
          stroke={STROKE}
          strokeWidth={SW}
        />
        <line x1={0} y1={1040} x2={WIDTH} y2={1040} stroke={STROKE} strokeWidth={SW * 1.1} />

        {/* Night window with classic Vietnamese iron security bars (upper-left) */}
        <g transform="translate(150, 415)">
          <rect
            x={0}
            y={0}
            width={255}
            height={305}
            rx={6}
            fill="#162233"
            stroke={STROKE}
            strokeWidth={SW * 1.4}
          />
          {/* Subtle night moonlight strip */}
          <rect x={14} y={14} width={227} height={277} fill="#1E2F47" />
          <circle cx={195} cy={72} r={24} fill="#D8E5F2" opacity={0.28} />
          {/* Iron grille bars */}
          {[64, 128, 192].map((bx) => (
            <line key={bx} x1={bx} y1={6} x2={bx} y2={299} stroke="#2B3847" strokeWidth={6} />
          ))}
          <line x1={6} y1={152} x2={249} y2={152} stroke="#2B3847" strokeWidth={6} />
          {/* Window sill */}
          <rect
            x={-14}
            y={300}
            width={283}
            height={22}
            rx={4}
            fill="#607182"
            stroke={STROKE}
            strokeWidth={SW}
          />
        </g>

        {/* Modest Vietnamese wall calendar (tilts slightly in Match 11) */}
        <g transform={`translate(565, 515) rotate(${calendarTilt})`}>
          <rect
            x={0}
            y={0}
            width={118}
            height={165}
            rx={4}
            fill="#F0EAE0"
            stroke={STROKE}
            strokeWidth={SW}
          />
          <rect x={0} y={0} width={118} height={46} rx={3} fill="#B33A3A" stroke={STROKE} strokeWidth={SW} />
          <line x1={22} y1={78} x2={96} y2={78} stroke="#6A727B" strokeWidth={4} strokeLinecap="round" />
          <line x1={22} y1={104} x2={88} y2={104} stroke="#8B949E" strokeWidth={4} strokeLinecap="round" />
          <line x1={22} y1={130} x2={72} y2={130} stroke="#8B949E" strokeWidth={4} strokeLinecap="round" />
        </g>

        {/* Small football scarf/pennant decoration on right wall (generic red-black, no real logo) */}
        <g transform="translate(805, 520)">
          <polygon
            points="0,0 130,0 130,130 65,175 0,130"
            fill="#8E262E"
            stroke={STROKE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <rect x={0} y={46} width={130} height={24} fill="#1B1D22" />
          <circle cx={65} cy={58} r={16} fill="#E6C25A" stroke={STROKE} strokeWidth={2.5} />
        </g>

        {/* Floor with ceramic square tiles */}
        <rect
          x={0}
          y={1320}
          width={WIDTH}
          height={HEIGHT - 1320}
          fill={floorTint}
          stroke={STROKE}
          strokeWidth={SW}
        />
        {[1410, 1515, 1630, 1760].map((fy) => (
          <line key={fy} x1={0} y1={fy} x2={WIDTH} y2={fy} stroke="#2E3843" strokeWidth={2.4} opacity={0.48} />
        ))}
        {[120, 320, 520, 720, 920].map((fx) => (
          <line
            key={fx}
            x1={fx}
            y1={1320}
            x2={fx + (fx - 540) * 0.25}
            y2={HEIGHT}
            stroke="#2E3843"
            strokeWidth={2.4}
            opacity={0.45}
          />
        ))}
      </g>

      {/* ---- MIDGROUND FURNITURE: Modest Vietnamese fabric sofa (fixed position) ---- */}
      <g data-layer="match_room_sofa">
        {/* Sofa floor shadow */}
        <ellipse cx={690} cy={1474} rx={295} ry={26} fill="#18202B" opacity={0.42} />

        {/* Wooden legs */}
        <rect x={445} y={1395} width={24} height={74} rx={4} fill="#5C4030" stroke={STROKE} strokeWidth={SW} />
        <rect x={905} y={1395} width={24} height={74} rx={4} fill="#5C4030" stroke={STROKE} strokeWidth={SW} />

        {/* Sofa backrest */}
        <rect
          x={470}
          y={995}
          width={475}
          height={255}
          rx={28}
          fill="#6C5343"
          stroke={STROKE}
          strokeWidth={SW * 1.4}
        />
        {/* Backrest cushion seam */}
        <line x1={705} y1={1010} x2={705} y2={1235} stroke="#4C382C" strokeWidth={3.5} />
        {/* Throw pillow on far right */}
        <rect
          x={822}
          y={1095}
          width={98}
          height={128}
          rx={22}
          transform="rotate(9 871 1159)"
          fill="#9B3B38"
          stroke={STROKE}
          strokeWidth={SW}
        />

        {/* Sofa seat base */}
        <rect
          x={435}
          y={1238}
          width={520}
          height={162}
          rx={22}
          fill="#7D6250"
          stroke={STROKE}
          strokeWidth={SW * 1.4}
        />
        {/* Seat cushion top highlight */}
        <rect
          x={448}
          y={1246}
          width={494}
          height={64}
          rx={16}
          fill="#8E715D"
          stroke={STROKE}
          strokeWidth={SW * 0.9}
        />
        {/* Far armrest (left side of sofa, behind Tuấn's legs) */}
        <rect
          x={418}
          y={1140}
          width={64}
          height={240}
          rx={22}
          fill="#634B3C"
          stroke={STROKE}
          strokeWidth={SW * 1.2}
        />
      </g>

      {/* ---- CHARACTER LAYER (Tuấn seated on sofa) ---- */}
      {children}

      {/* Near armrest on right side of sofa */}
      <rect
        x={908}
        y={1145}
        width={68}
        height={245}
        rx={24}
        fill="#634B3C"
        stroke={STROKE}
        strokeWidth={SW * 1.2}
      />

      {/* ---- LOW WOODEN COFFEE TABLE + PROGRESSIVE CLUTTER ---- */}
      <g data-layer="match_room_table">
        <ellipse cx={340} cy={1476} rx={175} ry={18} fill="#18202B" opacity={0.38} />
        {/* Table legs */}
        <rect x={198} y={1345} width={20} height={125} rx={3} fill="#5C412E" stroke={STROKE} strokeWidth={SW} />
        <rect x={462} y={1345} width={20} height={125} rx={3} fill="#5C412E" stroke={STROKE} strokeWidth={SW} />
        {/* Tabletop */}
        <path
          d="M 192 1300 L 488 1300 L 505 1345 L 175 1345 Z"
          fill="#8C6446"
          stroke={STROKE}
          strokeWidth={SW * 1.2}
          strokeLinejoin="round"
        />
        <rect
          x={175}
          y={1342}
          width={330}
          height={18}
          rx={4}
          fill="#6E4E36"
          stroke={STROKE}
          strokeWidth={SW}
        />

        {/* TV Remote (always present, slightly askew in Match 5 & 11) */}
        <g
          transform={`translate(${stage === 1 ? 390 : stage === 5 ? 372 : 345} ${stage === 1 ? 1326 : 1330}) rotate(${stage === 1 ? -12 : stage === 5 ? 24 : 58})`}
        >
          <rect x={-26} y={-9} width={52} height={18} rx={5} fill="#252A30" stroke={STROKE} strokeWidth={2.4} />
          <circle cx={-14} cy={0} r={3} fill="#D9483B" />
          <rect x={-4} y={-4} width={22} height={8} rx={2} fill="#5A636E" />
        </g>

        {/* Match 1 baseline bottle */}
        <DrinkBottle x={265} y={1324} tipped={stage === 11} tint="#7FC49A" />

        {/* Match 5+ clutter */}
        {stage >= 5 && (
          <>
            <DrinkBottle x={312} y={1326} tipped tint="#9CC7DE" scale={0.94} />
            <SnackWrapper x={432} y={1328} color="#E69B38" rot={-14} />
            <DrinkBottle x={232} y={1468} tipped tint="#8FC7A2" scale={0.95} />
          </>
        )}

        {/* Match 11 heavy clutter */}
        {stage === 11 && (
          <>
            <DrinkBottle x={410} y={1470} tipped tint="#9CC7DE" scale={0.92} />
            <SnackWrapper x={282} y={1472} color="#D85B4A" rot={18} />
            <SnackWrapper x={485} y={1474} color="#E6C24C" rot={-28} />
            {/* Crumpled tissue balls */}
            <circle cx={346} cy={1470} r={10} fill="#ECE9E2" stroke={STROKE} strokeWidth={2.2} />
            <circle cx={368} cy={1475} r={8} fill="#E4E0D8" stroke={STROKE} strokeWidth={2} />
          </>
        )}
      </g>

      {/* ---- FOREGROUND LAYER: Television edge & blue-gray broadcast glow ---- */}
      <g data-layer="match_room_fg">
        {/* Soft blue-gray TV light cone sweeping across the room */}
        <polygon points="145,1030 1080,820 1080,1620 145,1275" fill="url(#mr-tv-beam)" />

        {/* TV stand edge on far screen-left */}
        <rect
          x={-18}
          y={1272}
          width={170}
          height={210}
          rx={6}
          fill="#4A3628"
          stroke={STROKE}
          strokeWidth={SW * 1.2}
        />
        {/* Side-angled CRT/LED TV housing on far screen-left */}
        <polygon
          points="-10,1010 132,1035 132,1275 -10,1292"
          fill="#22272E"
          stroke={STROKE}
          strokeWidth={SW * 1.4}
          strokeLinejoin="round"
        />
        {/* Abstract glowing football broadcast screen (no real scores or teams) */}
        <polygon
          points="84,1045 126,1052 126,1258 84,1264"
          fill="#49A36B"
          opacity={0.92 * flicker}
        />
        <polygon
          points="84,1045 126,1052 126,1105 84,1105"
          fill="#76BBE6"
          opacity={0.68 * flicker}
        />
        {/* Abstract white pitch lines */}
        <line x1={94} y1={1155} x2={122} y2={1155} stroke="#EBF6FF" strokeWidth={3} opacity={0.8} />
        <rect x={92} y={1062} width={26} height={14} rx={2} fill="#182430" opacity={0.82} />

        {/* Progressive atmospheric gloom overlay */}
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#0F1824" opacity={gloomOpacity} />
      </g>

      {/* ---- ON-SCREEN MATCH LABEL (fixed position inside SHORTS_SAFE_ZONE) ---- */}
      <g data-ui="match-room-label" transform="translate(540, 750)">
        <rect
          x={matchScore ? -190 : -148}
          y={-36}
          width={matchScore ? 380 : 296}
          height={matchScore ? 114 : 72}
          rx={16}
          fill="#161C24"
          fillOpacity={0.9}
          stroke={stage === 11 || stage === 5 ? '#D64545' : '#E8C547'}
          strokeWidth={4}
        />
        <text
          x={0}
          y={11}
          textAnchor="middle"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={40}
          fontWeight={900}
          letterSpacing={2}
          fill="#FFFFFF"
        >
          {matchLabel}
        </text>
        {matchScore && (
          <text
            x={0}
            y={54}
            textAnchor="middle"
            fontFamily={VIETNAMESE_FONT_FAMILY}
            fontSize={28}
            fontWeight={800}
            letterSpacing={1}
            fill={stage === 11 || stage === 5 ? '#FF9A9A' : '#E8C547'}
          >
            {matchScore}
          </text>
        )}
      </g>
    </g>
  );
};
