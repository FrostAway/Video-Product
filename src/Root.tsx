import { PoppingWordCaptionsComposition } from './PoppingWordCaptionsComposition';
import React from 'react';
import { Composition, Folder, Still } from 'remotion';
import {
  DEFAULT_RIG_SHOWCASE_PROPS,
  RigShowcase,
} from './compositions/RigShowcase';
import { CharacterLineup } from './compositions/CharacterLineup';
import { DialogueScene } from './compositions/DialogueScene';
import {
  DEFAULT_HEAD_6VIEWS_DEMO_PROPS,
  Head6ViewsDemo,
} from './compositions/Head6ViewsDemo';
import { ThreeChars6ViewsDemo } from './compositions/ThreeChars6ViewsDemo';
import { TenCharsHeldProps6ViewsDemo } from './compositions/TenCharsHeldProps6ViewsDemo';
import {
  DEFAULT_ROMANTIC_MV_6VIEWS_PROPS,
  RomanticMV6ViewsDemo,
} from './compositions/RomanticMV6ViewsDemo';
import {
  DEFAULT_WALK_RUN_DEMO_PROPS,
  WalkRunDemo,
} from './compositions/WalkRunDemo';
import { UpgradesShowcaseDemo } from './compositions/UpgradesShowcaseDemo';
import { DynamicAnkleDemo } from './compositions/DynamicAnkleDemo';
import { ObjectInteractionDemo } from './compositions/ObjectInteractionDemo';
import { AdvancedInteractionDemo } from './compositions/AdvancedInteractionDemo';
import { SlumpDesk6ViewsDemo } from './compositions/SlumpDesk6ViewsDemo';
import { StayCloseToMeMV } from './stay-close-to-me/StayCloseToMeMV';
import { Thumbnail } from './stay-close-to-me/Thumbnail';
import { CharacterPreview } from './stay-close-to-me/CharacterPreview';
import { MV_CONFIG, getSceneById } from './stay-close-to-me/timeline';
import { Scene01Intro } from './stay-close-to-me/scenes/Scene01Intro';
import { Scene02Verse1 } from './stay-close-to-me/scenes/Scene02Verse1';
import { Scene03PreChorus1 } from './stay-close-to-me/scenes/Scene03PreChorus1';
import { Scene04Chorus1 } from './stay-close-to-me/scenes/Scene04Chorus1';
import { Scene05Verse2 } from './stay-close-to-me/scenes/Scene05Verse2';
import { Scene06PreChorus2 } from './stay-close-to-me/scenes/Scene06PreChorus2';
import { Scene07Chorus2 } from './stay-close-to-me/scenes/Scene07Chorus2';
import { Scene08Rap } from './stay-close-to-me/scenes/Scene08Rap';
import { Scene09Bridge } from './stay-close-to-me/scenes/Scene09Bridge';
import { Scene10FinalChorus } from './stay-close-to-me/scenes/Scene10FinalChorus';
import { Scene11Outro } from './stay-close-to-me/scenes/Scene11Outro';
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
import { ALittleLessFar, ALittleLessFarAct } from './a-little-less-far/ALittleLessFar';
import {
  FPS as ALLF_FPS,
  HEIGHT as ALLF_HEIGHT,
  TOTAL_FRAMES as ALLF_TOTAL_FRAMES,
  WIDTH as ALLF_WIDTH,
} from './a-little-less-far/constants';
import { BeatCalibrator as ALLFBeatCalibrator } from './a-little-less-far/previews/BeatCalibrator';
import { ACTS as ALLF_ACTS } from './a-little-less-far/timeline/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Head6ViewsDemo"
        component={Head6ViewsDemo}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_HEAD_6VIEWS_DEMO_PROPS}
      />
      <Composition
        id="ThreeChars6ViewsDemo"
        component={ThreeChars6ViewsDemo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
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
        id="TenCharsHeldProps6ViewsDemo"
        component={TenCharsHeldProps6ViewsDemo}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DialogueScene"
        component={DialogueScene}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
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

      <Folder name="Stay-Close-To-Me">
        <Still
          id="StayCloseToMe-Thumbnail"
          component={Thumbnail}
          width={1280}
          height={720}
        />
        <Composition
          id="StayCloseToMe-CharacterPreview"
          component={CharacterPreview}
          durationInFrames={450}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="StayCloseToMe-FullMV"
          component={StayCloseToMeMV}
          durationInFrames={MV_CONFIG.durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene01-Intro"
          component={Scene01Intro}
          durationInFrames={getSceneById('Scene01-Intro').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene02-Verse1"
          component={Scene02Verse1}
          durationInFrames={getSceneById('Scene02-Verse1').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene03-PreChorus1"
          component={Scene03PreChorus1}
          durationInFrames={getSceneById('Scene03-PreChorus1').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene04-Chorus1"
          component={Scene04Chorus1}
          durationInFrames={getSceneById('Scene04-Chorus1').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene05-Verse2"
          component={Scene05Verse2}
          durationInFrames={getSceneById('Scene05-Verse2').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene06-PreChorus2"
          component={Scene06PreChorus2}
          durationInFrames={getSceneById('Scene06-PreChorus2').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene07-Chorus2"
          component={Scene07Chorus2}
          durationInFrames={getSceneById('Scene07-Chorus2').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene08-Rap"
          component={Scene08Rap}
          durationInFrames={getSceneById('Scene08-Rap').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene09-Bridge"
          component={Scene09Bridge}
          durationInFrames={getSceneById('Scene09-Bridge').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene10-FinalChorus"
          component={Scene10FinalChorus}
          durationInFrames={getSceneById('Scene10-FinalChorus').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
        <Composition
          id="Scene11-Outro"
          component={Scene11Outro}
          durationInFrames={getSceneById('Scene11-Outro').durationInFrames}
          fps={MV_CONFIG.fps}
          width={MV_CONFIG.width}
          height={MV_CONFIG.height}
        />
      </Folder>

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
          id="ALLF-BeatCalibrator"
          component={ALLFBeatCalibrator}
          durationInFrames={ALLF_TOTAL_FRAMES}
          fps={ALLF_FPS}
          width={ALLF_WIDTH}
          height={ALLF_HEIGHT}
        />
      </Folder>
    </>
  );
};

