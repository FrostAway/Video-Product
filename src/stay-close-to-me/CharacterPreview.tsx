import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
} from 'remotion';
import { MVCharacterA } from './characters/MVCharacterA';
import { MVCharacterB } from './characters/MVCharacterB';
import {
  MVExpression,
  MVLightingTheme,
  MV_LIGHTING_THEMES,
} from './characters/mvCharacterUtils';
import { useMVLipSync } from './lipsync/useMVLipSync';
import { FilmGrainOverlay } from './components/FilmGrainOverlay';
import { LipSyncMode } from './timeline';

const SEGMENT_DURATION = 90;

const HudHeader: React.FC<{
  segment: number;
  title: string;
  subtitle: string;
  accent?: string;
  lightBg?: boolean;
}> = ({ segment, title, subtitle, accent = '#E09F3E', lightBg = false }) => (
  <div
    style={{
      position: 'absolute',
      top: 36,
      left: 56,
      right: 56,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 20,
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      color: lightBg ? '#1F1A17' : '#F8FAFC',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <span
        style={{
          backgroundColor: accent,
          color: '#0B0F17',
          fontWeight: 800,
          fontSize: 20,
          padding: '6px 16px',
          borderRadius: 10,
          letterSpacing: '0.06em',
        }}
      >
        SEGMENT {segment} / 5
      </span>
      <div>
        <div style={{ fontSize: 28, fontWeight: 800 }}>{title}</div>
        <div
          style={{
            fontSize: 18,
            opacity: 0.78,
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>

    <div
      style={{
        fontSize: 16,
        fontWeight: 700,
        letterSpacing: '0.08em',
        opacity: 0.7,
      }}
    >
      CHARACTER PREVIEW & STRESS TEST
    </div>
  </div>
);

/**
 * Segment 1 (0–90): Locked 3-Angle Turnaround
 */
const Segment1Turnaround: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0D1B2A' }}>
      <HudHeader
        segment={1}
        title="Locked 3-Angle Turnaround"
        subtitle="Character A (0deg, 3/4, 90deg) + Character B (3/4, 90deg) — Breathing & Auto-Blink"
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Character A — 0deg, 3/4, 90deg */}
        <MVCharacterA
          idSuffix="seg1-a-0"
          angle="0deg"
          lightingTheme="rainyNight"
          x={260}
          y={740}
          scale={1.55}
        />
        <MVCharacterA
          idSuffix="seg1-a-34"
          angle="3/4"
          facing="right"
          lightingTheme="rainyNight"
          x={620}
          y={740}
          scale={1.55}
        />
        <MVCharacterA
          idSuffix="seg1-a-90"
          angle="90deg"
          facing="right"
          lightingTheme="rainyNight"
          x={960}
          y={740}
          scale={1.55}
        />

        {/* Divider */}
        <line
          x1={1150}
          y1={170}
          x2={1150}
          y2={980}
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={2}
          strokeDasharray="8 8"
        />

        {/* Character B — 3/4, 90deg */}
        <MVCharacterB
          idSuffix="seg1-b-34"
          angle="3/4"
          facing="left"
          lightingTheme="rainyNight"
          x={1360}
          y={740}
          scale={1.55}
        />
        <MVCharacterB
          idSuffix="seg1-b-90"
          angle="90deg"
          facing="left"
          lightingTheme="rainyNight"
          x={1680}
          y={740}
          scale={1.55}
        />
      </svg>

      {/* Angle Labels */}
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'space-around',
          padding: '0 110px',
          fontFamily: 'system-ui, sans-serif',
          fontSize: 22,
          fontWeight: 700,
          color: '#E2E8F0',
        }}
      >
        <span>Char A · 0deg (Front)</span>
        <span>Char A · 3/4</span>
        <span>Char A · 90deg (Profile)</span>
        <span>Char B · 3/4</span>
        <span>Char B · 90deg (Profile)</span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Segment 2 (90–180): SVG Lip-Sync & Jaw Rig Test
 */
const LIP_SYNC_STEPS: Array<{ mode: LipSyncMode; label: string }> = [
  { mode: 'A_SOFT', label: 'A_SOFT — Whisper' },
  { mode: 'A_NORMAL', label: 'A_NORMAL — Pop Vocal' },
  { mode: 'A_STRONG', label: 'A_STRONG — Rock Belt (Max <g id="jaw"> Drop)' },
  { mode: 'A_RAP', label: 'A_RAP — Rapid Co-Articulated Flow' },
  { mode: 'B_SOFT', label: 'B_SOFT — Car Radio Sing-Along' },
];

const Segment2LipSync: React.FC = () => {
  const frame = useCurrentFrame();
  const stepIdx = Math.min(
    LIP_SYNC_STEPS.length - 1,
    Math.floor(frame / 18)
  );
  const activeStep = LIP_SYNC_STEPS[stepIdx];
  const isB = activeStep.mode === 'B_SOFT';
  const aMode: LipSyncMode = isB ? 'NONE' : activeStep.mode;
  const bMode: LipSyncMode = isB ? 'B_SOFT' : 'NONE';
  const { mouthParams, speechCoupling } = useMVLipSync({
    speaker: isB ? 'B' : 'A',
    lipSyncMode: activeStep.mode,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#09152B' }}>
      <HudHeader
        segment={2}
        title="SVG Lip-Sync & Jaw Rig Test"
        subtitle="Cycling A_SOFT, A_NORMAL, A_STRONG, A_RAP, and B_SOFT"
        accent="#38BDF8"
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Left panel: Char A 0deg */}
        <MVCharacterA
          idSuffix="seg2-a-0"
          angle="0deg"
          lipSyncMode={aMode}
          expression={activeStep.mode === 'A_STRONG' ? 'emotionalBrows' : 'neutral'}
          lightingTheme="moonlightOcean"
          x={380}
          y={1140}
          scale={3.5}
        />
        {/* Middle panel: Char A 3/4 */}
        <MVCharacterA
          idSuffix="seg2-a-34"
          angle="3/4"
          facing="right"
          lipSyncMode={aMode}
          expression={activeStep.mode === 'A_STRONG' ? 'emotionalBrows' : 'neutral'}
          lightingTheme="moonlightOcean"
          x={960}
          y={1140}
          scale={3.5}
        />
        {/* Right panel: Char B 3/4 */}
        <MVCharacterB
          idSuffix="seg2-b-34"
          angle="3/4"
          facing="left"
          lipSyncMode={bMode}
          expression={isB ? 'crescentSmile' : 'neutral'}
          lightingTheme="moonlightOcean"
          x={1540}
          y={1140}
          scale={3.5}
        />
      </svg>

      {/* Debug HUD */}
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(10, 15, 28, 0.86)',
          border: '2px solid #38BDF8',
          borderRadius: 16,
          padding: '18px 36px',
          display: 'flex',
          alignItems: 'center',
          gap: 40,
          fontFamily: 'system-ui, sans-serif',
          color: '#F8FAFC',
        }}
      >
        <div>
          <div style={{ fontSize: 14, opacity: 0.65, letterSpacing: '0.08em' }}>
            ACTIVE MODE
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#38BDF8' }}>
            {activeStep.label}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 14, opacity: 0.65, letterSpacing: '0.08em' }}>
            PARAMETRIC MOUTH (OPEN / ROUND)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>
            {(mouthParams?.open ?? 0).toFixed(2)} / {(mouthParams?.round ?? 0).toFixed(2)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 14, opacity: 0.65, letterSpacing: '0.08em' }}>
            SPEECH COUPLING (NOD / BROW)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FDE047' }}>
            {(speechCoupling?.headNodDeg ?? 0).toFixed(1)}deg / {(speechCoupling?.browRaise ?? 0).toFixed(2)}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Segment 3 (180–270): Expressions & Signature Kintsugi Effect
 */
