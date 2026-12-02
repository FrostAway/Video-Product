# A Little Less Far — Technical Plan

Status: **approved 2026-12-01, with the user's answers folded in.** No production code yet.

**Target:**
- 3:00 music video at `1920x1080`, 30 fps, **5400 frames**.
- Huy is on frame-left in cool colors; Mai is on frame-right in warm colors.
- There is no singing lip-sync and no voice audio. The only mouth movement is a few silent whispers.

---

## 1. Repo survey

| Topic | Finding |
|---|---|
| Layout | One npm package at `D:\AntiGravity\Video-Products`. There are no workspaces and no `projects/` folder. Each video lives in `src/<project>/`. |
| Registration | Projects register in the single `src/Root.tsx`, each inside a `<Folder name="…">`. `src/cozy-shorts` is the only one with its own entry (`index.ts` + `Root.tsx` + a `studio:cozy` script). |
| Remotion | `remotion` / `@remotion/*` **4.0.545**, React 18.3, TypeScript 5.7. `remotion.config.ts` sets jpeg frames and overwrite. |
| Package manager | npm (`package-lock.json`). |
| tsconfig | `strict`, `moduleResolution: bundler`, `jsx: react-jsx`, `isolatedModules`, `include: ["src", "remotion.config.ts"]`. |
| Lint | No ESLint or Prettier. The only gate is `npm run typecheck` (`tsc --noEmit`). House style is single quotes, 2-space indent and semicolons. |
| Fonts | `@remotion/google-fonts` is installed. Only `src/popping-word-captions.element.tsx` calls `loadFont`. |
| public/ | One folder per project, read with `staticFile('<project>/…')`. This MV has `public/a-little-less-far/audio-music.mp3` and `subs.md`. |
| Kit install | `node_modules/@pinla/character-kit` is a **symlink** to `D:\Character-Kit`. Kit edits apply immediately. The package ships raw TypeScript through subpath exports. |
| Git | The repo is **not** a git repository yet. `.gitignore` already excludes `node_modules/`, `out/`, `.remotion/`, `dist/`, `*.log`, `.env` and `.env.*`. |

### Existing v1 code (to be archived in Phase 0)
`src/a-little-less-far/` holds a first attempt of about 7.8k lines:
- `constants.ts`: 31 shots across 4 acts.
- `characters/CharacterA.tsx` and `CharacterB.tsx`.
- 6 background sets.
- S01–S07 implemented.

Its shots hard-code frames and background offsets such as `frame + 390`.

**These v1 pieces are worth re-styling** rather than copying:
- `props/HeroProps.tsx`: `SuitcaseProp`, `RainOverlay`.
- `props/PhoneScreenUI.tsx`.
- The desk-occlusion technique in `scenes/act1/introDeskLayout.tsx`.
- CharacterB's `lying_sleep` rotation.

### Path and registration
- Sub-project path: **`src/a-little-less-far/`**.
- Register in `src/Root.tsx` → `<Folder name="a-little-less-far">`:
  - `ALittleLessFar`: the full MV, `TOTAL_FRAMES = 5400`.
  - `ALLF-Act1` … `ALLF-Act4`: durations from `timeline.ts`.
  - `ALLF-CastSheet`, `ALLF-SetSheet`, `ALLF-GapTests`: studio-only previews.
- `constants.ts` keeps only `WIDTH`, `HEIGHT`, `FPS` and `TOTAL_FRAMES`. GEMINI.md's series table names this file.
- All timing lives in `timeline/timeline.ts`.
- Audio stays at `public/a-little-less-far/audio-music.mp3`.

---

## 1b. Locked decisions

| # | Decision |
|---|---|
| D1 | **5400 frames.** The audio is 180.04 s; the last sliver is silence. Shot 40 ends at frame 5400 (end-exclusive). |
| D2 | **One stroke color per character:** Huy `#1B2238`, Mai `#4A2A1E`. The "dark shade of the local color" rule applies to **sets and props only**. |
| D3 | **Kit changes:** only for items approved in `KIT_REQUESTS.md`. Changes must be additive, backward compatible, follow kit patterns, appear in the kit's demo, be documented, and go in their own commit in the kit repo. |
| D4 | **No lyric subtitles, no karaoke.** `subs.srt` is never burned in; fixing its path is optional. On-screen text is limited to the beats in §1c. |
| D5 | **Font: Caveat** via `@remotion/google-fonts/Caveat`, animated as handwriting (stroke reveal). |
| D6 | **Whispers are silent.** There is no voice audio. Mouths come from `fromTextAndDuration` + `sampleMouth`, with `open × 0.4`. |
| D7 | **Background motions are in-world** (steam, rain, curtains, screen flicker, passing headlights, dust…). Camera drift never counts toward the 3. |
| D8 | **Geography.** Huy is in Hanoi; Mai is in Toronto, 12 h behind Hanoi (example: Hanoi 22:00 = Toronto 10:00). The reunion is at Noi Bai arrivals hall. Note: 12 h is the Toronto winter (EST) offset; during DST it is 11 h. The film uses 12 h as given. |
| D9 | **The yellow sweater** (`#F4B942`, chunky knit) is Mai's, hangs by Huy's door, and is **always a prop**, never a kit outfit swap. Huy *drapes* it over shoulders; he never puts it on. |
| D10 | **Git.** Phase 0 starts with `git init` and an initial commit of the current state. Every later phase is one commit, so it can be rolled back. |

---

## 1c. Timeline spec (source data for `timeline/timeline.ts`)

All ranges are frames, `[from, to)` end-exclusive, at 30 fps. Boundaries were measured from the audio (±1 s), so they must stay easy to tweak:
- Shots are stored as an ordered list of **end frames**.
- Each shot's `from` is derived from the previous shot's `to`.
- `validateTimeline()` checks contiguity, the 0..5400 coverage, and that acts and sections line up with shot boundaries. It throws in Studio if an edit breaks them.

### Sections
Snapped on 2026-12-01 to the 100 BPM grid (`BEAT_OFFSET` 0.6; beat frames = round(0.6 + 18k), bars every 72 frames):
- Section and hit fixes were approved from the waveform.
- Every other shot boundary was snapped to the nearest beat, preferring a downbeat within 9 frames. No boundary moved more than 18 frames.
- `validateTimeline()` enforces that every shot boundary and every hit sits on the beat grid.

See `timeline/beat.ts` and `ALLF-BeatCalibrator`.

| Section | Range | Section | Range |
|---|---|---|---|
| intro | 0–361 | verse2 | 2287–2827 |
| verse1 | 361–1243 | pre2 | 2827–3097 |
| pre1 | 1243–1459 | chorus2 | 3097–3727 |
| break | 1459–1513 | bridgeA | 3727–4051 |
| chorus1 | 1513–2107 | bridgeLull | 4051–4267 |
| post | 2107–2287 | rebuild | 4267–4357 |
| | | final | 4357–5005 |
| | | outro | 5005–5400 |

