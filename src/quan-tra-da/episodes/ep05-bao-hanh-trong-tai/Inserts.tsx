import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { HEIGHT, WIDTH } from '../../series.config';
import { IllustrationLabel } from '../../shared/IllustrationLabel';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

/**
 * EP05 Scene 2 full-screen cutaways (S10 Van Dijk, S11–S12 Kerkez, S18 Ødegaard museum).
 * They replace the tea-stall picture only; dialogue audio, subtitles, watermark and the underlying acting
 * keep running, so the stage resumes exactly where it would be when the cut returns.
 */
export const INSERT_IMAGES = {
  vanDijk: { path: 'quan-tra-da/inserts/van-dijk-incident.png', width: 768, height: 971 },
  kerkez: { path: 'quan-tra-da/inserts/kerkez-handball.png', width: 768, height: 735 },
} as const;
export type InsertImageId = keyof typeof INSERT_IMAGES;

const OUTLINE = '#221C1B';
const SAFE_TOP = 150;
const SAFE_BOTTOM = HEIGHT * 0.8;

/**
 * Supplied incident image, contain-framed (never stretched or cropped) over a blurred, darkened cover copy of
 * itself. `elapsed` counts from the insert's own start, so the push-in continues across shot-ID changes.
 */
export const IncidentImageInsert: React.FC<{ id: InsertImageId; elapsed: number; duration: number }> = ({
  id, elapsed, duration,
}) => {
  const image = INSERT_IMAGES[id];
  const src = staticFile(image.path);
  const aspect = image.width / image.height;
  // Contain inside the portrait safe band (keeps the subtitle zone clear when the image is tall).
  const maxW = WIDTH - 60;
  const maxH = SAFE_BOTTOM - SAFE_TOP - 40;
  const w = Math.min(maxW, maxH * aspect);
  const h = w / aspect;
  const progress = Math.max(0, Math.min(1, elapsed / Math.max(0.001, duration)));
  const push = 1 + 0.04 * progress;
  const centerY = (SAFE_TOP + SAFE_BOTTOM) / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1418', overflow: 'hidden' }} data-insert={id}>
      <Img src={src} style={{
        position: 'absolute', inset: -60, width: WIDTH + 120, height: HEIGHT + 120, objectFit: 'cover',
        filter: 'blur(38px) brightness(0.45) saturate(0.9)',
      }} />
      <div style={{
        position: 'absolute', left: (WIDTH - w) / 2, top: centerY - h / 2, width: w, height: h,
        transform: `scale(${push})`, transformOrigin: '50% 50%',
        boxShadow: '0 18px 44px rgba(0,0,0,.55)', border: `5px solid ${OUTLINE}`, borderRadius: 14, overflow: 'hidden',
      }}>
        <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
      </div>
      {/* Upper-center of the displayed image, inside the safe area (y ≈ 350–450). Static across S11–S12. */}
      <IllustrationLabel centerY={Math.min(450, Math.max(400, centerY - h / 2 + 70))} />
    </AbsoluteFill>
  );
};

/** Deterministic dust motes: [x, y, radius, drift speed px/s, phase]. */
const DUST: readonly (readonly [number, number, number, number, number])[] = [
  [338, 560, 3.2, 14, 0.2], [412, 720, 2.4, 10, 1.4], [520, 610, 2.8, 12, 2.1], [604, 780, 2.2, 9, 0.7],
  [688, 540, 3.0, 13, 2.9], [742, 700, 2.0, 8, 1.1], [468, 900, 2.6, 11, 3.6], [566, 470, 1.8, 7, 4.2],
  [636, 920, 2.4, 10, 5.0], [390, 980, 1.9, 8, 2.4], [710, 860, 2.1, 9, 3.1], [500, 820, 1.6, 6, 0.4],
];

/**
 * S18 museum exhibit: warm gallery wall, overhead spotlight, glass case on a wooden pedestal, the old
 * "ØDEGAARD 2023" USB on a small display stand, dust, cobwebs and a brass plaque. 1080×1920 canvas.
 * `progress` 0→1 across the shot drives a ~4% push-in; `time` (s) drives the dust drift.
 */
