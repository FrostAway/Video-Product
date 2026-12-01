import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ACTS, FPS, PALETTE, SHOTS } from '../constants';

const ACT_SHOWN = ACTS.act4;
const ACT_SHOTS = SHOTS.filter((s) => s.act === 4);

export const Act4: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = ACT_SHOWN.from + localFrame;
  const globalSeconds = (globalFrame / FPS).toFixed(2);

  const currentShot =
    ACT_SHOTS.find(
      (s) =>
        localFrame >= s.startFrame - ACT_SHOWN.from &&
        localFrame < s.endFrame - ACT_SHOWN.from
    ) ?? ACT_SHOTS[ACT_SHOTS.length - 1];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.morningSun,
        color: PALETTE.nightBlue,
        fontFamily: '"Inter", "Segoe UI", sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 36,
          left: 44,
          padding: '14px 20px',
          borderRadius: 10,
          backgroundColor: 'rgba(255, 255, 255, 0.72)',
          border: `1px solid ${PALETTE.warmLamp}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 600, color: PALETTE.goldenHour }}>
          {ACT_SHOWN.name} — Morning Sun ({PALETTE.morningSun})
        </div>
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          {currentShot.id} · {currentShot.label}
        </div>
        <div style={{ fontSize: 15, opacity: 0.85 }}>
          Time: {globalSeconds}s | Global Frame: {globalFrame} | Local Frame:{' '}
          {localFrame}
        </div>
      </div>
    </AbsoluteFill>
  );
};