### Hits
| Hit | Frame | Meaning |
|---|---|---|
| N1 | 361 | drums in |
| N2 | 1513 | chorus 1 |
| N3 | 3097 | chorus 2 |
| N4 | 4357 | final chorus |
| peakA | 4501 | final-chorus peak |
| peakB | 4681 | the hug; the seam vanishes here (cut to full-frame 36) |
| fadeStart | 5203 | music drops / fade begins |

### Acts
| Act | Range | Name |
|---|---|---|
| act1 | 0–2287 | Routine |
| act2 | 2287–3097 | Crack |
| act3 | 3097–4357 | Bottom |
| act4 | 4357–5400 | Reunion |

### Shots
`split` = SplitStage with the seam: Huy frame-left, Mai frame-right. `full` = full frame, no seam.

| Shot | Range | Frames | Beats | Layout | Section | Notes |
|---|---|---|---|---|---|---|
| 1 | 0–127 | 127 | 7.06 | split | intro | |
| 2 | 127–235 | 108 | 6 | split | intro | |
| 3 | 235–361 | 126 | 7 | **full** | intro | |
| 4 | 361–487 | 126 | 7 | split | verse1 | N1 · title "A Little Less Far" |
| 5 | 487–649 | 162 | 9 | split | verse1 | |
| 6 | 649–793 | 144 | 8 | split | verse1 | |
| 7 | 793–937 | 144 | 8 | split | verse1 | Huy drapes the sweater over his own shoulders |
| 8 | 937–1081 | 144 | 8 | split | verse1 | |
| 9 | 1081–1243 | 162 | 9 | split | verse1 | |
| 10 | 1243–1351 | 108 | 6 | split | pre1 | |
| 11 | 1351–1459 | 108 | 6 | split | pre1 | |
| 12 | 1459–1513 | 54 | 3 | split | break | |
| 13 | 1513–1675 | 162 | 9 | **full** | chorus1 | N2 · DreamRoom: Huy frame-left of the glass, Mai appears frame-right on the first strong beat after N2 (1513) · handwritten "one beat, two hearts" |
| 14 | 1675–1837 | 162 | 9 | **full** | chorus1 | DreamRoom, both characters |
| 15 | 1837–1981 | 144 | 8 | **full** | chorus1 | DreamRoom, both characters |
| 16 | 1981–2107 | 126 | 7 | **full** | chorus1 | DreamRoom: extreme close-up of two hands on the glass |
| 17 | 2107–2287 | 180 | 10 | split | post | Mai whispers "good night" (silent) |
| 18 | 2287–2413 | 126 | 7 | split | verse2 | |
| 19 | 2413–2557 | 144 | 8 | **full** | verse2 | PhoneChat: no characters, chat UI only (English) |
| 20 | 2557–2683 | 126 | 7 | split | verse2 | chat messages (English) |
| 21 | 2683–2827 | 144 | 8 | split | verse2 | |
| 22 | 2827–2953 | 126 | 7 | split | pre2 | Huy picks the sweater up from the floor and drapes it again |
| 23 | 2953–3097 | 144 | 8 | split | pre2 | |
| 24 | 3097–3259 | 162 | 9 | split | chorus2 | N3 · handwritten "a world apart" cracks in two, then heals |
| 25 | 3259–3403 | 144 | 8 | split | chorus2 | |
| 26 | 3403–3547 | 144 | 8 | split | chorus2 | |
| 27 | 3547–3637 | 90 | 5 | split | chorus2 | |
| 28 | 3637–3727 | 90 | 5 | split | chorus2 | Huy "good night" + Mai "good morning", same time (silent) |
| 29 | 3727–3889 | 162 | 9 | split | bridgeA | |
| 30 | 3889–4051 | 162 | 9 | split | bridgeA | |
| 31 | 4051–4177 | 126 | 7 | split | bridgeLull | |
| 32 | 4177–4267 | 90 | 5 | split | bridgeLull | |
| 33 | 4267–4357 | 90 | 5 | split | rebuild | |
| 34 | 4357–4501 | 144 | 8 | split | final | N4 · Huy carries the sweater folded in his arms |
| 35 | 4501–4681 | 180 | 10 | split | final | peakA |
| 36 | 4681–4825 | 144 | 8 | **full** | final | hug · seam gone, shared warm reunion palette `#F2A07B` / `#F4B942` from here on |
| 37 | 4825–5005 | 180 | 10 | **full** | final | Huy drapes the sweater over Mai's shoulders · handwritten "a little less far" |
| 38 | 5005–5203 | 198 | 11 | **full** | outro | Mai has the sweater on her shoulders |
| 39 | 5203–5365 | 162 | 9 | **full** | outro | fadeStart · Mai has the sweater on her shoulders |
| 40 | 5365–5400 | 35 | 1.94 | **full** | outro | title "A Little Less Far" |

Full-frame shots: **3, 13, 14, 15, 16, 19, 36, 37, 38, 39, 40**. All other shots are split.

Montage rule:
- Shots 25–28 and 33 cut on beats. This is enforced for every shot.
- Shot 33 also cuts internally on **every beat**: 5 cuts, 18 frames apart. They are derived as beats `cut0`…`cut4` (`montageCuts(33)`).

Shot 1 runs 7.06 beats because the beat grid starts at 0.6. Shot 40 runs 35 frames because the film ends at a fixed 5400.

### Seam keys (`timeline/seamKeys.ts`)
Keys are anchored to the timeline, never to absolute frames:

| Anchor | Meaning |
|---|---|
| `S(n)` | n frames after the shot start |
| `E(n)` | n frames before the shot's last frame |
| `B(n)` | the n-th beat inside the shot |
| `H(hit, n)` | relative to a hit |

| Shot | Seam keys |
|---|---|
| 4 | Flash at `H('N1')` |
| 23 | Flash at `H('N3', -5)` |
| 24 | Crack at `H('N3')` |
| 33, 34 | `stepOnBeats`: the seam closes in one step per beat |
| 35 | Blooms from `H('peakA')` to `H('peakB', -1)` |

The seam vanishes exactly at peakB, the cut into full-frame shot 36.

### Proposed `timeline.ts` shape
```ts
export type SectionId = 'intro' | 'verse1' | 'pre1' | 'break' | 'chorus1' | 'post' | 'verse2' | 'pre2'
  | 'chorus2' | 'bridgeA' | 'bridgeLull' | 'rebuild' | 'final' | 'outro';
export type HitId = 'N1' | 'N2' | 'N3' | 'N4' | 'peakA' | 'peakB' | 'fadeStart';
export type Layout = 'split' | 'full';

// Edit ONLY these numbers to re-time the film.
const SHOT_ENDS = [120, 240, 360, 495, /* … */ 5370, 5400] as const;   // 40 entries
const FULL_FRAME_SHOTS = new Set([3, 13, 14, 15, 16, 19, 36, 37, 38, 39, 40]);

export interface Shot {
  n: number; from: number; to: number; duration: number; layout: Layout;
  section: SectionId; act: 1 | 2 | 3 | 4;
  beats: Record<string, number>;   // shot-local named beats (e.g. { drapeStart: 30, drapeEnd: 75 })
}
export const SHOTS: Shot[];             // derived from SHOT_ENDS
export const SECTIONS: Record<SectionId, { from: number; to: number }>;
export const HITS: Record<HitId, number>;
export const ACTS: Record<'act1' | 'act2' | 'act3' | 'act4', { from: number; to: number }>;
export function shot(n: number): Shot;
export function beat(n: number, key: string): number;   // shot-local frame of a named beat
export function validateTimeline(): void;               // contiguity + alignment checks
```

