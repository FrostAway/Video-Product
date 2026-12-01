import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { DialogueBeat, EpisodeCharacterConfig, MasterAudioConfig } from '../../types';
import { CharacterBridge } from '../CharacterBridge';

export interface BossEmailCardProps {
  richard: EpisodeCharacterConfig;
  activeBeat?: DialogueBeat | null;
  masterAudio?: MasterAudioConfig;
  enterFrame: number;
}

/**
 * Upper-mid zone (top: 8%–42%) Boss Reply-All email card with live lip-syncing
 * Richard avatar on the left and executive email body on the right.
 */
export const BossEmailCard: React.FC<BossEmailCardProps> = ({
  richard,
  activeBeat,
  masterAudio,
  enterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 156,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 920,
          borderRadius: 24,
          backgroundColor: '#F8FAFC',
          border: '3.5px solid #1E293B',
          boxShadow: '0 16px 0 #1E293B, 0 26px 52px rgba(15, 23, 42, 0.38)',
          overflow: 'hidden',
          transform: `translateY(${(1 - pop) * -36}px) scale(${0.88 + pop * 0.12})`,
          opacity: Math.min(1, pop * 1.5),
        }}
      >
        {/* Executive Navy Header Bar */}
        <div
          style={{
            padding: '16px 26px',
            backgroundColor: '#1E3A8A',
            borderBottom: '3.5px solid #1E293B',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 23,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '0.04em',
          }}
        >
          FROM: RICHARD (DIRECTOR) • REPLY ALL
        </div>

        {/* Content Columns */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            padding: '22px 26px',
          }}
        >
          {/* Left Column: Clipped Square Avatar Frame with Live Richard CharacterBridge */}
          <div
            style={{
              position: 'relative',
              width: 230,
              height: 230,
              borderRadius: 20,
              backgroundColor: '#E2E8F0',
              border: '3.5px solid #1E293B',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <svg
              width={230}
              height={230}
              viewBox="0 0 230 230"
              style={{ position: 'absolute', inset: 0 }}
            >
              <CharacterBridge
                character={richard}
                activeBeat={activeBeat}
                masterAudio={masterAudio}
                standaloneSvg={false}
                x={115}
                y={305}
                scale={1.08}
                view="front"
                pose="idle"
                mood="cold_pro"
                rightHandPropOverride="coffee_mug"
              />
            </svg>
          </div>

          {/* Right Column: Executive Email Body */}
          <div
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 33,
              fontWeight: 800,
              lineHeight: 1.32,
              color: '#0F172A',
            }}
          >
            &ldquo;Actually, Brad&rsquo;s cat makes a great point. Keep the coffee
            machine unlocked.&rdquo;
          </div>
        </div>
      </div>
    </div>
  );
};
