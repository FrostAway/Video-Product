import { PoppingWordCaptionsComposition } from './PoppingWordCaptionsComposition';
import React from 'react';
import { Composition, Folder, Still } from 'remotion';
import {
  DEFAULT_RIG_SHOWCASE_PROPS,
  RigShowcase,
} from './compositions/RigShowcase';
import {
  DEFAULT_ROMANTIC_MV_6VIEWS_PROPS,
  RomanticMV6ViewsDemo,
} from './compositions/RomanticMV6ViewsDemo';
import {
  DEFAULT_WALK_RUN_DEMO_PROPS,
  WalkRunDemo,
} from './compositions/WalkRunDemo';
import { CharacterLineup } from './compositions/CharacterLineup';
import { UpgradesShowcaseDemo } from './compositions/UpgradesShowcaseDemo';
import { DynamicAnkleDemo } from './compositions/DynamicAnkleDemo';
import { ObjectInteractionDemo } from './compositions/ObjectInteractionDemo';
import { AdvancedInteractionDemo } from './compositions/AdvancedInteractionDemo';
import { SlumpDesk6ViewsDemo } from './compositions/SlumpDesk6ViewsDemo';
import {
  FPS as OFFICE_FPS,
  HEIGHT as OFFICE_HEIGHT,
  WIDTH as OFFICE_WIDTH,
  computeEpisodeDurationInFrames,
} from './office-english-series/config';
import { Episode01 } from './office-english-series/episodes/ep01/Episode01';
import { EP01_DATA } from './office-english-series/episodes/ep01/scriptData';
import { Episode02 } from './office-english-series/episodes/ep02/Episode02';
import { EP02_DATA } from './office-english-series/episodes/ep02/scriptData';
import { Episode03 } from './office-english-series/episodes/ep03/Episode03';
import { EP03_DATA } from './office-english-series/episodes/ep03/scriptData';
import { Episode04 } from './office-english-series/episodes/ep04/Episode04';
import { EP04_DATA } from './office-english-series/episodes/ep04/scriptData';
import { Episode05 } from './office-english-series/episodes/ep05/Episode05';
import { EP05_DATA } from './office-english-series/episodes/ep05/scriptData';
import { Episode06 } from './office-english-series/episodes/ep06/Episode06';
import { EP06_DATA } from './office-english-series/episodes/ep06/scriptData';
import { ALittleLessFar, ALittleLessFarAct } from './a-little-less-far/ALittleLessFar';
import {
  FPS as ALLF_FPS,
  HEIGHT as ALLF_HEIGHT,
  TOTAL_FRAMES as ALLF_TOTAL_FRAMES,
  WIDTH as ALLF_WIDTH,
} from './a-little-less-far/constants';
import { BeatCalibrator as ALLFBeatCalibrator } from './a-little-less-far/previews/BeatCalibrator';
import { CAST_SHEET_PAGE, CAST_SHEET_PAGES, CastSheet as ALLFCastSheet } from './a-little-less-far/previews/CastSheet';
import { CRAFT_VIGNETTES, CRAFT_VIGNETTE_LEN, CraftShowcase as ALLFCraftShowcase } from './a-little-less-far/previews/CraftShowcase';
import { HUY_ROOM_PREVIEW_LEN, SetHuyRoom as ALLFSetHuyRoom } from './a-little-less-far/previews/SetHuyRoom';
import { HUY_KITCHEN_PREVIEW_LEN, SetHuyKitchen as ALLFSetHuyKitchen } from './a-little-less-far/previews/SetHuyKitchen';
import { ARCH_OFFICE_PREVIEW_LEN, SetArchOffice as ALLFSetArchOffice } from './a-little-less-far/previews/SetArchOffice';
import { GAP_TESTS_TOTAL, GapTests as ALLFGapTests, IDLE_LIFE_LEN, IdleLife as ALLFIdleLife } from './a-little-less-far/previews/GapTests';
import { ACTS as ALLF_ACTS } from './a-little-less-far/timeline/timeline';
import { QuanTraDaCompositions } from './quan-tra-da';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RomanticMV6ViewsDemo"
        component={RomanticMV6ViewsDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_ROMANTIC_MV_6VIEWS_PROPS}
      />
      <Composition
        id="WalkRunDemo"
        component={WalkRunDemo}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_WALK_RUN_DEMO_PROPS}
      />
      <Composition
        id="RigShowcase"
        component={RigShowcase}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_RIG_SHOWCASE_PROPS}
      />
      <Composition
        id="CharacterLineup"
        component={CharacterLineup}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ batch: 'batch3' as const }}
      />
      <Composition
        id="UpgradesShowcaseDemo"
        component={UpgradesShowcaseDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DynamicAnkleDemo"
        component={DynamicAnkleDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ObjectInteractionDemo"
        component={ObjectInteractionDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AdvancedInteractionDemo"
        component={AdvancedInteractionDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Still
        id="SlumpDesk6ViewsDemo"
        component={SlumpDesk6ViewsDemo}
        width={1920}
        height={1080}
      />

      <Folder name="Office-English-Series">
        <Composition
          id={EP01_DATA.id}
          component={Episode01}
          durationInFrames={computeEpisodeDurationInFrames(EP01_DATA)}
          fps={EP01_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id={EP02_DATA.id}
          component={Episode02}
          durationInFrames={computeEpisodeDurationInFrames(EP02_DATA)}
          fps={EP02_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id={EP03_DATA.id}
          component={Episode03}
          durationInFrames={computeEpisodeDurationInFrames(EP03_DATA)}
          fps={EP03_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id={EP04_DATA.id}
          component={Episode04}
          durationInFrames={computeEpisodeDurationInFrames(EP04_DATA)}
          fps={EP04_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id={EP05_DATA.id}
          component={Episode05}
          durationInFrames={computeEpisodeDurationInFrames(EP05_DATA)}
          fps={EP05_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id={EP06_DATA.id}
          component={Episode06}
          durationInFrames={computeEpisodeDurationInFrames(EP06_DATA)}
          fps={EP06_DATA.fps ?? OFFICE_FPS}
          width={OFFICE_WIDTH}
          height={OFFICE_HEIGHT}
        />
        <Composition
          id="PoppingWordCaptionsComposition"
          component={PoppingWordCaptionsComposition}
          durationInFrames={210}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="a-little-less-far">
        <Composition
          id="ALittleLessFar"
          component={ALittleLessFar}
          durationInFrames={ALLF_TOTAL_FRAMES}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        {ALLF_ACTS.map((a) => (
          <Composition
            key={a.key}
            id={`ALLF-Act${a.n}`}
            component={ALittleLessFarAct}
            durationInFrames={a.durationInFrames}
            fps={ALLF_FPS}
            width={ALLF_WIDTH}
            height={ALLF_HEIGHT}
            defaultProps={{ act: a.n }}
          />
        ))}
        <Composition
          id="ALLF-CastSheet"
          component={ALLFCastSheet}
          durationInFrames={CAST_SHEET_PAGE * CAST_SHEET_PAGES}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-GapTests"
          component={ALLFGapTests}
          durationInFrames={GAP_TESTS_TOTAL}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-CraftShowcase"
          component={ALLFCraftShowcase}
          durationInFrames={CRAFT_VIGNETTES * CRAFT_VIGNETTE_LEN}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
          defaultProps={{ grain: 'turbulence' as const, overlay: true, logLow: false }}
        />
        <Composition
          id="ALLF-Set-HuyRoom"
          component={ALLFSetHuyRoom}
          durationInFrames={HUY_ROOM_PREVIEW_LEN}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-Set-HuyKitchen"
          component={ALLFSetHuyKitchen}
          durationInFrames={HUY_KITCHEN_PREVIEW_LEN}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-Set-ArchOffice"
          component={ALLFSetArchOffice}
          durationInFrames={ARCH_OFFICE_PREVIEW_LEN}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-IdleLife"
          component={ALLFIdleLife}
          durationInFrames={IDLE_LIFE_LEN}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
        <Composition
          id="ALLF-BeatCalibrator"
          component={ALLFBeatCalibrator}
          durationInFrames={ALLF_TOTAL_FRAMES}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
      </Folder>

      <QuanTraDaCompositions />
    </>
  );
};