---

## 2. `@pinla/character-kit` API summary

All paths below are under `D:\Character-Kit\src\character\`. Only import through declared subpaths. Root `@pinla/character-kit` re-exports a subset.

```ts
import { Character } from '@pinla/character-kit/Character';
import {
  resolvePoseForView, blendPoses, blendPosesArc, computeLocomotionPose,
  getLocomotionCycleDistance, computeTurnBlink, type PosePresetName, type PoseConfig,
} from '@pinla/character-kit/presets/poses';
import { resolveViewParameters, computeCharacterRig } from '@pinla/character-kit/rigMath';
import {
  getCharacterWorldSockets, solveWorldArmTarget, solveWorldLegTarget,
  interpolateAttachment, type CharacterWorldTransform,
} from '@pinla/character-kit/interaction';
import { sampleMouth, fromTextAndDuration, NEUTRAL_MOUTH } from '@pinla/character-kit/lipsync';
import type { CharacterAppearance, CharacterPerformance, EmotionType } from '@pinla/character-kit/types';
```

### 2.1 Rendering, origin and size
```ts
// types.ts:326
interface CharacterProps {
  appearance: CharacterAppearance; performance: CharacterPerformance;
  x?: number; y?: number; scale?: number;
  rotation?: number;                // whole body, degrees (lying in bed ≈ -88)
  renderLayer?: 'all' | 'behind_desk' | 'arms_front' | 'near_arm_front' | 'far_arm_front';
  eyeGaze?: 'center' | 'right' | 'left';
  freezePose?: boolean;             // drops speechCoupling only; auto-blink still runs
  customSlots?: CharacterCustomSlots;
}
```
- `<Character>` renders a **`<g>`**, never an `<svg>`, so it must sit inside our own `<svg viewBox="0 0 1920 1080">`.
- The root transform is `translate(x,y) rotate(rotation) scale(scale)`.
- **The origin is the pelvis (0,0).** From there:
  - Chest is at `y = -torsoHeight·squashY`.
  - Head center is about `-(torso + 1.22·headRadius)`.
  - Sole is about `+(legLength + 14)`.
- To put the feet on a floor at `floorY`, use `y = floorY - (legLength + 14) * scale`.
- The default character is about 440px tall at scale 1 (R 56, torso 130, leg 156).

### 2.2 Appearance
- **Hair (18):**
  - Usable: `short_spiky`, `side_part`, `middle_part`, `wolf_cut`, `long_wavy`, `bun`, `high_ponytail`, `messy_bedhead`, `slick_back_executive`, `bald`, `pompadour`, `bob_cut`, `twin_tails`, `layered_mens`, `low_bun`, `long_natural`.
  - Banned kit-look: `hr_tight_bun`, `shaggy_it_hair`.
- **Outfits (18).** A single `outfitStyle` covers the whole body, and the legs are always drawn as `pants`.
  - Usable: `tshirt`, `hoodie`, `suit_jacket`, `open_jacket`, `cropped_blazer`, `sweater_over_shirt`, `apron`, `turtleneck`, `skirt`, `dress`, `collared_shirt`, `coat`, `trench_over_oxford`, `lounge_set`, `oversized_cardigan`, `wool_coat_turtleneck`.
  - Banned kit-look: `stiff_smart_casual`, `it_casual_friday`.
  - Footwear: `shoes`, `knit_socks`, `honeycomb_sandals`.
- **Glasses:** `round`, `square`, `sunglasses`, `tinted_round`. `sharp_hr_glasses` is banned.
- **Mole:** `styles.beautyMark: 'under_eye_left' | 'under_eye_right'`.
  - **Kit eye naming is anatomical**: `FaceFeatures.tsx:1036` puts `rightEyeX = -spacing`.
  - So `under_eye_right` is the character's own right eye, which shows on **frame-left** in front view.
- **Blush:** `performance.blushIntensity` 0..1, fixed color `#F07C82`.
- **Accessories:**
  - hat: `cap`, `beanie`, `fedora`, `chef_hat`, `beret`, `headband`
  - earring
  - earbud: `left`, `right`, `both`
  - necklace
  - backpack
  - wrist: `watch`, `bracelet`
  - There is **no scarf**.
- `skinShadow` and `hairShadow` exist in the type but **no part reads them**.

### 2.3 Performance (pose + face)
```ts
// types.ts:223 (abridged)
interface CharacterPerformance {
  view: 'front'|'three_quarter_left'|'three_quarter_right'|'side_left'|'side_right'|'back';
  customTurnX?: number;          // continuous -1..1, overrides view → smooth turns
  emotion: EmotionType;
  tearLevel?: number; blushIntensity?: number; blinkOverride?: number;
  browAngleOffset?: number; eyeLookX?: number; eyeLookY?: number; pupilOffsetY?: number;
  mouthOverride?: MouthShape; mouthParams?: MouthParams; mouthCurveOverride?: number;
  bodyLean: number; squashY: number /*0.7–1.3*/; headTilt: number; faceDownHead?: boolean;
  leftArmTarget/rightArmTarget: { x; y; elbowBend; elbowPoint?; fk? };   // px relative to shoulder
  leftLegTarget/rightLegTarget: { x; y; kneeBend; ankleAngle?; kneePoint? }; // px relative to hip
  leftHand: HandGesture; rightHand: HandGesture;
  left/rightWristRotationOverride?; left/rightAnkleRotationOverride?;
}
```
**View angles:** `resolveViewParameters(view, customTurnX)` returns `{ turnX, isBack, yawRad }`.

| View | turnX |
|---|---|
| `side_left` | −1 (faces frame-left) |
| `three_quarter_left` | −0.5 |
| `front` | 0 |
| `back` | 0, with `isBack = true` |
| `three_quarter_right` | +0.5 |
| `side_right` | +1 |

**Pose presets (37):**

| Group | Presets |
|---|---|
| Standing / idle | `idle`, `thinking`, `hands_on_hips`, `hands_clasped`, `crossed_arms`, `catching_breath`, `zombie_slouch`, `bow`, `hide_behind_back` |
| Gestures | `wave_right`, `point_forward`, `thumbs_up`, `thumbs_down`, `whisper_secret`, `facepalm`, `reach`, `reach_door_handle`, `surprised_jump` |
| Held objects | `show_phone`, `shake_phone`, `sip_cup`, `toast_cup`, `carry_two_hands`, `put_on_earbud`, `train_hold_rail` |
| Seated / floor | `sit_chair`, `sit_typing`, `slump_desk`, `sit_floor`, `crouch`, `sitting_lean_wall`, `sitting_chin_rest`, `sitting_curled_sofa`, `sitting_floor_hug_knees` |
| Emotional | `hug_reunion`, `wrap_sweater` (self-hug), `lying_sleep` (drawn upright; rotate the whole body) |

