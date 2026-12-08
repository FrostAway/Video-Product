/**
 * Reusable branch components for "Tin Nóng Như Trà… Đá" (news-recap branch, `bt01`+).
 */
export { FONT_DISPLAY, FONT_HAND, FONT_UI } from './fonts';
export { resolveTeamColor, TEAM_COLORS, TeamColorBar, type TeamColorSpec } from './teamColors';
export {
  BallsIntoNetOverlay,
  NewsPanel,
  type FixtureRowData,
  type NewsPanelContent,
  type NewsPanelMode,
  type NewsPanelProps,
  type NewsPanelTheme,
  type ScoreRowData,
  type StandingsRowData,
} from './NewsPanel';
export {
  formatVnd,
  getRentCounterChangeTimes,
  RentCounter,
  type RentCounterProps,
  type RentCounterStep,
} from './RentCounter';
export {
  BranchLogo,
  EndCard,
  TitleCard,
  TvLoop,
  type BranchLogoProps,
  type EndCardProps,
  type TitleCardProps,
} from './BranchLogo';
export { TabletProp, type TabletPropProps } from './TabletProp';
export type {
  BanTinFramingCode,
  CharacterOverrides,
  SceneDef,
  SceneEvalContext,
  SceneFrameOutput,
  SceneLucLayerChange,
  ScenePanelCue,
  SceneRentStep,
  SceneSfxCue,
  SceneShotDef,
} from './sceneTypes';
export {
  applyCameraShake,
  frameGroup,
  frameOn,
  frameTwo,
  interpolateCameras,
  portraitCharacterToHeadBox,
  WS_CAMERA,
  type CameraFraming,
  type CameraTargetHeadBox,
  type FrameOnOptions,
  type PortraitCharacterMetrics,
} from './camera';
export { BAN_TIN_SFX } from './sfx';
