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
- Quán Trà Đá arm IK / `elbowBend` rule (all episodes): never negate `elbowBend` between left/right arms in turned views (`three_quarter_*` / `side_*`). In `three_quarter_right` / `side_right` (facing SCREEN-RIGHT), BOTH arms need `elbowBend > 0` to bend backward/downward naturally; in `three_quarter_left` / `side_left` (facing SCREEN-LEFT), BOTH arms need `elbowBend < 0`. Opposite signs on the far arm invert the elbow upward like a chicken wing. Use `naturalElbowBend(view, side, magnitude)` from `src/quan-tra-da/shared/shots/armIk.ts` or pass an explicit `elbowPoint`.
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