**Emotions (28):** `neutral`, `happy`, `laugh`, `sad`, `angry`, `surprised`, `suspicious`, `smug`, `panicked`, `dreamy`, `tired_monday`, `awkward_sweat`, `excited_gossip`, `wink_smug`, `cold_pro`, `happy_bright`, `relaxed_closed`, `stressed`, `gentle_patient`, `excited_emotional`, `soft_smile`, `wistful_sad`, `peaceful_sleep`, `hurt_pouty`, `crying_teary`, `radiant_happy`, `overwhelmed_joy`, `disgusted_green`.

**Hand gestures (14):** `idle`, `open`, `reach`, `plea_open`, `point`, `fist`, `hold`, `thumbs_up`, `thumbs_down`, `wave`, `typing_palm_down`, `pinch`, `grab_pull`, `palm_push`. The grip style (`grip_back` / `grip_palm`) is chosen automatically for prop-holding hands.

**Locomotion:**
```ts
// poses.ts:2018
computeLocomotionPose(gait: 'walk'|'run', frame, fps, turnX, isBack, proportions?, accessories?,
                      phaseOffset = 0, distanceTraveled?): { pose; bounceY; stridePhase }
```
- Cadence is fixed: walk 1.0 Hz, run 1.75 Hz.
- `distanceTraveled = worldDistance / scale` locks the feet to the ground.
- Add `bounceY` to `y` yourself.

### 2.4 Building a character
```tsx
const { turnX, isBack } = resolveViewParameters('three_quarter_right');
const pose = resolvePoseForView('sitting_chin_rest', turnX, look.proportions, isBack, look.accessories);
const performance: CharacterPerformance = { ...pose, view: 'three_quarter_right', emotion: 'soft_smile', blushIntensity: 0.3 };

<svg viewBox="0 0 1920 1080">
  <Character appearance={look} performance={performance} x={1380} y={floorY - (look.proportions.legLength + 14) * 0.9} scale={0.9} />
</svg>
```
Always pass poses through `resolvePoseForView`. It handles proportion scaling, back-view mirroring, near/far arm choice, and the prop-carry posture.

### 2.5 Smooth transitions over frames
```ts
// poses.ts:1906 / 2315 / 2343
blendPoses(poseA: PosePresetName | PoseConfig, poseB: PosePresetName | PoseConfig, progress: number): PoseConfig
blendPosesArc(poseA: PoseConfig, poseB: PoseConfig, t: number, arcLift = 18): PoseConfig
computeTurnBlink(turnProgress: number): number
```
```ts
const t = interpolate(frame, [beat(7, 'drapeStart'), beat(7, 'drapeEnd')], [0, 1],
  { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const pose = blendPosesArc(resolvePoseForView('idle', ...), resolvePoseForView('wrap_sweater', ...), t);
```
Caveats, all handled in `cast/acting.ts`:
- `blendPoses` **drops** `fk`, `kneePoint`, `elbowPoint`, `faceDownHead` and the wrist overrides. We lerp those ourselves.
- Hand gestures snap at t = 0.5.
- Always pass view-resolved poses, never preset names.
- **Emotions do not blend at render time.** `FaceFeatures` only reads `EMOTION_PRESETS[performance.emotion]`. The rule:
  - Switch `emotion` on a blink or an occlusion.
  - Tween `tearLevel`, `blushIntensity`, `blinkOverride`, `browAngleOffset`, `eyeLookX/Y`, and `mouthCurveOverride` (which only works with `mouthParams`).

### 2.6 Props in hands and on the body
- **Built-in props:**
  - `HeldProp`: `coffee_cup`, `coffee_mug`, `water_cup`, `microphone`, `paintbrush`, `phone`, `smartphone`, `umbrella`, `book`, `camera`, `flashlight`, `tennis_racket`, `shopping_bag`.
  - `twoHandProp`: `box`, `laptop`, `guitar`.
- **Custom props through `customSlots`:**

  | Slot | Placement |
  |---|---|
  | `leftHand` / `rightHand` | At the palm, in that arm's z-layer |
  | `twoHand` | Midpoint of the two palms |
  | `torsoFront` | At the chest, rotated by `bodyLean`; above torso and legs, below the front arms and head |
  | `behindBody` | Behind everything |
  | `head` | At the crown, rotated with the head |
  | `ears` | At the head center |

  Slots only translate (except `head`). Rotate by `computeCharacterRig(look, perf).sockets.*Palm.rotation` yourself.
- **Props in the scene:** `getCharacterWorldSockets(look, perf, { x, y, scale, rotationDeg })` returns 11 world-space sockets:
  - Head and face: `headTop`, `faceCenter`, `leftEar`, `rightEar`
  - Body: `collar`
  - Hands: `leftWrist`, `rightWrist`, `leftPalm`, `rightPalm`
  - Feet: `leftAnkle`, `rightAnkle`

  `interpolateAttachment(from, to, t)` moves a prop from one socket to another.

### 2.7 Reaching world points (IK)
```ts
// interaction.ts:204 / 329
solveWorldArmTarget(look, basePerf, transform, side: 'left'|'right', worldPos, elbowBend, palmInsetOrOptions = 10)
  → { x, y, elbowBend, elbowPoint? }
solveWorldLegTarget(look, basePerf, transform, side, worldFootPos, { soleOffsetY = 14, kneeBend = 0.36, surfaceSlopeDeg = 0 })
  → { x, y, kneeBend, ankleAngle }
```

### 2.8 Silent whispers (no audio)
```ts
// Shot 17: Mai whispers "good night". Timing from the timeline, never literals.
const s = shot(17);
const track = fromTextAndDuration('good night', beat(17, 'whisper') / FPS, 0.9);
const m = sampleMouth(track, frame / FPS);           // frame = shot-local
const whisper = { ...m, open: m.open * 0.4 };       // D6: open × 0.4
// performance: { ..., mouthParams: whisper }
```
Shot 28 runs two tracks at the same time: Huy "good night" and Mai "good morning". `mouthParams` takes priority over `mouthOverride`.

### 2.9 Two-character interaction
The kit has **no coupling between two characters**. It is built in `cast/interaction.ts`:

| Interaction | How |
|---|---|
| Hand on shoulder | The partner's `collar` world socket, offset to the shoulder, then `solveWorldArmTarget` |
| Hug | Both characters in `hug_reunion`. Each pair of hands is IK-solved onto points on the partner's back. Z-order is split with `renderLayer`, and the near character's `near_arm_front` pass is drawn last. |
| Head on shoulder | `headTilt` + `bodyLean` + placement against the partner's `collar` socket |
| Draping the sweater over Mai (shot 37) | The sweater prop moves from Huy's hands (`interpolateAttachment`) to Mai's `collar` socket, then becomes Mai's `behindBody` + `torsoFront` draped state |

### 2.10 Lighting
The kit has **no lighting**: no filters, rim light, cast shadow or tint. All lighting is done in `craft/light`:

