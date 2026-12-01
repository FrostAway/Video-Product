import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { CharacterAdapter } from '../../shared/CharacterAdapter';
import { CozyCaption } from '../../shared/components/CozyCaption';
import { CozyScene } from '../../shared/components/CozyScene';
import { FloatingProp } from '../../shared/components/FloatingProp';
import { MoodOverlay } from '../../shared/components/MoodOverlay';
import { COZY_PALETTES } from '../../shared/theme';

export const TemplateEpisode: React.FC = () => {
  const frame = useCurrentFrame();

  const isWarmPhase = frame >= 150;
  const breatheY = Math.sin(frame * 0.06) * 4;
  const bgOpacityWarm = interpolate(frame, [90, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${COZY_PALETTES.eveningTired.bgTop} 0%, ${COZY_PALETTES.eveningTired.bgBottom} 100%)`,
      }}
    >
      {/* Warm evening room gradient fading in */}
      <AbsoluteFill
        style={{
          opacity: bgOpacityWarm,
          background: `linear-gradient(180deg, ${COZY_PALETTES.warmHealing.bgTop} 0%, ${COZY_PALETTES.warmHealing.bgBottom} 100%)`,
        }}
      />

      {/* Ambient floating dust motes */}
      <FloatingProp
        amplitudeY={12}
        amplitudeX={6}
        speed={0.04}
        phase={0.5}
        style={{
          position: 'absolute',
          top: 460,
          left: 220,
          width: 14,
          height: 14,
          borderRadius: '50%',
          backgroundColor: COZY_PALETTES.warmHealing.gold,
          opacity: 0.35 + bgOpacityWarm * 0.4,
        }}
      >
        <div />
      </FloatingProp>
      <FloatingProp
        amplitudeY={14}
        amplitudeX={8}
        speed={0.035}
        phase={2.1}
        style={{
          position: 'absolute',
          top: 580,
          right: 240,
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: COZY_PALETTES.warmHealing.cream,
          opacity: 0.25 + bgOpacityWarm * 0.45,
        }}
      >
        <div />
      </FloatingProp>

      {/* Character rendered via CharacterAdapter */}
      <CharacterAdapter
        characterId="preset-02-lan"
        view="three_quarter_left"
        pose={isWarmPhase ? 'hands_clasped' : 'idle'}
        emotion={isWarmPhase ? 'dreamy' : 'sad'}
        y={1140 + breatheY}
        scale={2.05}
      />

      {/* Cool-to-warm lighting transition */}
      <MoodOverlay startFrame={75} endFrame={210} />

      {/* Beat 1: Evening reflection */}
      <CozyScene from={0} durationInFrames={150} name="Beat 1 - Evening">
        <CozyCaption
          text="You don't have to carry today into tonight."
          position="bottom"
        />
      </CozyScene>

      {/* Beat 2: Warm healing reassurance */}
      <CozyScene from={150} durationInFrames={150} name="Beat 2 - Healing">
        <CozyCaption
          text="Rest is part of healing, too."
          subtext="Breathe out slowly."
          position="bottom"
          variant="quote"
        />
      </CozyScene>
    </AbsoluteFill>
  );
};
