/**
 * Mai's chunky cable-knit yellow sweater. ALWAYS a prop — never an outfitStyle swap (CLAUDE.md rule 10).
 *
 * States:
 * - hanging : world prop on a hook by Huy's door (<SweaterHanging/>), sways with the set wind.
 * - onFloor : crumpled heap (<SweaterHeap/>).
 * - folded  : held in two hands (<SweaterFolded/> as customSlots.twoHand).
 * - draped  : over the shoulders of either character (sweaterDrapeSlots → customSlots + back-view overlay),
 *             following the shoulder positions every frame.
 * Outlines use a dark shade of the local colour (props rule), never pure black.
 */
import React from 'react';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import type { CharacterAppearance, CharacterCustomSlots, CharacterPerformance } from '@pinla/character-kit/types';
import { PALETTE } from '../looks';

const KNIT = PALETTE.sweater.knit; // #F4B942
const CABLE = PALETTE.sweater.cable; // #D99A2B
const EDGE = '#9A6418'; // dark shade of the knit
const RIB = '#E2A93A';

const cableLines = (x: number, y0: number, y1: number, key: string, amp = 2.2) => {
  const n = 6;
  const pts = (o: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const y = y0 + ((y1 - y0) * i) / n;
      return `${x + o + Math.sin(i * 1.6) * amp},${y}`;
    }).join(' ');
  return (
    <g key={key} fill="none" stroke={CABLE} strokeWidth={1.4} strokeLinecap="round" opacity={0.85}>
      <polyline points={pts(-2.2)} />
      <polyline points={pts(2.2)} />
    </g>
  );
};

/** Hook + sweater hanging by the door. Origin = hook point. */
export const SweaterHanging: React.FC<{ x: number; y: number; scale?: number; sway?: number }> = ({ x, y, scale = 1, sway = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} data-part="sweater-hanging">
    <path d="M -3 -14 L -3 -2 Q -3 4, 3 4 Q 8 4, 8 -2" fill="none" stroke="#5A5048" strokeWidth={3} strokeLinecap="round" />
    <rect x={-7} y={-20} width={14} height={8} rx={2} fill="#7A6E62" stroke="#4A4038" strokeWidth={1.5} />
    <g transform={`rotate(${sway * 4})`}>
      {/* body hanging from the hook, folded over itself */}
      <path d="M -30 8 Q -8 -2, 0 2 Q 8 -2, 30 8 L 34 92 Q 0 100, -34 92 Z" fill={KNIT} stroke={EDGE} strokeWidth={2.6} strokeLinejoin="round" />
      {/* sleeves hanging down the sides */}
      <g transform={`rotate(${sway * 3}, -28, 14)`}>
        <path d="M -30 12 L -42 104 L -28 108 L -20 18 Z" fill={KNIT} stroke={EDGE} strokeWidth={2.4} strokeLinejoin="round" />
        <rect x={-43} y={100} width={16} height={9} rx={2} fill={RIB} stroke={EDGE} strokeWidth={2} transform="rotate(6, -35, 104)" />
      </g>
      <g transform={`rotate(${sway * 2.5}, 28, 14)`}>
        <path d="M 30 12 L 40 100 L 26 103 L 20 18 Z" fill={KNIT} stroke={EDGE} strokeWidth={2.4} strokeLinejoin="round" />
      </g>
      {cableLines(-12, 14, 88, 'c1')}
      {cableLines(12, 14, 88, 'c2')}
      <rect x={-34} y={86} width={68} height={10} rx={3} fill={RIB} stroke={EDGE} strokeWidth={2} />
    </g>
  </g>
);

/** Crumpled heap on the floor. Origin = floor contact centre. */
export const SweaterHeap: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} data-part="sweater-heap">
    <ellipse cx={0} cy={2} rx={58} ry={7} fill="#000000" opacity={0.12} />
    <path d="M -56 0 Q -60 -22, -34 -28 Q -20 -44, 4 -36 Q 26 -46, 42 -28 Q 62 -22, 56 0 Z" fill={KNIT} stroke={EDGE} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M -30 -6 Q -12 -22, 8 -14 M 10 -8 Q 26 -24, 40 -10 M -44 -14 Q -36 -24, -24 -22" fill="none" stroke={CABLE} strokeWidth={1.8} strokeLinecap="round" />
    <path d="M 30 -2 L 62 -6 L 66 4 L 34 6 Z" fill={KNIT} stroke={EDGE} strokeWidth={2.2} strokeLinejoin="round" />
    <rect x={56} y={-7} width={10} height={11} rx={2} fill={RIB} stroke={EDGE} strokeWidth={1.8} />
  </g>
);

/** Folded sweater for customSlots.twoHand (origin = midpoint of the palms). */
export const SweaterFolded: React.FC<{ width?: number }> = ({ width = 64 }) => {
  const h = width * 0.42;
  return (
    <g data-part="sweater-folded">
      <rect x={-width / 2} y={-h - 4} width={width} height={h} rx={6} fill={KNIT} stroke={EDGE} strokeWidth={2.4} />
      <rect x={-width / 2} y={-h * 0.45 - 4} width={width} height={h * 0.45} rx={5} fill={RIB} stroke={EDGE} strokeWidth={1.8} />
      {cableLines(-width * 0.2, -h, -h * 0.5 - 6, 'f1', 1.6)}
      {cableLines(width * 0.2, -h, -h * 0.5 - 6, 'f2', 1.6)}
    </g>
  );
};

