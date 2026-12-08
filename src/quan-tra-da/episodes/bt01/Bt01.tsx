import React, { useMemo } from 'react';
import { fromTextAndDuration, sampleMouth } from '@pinla/character-kit/lipsync';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import blingSfx from '../../assets/sfx/bling.wav';
import streetAmbienceSfx from '../../assets/sfx/street_ambience.wav';
import {
  getRentCounterChangeTimes,
  NewsPanel,
  RentCounter,
  TabletProp,
  TvLoop,
  WS_CAMERA,
  type CharacterOverrides,
} from '../../ban-tin';
import { ChuBay, Luc } from '../../characters';
import { TraDaStall } from '../../sets/TraDaStall';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { withLowElbowPole } from '../../shared/shots/armIk';
import { SubtitleTrack } from '../../shared/shots/SubtitleTrack';
import type { SeriesEpisodeProps } from '../../shared/types';
import { BT01_BEATS, BT01_USE_AUDIO } from './dialogue';
import { DebtTallyPage } from './props';
import {
  BT01_SCENES,
  computeLucOutfitContinuity,
  computePanelContinuity,
  computeTallyCount,
  evaluateBt01Scenes,
  mergeBt01Scenes,
} from './scenes';
import { BT01_STAGING, BT01_TABLE_OFFSET_Y, pctX, pctY } from './staging';

/**
 * News-recap Issue 01 ("Tin Nóng Như Trà… Đá", id `bt01`), 1920x1080 @ 30fps.
 * Composition shell only: merges `BT01_SCENES` and renders set, cast, camera, overlays, and audio.
 */
