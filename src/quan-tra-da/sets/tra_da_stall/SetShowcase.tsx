import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { TraDaStall } from '../TraDaStall';

export const SET_SHOWCASE_DURATION = 90; // 3s @ 30fps

export interface SetShowcaseProps {
  showAnchors?: boolean;
}

/** `QuanTraDa-Set-Day`: warm daylight, spinning fan, neutral TV on, character-agnostic set (no default stools). */
export const SetShowcaseDay: React.FC<SetShowcaseProps> = ({
  showAnchors = true,
}) => {
  return (
    <AbsoluteFill>
      <TraDaStall lighting="day" fanSpinning showAnchors={showAnchors} />
    </AbsoluteFill>
  );
};

/**
 * `QuanTraDa-Set-PowerOff`: power cuts off at frame 24 — TV switches to black `#111111`
 * and stand fan eases smoothly to a stop over ~1 second (30 frames).
 */
export const SetShowcasePowerOff: React.FC<SetShowcaseProps> = ({
  showAnchors = true,
}) => {
  const frame = useCurrentFrame();
  const powerCutFrame = 24;
  const isPowerOff = frame >= powerCutFrame;

  return (
    <AbsoluteFill>
      <TraDaStall
        lighting={isPowerOff ? 'power_off' : 'day'}
        fanSpinning={!isPowerOff}
        fanStopFrame={powerCutFrame}
        tvOff={isPowerOff}
        showAnchors={showAnchors}
      />
    </AbsoluteFill>
  );
};

/**
 * `QuanTraDa-Set-Night`: night sky, blue-tinted wall, warm distant street lamp glow,
 * stools stacked beside counter, empty table except 1 glass.
 */
export const SetShowcaseNight: React.FC<SetShowcaseProps> = ({
  showAnchors = true,
}) => {
  return (
    <AbsoluteFill>
      <TraDaStall
        lighting="night"
        fanSpinning={false}
        tvOff
        showAnchors={showAnchors}
      />
    </AbsoluteFill>
  );
};