export interface DrapeOptions {
  /** −1..1 swing of the hanging sleeves (use the shared wind). */
  sway?: number;
  /** 0..1 drape-in progress (0 = not on the shoulders yet, 1 = fully draped). */
  progress?: number;
}

const rot = (p: { x: number; y: number }, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) };
};

/**
 * Draped-over-the-shoulders sweater for any appearance/performance.
 * Returns customSlots (behindBody + torsoFront) and, for the back view, an `overlay` node to draw
 * AFTER the <Character> in the same character-local transform (the wrappers do this automatically).
 */
export function sweaterDrapeSlots(
  appearance: CharacterAppearance,
  performance: CharacterPerformance,
  opts: DrapeOptions = {}
): { slots: CharacterCustomSlots; overlay: React.ReactNode } {
  const sway = opts.sway ?? 0;
  const p = Math.max(0, Math.min(1, opts.progress ?? 1));
  if (p <= 0) return { slots: {}, overlay: null };
  const rig = computeCharacterRig(appearance, performance);
  const T = appearance.proportions.torsoHeight;
  const lean = rig.effectiveBodyLeanDeg;
  // shoulder points in torsoFront's frame (origin chest, rotated by body lean)
  const toChest = (pt: { x: number; y: number }) => rot({ x: pt.x - rig.chest.x, y: pt.y - rig.chest.y }, -lean);
  const ls = toChest(rig.leftShoulder);
  const rs = toChest(rig.rightShoulder);
  const isProfile = !rig.isBack && Math.abs(rig.turnX) >= 0.85;
  const hang = T * 0.5 * (0.35 + 0.65 * p);
  const sleeve = (key: string, s: { x: number; y: number }, inward: number, deg: number) => (
    <g key={key} transform={`translate(${s.x}, ${s.y - 2}) rotate(${deg})`}>
      <path d={`M -9 -6 Q 0 -12, 9 -6 L ${8 + inward * 6} ${hang} L ${-8 + inward * 6} ${hang + 2} Z`} fill={KNIT} stroke={EDGE} strokeWidth={2.4} strokeLinejoin="round" />
      {cableLines(inward * 3, 0, hang - 6, `${key}-c`, 1.6)}
      <rect x={-9 + inward * 6} y={hang - 6} width={18} height={9} rx={2} fill={RIB} stroke={EDGE} strokeWidth={2} />
    </g>
  );

  // Back panel (behind the body), in character-local coordinates (pelvis origin).
  const half = Math.abs(rig.leftShoulder.x - rig.rightShoulder.x) / 2 + 12;
  const cx = (rig.leftShoulder.x + rig.rightShoulder.x) / 2;
  const topY = Math.min(rig.leftShoulder.y, rig.rightShoulder.y) - 8;
  const panel = (
    <path
      d={`M ${cx - half} ${topY + 10} Q ${cx} ${topY - 10}, ${cx + half} ${topY + 10} L ${cx + half + 6} ${topY + T * 0.62 * p} Q ${cx} ${topY + T * 0.68 * p}, ${cx - half - 6} ${topY + T * 0.62 * p} Z`}
      fill={KNIT}
      stroke={EDGE}
      strokeWidth={2.6}
      strokeLinejoin="round"
    />
  );

  if (rig.isBack) {
    // Seen from behind: the body of the sweater hangs over the back; the sleeves are in front (hidden).
    return {
      slots: {},
      overlay: (
        <g data-part="sweater-draped-back">
          {panel}
          {cableLines(cx - half * 0.4, topY + 8, topY + T * 0.58 * p, 'b1')}
          {cableLines(cx + half * 0.4, topY + 8, topY + T * 0.58 * p, 'b2')}
          <rect x={cx - half - 6} y={topY + T * 0.58 * p} width={half * 2 + 12} height={9} rx={3} fill={RIB} stroke={EDGE} strokeWidth={2} />
        </g>
      ),
    };
  }

  const nearSleeveOnly = isProfile;
  const dir = rig.turnX < 0 ? -1 : 1;
  // The arms (z 42) are drawn over torsoFront and hang from the shoulder points, so the sleeves must hang
  // INSIDE the shoulders, over the chest, or the arms hide them (front view especially).
  const inset = Math.abs(rig.turnX) <= 0.15 ? 0.58 : 0.78;
  const inward = (pt: { x: number; y: number }) => ({ x: pt.x * inset, y: pt.y + 3 });
  const lsIn = inward(ls);
  const rsIn = inward(rs);
  const torsoFront = (
    <g data-part="sweater-draped-front">
      {nearSleeveOnly ? (
        sleeve('near', { x: dir * 6, y: (ls.y + rs.y) / 2 }, dir * 0.4, sway * 7)
      ) : (
        <>
          {sleeve('frame-left', lsIn.x < rsIn.x ? lsIn : rsIn, 1, sway * 7)}
          {sleeve('frame-right', lsIn.x < rsIn.x ? rsIn : lsIn, -1, sway * 6)}
        </>
      )}
      {/* rolled collar humps over the shoulder tops */}
      {!nearSleeveOnly && (
        <g fill={KNIT} stroke={EDGE} strokeWidth={2.2}>
          <ellipse cx={lsIn.x} cy={lsIn.y - 6} rx={13} ry={6} />
          <ellipse cx={rsIn.x} cy={rsIn.y - 6} rx={13} ry={6} />
        </g>
      )}
    </g>
  );
  return { slots: { behindBody: panel, torsoFront }, overlay: null };
}
