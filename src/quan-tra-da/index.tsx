import React from 'react';
import { Folder } from 'remotion';
import { EPISODES } from './episodes';
import { QuanTraDaSharedCompositions } from './shared/compositions';
import { VarCourtCompositions } from './var-court/compositions';

/**
 * Single root entry for "Quán Trà Đá" in `src/Root.tsx`.
 * Renders the shared compositions, tea-stall episodes, and VAR Court subproject.
 */
export const QuanTraDaCompositions: React.FC = () => {
  return (
    <Folder name="Quan-Tra-Da">
      <QuanTraDaSharedCompositions />
      {EPISODES.map((EpisodeFolder, idx) => (
        <EpisodeFolder key={idx} />
      ))}
      <VarCourtCompositions />
    </Folder>
  );
};

export * from './series.config';
export * from './shared/types';
export * from './shared/Subtitle';
export * from './characters';
export * from './voiceConfig';
export * from './sets/TraDaStall';
export * from './sets/Teapot';
export * from './sets/tra_da_stall/anchors';
export * from './sets/tra_da_stall/Building';
export * from './sets/tra_da_stall/PowerPoleWires';
export * from './sets/tra_da_stall/BangTree';
export * from './sets/tra_da_stall/Counter';
export * from './sets/tra_da_stall/SmallTv';
export * from './sets/tra_da_stall/StandFan';
export * from './sets/tra_da_stall/CounterItems';
export * from './sets/tra_da_stall/LowTable';
export * from './sets/tra_da_stall/PlasticStool';
export * from './sets/tra_da_stall/TeaGlass';
export * from './sets/tra_da_stall/SeedPlate';
export * from './sets/tra_da_stall/Pavement';
export * from './sets/tra_da_stall/ForegroundBike';
export {
  SET_SHOWCASE_DURATION,
  SetShowcaseDay,
  SetShowcaseNight,
  SetShowcasePowerOff,
} from './sets/tra_da_stall/SetShowcase';
export { CastLineup, Episode01 } from './episodes/ep01-mua-tai/Episode';
export {
  PROP_SHOWCASE_DURATION,
  PropShowcase,
} from './episodes/ep01-mua-tai/PropShowcase';
export {
  STAGING_SHOWCASE_DURATION,
  StagingShowcase,
} from './episodes/ep01-mua-tai/StagingShowcase';
export { EP01_STAGING } from './episodes/ep01-mua-tai/staging';
export {
  EP01_MASTER_AUDIO_PATH,
  EP01_TOTAL_DURATION_SEC,
  EPISODE as EP01_SCRIPT,
} from './episodes/ep01-mua-tai/script';
