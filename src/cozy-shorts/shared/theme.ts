export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/**
 * Safe-zone padding (px) for 1080x1920 YouTube Shorts so captions and key
 * visuals stay clear of the top bar, bottom description/title, and right-hand
 * action buttons.
 */
export const SHORTS_SAFE_ZONE = {
  top: 220,
  bottom: 420,
  left: 72,
  right: 160,
} as const;

export const COZY_PALETTES = {
  eveningTired: {
    bgTop: '#24293E',
    bgBottom: '#3A405A',
    slate: '#3A405A',
    mutedUmber: '#685044',
    coolTint: 'rgba(58, 64, 90, 0.58)',
    textPrimary: '#EDEAE4',
    textSecondary: '#C5C6D0',
  },
  warmHealing: {
    bgTop: '#3B2C28',
    bgBottom: '#685044',
    cream: '#FFF3E2',
    amber: '#F4A261',
    gold: '#FFB703',
    lampGlow: 'rgba(244, 162, 97, 0.34)',
    goldenTint: 'rgba(255, 183, 3, 0.22)',
    textPrimary: '#FFF3E2',
    textSecondary: '#F8D8B0',
    captionBg: 'rgba(36, 28, 25, 0.72)',
  },
} as const;
