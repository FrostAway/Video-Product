/**
 * INSERT shots (objects only, no characters or hands), framed for a phone in the 1080x1920 frame:
 * the camera frames the TEXT AREA, not the whole prop (edges may leave the frame), the block fills ~85%
 * of the width, sits in the upper-middle (centre ~40% of the height, clear of the Shorts UI zones) and the
 * prop is rotated about -5 degrees so it does not read as a flat UI card.
 */
import React from 'react';
import { PRINT_FONT } from './props/fonts';
import { ConfirmationLetter, LETTER_BLOCK } from './props/ConfirmationLetter';
import { LEDGER_BLOCK, LedgerOpen } from './props/Ledger';
import { RED_MARKER } from './props/marks';
import { Wallet } from './props/Wallet';
import { EP08_STAGING } from './staging';
import { clamp01 } from './props/util';

export const FRAME_W = 1080;
export const FRAME_H = 1920;
export const FULL_VIEWBOX = `0 0 ${FRAME_W} ${FRAME_H}`;
/** Text block: 85% of the width, centred at 40% of the height. */
const BLOCK_PX = FRAME_W * 0.85;
const CENTER = { x: FRAME_W / 2, y: FRAME_H * 0.4 };
const TILT_DEG = -5;

export type InsertKind = 'ledger1' | 'letter' | 'page' | 'ledger2' | 'wallet';

export const insertKindOf = (shotNum: number): InsertKind | null =>
  shotNum === 17
    ? 'ledger1'
    : shotNum === 23
      ? 'letter'
      : shotNum === 30
        ? 'wallet'
        : shotNum === 39
          ? 'page'
          : shotNum === 41
            ? 'ledger2'
            : null;

/** Wallet insert: world-space camera sized so each sticky note's text is >= 3.5% of the frame height. */
const WALLET_VIEW_W = 86;
const WALLET_VIEW_H = (WALLET_VIEW_W * FRAME_H) / FRAME_W;
const WALLET_NOTE_Y = EP08_STAGING.wallet.y - 52;
export const WALLET_VIEWBOX = `${EP08_STAGING.wallet.x - WALLET_VIEW_W / 2} ${
  WALLET_NOTE_Y - 0.4 * WALLET_VIEW_H
} ${WALLET_VIEW_W} ${WALLET_VIEW_H}`;

export const insertViewBox = (kind: InsertKind) => (kind === 'wallet' ? WALLET_VIEWBOX : FULL_VIEWBOX);

const WOOD = '#9C6B43';
const WOOD_LINE = '#86573A';
const TABLE_TOP = '#B9BFC7';

/** Counter wood (or the tea table's top for the wallet) covering the whole frame. */
const Backdrop: React.FC<{ kind: InsertKind }> = ({ kind }) =>
  kind === 'wallet' ? (
    <rect x={-3000} y={-3000} width={9000} height={9000} fill={TABLE_TOP} />
  ) : (
    <g>
      <rect x={-200} y={-200} width={FRAME_W + 400} height={FRAME_H + 400} fill={WOOD} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M -200 ${i * 250 - 60} H ${FRAME_W + 200}`} stroke={WOOD_LINE} strokeWidth={4} />
      ))}
    </g>
  );

/** The red-marked page (S39): the highlighted line is broken into two lines to stay big enough. */
const RedMarkedPage: React.FC<{ highlight: number }> = ({ highlight }) => {
  const line = (n: number) => clamp01(highlight * 2 - n);
  return (
    <g transform={`translate(${CENTER.x}, ${CENTER.y}) rotate(${TILT_DEG})`} data-prop="ep08-highlight-page-insert">
      <rect x={-640} y={-640} width={1300} height={1700} rx={8} fill="#E9E9E9" stroke="#1E1A18" strokeWidth={6} transform="translate(14, 14)" />
      <rect x={-640} y={-640} width={1300} height={1700} rx={8} fill="#FAFAFA" stroke="#1E1A18" strokeWidth={6} />
      <g stroke="#B0B0B0" strokeWidth={14} strokeLinecap="round">
        {[-470, -390, -310, 330, 410, 490].map((y, i) => (
          <path key={y} d={`M -520 ${y} H ${i % 2 === 0 ? 470 : 250}`} />
        ))}
      </g>
      {/* Other red marks around the line, partly cropped by the frame */}
      <g fill="none" stroke={RED_MARKER} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
        <path d="M -620 -250 l 170 -150" />
        <path d="M 330 -420 c -140 50 -30 150 150 110 c 120 -40 60 -140 -100 -140 c 60 -60 200 -40 260 -10" />
        <path d="M -560 250 q 170 40 340 0 t 340 0 t 340 0" />
      </g>
      {/* Highlighter, line by line, then the main text */}
      <rect x={-470} y={-190} width={960 * line(0)} height={170} rx={6} fill="#FFE45C" opacity={0.65} />
      <rect x={-470} y={0} width={960 * line(1)} height={170} rx={6} fill="#FFE45C" opacity={0.65} />
      <g fontFamily={PRINT_FONT} fontWeight={700} fontSize={140} fill="#4A4A4A" textAnchor="middle">
        <text x={10} y={-62} textLength={930} lengthAdjust="spacingAndGlyphs">…muốn làm gì</text>
        <text x={10} y={118} textLength={930} lengthAdjust="spacingAndGlyphs">chẳng được…</text>
      </g>
    </g>
  );
};

export const InsertScene: React.FC<{
  kind: InsertKind;
  ledgerHighlights: readonly number[];
  letterCircle: number;
  pageHighlight: number;
  walletNotesFrame: number;
}> = ({ kind, ledgerHighlights, letterCircle, pageHighlight, walletNotesFrame }) => {
  let body: React.ReactNode;
  if (kind === 'ledger1' || kind === 'ledger2') {
    const page = kind === 'ledger1' ? 1 : 2;
    const { cy, width } = LEDGER_BLOCK[page];
    const k = BLOCK_PX / width;
    body = (
      <g transform={`translate(${CENTER.x}, ${CENTER.y}) rotate(${TILT_DEG}) scale(${k}) translate(0, ${-cy})`}>
        <LedgerOpen x={0} y={0} page={page} highlights={ledgerHighlights} />
      </g>
    );
  } else if (kind === 'letter') {
    const k = BLOCK_PX / LETTER_BLOCK.width;
    body = (
      <g transform={`translate(${CENTER.x}, ${CENTER.y}) rotate(${TILT_DEG}) scale(${k}) translate(0, ${-LETTER_BLOCK.cy})`}>
        <ConfirmationLetter circleProgress={letterCircle} />
      </g>
    );
  } else if (kind === 'page') {
    body = <RedMarkedPage highlight={pageHighlight} />;
  } else {
    const cx = EP08_STAGING.wallet.x;
    const cy = WALLET_NOTE_Y - 0.4 * WALLET_VIEW_H + WALLET_VIEW_H / 2;
    body = (
      <g transform={`rotate(${TILT_DEG}, ${cx}, ${cy})`}>
        <Wallet {...EP08_STAGING.wallet} notesFrame={walletNotesFrame} />
      </g>
    );
  }
  return (
    <g data-part="insert-scene">
      <Backdrop kind={kind} />
      {body}
    </g>
  );
};