export const Bt01: React.FC<SeriesEpisodeProps> = ({
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const fanMaskId = React.useId();

  const timeline = useMemo(() => mergeBt01Scenes(BT01_SCENES, BT01_BEATS), []);
  const { resolvedShots, shotStartById, shotEndById, rentSteps, panelCues, layerChanges, sfxCues } = timeline;

  const activeEntry = useMemo(() => {
    for (let i = 0; i < resolvedShots.length; i++) {
      const entry = resolvedShots[i];
      if (timeSec >= entry.startSec && timeSec < entry.endSec) return entry;
    }
    return resolvedShots[resolvedShots.length - 1];
  }, [resolvedShots, timeSec]);

  const { shot: activeShot, scene: activeScene, startSec: shotStartSec, endSec: shotEndSec } = activeEntry;
  const shotElapsedSec = Math.max(0, timeSec - shotStartSec);
  const shotDurSec = Math.max(0.05, shotEndSec - shotStartSec);

  const activeBeat = useMemo(() => {
    for (const b of BT01_BEATS) {
      if (b.startSec !== undefined && b.endSec !== undefined && timeSec >= b.startSec && timeSec <= b.endSec) {
        return b;
      }
    }
    return null;
  }, [timeSec]);

  const activeMouthParams = useMemo(() => {
    if (!activeBeat || activeBeat.startSec === undefined || activeBeat.endSec === undefined) return undefined;
    const track = fromTextAndDuration(
      activeBeat.textVn,
      activeBeat.startSec,
      Math.max(0.1, activeBeat.endSec - activeBeat.startSec)
    );
    return sampleMouth(track, timeSec);
  }, [activeBeat, timeSec]);

  const mouthFor = (speakerId: string) => {
    if (!activeBeat) return undefined;
    if (activeBeat.chorusSpeakers?.includes(speakerId as never)) return activeMouthParams;
    return activeBeat.speakerId === speakerId ? activeMouthParams : undefined;
  };

  const rentChangeTimes = useMemo(() => getRentCounterChangeTimes(rentSteps), [rentSteps]);
  const tallyCount = useMemo(
    () => computeTallyCount(BT01_SCENES, shotStartById, timeSec),
    [shotStartById, timeSec]
  );
  const panelState = useMemo(
    () => computePanelContinuity(panelCues, shotStartById, timeSec),
    [panelCues, shotStartById, timeSec]
  );
  const baseLucOutfit = useMemo(
    () => computeLucOutfitContinuity(layerChanges, timeSec),
    [layerChanges, timeSec]
  );

  // Lực taps tablet with CHAR-LEFT hand at every panel content open/flip (~0.35 s)
  const isTappingTablet =
    panelState.currentCue !== null &&
    timeSec >= panelState.lastContentChangeSec &&
    timeSec < panelState.lastContentChangeSec + 0.35;

  const sceneOut = evaluateBt01Scenes(BT01_SCENES, activeScene, {
    frame,
    fps,
    timeSec,
    shotId: activeShot.id,
    framing: activeShot.framing,
    shotStartSec,
    shotEndSec,
    shotElapsedSec,
    shotDurSec,
    activeBeat,
    mouthFor,
    shotStartById,
    shotEndById,
    fanMaskId,
    isTappingTablet,
    tallyCount,
  });

  const { atRest } = BT01_STAGING;
  const tabletX = pctX(atRest.luc.tabletScreenAnchor.xPct);
  const tabletY = pctY(atRest.luc.tabletScreenAnchor.yPct);
  const chuBaySpeaking = activeBeat?.speakerId === 'chu_bay';

  const showRentCounter =
    timeSec >= (shotStartById.get('S08') ?? 9999) &&
    activeShot.framing !== 'CARD' &&
    activeShot.framing !== 'INSERT';
  const showNewsPanel = activeShot.framing === 'WS';

  const lucOv: CharacterOverrides = sceneOut.lucOverrides ?? {};
  const chuOv: CharacterOverrides = sceneOut.chuBayOverrides ?? {};
  const tabletHolder = sceneOut.tabletHolder ?? 'luc';
  const lucHoldsTablet = tabletHolder === 'luc';

  const finalLucOutfit = useMemo(() => {
    let o = lucOv.outfitOverride ?? baseLucOutfit;
    if (lucOv.hideHelmet) o = { ...o, headwear: null };
    if (lucOv.tieOffsetDeg !== undefined) {
      o = { ...o, dressShirt: { ...o.dressShirt, tieOffsetDeg: lucOv.tieOffsetDeg } };
    }
    return o;
  }, [baseLucOutfit, lucOv.hideHelmet, lucOv.outfitOverride, lucOv.tieOffsetDeg]);

  const isOneHandTablet = Boolean(isTappingTablet || lucOv.isOneHandTablet);
  const lucLeftArmTarget =
    lucOv.leftArmTarget ??
    (lucHoldsTablet
      ? isTappingTablet
        ? withLowElbowPole({ x: -6, y: 26, elbowBend: -0.62 }, 122, 'left')
        : withLowElbowPole({ x: 24, y: 44, elbowBend: -0.58 }, 122, 'left')
      : undefined);
  const lucRightArmTarget =
    lucOv.rightArmTarget ??
    (lucHoldsTablet
      ? withLowElbowPole({ x: -24, y: 44, elbowBend: 0.58 }, 122, 'right')
      : undefined);

  return (
    <AbsoluteFill style={{ backgroundColor: '#111111' }}>
      {BT01_USE_AUDIO && (
        <>
          <Audio src={staticFile('quan-tra-da/audio/bt01_master_voice.wav')} />
          <Audio
            src={streetAmbienceSfx}
            loop
            volume={() => sceneOut.ambienceVolume ?? (activeBeat ? 0.08 : 0.2)}
          />
          {sfxCues.map((cue) => {
            const durFrames =
              cue.endSec !== undefined
                ? Math.max(1, Math.round((cue.endSec - cue.atSec) * fps))
                : cue.durationInFrames;
            return (
              <Sequence
                key={cue.key}
                from={Math.max(0, Math.round(cue.atSec * fps))}
                durationInFrames={durFrames}
              >
                <Audio src={cue.src} volume={cue.volume} loop={cue.loop} />
              </Sequence>
            );
          })}
          {rentChangeTimes.map((atSec, idx) => (
            <Sequence
              key={`rent-sfx-${idx}`}
              from={Math.max(0, Math.round(atSec * fps))}
              durationInFrames={36}
            >
              <Audio src={blingSfx} volume={0.45} />
            </Sequence>
          ))}
        </>
      )}

      {sceneOut.fullScreenReplace ?? (
        <TraDaStall
          aspect="landscape"
          lighting="day"
          fanSpinning
          camera={sceneOut.camera ?? WS_CAMERA}
          tableOffsetY={BT01_TABLE_OFFSET_Y}
          counterLayout={BT01_STAGING.counterLayout}
          tvScreen={<TvLoop />}
          behindCounter={
            <g data-cast="behind_counter_layer">
              <Luc
                instanceId="bt01-luc"
                x={atRest.luc.portraitX}
                y={atRest.luc.portraitY}
                scale={atRest.luc.scale}
                view="front"
                outfit={finalLucOutfit}
                gesture={
                  lucOv.gesture ??
                  (lucHoldsTablet
                    ? isTappingTablet
                      ? 'tap_tablet'
                      : 'hold_tablet_two_hands'
                    : 'idle')
                }
                poseSide={lucHoldsTablet && isTappingTablet ? 'left' : undefined}
                tabletAnchorSide={
                  lucHoldsTablet
                    ? (lucOv.tabletAnchorSide ?? (isOneHandTablet ? 'right' : 'both'))
                    : undefined
                }
                handGesture={lucOv.handGesture}
                leftHandGesture={
                  lucOv.leftHandGesture ?? (lucHoldsTablet && isTappingTablet ? 'point' : undefined)
                }
                leftHandCountFingers={lucOv.leftHandCountFingers}
                leftArmTarget={lucLeftArmTarget}
                rightArmTarget={lucRightArmTarget}
                leftLegTarget={lucOv.leftLegTarget}
                rightLegTarget={lucOv.rightLegTarget}
                seatDropOverride={0}
                emotion={lucOv.emotion ?? 'newsreader'}
                showSweatDrop={lucOv.showSweatDrop}
                blinkOverride={lucOv.blinkOverride}
                headPitchOffset={lucOv.headPitchOffset ?? 0}
                headTiltOffset={lucOv.headTiltOffset ?? 0}
                bodyLeanOffset={lucOv.bodyLeanOffset ?? 0}
                eyeLookX={lucOv.eyeLookX ?? 0}
                eyeLookY={lucOv.eyeLookY ?? 0.15}
                squashYOffset={lucOv.squashYOffset ?? 0}
                secondary={lucOv.secondary}
                mouthOverride={lucOv.mouthOverride}
                customSlots={{
                  torsoFront: lucOv.torsoFrontSlot,
                  leftHand: lucOv.leftHandSlot,
                  rightHand: lucOv.rightHandSlot,
                  tablet: lucHoldsTablet ? (
                    <g>
                      <TabletProp
                        headWidth={84}
                        tilt={lucOv.tabletTilt ?? 0.45}
                        x={lucOv.tabletOffsetX ?? (isOneHandTablet ? 46 : 0)}
                        y={lucOv.tabletOffsetY ?? (isOneHandTablet ? 25 : 21)}
                      />
                      {lucOv.tabletExtraNode}
                    </g>
                  ) : undefined,
                }}
                mouthParams={mouthFor('luc')}
              />
              {sceneOut.behindCounterNodes}
            </g>
          }
          onTable={
            <g>
              <DebtTallyPage
                tallyCount={tallyCount}
                x={atRest.chu_bay.portraitX + 12}
                y={1216}
                scale={0.28}
                rotationDeg={-6}
              />
              {tabletHolder === 'counter' && (
                <g transform={`translate(${atRest.luc.portraitX}, 1212) scale(0.75)`}>
                  <TabletProp headWidth={84} tilt={0.85} />
                </g>
              )}
            </g>
          }
          overlay={
            <g data-layer="bt01_overlays">
              {sceneOut.overlayNodes}
              <RentCounter timeSec={timeSec} steps={rentSteps} visible={showRentCounter} />
              {showNewsPanel && (
                <NewsPanel
                  mode={panelState.mode}
                  prevMode={panelState.prevMode}
                  modeChangeSec={panelState.modeChangeSec}
                  content={panelState.currentCue?.content ?? null}
                  prevContent={panelState.prevCue?.content ?? null}
                  contentChangeSec={panelState.lastContentChangeSec}
                  fastFlip={panelState.currentCue?.fastFlip}
                  theme={panelState.currentCue?.theme ?? 'default'}
                  tickerText={panelState.currentCue?.tickerText ?? null}
                  fromTablet={{ x: tabletX, y: tabletY, openAtSec: panelState.s09Start }}
                  timeSec={timeSec}
                />
              )}
            </g>
          }
        >
          <defs>
            <mask id={fanMaskId}>
              <rect x={-420} y={500} width={1920} height={1200} fill="#FFFFFF" />
              <circle cx={112} cy={845} r={68} fill="#000000" />
              <rect x={102} y={885} width={20} height={205} fill="#000000" />
            </mask>
          </defs>

          {sceneOut.behindChuBayNodes}
          <PlasticStool x={atRest.chu_bay.portraitX} y={atRest.chu_bay.stoolY} color="#D63A2F" scale={1.15} />
          <ChuBay
            instanceId="bt01-chu-bay"
            x={chuOv.x ?? atRest.chu_bay.portraitX}
            y={chuOv.y ?? atRest.chu_bay.portraitY}
            scale={chuOv.scale ?? atRest.chu_bay.scale}
            view={chuOv.view ?? 'front'}
            gesture={chuOv.gesture ?? 'sit_low_stool'}
            emotion={chuOv.emotion ?? 'flat'}
            outfit={chuOv.outfitOverride ?? { glassesPosition: 'low' }}
            headTiltOffset={chuOv.headTiltOffset ?? (chuBaySpeaking ? 8 : 0)}
            headPitchOffset={chuOv.headPitchOffset ?? (chuBaySpeaking ? -12 : 0)}
            bodyLeanOffset={chuOv.bodyLeanOffset ?? 0}
            eyeLookX={chuOv.eyeLookX ?? (chuBaySpeaking ? 0.65 : 0)}
            eyeLookY={chuOv.eyeLookY ?? (chuBaySpeaking ? -0.6 : 0.1)}
            squashYOffset={chuOv.squashYOffset ?? 0}
            handGesture={chuOv.handGesture}
            leftHandGesture={chuOv.leftHandGesture}
            rightHandCountFingers={chuOv.rightHandCountFingers}
            leftHandCountFingers={chuOv.leftHandCountFingers}
            leftArmTarget={chuOv.leftArmTarget}
            rightArmTarget={chuOv.rightArmTarget}
            leftLegTarget={chuOv.leftLegTarget}
            rightLegTarget={chuOv.rightLegTarget}
            customSlots={(() => {
              const rightHand =
                chuOv.rightHandSlot ??
                undefined;
              return chuOv.leftHandSlot || rightHand
                ? { leftHand: chuOv.leftHandSlot, rightHand }
                : undefined;
            })()}
            mouthParams={mouthFor('chu_bay')}
          />
          {tabletHolder === 'chu_bay' && (
            <ChuBay
              instanceId="bt01-chu-bay-tablet-arm"
              x={chuOv.x ?? atRest.chu_bay.portraitX}
              y={chuOv.y ?? atRest.chu_bay.portraitY}
              scale={chuOv.scale ?? atRest.chu_bay.scale}
              view={chuOv.view ?? 'front'}
              gesture={chuOv.gesture ?? 'sit_low_stool'}
              emotion={chuOv.emotion ?? 'flat'}
              outfit={chuOv.outfitOverride ?? { glassesPosition: 'low' }}
              handGesture={chuOv.handGesture}
              leftArmTarget={chuOv.leftArmTarget}
              rightArmTarget={chuOv.rightArmTarget}
              renderLayer="near_arm_front"
              customSlots={{
                rightHand: (
                  <g transform="scale(0.78)">
                    <TabletProp headWidth={84} tilt={chuOv.tabletTilt ?? 0} />
                  </g>
                ),
              }}
            />
          )}

          {sceneOut.stageNodes}
        </TraDaStall>
      )}
      {showSubtitles && activeShot.framing !== 'CARD' && (
        <SubtitleTrack
          beats={BT01_BEATS}
          textField="textVn"
          maxCharsPerLine={52}
          maxLines={2}
          bottomPx={48}
          leftPx={160}
          rightPx={160}
          fontSize={42}
        />
      )}
    </AbsoluteFill>
  );
};
