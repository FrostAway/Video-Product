# Video Series Project Context

## Stack & Format
- Engine: Remotion + React + TypeScript (strict mode)
- Character Rig: `@pinla/character-kit` (external local package from `D:\Character-Kit`)
- Output format is set PER SERIES — there is no project-wide default. Always use the series' own config constants; never hard-code a size or copy one series' size into another.

| Series / project | Folder | Aspect | Size | FPS | Source of truth |
|---|---|---|---|---|---|
| Office English (Shorts) | `src/office-english-series/` | 9:16 vertical | `1080x1920` | 30 | `config.ts` (`WIDTH`, `HEIGHT`, `FPS`) |
| Cozy Healing (Shorts) | `src/cozy-shorts/` | 9:16 vertical | `1080x1920` | 30 | `shared/theme.ts` (`VIDEO_CONFIG`) |
| Stay Close to Me (MV) | `src/stay-close-to-me/` | 16:9 horizontal | `1920x1080` | 30 | `timeline.ts` (`MV_CONFIG`) |
| Stay Close to Me — thumbnail | `src/stay-close-to-me/Thumbnail.tsx` | 16:9 still | `1280x720` | — | `src/Root.tsx` |
| A Little Less Far (MV) | `src/a-little-less-far/` | 16:9 horizontal | `1920x1080` | 30 | `constants.ts` (`WIDTH`, `HEIGHT`, `FPS`) |
| Quán Trà Đá (Comedy Shorts) | `src/quan-tra-da/` | 9:16 vertical | `1080x1920` | 30 | `series.config.ts` (`WIDTH`, `HEIGHT`, `FPS`) |
| Rig demos / showcases | `src/compositions/` | 16:9 horizontal | `1920x1080` | 30 | `src/Root.tsx` |

- Vertical Shorts series: voiceover + subtitles; keep text inside the series' safe-zone margins. Every Quán Trà Đá episode composition must accept `SeriesEpisodeProps` (`showSubtitles?: boolean`, `defaultProps={{ showSubtitles: true }}`) so subtitles can be toggled in Remotion Studio and when rendering (`--props='{"showSubtitles":false}'`).
- Quán Trà Đá end card (all episodes): use `renderEpisodeEndCard` from `src/quan-tra-da/shared/EndCard.tsx` (black screen, centered `public/quan-tra-da/logo.png`, disclaimer `"Phim hư cấu, mang tính giải trí."`, no `"Quán Trà Đá"` text).
- Quán Trà Đá channel watermark (all episodes): render `<EpisodeWatermark />` from `src/quan-tra-da/shared/EpisodeWatermark.tsx` (`@peacebongda`, 30% opacity, default `topPercent` 40) at the episode root over every shot, hidden only on the end card.
- Quán Trà Đá speaker name tag (all episodes): whenever a character speaks on screen, show the series name tag (pill with the character's label above their head, styles/labels in `SPEAKER_NAME_TAGS` from `src/quan-tra-da/episodes/ep02-tien-bo/nameTags.ts`). Render `StageSpeakerTag` from `src/quan-tra-da/shared/StageSpeakerTag.tsx` as the last child INSIDE every dialogue shot's stage `<svg viewBox>` (same viewBox, the final per-frame cast props of every on-screen character, the timeline beats). It handles pop-in/fade, constant screen size, safe area, off-frame heads, inner-monologue beats and off-screen phone voices. Skip it only on inserts, freeze/title cards, rewinds and the end card. When building a new episode, verify one dialogue frame shows the tag.
- Quán Trà Đá arm IK / `elbowBend` rule (all episodes): never negate `elbowBend` between left/right arms in turned views (`three_quarter_*` / `side_*`). In `three_quarter_right` / `side_right` (facing SCREEN-RIGHT), BOTH arms need `elbowBend > 0` to bend backward/downward naturally; in `three_quarter_left` / `side_left` (facing SCREEN-LEFT), BOTH arms need `elbowBend < 0`. Opposite signs on the far arm invert the elbow upward like a chicken wing. Use `naturalElbowBend(view, side, magnitude)` from `src/quan-tra-da/shared/shots/armIk.ts` or pass an explicit `elbowPoint`.
- Quán Trà Đá elbow-pole / anti-chicken-wing rule (all episodes, all views): every arm target where the hand is raised, reaching, pointing or held out (anything except a hanging/resting arm) must carry an explicit `elbowPoint`. Use `lowElbowPole(hand, armLength, side)` or `withLowElbowPole(arm, armLength, side)` from `src/quan-tra-da/shared/shots/armIk.ts` (shoulder-relative rig units; picks the lower IK solution and keeps the elbow off the torso). `side`: front view = the CHAR side of the arm; turned views = the side whose outward direction is the character's back (facing SCREEN-RIGHT → `'right'`, facing SCREEN-LEFT → `'left'`). Blends only keep a pole when BOTH ends have one, so pole the rest/start pose too. Never ship a pose where the elbow sits at or above shoulder height while the hand hangs below the elbow. Forward reach in a turned view (hand in front of the body, e.g. handing an object across the table): pass `{ maxInward: Infinity }` to `lowElbowPole` — the default inward clamp is for front views and pins the elbow behind the shoulder, stretching the forearm. Never hard-code an `elbowPoint` without checking upper arm ≈ forearm (an explicit pole does not preserve segment lengths). Overhead/at-the-head poses (hand at or above the face) may raise the elbow.
- Quán Trà Đá front-view `customSlots.tablet` rule (all episodes): in `front` view, `@pinla/character-kit` renders `postBeardHands` AFTER `customSlots.tablet`, so default `hold_tablet_two_hands` hand positions (`±armLength * 0.06` from shoulder) clip through the middle of the tablet's back. Always push holding hands outward via `leftArmTarget` / `rightArmTarget` (wrapped with `withLowElbowPole`) to grip the tablet's outer left/right edges (`±tabletWidth / 2` from chest center), and when switching to `tap_tablet` (`tabletAnchorSide="right"` / `"left"`), compensate `TabletProp`'s `x`/`y` offset so the tablet does not jump during the tap.
- Quán Trà Đá turned-view hip-rest & held-prop rules (all episodes):
  - Hand-on-hip in turned views (`three_quarter_right` / `three_quarter_left`): place the hand slightly forward on the hip centerline (`x ≈ +4` facing SCREEN-RIGHT, `x ≈ -4` facing SCREEN-LEFT, `y ≈ 118`), paired with `naturalElbowBend(view, side, 0.45)` and `lowElbowPole(hand, armLength, backSide, { maxInward: Infinity })`, so the elbow bends cleanly backward and the forearm rests forward onto the hip (never place `hand.x` behind the back, which pulls the arm behind the torso).
  - Flat handheld props in `customSlots.leftHand` / `rightHand` (e.g. phone screen): set `leftHandGripMode: 'grip_palm_open'` / `rightHandGripMode: 'grip_palm_open'` with `handGesture: 'hold'` to disable `HandGripOverlay` so fingers do not clip through the prop face.
- New series: add a row here and define `WIDTH`/`HEIGHT`/`FPS` in the series' own config before building any scene.

## Directory Map
- `src/cast/` (or shared presets): Canonical character appearances and series-wide wrappers
- `src/components/`: Reusable backgrounds, props, camera helpers, subtitle overlays
- `src/episodes/` (or `src/scenes/`): Episode timelines, shot sequences, and compositions
- `public/`: Voiceover audio, SFX/BGM, and `.srt` files

## Core Commands
- Typecheck: `npx tsc --noEmit`
- Studio preview: `npm run dev`
- Frame check: `npx remotion still <CompositionId> out/check.png --frame=<N>`