const EXPRESSIONS: MVExpression[] = [
  'neutral',
  'melancholic',
  'crescentSmile',
  'emotionalBrows',
  'eyesClosed',
];

const Segment3ExpressionsAndKintsugi: React.FC = () => {
  const frame = useCurrentFrame();
  const exprIdx = Math.min(EXPRESSIONS.length - 1, Math.floor(frame / 18));
  const activeExpr = EXPRESSIONS[exprIdx];

  const kintsugiProgress = interpolate(frame, [6, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tearProgress = interpolate(frame, [46, 86], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#1B161A' }}>
      <HudHeader
        segment={3}
        title="Expressions & Signature Kintsugi Effect"
        subtitle="Char A: 5 MV Expressions · Char B: Golden Kintsugi Cheek Cracks + Glowing Tear"
        accent="#FBBF24"
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Left: Character A Expression Cycle */}
        <MVCharacterA
          idSuffix="seg3-a"
          angle="3/4"
          facing="right"
          expression={activeExpr}
          lightingTheme="goldenSunset"
          x={560}
          y={1140}
          scale={3.6}
        />

        {/* Divider */}
        <line
          x1={960}
          y1={160}
          x2={960}
          y2={980}
          stroke="rgba(251, 191, 36, 0.24)"
          strokeWidth={2}
        />

        {/* Right: Character B Signature Kintsugi & Tear */}
        <MVCharacterB
          idSuffix="seg3-b"
          angle="3/4"
          facing="left"
          expression="melancholic"
          lightingTheme="goldenSunset"
          kintsugiProgress={kintsugiProgress}
          tearProgress={tearProgress}
          x={1360}
          y={1140}
          scale={3.6}
        />
      </svg>

      {/* Bottom Status */}
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          left: 80,
          right: 80,
          display: 'flex',
          justifyContent: 'space-around',
          fontFamily: 'system-ui, sans-serif',
          color: '#F8FAFC',
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        <span>
          Char A Expression:{' '}
          <strong style={{ color: '#FBBF24' }}>{activeExpr}</strong>
        </span>
        <span>
          Char B Kintsugi:{' '}
          <strong style={{ color: '#FBBF24' }}>
            {Math.round(kintsugiProgress * 100)}%
          </strong>{' '}
          · Tear:{' '}
          <strong style={{ color: '#FDE047' }}>
            {Math.round(tearProgress * 100)}%
          </strong>
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Segment 4 (270–360): MV Lighting & Colored Lineart Stress Test
 */
const LIGHTING_ORDER: Array<{
  theme: MVLightingTheme;
  wearJacket: boolean;
  wearBeanie: boolean;
  hoodieColor: string;
  wardrobeLabel: string;
}> = [
  {
    theme: 'rainyNight',
    wearJacket: false,
    wearBeanie: false,
    hoodieColor: '#A85C68',
    wardrobeLabel: 'Indoor Bedroom · A: Tee (#E8ECEF) · B: Dusty Rose Hoodie (No Beanie)',
  },
  {
    theme: 'moonlightOcean',
    wearJacket: true,
    wearBeanie: true,
    hoodieColor: '#A85C68',
    wardrobeLabel: 'Inner World · A: Open Jacket · B: Dusty Rose Hoodie + Beanie',
  },
  {
    theme: 'sundayMorning',
    wearJacket: false,
    wearBeanie: false,
    hoodieColor: '#1B263B',
    wardrobeLabel: 'Sunday Kitchen · A: Tee (#E8ECEF) · B: Stolen Navy Hoodie (#1B263B)',
  },
  {
    theme: 'neonNoir',
    wearJacket: true,
    wearBeanie: true,
    hoodieColor: '#A85C68',
    wardrobeLabel: '2 AM Drive · A: Open Jacket · B: Dusty Rose Hoodie + Beanie',
  },
  {
    theme: 'goldenSunset',
    wearJacket: true,
    wearBeanie: true,
    hoodieColor: '#A85C68',
    wardrobeLabel: 'Final Chorus · A: Open Jacket · B: Dusty Rose Hoodie + Beanie',
  },
];

const Segment4LightingStressTest: React.FC = () => {
  const frame = useCurrentFrame();
  const themeIdx = Math.min(LIGHTING_ORDER.length - 1, Math.floor(frame / 18));
  const step = LIGHTING_ORDER[themeIdx];
  const themeKey = step.theme;
  const theme = MV_LIGHTING_THEMES[themeKey];
  const isLight = themeKey === 'sundayMorning';
  const tvFlicker =
    themeKey === 'neonNoir' ? 0.14 + Math.abs(Math.sin(frame * 1.4)) * 0.2 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        transition: 'background-color 120ms linear',
      }}
    >
      {/* Neon Noir flickering TV blue / streetlight wash */}
      {themeKey === 'neonNoir' && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(105deg, rgba(56,189,248,0.28) 0%, rgba(10,10,15,0) 48%, rgba(255,107,53,0.3) 100%)',
            opacity: 0.65 + tvFlicker,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Sunday Morning sunbeam */}
      {themeKey === 'sundayMorning' && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(125deg, rgba(253, 224, 71, 0.35) 0%, rgba(255, 243, 224, 0) 65%)',
            pointerEvents: 'none',
          }}
        />
      )}

      <HudHeader
        segment={4}
        title="MV Lighting & Colored Lineart Stress Test"
        subtitle={`${theme.label} · Lineart: ${theme.lineart} (No #000000 outlines)`}
        accent={theme.rimColor}
        lightBg={isLight}
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Intimate Two-Shot Close-Up */}
        <MVCharacterA
          idSuffix="seg4-a"
          angle="3/4"
          facing="right"
          wearJacket={step.wearJacket}
          expression="crescentSmile"
          lightingTheme={themeKey}
          x={740}
          y={1130}
          scale={3.45}
        />
        <MVCharacterB
          idSuffix="seg4-b"
          angle="3/4"
          facing="left"
          wearBeanie={step.wearBeanie}
          hoodieColor={step.hoodieColor}
          expression="crescentSmile"
          lightingTheme={themeKey}
          kintsugiProgress={themeKey === 'goldenSunset' ? 1 : 0.35}
          x={1180}
          y={1130}
          scale={3.45}
        />
      </svg>

      {/* Active Wardrobe Indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: isLight
            ? 'rgba(255, 255, 255, 0.82)'
            : 'rgba(10, 15, 28, 0.82)',
          border: `2px solid ${theme.rimColor}`,
          borderRadius: 14,
          padding: '12px 28px',
          fontFamily: 'system-ui, sans-serif',
          fontSize: 21,
          fontWeight: 700,
          color: isLight ? '#1F1A17' : '#F8FAFC',
          whiteSpace: 'nowrap',
        }}
      >
        {step.wardrobeLabel}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Segment 5 (360–450): Bridge "Glowing Line Art" Mode
 */
const Segment5GlowingLineart: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <HudHeader
        segment={5}
        title='Bridge "Glowing Line Art" Mode'
        subtitle="Pure #000000 background · Char A (90deg) + Char B (0deg) luminous white-gold strokes"
        accent="#FDE047"
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <MVCharacterA
          idSuffix="seg5-a"
          angle="90deg"
          facing="right"
          lipSyncMode="A_SOFT"
          expression="eyesClosed"
          lightingTheme="goldenSunset"
          glowingLineartOnly={true}
          x={600}
          y={1140}
          scale={3.6}
        />
        <MVCharacterB
          idSuffix="seg5-b"
          angle="0deg"
          expression="neutral"
          lightingTheme="goldenSunset"
          kintsugiProgress={1}
          glowingLineartOnly={true}
          x={1320}
          y={1140}
          scale={3.6}
        />
      </svg>
    </AbsoluteFill>
  );
};

export const CharacterPreview: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Sequence from={0} durationInFrames={SEGMENT_DURATION} name="1. Turnaround">
        <Segment1Turnaround />
      </Sequence>
      <Sequence
        from={SEGMENT_DURATION}
        durationInFrames={SEGMENT_DURATION}
        name="2. Lip-Sync & Jaw Rig"
      >
        <Segment2LipSync />
      </Sequence>
      <Sequence
        from={SEGMENT_DURATION * 2}
        durationInFrames={SEGMENT_DURATION}
        name="3. Expressions & Kintsugi"
      >
        <Segment3ExpressionsAndKintsugi />
      </Sequence>
      <Sequence
        from={SEGMENT_DURATION * 3}
        durationInFrames={SEGMENT_DURATION}
        name="4. Lighting & Colored Lineart"
      >
        <Segment4LightingStressTest />
      </Sequence>
      <Sequence
        from={SEGMENT_DURATION * 4}
        durationInFrames={SEGMENT_DURATION}
        name="5. Bridge Glowing Lineart"
      >
        <Segment5GlowingLineart />
      </Sequence>

      <FilmGrainOverlay />
    </AbsoluteFill>
  );
};
