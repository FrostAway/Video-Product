import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { getTeapotSpoutTip, Teapot } from '../Teapot';
import { TeaSteam } from './ambient';
import {
  DEFAULT_COUNTER_LAYOUT,
  STALL_STYLE,
  type CounterItemsLayout,
  type StallLighting,
} from './anchors';
import { RimLight } from './SunLight';

export interface CounterItemsProps {
  /** Counter top Y surface (default 900). */
  counterTopY?: number;
  /** Optional layout overrides for cupTray, teapot, thermos, and candyJars. */
  counterLayout?: CounterItemsLayout;
  /** Convenience flag to hide the teapot on the counter when held in a scene. */
  hideTeapot?: boolean;
  /** Daylight rim highlights on the thermos and candy jars (skipped at night). Default `'day'`. */
  lighting?: StallLighting;
}

/**
 * Vietnamese tea-stall counter items (Mid layer, center -> screen-right):
 * - Tea cup tray + white ceramic teapot with blue floral band
 * - Red-patterned thermos (#C44536)
 * - 3 glass jars of peanut candy (kẹo lạc)
 * - String of hanging sunflower-seed packets under the awning
 * - Classic red tear-off wall calendar on the right awning pole
 */
export const CounterItems: React.FC<CounterItemsProps> = ({
  counterTopY = 900,
  counterLayout,
  hideTeapot = false,
  lighting = 'day',
}) => {
  const rims = lighting !== 'night';
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;

  const tray = {
    x: counterLayout?.cupTray?.x ?? DEFAULT_COUNTER_LAYOUT.cupTray.x,
    y: counterLayout?.cupTray?.y ?? counterTopY,
    visible: counterLayout?.cupTray?.visible ?? true,
  };
  const teapot = {
    x: counterLayout?.teapot?.x ?? DEFAULT_COUNTER_LAYOUT.teapot.x,
    y: counterLayout?.teapot?.y ?? counterTopY - 8,
    visible: !hideTeapot && (counterLayout?.teapot?.visible ?? true),
  };
  const spoutTip = getTeapotSpoutTip({ x: teapot.x, y: teapot.y, scale: 1.05, mode: 'counter' });
  const thermos = {
    x: counterLayout?.thermos?.x ?? DEFAULT_COUNTER_LAYOUT.thermos.x,
    y: counterLayout?.thermos?.y ?? counterTopY,
    visible: counterLayout?.thermos?.visible ?? true,
  };
  const jars = {
    x: counterLayout?.candyJars?.x ?? DEFAULT_COUNTER_LAYOUT.candyJars.x,
    y: counterLayout?.candyJars?.y ?? counterTopY,
    count: counterLayout?.candyJars?.count ?? DEFAULT_COUNTER_LAYOUT.candyJars.count,
    visible: counterLayout?.candyJars?.visible ?? true,
  };
  const packets = {
    x: counterLayout?.seedPackets?.x ?? 430,
    y: counterLayout?.seedPackets?.y ?? counterTopY - 186,
    count: counterLayout?.seedPackets?.count ?? 6,
    spacing: counterLayout?.seedPackets?.spacing ?? 56,
    visible: counterLayout?.seedPackets?.visible ?? true,
  };
  const packetSpan = Math.max(80, packets.count * packets.spacing + 19);

  return (
    <g data-part="counter_items">
      {/* String of hanging sunflower-seed packets raised together with the awning (just under valance) */}
      {packets.visible && (
      <g transform={`translate(${packets.x}, ${packets.y})`}>
        <path
          d={`M 0 0 Q ${packetSpan * 0.5} 14, ${packetSpan} 0`}
          fill="none"
          stroke={stroke}
          strokeWidth={2.6}
        />
        {Array.from({ length: packets.count }, (_, idx) => {
          const px = 28 + idx * packets.spacing;
          const isEnd = idx === 0 || idx === packets.count - 1;
          return (
          <g
            key={px}
            transform={`translate(${px}, ${isEnd ? 3 : 7}) rotate(${idx % 2 === 0 ? -3 : 3})`}
          >
            <rect
              x={-15}
              y={0}
              width={30}
              height={38}
              rx={4}
              fill={idx % 2 === 0 ? '#E8C547' : '#D95D39'}
              stroke={stroke}
              strokeWidth={2.4}
            />
            <rect
              x={-11}
              y={6}
              width={22}
              height={24}
              rx={2}
              fill="#F8F5EC"
              stroke={stroke}
              strokeWidth={1.4}
            />
            {/* Small sunflower head icon (yellow petals #F2C94C + brown center #6B4A2B) */}
            <g transform="translate(0, 18)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx={0}
                  cy={-7}
                  rx={2.3}
                  ry={4}
                  transform={`rotate(${deg})`}
                  fill="#F2C94C"
                  stroke={stroke}
                  strokeWidth={0.9}
                />
              ))}
              <circle
                cx={0}
                cy={0}
                r={4.2}
                fill="#6B4A2B"
                stroke={stroke}
                strokeWidth={1}
              />
            </g>
          </g>
          );
        })}
      </g>
      )}

      {/* Tea cup tray + upturned small cups */}
      {tray.visible && (
        <g transform={`translate(${tray.x}, ${tray.y})`}>
          <rect
            x={-54}
            y={-10}
            width={108}
            height={10}
            rx={4}
            fill="#4A7C9B"
            stroke={stroke}
            strokeWidth={sw * 0.8}
          />
          {[-36, -16].map((cx) => (
            <polygon
              key={cx}
              points={`${cx - 8},-10 ${cx + 8},-10 ${cx + 6},-24 ${cx - 6},-24`}
              fill="#F4F2EC"
              stroke={stroke}
              strokeWidth={2.2}
            />
          ))}
        </g>
      )}

      {/* White teapot with blue floral band */}
      {teapot.visible && (
        <Teapot x={teapot.x} y={teapot.y} mode="counter" scale={1.05} />
      )}
      {/* Ambient: tea steam above the spout */}
      {teapot.visible && (
        <TeaSteam x={spoutTip.x} y={spoutTip.y - 6} />
      )}

      {/* Classic red patterned thermos */}
      {thermos.visible && (
        <g transform={`translate(${thermos.x}, ${thermos.y})`}>
          <rect
            x={-22}
            y={-96}
            width={44}
            height={96}
            rx={6}
            fill="#C44536"
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={-20}
            y={-66}
            width={40}
            height={22}
            fill="#F5E6C8"
            stroke={stroke}
            strokeWidth={2}
          />
          <circle cx={-8} cy={-55} r={4.5} fill="#C44536" />
          <circle cx={8} cy={-55} r={4.5} fill="#C44536" />
          <path
            d="M 22 -76 C 36 -76, 36 -30, 22 -30"
            fill="none"
            stroke={stroke}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d="M 22 -76 C 36 -76, 36 -30, 22 -30"
            fill="none"
            stroke="#EAE4D7"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <rect
            x={-16}
            y={-112}
            width={32}
            height={18}
            rx={4}
            fill="#EAE4D7"
            stroke={stroke}
            strokeWidth={2.6}
          />
          {rims && <RimLight x={-22} y={-96} width={44} height={96} radius={6} />}
        </g>
      )}

      {/* Glass candy jars (peanut candy) */}
      {jars.visible &&
        Array.from({ length: jars.count }).map((_, idx) => (
          <g key={idx} transform={`translate(${jars.x + idx * 40}, ${jars.y})`}>
            <rect
              x={-16}
              y={-50}
              width={32}
              height={50}
              rx={6}
              fill="#E9F3F7"
              stroke={stroke}
              strokeWidth={2.6}
            />
            <rect
              x={-12}
              y={-34 + (idx % 2) * 5}
              width={24}
              height={30 - (idx % 2) * 5}
              rx={3}
              fill={idx === 1 ? '#D49B54' : '#C68B45'}
            />
            <circle cx={-5} cy={-18} r={2.5} fill="#F4DFC0" />
            <circle cx={5} cy={-24} r={2.5} fill="#F4DFC0" />
            <circle cx={2} cy={-11} r={2.5} fill="#F4DFC0" />
            <rect
              x={-13}
              y={-58}
              width={26}
              height={10}
              rx={3}
              fill="#C44536"
              stroke={stroke}
              strokeWidth={2.2}
            />
            {rims && <RimLight x={-16} y={-50} width={32} height={50} radius={6} strokeWidth={2} />}
          </g>
        ))}

      {/* Tear-off calendar hanging on the right counter pole */}
      <g transform={`translate(848, ${counterTopY - 88})`}>
        <rect
          x={-18}
          y={0}
          width={36}
          height={52}
          rx={3}
          fill="#F8F5EC"
          stroke={stroke}
          strokeWidth={2.5}
        />
        <rect
          x={-18}
          y={0}
          width={36}
          height={16}
          rx={2}
          fill="#C0392B"
          stroke={stroke}
          strokeWidth={2}
        />
        <text
          x={0}
          y={39}
          textAnchor="middle"
          fill="#C0392B"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={18}
          fontWeight={800}
        >
          18
        </text>
      </g>
    </g>
  );
};