| Effect | Technique |
|---|---|
| Ambient + exposure (Phase 3b) | Every set declares `ambient {color, level}` and its lights on `<LightProvider>`. What you see = painted colour × irradiance (ambient + clamped inverse-square light falloff) × per-object exposure. |
| Form shading (Phase 3b) | `CharacterShade`: the character is drawn once in `<defs>` and shown with `<use>`; an irradiance map (shadow side 30–45 % darker tinted with the ambient, gradient toward the key light, a separate terminator across the head, fills from other lights, 8–12 % occlusion under the chin / at the armpits, local phone light) is multiplied on top, masked to the silhouette (`mask-type: alpha`). No `feImage` (Chrome ignores element references and loads data-URI images asynchronously). |
| Rim light | A 1.5–2 px inner band on the edges facing the key light, cut from the silhouette (`feOffset`/`feComposite` on `SourceAlpha`), colour = light pushed 20 % toward white, clamped inverse-square falloff, fading out over the lower 25 % of the body unless the source is low. Allowed in every medium and close shot. |
| Phone light | Local light starting AT the phone (`screenLights`): screen + faint spill on hand/chest/chin underside; face under-lighting only when the phone is within 0.35 × body height of the face. |
| Props / set objects | `<Lit>`: same multiply technique; dim ambient outside light pools, warm only on the side facing the lamp. Emissive things (bulbs, screens, neon) are not wrapped. |
| Window light | `WindowLightPatch` (skewed pane shapes with mullion shadow bars on floor / wall, softened) + `GlassReflections` (diagonal sheen, reflected lamp glow). |
| Contact shadow | Radial-gradient ellipse at the feet |

### 2.11 Limitations (what the kit cannot do)
- **Body and pose:**
  - No horizontal torso. Lying down means rotating the whole body.
  - No kneeling, stair-sitting, suitcase, phone-to-ear, tear-wiping or overhead-lift presets.
  - Seated poses do not lower the pelvis.
  - `faceDownHead` only works in front view.
- **Clothing and hair:**
  - No garment transitions.
  - **No shorts.** The legs are always `pants`. This is not needed: Huy wears sweatpants.
  - **No scarf**, **no half-up bun**.
- **Outlines:** one `strokeColor` per character. This is accepted (D2).
- **Animation:**
  - Emotions cannot be blended at render time.
  - `blendPoses` loses fk, kneePoint, elbowPoint and wrist overrides.
  - Auto-blink runs every 90 frames unless `blinkOverride` is set.
  - Locomotion has a fixed cadence.
- **Rendering:** duplicate `appearance.id` values make the head clip paths collide.
- **Kit-look styles** (`hr_tight_bun`, `shaggy_it_hair`, `stiff_smart_casual`, `it_casual_friday`, `sharp_hr_glasses`, `neck_headphones`) force `#1E293B` and overwrite colors. They are banned.

---

## 2b. Cast design

### Huy: 27, freelance graphic designer, Hanoi (frame-left, cool)
| Field | Value |
|---|---|
| Hair | Messy black with a soft fringe → `messy_bedhead`. Fallback `wolf_cut`; final choice made on the CastSheet. `colors.hair` near-black navy. |
| Glasses | Thin round → `round`. The accessory stroke ratio is 0.7× base. |
| Build | Slim: narrower `shoulderWidth`, longer `legLength`. Proportions are tuned on the CastSheet. |
| Home outfit | Oversized heather-grey tee → `tshirt` (heather grey, about `#9AA0A8`), with long dark-grey sweatpants → `colors.pants: '#3A4256'`. KR-01 is closed. |
| Airport outfit | Olive bomber jacket → `open_jacket`, with an olive `coatColor`. |
| Palette | Night navy `#1E2A4A`, pale blue `#6C8EBF` |
| Stroke | Dark navy `#1B2238` |

### Mai: 26, architecture intern, Toronto (frame-right, warm)
| Field | Value |
|---|---|
| Hair | Shoulder-length black hair in a half-up bun. Base `bob_cut` (or `long_natural`, picked on the CastSheet) plus a custom `HalfUpBun` node in `customSlots.head`. |
| Face | Light blush (`blushIntensity` about 0.25 baseline). Small mole under **her own right eye** → `beautyMark: 'under_eye_right'`, which shows on **frame-left** in front view. Comment this in `cast/looks.ts`. |
| Outfit | Beige trench coat → `trench_over_oxford` with beige `coatColor`. Red knit scarf → custom `Scarf` node (see below). Wireless earbuds → `accessories.earbud: 'both'`. |
| Palette | Sunny yellow `#F4B942`, burnt orange `#D9734E` |
| Stroke | Dark warm brown `#4A2A1E` |

**Scarf, project-side.**
- The neck wrap is drawn in `customSlots.torsoFront`, positioned against the `collar` socket.
- The hanging tails use `craft/life/Sway`.
- It is view-aware: front, 3/4 and side branches, and back in `behindBody`.
- It escalates to `KIT_REQUESTS.md` only if the GapTest fails.

### Yellow sweater (prop, Mai's)
`cast/props/YellowSweater.tsx`, `#F4B942`, chunky knit (cable texture lines in a dark shade of yellow). Its state is one prop: `state: 'hanging' | 'onFloor' | 'folded' | 'draped'`.

| State | Rendering | Shots |
|---|---|---|
| `hanging` | Set prop on the hook by Huy's door; gentle `Sway` | HuyRoom establishing shots |
| `onFloor` | Crumpled set prop | 22 (picked up) |
| `folded` | `customSlots.twoHand` (carried in the arms) | 34 |
| `draped` | Back panel in `customSlots.behindBody` + two front panels in `customSlots.torsoFront`; cloth sag faked with a gentle `Sway`, phase-offset per panel | 7 (Huy, self), 22 (Huy, again), 37 (Huy drapes it over Mai), 38–39 (Mai) |

Transitions between states run through `interpolateAttachment` between the hands and the `collar` socket.

---

## 3. Gap analysis

Legend:
- **AVAILABLE**: a kit preset covers it as-is.
- **NEEDS COMPOSITION**: built from kit parts in `cast/`.
- **MISSING**: needs a trick, or a request in `KIT_REQUESTS.md`.

