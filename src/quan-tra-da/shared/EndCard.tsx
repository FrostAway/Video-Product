import React from 'react';
import { staticFile } from 'remotion';
import { HEIGHT, WIDTH } from '../series.config';
import { clamp01, type ShotRenderContext } from './shots';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

export interface EpisodeEndCardProps {
  shotTimeSec: number;
}

/**
 * Canonical Quán Trà Đá end card (1.5 s):
 * Full black screen, centered `public/quan-tra-da/logo.png` (340x340),
 * and subtle disclaimer `"Phim hư cấu, mang tính giải trí."` at y=1460 (no text title).
 */
export const EpisodeEndCard: React.FC<EpisodeEndCardProps> = ({
  shotTimeSec,
}) => {
  const fadeIn = clamp01(shotTimeSec / 0.2);
  const textOpacity = 0.6 * fadeIn;
  const logoSize = 340;

  return (
    <g data-part="episode-end-card">
      <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#000000" />
      <image
        href={staticFile('quan-tra-da/logo.png')}
        x={(WIDTH - logoSize) * 0.5}
        y={(HEIGHT - logoSize) * 0.5}
        width={logoSize}
        height={logoSize}
        opacity={fadeIn}
      />
      <text
        x={WIDTH * 0.5}
        y={1460}
        textAnchor="middle"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={32}
        fontWeight={500}
        fill="#FFFFFF"
        opacity={textOpacity}
      >
        Phim hư cấu, mang tính giải trí.
      </text>
    </g>
  );
};

export function renderEpisodeEndCard(ctx: ShotRenderContext): React.ReactNode {
  return <EpisodeEndCard key="episode-end-card" shotTimeSec={ctx.shotTimeSec} />;
}