export const OdegaardMuseumInsert: React.FC<{ progress: number; time: number }> = ({ progress, time }) => {
  const push = 1 + 0.04 * Math.max(0, Math.min(1, progress));
  const caseX = 300, caseY = 600, caseW = 480, caseH = 470;
  const cx = WIDTH / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1B1410' }} data-insert="odegaard_museum">
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <defs>
          <linearGradient id="ep05-museum-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B9824A" />
            <stop offset="0.55" stopColor="#D6A866" />
            <stop offset="1" stopColor="#B07940" />
          </linearGradient>
          <radialGradient id="ep05-museum-pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFF1C9" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFF1C9" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(${cx} 960) scale(${push}) translate(${-cx} -960)`}
          fontFamily={VIETNAMESE_FONT_FAMILY} textAnchor="middle">
          {/* Gallery wall, wainscot and floor */}
          <rect x={-60} y={-60} width={WIDTH + 120} height={1500} fill="url(#ep05-museum-wall)" />
          <rect x={-60} y={1290} width={WIDTH + 120} height={26} fill="#7A4A2A" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-60} y={1316} width={WIDTH + 120} height={700} fill="#6B4129" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M ${-60 + i * 200} 1316 L ${-180 + i * 230} 1980`} stroke="#5A3622" strokeWidth={4} />
          ))}
          <rect x={70} y={330} width={150} height={190} rx={6} fill="#8E5E37" stroke={OUTLINE} strokeWidth={4} opacity={0.55} />
          <rect x={860} y={360} width={150} height={150} rx={6} fill="#8E5E37" stroke={OUTLINE} strokeWidth={4} opacity={0.55} />

          {/* Overhead spotlight and light cone */}
          <path d={`M ${cx - 36} 300 L ${caseX - 40} 1210 L ${caseX + caseW + 40} 1210 L ${cx + 36} 300 Z`}
            fill="#FFF3CF" opacity={0.2} />
          <ellipse cx={cx} cy={1205} rx={330} ry={46} fill="url(#ep05-museum-pool)" />
          <rect x={cx - 6} y={-60} width={12} height={300} fill="#3A3330" />
          <path d={`M ${cx - 62} 300 L ${cx - 40} 236 H ${cx + 40} L ${cx + 62} 300 Z`} fill="#3E3936" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
          <ellipse cx={cx} cy={300} rx={50} ry={10} fill="#FFF6D8" stroke={OUTLINE} strokeWidth={3} />

          {/* Wooden pedestal with the brass plaque */}
          <rect x={250} y={1060} width={580} height={44} rx={8} fill="#8A5634" stroke={OUTLINE} strokeWidth={5} />
          <rect x={276} y={1100} width={528} height={300} fill="#74452A" stroke={OUTLINE} strokeWidth={5} />
          <path d="M 300 1130 V 1376 M 780 1130 V 1376" stroke="#5E3720" strokeWidth={6} />
          <rect x={250} y={1392} width={580} height={40} rx={8} fill="#8A5634" stroke={OUTLINE} strokeWidth={5} />
          <g data-asset="museum_plaque">
            <rect x={318} y={1160} width={444} height={168} rx={10} fill="#C9A256" stroke={OUTLINE} strokeWidth={5} />
            <rect x={332} y={1174} width={416} height={140} rx={6} fill="none" stroke="#8C6A2E" strokeWidth={3} />
            {[[340, 1182], [740, 1182], [340, 1306], [740, 1306]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill="#8C6A2E" />
            ))}
            <text x={cx} y={1232} fontSize={38} fontWeight={900} fill="#2B2116">HIỆN VẬT BÓNG ĐÁ</text>
            <text x={cx} y={1284} fontSize={31} fontWeight={800} fill="#2B2116">LƯU GIỮ TỪ NĂM 2023</text>
          </g>

          {/* Glass case: back panel, the exhibit, then the glass front with reflections */}
          <rect x={caseX} y={caseY} width={caseW} height={caseH} fill="#E9F3F2" opacity={0.14} />
          <rect x={caseX - 14} y={caseY - 34} width={caseW + 28} height={36} rx={6} fill="#5B4A3E" stroke={OUTLINE} strokeWidth={5} />

          {/* Small display stand */}
          <path d={`M ${cx - 120} 1060 L ${cx - 80} 968 H ${cx + 80} L ${cx + 120} 1060 Z`} fill="#5A3B28" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
          <rect x={cx - 150} y={950} width={300} height={22} rx={6} fill="#B9884F" stroke={OUTLINE} strokeWidth={4} />

          {/* The USB exhibit */}
          <g data-asset="museum_usb" transform={`translate(${cx - 10} 858) rotate(-7)`}>
            <ellipse cx={20} cy={96} rx={190} ry={14} fill="#000" opacity={0.18} />
            <rect x={150} y={-34} width={92} height={68} rx={6} fill="#C9CDD1" stroke={OUTLINE} strokeWidth={5} />
            <rect x={184} y={-18} width={18} height={12} fill="#55595E" />
            <rect x={184} y={6} width={18} height={12} fill="#55595E" />
            <rect x={-170} y={-62} width={330} height={124} rx={26} fill="#43474C" stroke={OUTLINE} strokeWidth={6} />
            <rect x={-150} y={-46} width={110} height={10} rx={5} fill="#5A5F65" />
            {/* Worn label */}
            <path d="M -136 -40 H 118 L 124 -26 L 120 6 L 126 38 H -128 L -140 14 L -134 -12 Z"
              fill="#EDE2C4" stroke="#7D735F" strokeWidth={3} />
            <path d="M 96 -40 L 118 -40 L 124 -26 L 108 -30 Z M -140 14 L -128 38 L -116 38 L -126 22 Z" fill="#C9BC9A" />
            <text x={-8} y={0} fontSize={44} fontWeight={900} fill="#23201C">ØDEGAARD</text>
            <text x={-8} y={34} fontSize={30} fontWeight={800} fill="#23201C">2023</text>
          </g>

          {/* Glass front, edges and reflections */}
          <rect x={caseX} y={caseY} width={caseW} height={caseH} fill="#DDEEF0" fillOpacity={0.1}
            stroke="#E8F2F2" strokeWidth={6} />
          <rect x={caseX} y={caseY} width={caseW} height={caseH} fill="none" stroke={OUTLINE} strokeWidth={3} opacity={0.6} />
          <path d={`M ${caseX + 40} ${caseY + 30} L ${caseX + 110} ${caseY + 30} L ${caseX + 30} ${caseY + 170} L ${caseX + 10} ${caseY + 140} Z`} fill="#FFFFFF" opacity={0.22} />
          <path d={`M ${caseX + caseW - 70} ${caseY + caseH - 40} L ${caseX + caseW - 20} ${caseY + caseH - 120}`} stroke="#FFFFFF" strokeWidth={8} opacity={0.2} strokeLinecap="round" />

          {/* Cobwebs in the upper corners of the case */}
          <g stroke="#F4F1E8" strokeWidth={2} fill="none" opacity={0.6}>
            <path d={`M ${caseX + 4} ${caseY + 4} L ${caseX + 90} ${caseY + 4} M ${caseX + 4} ${caseY + 4} L ${caseX + 4} ${caseY + 90} M ${caseX + 4} ${caseY + 4} L ${caseX + 66} ${caseY + 66}`} />
            <path d={`M ${caseX + 34} ${caseY + 4} Q ${caseX + 26} ${caseY + 26} ${caseX + 4} ${caseY + 34} M ${caseX + 62} ${caseY + 4} Q ${caseX + 46} ${caseY + 46} ${caseX + 4} ${caseY + 62} M ${caseX + 88} ${caseY + 4} Q ${caseX + 64} ${caseY + 64} ${caseX + 4} ${caseY + 88}`} />
            <path d={`M ${caseX + caseW - 4} ${caseY + 4} L ${caseX + caseW - 64} ${caseY + 4} M ${caseX + caseW - 4} ${caseY + 4} L ${caseX + caseW - 4} ${caseY + 64} M ${caseX + caseW - 4} ${caseY + 4} L ${caseX + caseW - 46} ${caseY + 46}`} />
            <path d={`M ${caseX + caseW - 30} ${caseY + 4} Q ${caseX + caseW - 24} ${caseY + 24} ${caseX + caseW - 4} ${caseY + 30} M ${caseX + caseW - 58} ${caseY + 4} Q ${caseX + caseW - 42} ${caseY + 42} ${caseX + caseW - 4} ${caseY + 58}`} />
          </g>
          {/* Dust on the case top and floating motes in the light */}
          <path d={`M ${caseX - 6} ${caseY - 36} q 30 -6 60 0 q 40 -5 80 1 q 50 -4 90 0`} stroke="#E8DCC2" strokeWidth={4} fill="none" opacity={0.6} />
          {DUST.map(([x, y, r, speed, phase], i) => {
            const travel = 260;
            const dy = ((time * speed + phase * 37) % travel);
            const sway = 6 * Math.sin(time * 0.9 + phase);
            const fade = Math.sin(Math.PI * dy / travel);
            return <circle key={i} cx={x + sway} cy={y + 130 - dy} r={r} fill="#FFF4D6" opacity={0.55 * fade} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