### Huy
| Need | Status | Approach |
|---|---|---|
| Standing | AVAILABLE | `idle` + `craft/life/Breathe` |
| Sitting at desk | AVAILABLE | `sit_typing` / `sit_chair`. Use `renderLayer` `behind_desk` / `arms_front` around the desk top. Pelvis at seat height. |
| Lying in bed with blanket | NEEDS COMPOSITION | `lying_sleep` + `rotation≈-88` + blanket in `customSlots.torsoFront` (pattern: `src/compositions/AdvancedInteractionDemo.tsx`) · **GapTest** |
| Sitting on floor against wall | AVAILABLE | `sitting_lean_wall` / `sitting_floor_hug_knees`; pelvis at floor height |
| Running | AVAILABLE | `computeLocomotionPose('run', …, distanceTraveled)` |
| Hugging (incl. 3/4 view) | NEEDS COMPOSITION | `cast/interaction.ts` hug helper · **GapTest "hug at 3/4"** |
| Holding a phone | AVAILABLE | `smartphone` / `show_phone` |
| Phone to the ear | NEEDS COMPOSITION | `solveWorldArmTarget` to the ear socket + custom phone in a hand slot · **GapTest** |
| Cooking noodles | NEEDS COMPOSITION | Custom chopsticks/pot in `customSlots.rightHand` + IK to the pot; `Steam` from `craft/atmos` |
| Draping the sweater over own shoulders | NEEDS COMPOSITION | `YellowSweater` `folded` → `draped` (§2b); arms via `blendPosesArc` to `wrap_sweater` · **GapTest** |
| Picking the sweater up from the floor | NEEDS COMPOSITION | `crouch` + IK to the floor prop, `onFloor` → hands → `draped` |
| Carrying the sweater folded | NEEDS COMPOSITION | `carry_two_hands` + `YellowSweater` `folded` in `twoHand` |
| Draping the sweater over Mai | NEEDS COMPOSITION | Two-character: the sweater travels from Huy's palms to Mai's `collar` (§2.9) |
| Press-and-hold voice recording | NEEDS COMPOSITION | Phone near the mouth (IK to `faceCenter` + offset); thumb press inside the custom phone node; `ui/VoiceWave` |
| Holding up a sketch | NEEDS COMPOSITION | Paper in `customSlots.twoHand` + two `solveWorldArmTarget` calls |
| Sweatpants at home | AVAILABLE | `colors.pants: '#3A4256'` (KR-01 closed) |
| Silent whisper (shot 28) | NEEDS COMPOSITION | §2.8 |

**Huy's expressions:**

| Expression | Status | Approach |
|---|---|---|
| Soft smile | AVAILABLE | `soft_smile` |
| Sleepy | NEEDS COMPOSITION | `tired_monday` + `blinkOverride` 0.5–0.7 + slow nods |
| Worried | NEEDS COMPOSITION | `stressed` / `wistful_sad` + `browAngleOffset` + `eyeLookY` down |
| Sulking | AVAILABLE | `hurt_pouty` |
| Relieved | NEEDS COMPOSITION | `relaxed_closed` (switch on the exhale) → `soft_smile` + `squashY` exhale |
| Asleep | AVAILABLE | `peaceful_sleep` + `blinkOverride: 1` |

### Mai
| Need | Status | Approach |
|---|---|---|
| Standing in a crowded train, jostled | NEEDS COMPOSITION | `train_hold_rail` + seeded jostle (`random(seed)` impulses → damped `bodyLean`/`x`); crowd from `cast/crowd` silhouettes · **GapTest "crowd jostle"** |
| Walking | AVAILABLE | `computeLocomotionPose('walk', …)` |
| Sitting at desk | AVAILABLE | As Huy |
| Sitting on stairs | NEEDS COMPOSITION | `sit_chair` with the pelvis on a tread + `solveWorldLegTarget` onto the lower tread · **GapTest** |
| Pulling a suitcase | NEEDS COMPOSITION | Walk cycle, trailing arm overridden to back-low + `grab_pull`; suitcase drawn from the palm world socket, wheels tied to `distanceTraveled` |
| Hugging | NEEDS COMPOSITION | Shared hug helper |
| Holding a phone | AVAILABLE | `smartphone` / `show_phone` |
| Chin resting on hand | AVAILABLE | `sitting_chin_rest` (seated), `thinking` (standing) |
| Wiping tears | NEEDS COMPOSITION | IK hand to `faceCenter` + under-eye offset, a wipe arc over 10–14 frames, then `tearLevel` ramps down |
| Holding up a house model | NEEDS COMPOSITION | Model in `customSlots.twoHand` + raised two-arm IK |
| Wearing the draped sweater (38–39) | NEEDS COMPOSITION | `YellowSweater` `draped` on Mai |
| Red knit scarf | NEEDS COMPOSITION | Custom `Scarf` (§2b) |
| Half-up bun | NEEDS COMPOSITION | `bob_cut`/`long_natural` + custom `HalfUpBun` in `customSlots.head` |
| Silent whisper (shots 17, 28) | NEEDS COMPOSITION | §2.8 |

**Mai's expressions:**

| Expression | Status | Approach |
|---|---|---|
| Big laugh | AVAILABLE | `laugh` / `radiant_happy` + `squashY` bounce |
| Tired | AVAILABLE | `tired_monday` |
| Crying | AVAILABLE | `crying_teary` |
| Choked up | NEEDS COMPOSITION | `wistful_sad` + `tearLevel` 0.4–0.6 + pressed `mouthParams` + `squashY` hitch |
| Dozing off | NEEDS COMPOSITION | `tired_monday` → `blinkOverride` ramp + head drop/snap nods |
| Overjoyed | AVAILABLE | `overwhelmed_joy` |

### Cross-cutting
| Need | Status | Approach |
|---|---|---|
| Rim light / cast shadow / motivated light on characters | **MISSING** (kit) | `craft/light` (§2.10) |
| Handwritten text (Caveat) | NEEDS COMPOSITION | `ui/HandwrittenText`: glyph outlines revealed with `strokeDasharray`, then filled. Shot 24 splits the phrase along the seam (crack) and rejoins it (heal). |
| Chat messages (shots 19–20, English) | NEEDS COMPOSITION | `ui/ChatBubble` + `ui/PhoneScreen` |

---

## 4. Folder tree
```
src/a-little-less-far/
├─ CLAUDE.md · PLAN.md · KIT_REQUESTS.md
├─ constants.ts                         # WIDTH 1920, HEIGHT 1080, FPS 30, TOTAL_FRAMES 5400 — nothing else
├─ ALittleLessFar.tsx                   # master composition: <Audio> + 4 acts (registered in src/Root.tsx)
├─ timeline/
│  ├─ timeline.ts                       # SINGLE SOURCE OF TRUTH (§1c): sections, acts, hits, 40 shots, beats
│  ├─ beat.ts                           # BPM 100 (measured; brief said 98), BEAT_OFFSET 0.6: beatIndex(f), beatPhase(f), pulse(f)
│  └─ seamKeys.ts                       # seam keyframes per split shot (gap, glow, crack, tilt)
├─ core/
│  ├─ Seam.tsx                          # glowing divider: glow, crack, bloom, disappear
│  ├─ SplitStage.tsx                    # frame-left / frame-right halves, clip-path + own camera each
│  ├─ VirtualCamera.tsx                 # pan / zoom / dolly / handheld, standard easing
│  └─ transitions/                      # PhonePortal, MatchCut, Flash, SeamBloom
├─ craft/
│  ├─ light/                            # context (ambient, lights), shading (CharacterShade, RimLight, Lit, screenLights), window, LightSource, LightCone, shadows
│  ├─ atmos/                            # Rain, RainOnGlass, Snow, DustMotes, Steam, Fog
│  ├─ life/                             # Sway, Flicker, Blink, Drift, Breathe, LineBoil
│  ├─ surface/                          # PaperGrain, Noise, Vignette, ChromaticFringe
│  ├─ grade/                            # per-act ColorGrade, Desaturate, full-frame Bloom
│  ├─ depth/                            # ParallaxStack, DepthBlur (DOF), ForegroundOccluder
│  └─ random.ts                         # seeded helpers over Remotion random(); never Math.random
├─ sets/                                # 8 sets, each: index.tsx, layers/, props/, palette.ts
│  ├─ HuyRoom/  HuyKitchen/  TorontoSubway/  TorontoStreet/
│  └─ ArchOffice/  MaiApartment/  DreamRoom/  NoiBaiArrivals/
├─ cast/
│  ├─ Huy.tsx · Mai.tsx                 # the ONLY entry points to the kit; frame-left/right vocabulary
│  ├─ looks.ts                          # appearances, wardrobe per act, strokes, beautyMark side comment
│  ├─ acting.ts                         # pose/emotion transitions (fixes blendPoses gaps), named actions, whispers
│  ├─ interaction.ts                    # hug, hand-on-shoulder, head-on-shoulder, prop hand-off, drape-over-partner
│  ├─ props/                            # YellowSweater (hanging/onFloor/folded/draped), Scarf, HalfUpBun,
│  │                                    # Phone, Suitcase, Sketch, HouseModel, NoodlePot, Chopsticks
│  └─ crowd/                            # flat silhouette crowds (subway, airport)
├─ ui/                                  # PhoneScreen, ChatBubble, CallTimer, VoiceWave, HandwrittenText (Caveat)
├─ acts/
│  ├─ Act1Routine.tsx  Act2Crack.tsx  Act3Bottom.tsx  Act4Reunion.tsx
│  └─ shots/Shot01.tsx … Shot40.tsx
└─ previews/                            # studio-only: CastSheet, SetSheet, GapTests
public/a-little-less-far/
└─ audio-music.mp3                      # existing; no subtitles are rendered
archive/a-little-less-far-v1/           # v1 code moved OUT of src/ (tsconfig only compiles src/)
```

