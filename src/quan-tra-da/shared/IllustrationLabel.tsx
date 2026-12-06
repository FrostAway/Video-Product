import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

/**
 * Series "HÌNH MINH HỌA" overlay for reconstructed / AI-generated incident images (Quán Trà Đá).
 * Bold white text on a compact semi-transparent dark box, horizontally centered at `centerX`, vertically
 * centered at `centerY` (screen px on the 1080×1920 canvas). Static: no animation, so it never flickers
 * across shot boundaries. Place it near the upper-center of the displayed image, inside the safe area.
 */
export const IllustrationLabel: React.FC<{ centerX?: number; centerY: number; text?: string; fontSize?: number }> = ({
  centerX = 540, centerY, text = 'HÌNH MINH HỌA', fontSize = 40,
}) => (
  <div data-ui="illustration-label" style={{
    position: 'absolute', left: centerX, top: centerY, transform: 'translate(-50%, -50%)',
    padding: '10px 26px', borderRadius: 10, background: 'rgba(10, 12, 14, 0.62)',
    border: '2px solid rgba(255, 255, 255, 0.28)', color: '#FFFFFF', whiteSpace: 'nowrap',
    fontFamily: VIETNAMESE_FONT_FAMILY, fontSize, fontWeight: 800, letterSpacing: 1.5, lineHeight: 1.15,
    textShadow: '0 1px 3px rgba(0, 0, 0, 0.6)',
  }}>{text}</div>
);
