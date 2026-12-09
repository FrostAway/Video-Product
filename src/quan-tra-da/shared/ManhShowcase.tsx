import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  buildCastState,
  Manh,
  manhDefinition,
  manhOutfits,
  ManhPhone,
  MANH_CHAIR,
  MANH_SHOW_OFF_PROPS,
  manhShowOffPose,
  type CastComponentProps,
} from '../characters';
import { HEIGHT, WIDTH } from '../series.config';
import { BackrestChair } from './props/BackrestChair';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

export const MANH_SHOWCASE_DURATION = 90;

const SCALE = 0.95;
const { legLength } = manhDefinition.baseAppearance.proportions;
/** Hip y of a standing Manh whose soles are on `floorY` (soles are 14 px under the leg length). */
const standY = (floorY: number) => floorY - (legLength + 14) * SCALE;

type Cell = {
  label: string;
  x: number;
  floorY: number;
  props: CastComponentProps<'default' | 'glassesOn'>;
  seated?: boolean;
};

const ROW = [470, 930, 1390, 1850];
const COL3 = [210, 540, 870];
const COL4 = [150, 410, 670, 930];

const seatedSeatDrop = buildCastState(manhDefinition, manhOutfits, {
  gesture: 'sit_low_stool',
  scale: SCALE,
}).performance.seatDrop ?? 0;

const CELLS: Cell[] = [
  { label: 'front · kính trên trán', x: COL3[0], floorY: ROW[0], props: { view: 'front', gesture: 'idle' } },
  { label: '3/4 → SCREEN-LEFT', x: COL3[1], floorY: ROW[0], props: { view: 'three_quarter_left', gesture: 'idle' } },
  { label: '3/4 → SCREEN-RIGHT', x: COL3[2], floorY: ROW[0], props: { view: 'three_quarter_right', gesture: 'idle' } },
  { label: 'front · kính trên mắt', x: COL3[0], floorY: ROW[1], props: { view: 'front', gesture: 'idle', outfit: 'glassesOn' } },
  {
    label: 'show_off_brother',
    x: COL3[1],
    floorY: ROW[1],
    props: { view: 'front', poseOverride: manhShowOffPose('front'), ...MANH_SHOW_OFF_PROPS },
  },
  {
    label: 'ngồi ghế · điện thoại ốp vàng',
    x: COL3[2],
    floorY: ROW[1],
    seated: true,
    props: {
      view: 'front',
      gesture: 'sit_low_stool',
      emotion: 'smug',
      leftHandGesture: 'hold',
      leftHandGripMode: 'grip_palm_open',
      customSlots: { leftHand: <ManhPhone /> },
    },
  },
  { label: 'smug', x: COL4[0], floorY: ROW[2], props: { view: 'front', gesture: 'idle', emotion: 'smug' } },
  {
    label: 'forced_laugh',
    x: COL4[1],
    floorY: ROW[2],
    props: { view: 'front', gesture: 'idle', emotion: 'forced_laugh', blushIntensity: 0.8 },
  },
  { label: 'caught', x: COL4[2], floorY: ROW[2], props: { view: 'front', gesture: 'idle', emotion: 'caught' } },
  { label: 'speechless', x: COL4[3], floorY: ROW[2], props: { view: 'front', gesture: 'idle', emotion: 'speechless' } },
  { label: 'angry', x: COL4[0], floorY: ROW[3], props: { view: 'front', gesture: 'idle', emotion: 'angry' } },
  { label: 'defiant_desperate', x: COL4[1], floorY: ROW[3], props: { view: 'front', gesture: 'idle', emotion: 'defiant_desperate' } },
  { label: 'embarrassed', x: COL4[2], floorY: ROW[3], props: { view: 'front', gesture: 'idle', emotion: 'embarrassed' } },
  { label: 'panicked', x: COL4[3], floorY: ROW[3], props: { view: 'front', gesture: 'idle', emotion: 'panicked' } },
];

/** `QuanTraDa-Manh-Showcase`: Mạnh "Chét Tơ" in the views, outfits, pose and emotions he needs. */
export const ManhShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(#EAF3FA, #D7E6F2)' }}>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <text
        x={WIDTH / 2}
        y={70}
        textAnchor="middle"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontWeight={800}
        fontSize={44}
        fill="#1C3F7A"
      >
        {manhDefinition.displayName}
      </text>
      {CELLS.map((c) => {
        const y = c.seated
          ? c.floorY - 60 - seatedSeatDrop * SCALE
          : standY(c.floorY);
        return (
          <g key={c.label}>
            <ellipse cx={c.x} cy={c.floorY + 4} rx={80} ry={9} fill="rgba(0,0,0,0.12)" />
            {c.seated && <BackrestChair x={c.x} chairY={c.floorY - 60} stoolScale={1.0} {...MANH_CHAIR} />}
            <Manh instanceId={`manh-${c.label}`} x={c.x} y={y} scale={SCALE} {...c.props} />
            <text
              x={c.x}
              y={c.floorY + 38}
              textAnchor="middle"
              fontFamily={VIETNAMESE_FONT_FAMILY}
              fontWeight={700}
              fontSize={24}
              fill="#23303F"
            >
              {c.label}
            </text>
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