---

## 5. Build phases

Each phase ends in **exactly one commit**, so any phase can be rolled back.

**Phase 0: Clean slate** (two commits).
1. `git init` at `D:\AntiGravity\Video-Products`.
   - Check `git config user.name/email`.
   - Confirm `.env` is ignored.
   - Commit the current state as-is: "Initial snapshot before ALLF v2".
2. Move v1 to `archive/a-little-less-far-v1/`.
   - Remove its imports and `<Composition>`s from `src/Root.tsx`, and register placeholder `ALittleLessFar`.
   - Run `npx tsc --noEmit`, then commit.

**Phase 1: Timeline.**
- Write `constants.ts`, `timeline.ts` (§1c), `beat.ts` and `seamKeys.ts`.
- `validateTimeline()` runs on module load in Studio.
- Add the empty acts with labelled placeholders (shot number, layout, section).
- Check the cuts against the audio in Studio.

**Phase 2: Cast.** ✅ Done 2026-12-01: kit `ab94c1b` + `2fad0b6`; project cast layer; ALLF-CastSheet, ALLF-GapTests (19 loops, all PASS after fixes), ALLF-IdleLife.
- Write `looks.ts`, `Huy.tsx`, `Mai.tsx`, `acting.ts`, `interaction.ts`, and the props (sweater, scarf, half-up bun…).
- `previews/CastSheet`: both characters × 6 views × outfits. This settles Huy's hair and Mai's base hair.
- `previews/GapTests`: **4-second loops (120 frames each)**, one per test:
  1. drape-sweater
  2. hug at 3/4 view
  3. phone-to-ear
  4. sitting on stairs
  5. lying in bed with blanket
  6. crowd jostle
  7. then one loop per remaining NEEDS COMPOSITION row in §3

  Each is signed off visually before shots use it.

**Phase 3: Craft and core.** ✅ Done 2026-12-02: craft/light, atmos, life (incl. life registry + dead-frame overlay), surface, grade, depth; core VirtualCamera, Seam, SplitStage, transitions; precomputed audio energy (`npm run allf:energy`); ALLF-CraftShowcase. `HandwrittenText` moves to Phase 5 (ui/), next to the shots that use it.

**Phase 3b: Lighting refinement.** ✅ Done 2026-12-02: budget policy (below), ambient + exposure on every set, CharacterShade (form shading + occlusion + exposure), new RimLight, phone light from the phone, `<Lit>` for props/set objects, window as second light source (WindowLightPatch, GlassReflections), RainOnGlass with real merging, doubled particle caps, turbulence grain by default, CraftShowcase vignette 1 rebuilt with full layering.

**Phase 4A: Set HuyRoom.** ✅ Done 2026-12-02: `sets/huyRoom/` — one ~3600×1500 world (door → nightstand → bed under the window → fan/books/guitar → desk in the frame-right corner, ceiling visible). Layers L0 sky [0.05], L1 Ha Noi tube-house skyline + Long Bien bridge + train + Red River [0.15], L2 neighbour wall / AC drip / cable bundle / laundry / TV [0.35], L3 window + hoa sắt grille + pothos + curtain + fairy lights (drawn in the wall plane so it stays registered with the opening), L4 room + ≥ 12 storytelling props + lights, L5 screen-space occluders [1.4]. Variants: nightWarm, lateNight, dawn, crack, bottom, reunion. Camera setups (full + frame-left half): wide, bed, bedClose, desk, door, floorByBed, nightstandECU. Craft carry-overs: face priority + eye catchlights in CharacterShade (`castLightRig`), EdgeOcclusion / ObjectOcclusion for true darks, ParallaxLayer `anchor`, Clock `rate`, WindowLightPatch `occluder`, light kind 'monitor'. Preview: ALLF-Set-HuyRoom.

**Phase 4A-2: HuyRoom fixes.** ✅ Done 2026-12-02: day/night clocks (TO cream + sun, HN navy + moon; identical tickers = one life group), HeroProp (yellow sweater, photo strip, fairy lights: limited night tint, exempt from desaturating grades), fairy lights fully off except 'reunion', deskOTS + deskReverse replace 'desk', floorByBed back against the bed rail on the rug, lying-on-side pose (cast/poses.ts) with the upper arm redrawn over a contoured duvet, phone beside the face in bedClose, off-screen lamp spill, distinct lateNight / dawn / reunion lighting (reunion grade has no global orange wash), one-point perspective (side-wall slivers, ceiling + floor lines to a VP at the window), L5 occluder rules, per-instance prime life periods + life groups.

**Phase 4A-3: Character staging in HuyRoom.** ✅ Done 2026-12-02 (set approved): KR-10 kit lying presets (`lying_side_facing_camera`, `lying_side_phone_up`, `lying_back_asleep`, authored in a horizontal frame) + `getLyingSockets` (pillow contact, contour, duvet line) — kit `f10e0a9`; bed/bedClose use them via `cast/poses.castLying`, the duvet drapes from the duvet line along the real contour; bedClose/reunion fairy bokeh along the top edge + warm glow on curtain and pillow; phone leaning against the pillow; deskOTS seated in back view behind his chair's backrest, monitor rim + lamp-warm shoulder; deskReverse seated front-3/4 looking camera-left, monitor back + desk edge with keyboard in the foreground, monitor-only key in 'crack' with glasses glint.

