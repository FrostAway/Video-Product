import React from 'react';
import { AbsoluteFill, Composition, Folder } from 'remotion';
import {
  QUAN_TRA_DA_VIDEO_CONFIG,
  SERIES_TITLE,
  SHORTS_SAFE_ZONE,
} from '../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../shared/Subtitle';
import {
  AndoniIraolaShowcase,
  COACH_SHOWCASE_FRAMES,
  CoachComparison,
  XabiAlonsoShowcase,
} from './showcases/CoachShowcases';

const VarCourtProjectPreview: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000', color: '#fff' }}>
    <AbsoluteFill
      style={{
        inset: `${SHORTS_SAFE_ZONE.top}px ${SHORTS_SAFE_ZONE.right}px ${SHORTS_SAFE_ZONE.bottom}px ${SHORTS_SAFE_ZONE.left}px`,
        width: 'auto',
        height: 'auto',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: VIETNAMESE_FONT_FAMILY,
        gap: 16,
      }}
    >
      <div style={{ fontSize: 86, fontWeight: 800 }}>PHIÊN TÒA VAR</div>
      <div style={{ fontSize: 40, fontWeight: 500 }}>{SERIES_TITLE}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const VarCourtCompositions: React.FC = () => (
  <Folder name="Var-Court">
    <Composition
      id="VarCourtProjectPreview"
      component={VarCourtProjectPreview}
      durationInFrames={90}
      {...QUAN_TRA_DA_VIDEO_CONFIG}
    />
    <Folder name="Showcases">
      <Composition
        id="VarCourtXabiAlonsoShowcase"
        component={XabiAlonsoShowcase}
        durationInFrames={COACH_SHOWCASE_FRAMES}
        {...QUAN_TRA_DA_VIDEO_CONFIG}
      />
      <Composition
        id="VarCourtAndoniIraolaShowcase"
        component={AndoniIraolaShowcase}
        durationInFrames={COACH_SHOWCASE_FRAMES}
        {...QUAN_TRA_DA_VIDEO_CONFIG}
      />
      <Composition
        id="VarCourtCoachComparison"
        component={CoachComparison}
        durationInFrames={COACH_SHOWCASE_FRAMES}
        {...QUAN_TRA_DA_VIDEO_CONFIG}
      />
    </Folder>
  </Folder>
);