**Phase 4A-4.** ✅ Done 2026-12-02 (deskOTS approved): lying poses come from the kit ONLY — bed/bedClose reference KR-10 presets by name (fallback to the kit's first lying preset), no project-side arm/leg/rotation/gaze overrides (life layer: breathing + blinks only); second pillow clearly visible. deskReverse: computed MCU (`mcuFraming`, Huy ~60 % of frame height, frame-right third, lead room frame-left), desk edge + keyboard under his hands (soft focus), chair behind him, monitor back as the L5 occluder; 'crack' = monitor-only key with deep shadow frame-right and a darkened, defocused room.

**Phase 4B: Set HuyKitchen.** ✅ Done 2026-12-02: `sets/huyKitchen/` — narrow back kitchen (~2800×1500): L0 sky strip, L1 alley (opposite wall, neighbour cooking via seeded events, balcony plants, cables, dangling alley bulb), L2 louvre window (8 slats, fogging while the pot boils, rusty grille, chili plant; wall plane), L3 tiles + plaster, fridge with the HERO paper calendar (crossed days, circled Friday "Mai ve!"), counter (blue gas flame, boiling pot + lid, kettle, rice cooker, sink drip), shelf (phích, noodle packs, chopsticks, radio), red stool + low table + noodles, swinging bare bulb + moths, gecko; L4 screen-space occluders. Variants eveningWarm / nightBright / bottom / dayCycle (`dayIndex`: window light per beat + one red X per beat). Setups wide, stove, fridgeCalendar, calendarECU, stoolEat, floorCorner. Carry-over: HuyRoom deskReverse split lighting (`CharacterShade terminator='split'`), lens glint on the lit side, lowered desk with monitor pool + tablet/cable/mug, larger glowing monitor back.

**Phase 4B-2: HuyKitchen staging / props / density / life.** ✅ Done 2026-12-02 (lighting untouched): clipped `LensGlint` (craft); rule 15 — all on-screen text in English (audit: only the kitchen calendar needed converting); calendar rebuilt (DECEMBER, weekday row, Dec 2026 from Tuesday, circled Fri 18 + "Mai's back!" in empty cells, `crossedThrough` story 2 / 8 / 13 / 13→17 with an animated marker X); re-layout (counter at hip height, 1.5× window over the sink, both back corners in the wide view, kettle on the counter); `stoolEat` → `tableEat` (dining table + wooden chair, stool as dressing); characters act (`reach()` IK: stirring, noodle loop with forearms redrawn over the table; floorCorner pelvis on the floor); density props (utensil rail, garlic bags, conduit + switch + socket + multi-plug, wall clock, towel, stains, tear-off day calendar, mosquito racket, spice shelf, rice bag, floral curtain); life (calendar corner, moth shadow, wisps, stray moth, rice-cooker blink, phone pulse).

**Phase 4: Sets.** Eight sets.
- Each interior set has **≥ 12 storytelling props** with a reason to exist.
- Each set passes the "≥ 3 in-world motions" check on `SetSheet`.

**Phase 5: Shots,** act by act (one commit per act). Run frame checks at every hit (N1–N4, peakA, hug, fadeStart).

**Phase 6: Grade and performance pass.** Per-act render timings, then the full render.

---

## 6. Performance risks and mitigations
| Risk | Mitigation |
|---|---|
| **Blur filters** (`feGaussianBlur`, CSS `blur()`, DepthBlur, Bloom) | Never blur a full-frame layer per frame. Glows are radial gradients. DOF only on far background layers, at most 2 blurred layers per frame, `stdDeviation ≤ 6`. Bloom is faked with additive gradient sprites on known light sources. |
| **Full-frame noise** (`feTurbulence`) | Default paper grain since Phase 3b. Render it on a ¼-size `<svg>` scaled up; reseed every 2–3 frames; opacity ≤ 0.05. |
| **Particles** | Caps (doubled in Phase 3b): rain ≤ 160, dust ≤ 80, snow ≤ 120, steam ≤ 10 ribbons per source, glass drops ≤ 72, bokeh ≤ 80. Seeds from `random(seed)` in `useMemo`; positions are pure formulas. RainOnGlass is a deterministic simulation (seeded per frame/slot, stepped from a warm-up, snapshots cached every 30 frames) so drops can really merge. |
| **SVG node count** | One kit character is several hundred nodes. Crowds are flat silhouettes, never `<Character>`. SplitStage only renders what each camera sees. Static set layers are memoized. |
| **Character lighting duplicates** | `CharacterShade` rasterises a character 2–3× (`<use>` for the picture, the silhouette mask and the rim). Use it on every main character in medium and close shots; wide shots may drop the rim. Simplified cast shadows on wide shots. |
| **Two worlds at once** | Each world rendered once and clipped; transitions crossfade at most 2 worlds. |
| **Expensive CSS filters** on big groups | Color grading happens once per act at the composition level. |
| **Handwritten text** | The Caveat stroke reveal uses `strokeDasharray` / `strokeDashoffset` on glyph paths, not masks or clip animations. Glyph paths are computed once and memoized. |
| **Render time** | **Budget policy (Phase 3b): typical target 400 ms/frame, hard max 1.0 s/frame at 1920×1080** (single-threaded measurement). The Phase 3 toolkit ran at ~0.1 s/frame, so the headroom is spent on quality: RimLight in all medium/close shots, feTurbulence grain by default (pattern grain stays as an option), doubled particle caps. Measure per-frame time as (t[90 f] − t[30 f]) / 60 with `--concurrency=1`, on the heaviest stretch of each shot, then per-act renders before the full render. |
| **Phase 3 measurements** (2026-12-02, CraftShowcase, `--concurrency=1`) | night room (Huy + RimLight + tint + lamp cone + dust + sweep + bokeh) 106 ms · rainy office 81 ms · kitchen steam (Huy) 84 ms · snowy window 107 ms · stairwell (Mai) 92 ms · seam demo with feColorMatrix saturation 137 ms (baked palettes: 118 ms, so the filter costs ≈ 19 ms and stays the default). Turbulence paper grain adds ≈ 14 ms over the tiled pattern grain. |
| **Phase 3b measurements** (2026-12-02, same method, turbulence grain on) | night room rebuilt (5 parallax layers, CharacterShade + rim + phone light, 4 `<Lit>` objects, window light on floor + wall, glass reflections, blurred chair back, sweep) **159 ms** (was 106) · rainy office with merging RainOnGlass (72 drops) 109 ms · stairwell with CharacterShade 153 ms. |

---

## 7. Resolved questions (2026-12-01)
1. **Shorts:** not needed. Huy wears long dark-grey sweatpants at home (`#3A4256`). KR-01 is closed.
2. **Full-frame shots:**
   - **13–16 (DreamRoom):** both characters. Huy is on frame-left of the glass pane, Mai on frame-right.
     - Shot 13: Mai appears on the first strong beat after N2 (1513).
     - Shot 16: extreme close-up of their two hands on the glass.
   - **19 (PhoneChat):** no characters, only the chat UI.
3. **Reunion (34–40):** Huy stays frame-left and Mai frame-right (180-degree rule). "Becoming one" is shown through color: from shot 36, both sides share the warm reunion palette (`#F2A07B` / `#F4B942`) and the seam is gone.

Kit extensions will be specified in `KIT_REQUESTS.md` as the user sends specs.
