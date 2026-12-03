# `@pinla/character-kit` Structure Overview

Factual reference for `@pinla/character-kit` (`v0.2.0`, local package linked from `D:\Character-Kit` via `node_modules/@pinla/character-kit`). All paths below are relative to the kit root unless marked as host-project paths.

---

## 1. Folder Structure

```text
@pinla/character-kit/
  package.json                    # Package manifest & subpath exports (./Character, ./types, ./lipsync, ./presets/*, etc.)
  src/                            # TypeScript/React SVG rig source (imported directly, no build step)
    index.ts                      # Main barrel export (Character, rigMath, presets, types, lipsync, getHeldPropAnchors)
    Root.tsx                      # Remotion root for kit-internal demos
    studio.ts                     # Remotion Studio entrypoint (`npm run studio`)
    character/                    # Core 2D character rig engine
      Character.tsx               # Top-level <Character /> SVG renderer & multi-pass Z-layer composer
      rigMath.ts                  # View math, 2-bone IK/FK/Bezier limb solver, 11 anchor sockets, Z-order sorter
      interaction.ts              # World-space socket transforms, arm/leg world IK solvers, lying sockets
      types.ts                    # All public TypeScript types (Appearance, Performance, Views, Emotions, Props, Slots)
      parts/                      # Modular SVG part renderers (outline + fill + surface passes)
        Head.tsx                  # Skull/jaw shapes, ears, head clip-path
        FaceFeatures.tsx          # Eyes, brows, auto-blink, blush, tears, sweat drop, mounts <Mouth />
        Mouth.tsx                 # Parametric 7-number mouth renderer + legacy MouthShape shapes
        Hair.tsx                  # Built-in 18 hairstyles (back & front layers)
        HairAllf.tsx              # Additive KR-04 hairstyles with hairSway (`messy_fringe_short`, `half_up_bun_shoulder`)
        Beard.tsx                 # 7 facial hair styles
        Torso.tsx                 # Torso geometry across 6 views, outfit details, and `TorsoOverLegHem`
        OutfitAllf.tsx            # Additive KR-05 outfits, bottom waist details, and KR-06 `scarf_knit`
        Limbs.tsx                 # Arms (with sleeve splits) and legs (with bottomStyle details)
        HandsAndFeet.tsx          # 14 hand gestures, grip modes (`grip_back`/`grip_palm`), 3 footwear styles
        Accessories.tsx           # Hats, glasses, necklaces, backpacks, wrist items, held & two-hand props
      presets/                    # Built-in data & procedural pose/emotion helpers
        characters.ts             # 30 ready-made character presets (3 batches of 10)
        emotions.ts               # 35 `EMOTION_PRESETS` + `blendEmotions()`
        poses.ts                  # `DEFAULT_CHARACTER`, 41 `PosePresetName` presets, `resolvePoseForView`, locomotion
        posesAllf.ts              # KR-07 poses (`phone_to_ear`, `sit_stairs`, etc.) + `recommendedSeatDrop` + action helpers
        posesLying.ts             # KR-10 horizontal lying poses (`resolveLyingPose`)
      lipsync/                    # Viseme track generation, sampling, and Remotion hooks
        index.ts                  # Lip-sync barrel export
        visemes.ts                # Rhubarb A–H + X visemes mapped to 7-number `MouthParams`
        track.ts                  # `VisemeTrack` types, `cleanTrack`, `fromRhubarbJson`, `validateTrack`
        textTiming.ts             # `wordToVisemes` (handles Vietnamese diacritics), `fromWordTimings`, `fromTextAndDuration`, `fromSrtToVisemeTrack`
        srtParser.ts              # SRT parser with speaker tags
        audioEnvelope.ts          # WAV PCM16 parser & amplitude envelope viseme track
        sampler.ts                # `sampleMouth()` & `sampleSpeechCoupling()` (head nod, brow raise, blink)
        useAutoLipSync.ts         # React/Remotion hooks (`useAutoLipSync`, `useParametricLipSync`)
      props/                      # Standalone world props
        SuitcaseTrolley.tsx       # KR-09 `<SuitcaseTrolley />` + `getSuitcaseHandleGrip()`
    demo/                         # Internal Remotion showcase compositions for kit QA
      Ep05Assets6ViewsDemo.tsx
      HeldPropsGripDemo.tsx
      KitExtensionsDemo.tsx
```

---

## 2. Character Definition

A character is split into two objects passed to `<Character />` (`src/character/types.ts`):
- **`appearance: CharacterAppearance`** — static identity, colors, proportions, styles, and equipped accessories.
- **`performance: CharacterPerformance`** — per-frame state (view, emotion, pose limb targets, hand gestures, lip-sync `mouthParams`, `secondary` motion).

### Required vs Optional Fields (`src/character/types.ts`)

`CharacterAppearance`:
- **Required:** `id`, `strokeWidth`, `strokeColor`, `colors` (`skin`, `hair`, `shirt`, `pants`, `shoes`), `proportions` (`headRadius`, `torsoHeight`, `shoulderWidth`, `armLength`, `legLength`), `styles` (`headShape`, `hairStyle`), `accessories` (object, all keys optional).
- **Optional:** `colors.skinShadow`, `hairShadow`, `hairHighlight`, `eyeColor`, `beard`, `coatColor`, `coatShadow`, `accent`, `propColor`, `propAccent`, `scarf`, `scarfShadow`, `trim`; `styles.beardStyle`, `outfitStyle`, `footwearStyle`, `bottomStyle`, `coatOpen`, `browAsymmetry`, `beautyMark`; all fields inside `accessories`.

`CharacterProps`:
- **Required:** `appearance`, `performance`.
- **Optional:** `x = 0`, `y = 0`, `scale = 1`, `rotation = 0`, `renderLayer = 'all'`, `eyeGaze = 'center'`, `freezePose = false`, `customSlots`.

### Real Example (`src/character/presets/characters.ts`, lines 18–50)

```ts
appearance: {
  id: 'preset-01-minh',
  strokeWidth: 3,
  strokeColor: '#18181B',
  colors: {
    skin: '#F4C5A1',
    hair: '#27232F',
    beard: '#27232F',
    shirt: '#2E5A88',
    pants: '#1E293B',
    shoes: '#8C3B32',
    accent: '#D4A359',
  },
  proportions: {
    headRadius: 56,
    torsoHeight: 130,
    shoulderWidth: 85,
    armLength: 130,
    legLength: 156,
  },
  styles: {
    headShape: 'round',
    hairStyle: 'side_part',
    beardStyle: 'chin_strap',
  },
  accessories: {
    hat: 'cap',
    glasses: 'round',
    necklace: 'pendant',
    leftWrist: 'watch',
    rightWrist: null,
  },
}
```

---

## 3. Body & Skeleton

### Joints & Rig Output (`src/character/rigMath.ts`)

Origin `(0, 0)` in character-local space is the **pelvis** (shifted down by `performance.seatDrop` if set). `computeCharacterRig()` computes:
- **Core joints:** `pelvis`, `chest`, `headCenter`, `leftShoulder`, `rightShoulder`, `leftHip`, `rightHip`.
- **Limbs (`LimbBezierData`):** `leftArm`, `rightArm`, `leftLeg`, `rightLeg` — each has `{ start, control, end, pathD, endTangentDeg }`.
- **Anatomical naming:** `leftShoulder` is the character's own left (sits at `+x` = frame-right in `front` view; flips in `back` view).

### 11 Anchor Sockets (`AnchorSockets` in `src/character/types.ts` & `rigMath.ts`)

Every socket is a `SocketTransform` (`{ x, y, rotation, scaleX, visible }`):
`headTop`, `faceCenter`, `leftEar`, `rightEar`, `collar`, `leftWrist`, `rightWrist`, `leftPalm`, `rightPalm`, `leftAnkle`, `rightAnkle`.

World-space conversion is provided by `getCharacterWorldSockets()` in `src/character/interaction.ts`.

### Layering / Z-Order (`src/character/rigMath.ts` & `Character.tsx`)

`BodyLayerId` defines 11 depth-sorted body layers:
`back_hair`, `backpack`, `far_leg`, `far_arm`, `torso`, `necklace`, `near_leg`, `head`, `hat`, `front_hair`, `near_arm`.

`Character.tsx` renders in **4 passes**:
1. **Pass 0:** `customSlots.behindBody`.
2. **Pass 1–2 (Atomic depth loop over `rig.sortedBodyLayers`):** Each layer draws `outline` then `fill` atomically. `TorsoOverLegHem` renders after `near_leg` (or after `torso` when knees are tucked up). `customSlots.torsoFront` renders after `near_leg` (below foreground arms & head). Far/behind-torso hands render inside their arm layer.
3. **Head cluster:** `head` → `FaceFeatures` (clipped by `head-clip-${appearance.id}`) → `Beard` → `glasses` → `front_hair` → `hat` → `customSlots.head` / `customSlots.ears`.
4. **Pass 3 (`pass-3-surface`):** `twoHandProp`, `customSlots.twoHand` (front view), foreground `postBeardHands` (arms with `zIndex > 30` in non-back views), wrist accessories, held props (`grip_back` or `grip_palm`), and `HandGripOverlay`.

Split-layer desk compositing is supported via `renderLayer`: `'all' | 'behind_desk' | 'arms_front' | 'near_arm_front' | 'far_arm_front'`.

---

## 4. Views

Defined in `src/character/types.ts`:

```ts
export type CharacterView =
  | 'front'
  | 'three_quarter_left'
  | 'three_quarter_right'
  | 'side_left'
  | 'side_right'
  | 'back';
```

There is **no** back-3/4 view. `resolveViewParameters(view, customTurnX?)` (`src/character/rigMath.ts`) maps views to:
- `turnX`: `side_left = -1.0`, `three_quarter_left = -0.5`, `front`/`back = 0.0`, `three_quarter_right = +0.5`, `side_right = +1.0` (continuously overridable via `performance.customTurnX`).
- `isBack`: `view === 'back'`.
- `yawRad`: `isBack ? Math.PI : turnX * (Math.PI / 2)`.

Part renderers branch per view using `rig.turnX` and `rig.isBack`:
- **Back:** `rig.isBack`
- **Profile (Side):** `!rig.isBack && Math.abs(rig.turnX) >= 0.85` (facing direction `dir = rig.turnX < 0 ? -1 : 1`)
- **3/4:** `!rig.isBack && Math.abs(rig.turnX) > 0.15 && Math.abs(rig.turnX) < 0.85`
- **Front:** `!rig.isBack && Math.abs(rig.turnX) <= 0.15`

---

## 5. Clothing / Outfits

### Existing Items (`src/character/types.ts`)
- **Tops (`styles.outfitStyle`, 22 items):** `'tshirt'`, `'hoodie'`, `'suit_jacket'`, `'open_jacket'`, `'cropped_blazer'`, `'sweater_over_shirt'`, `'apron'`, `'turtleneck'`, `'skirt'`, `'dress'`, `'collared_shirt'`, `'coat'`, `'trench_over_oxford'`, `'lounge_set'`, `'oversized_cardigan'`, `'wool_coat_turtleneck'`, `'stiff_smart_casual'`, `'it_casual_friday'`, plus KR-05 additive `'oversized_tee'`, `'bomber_jacket'`, `'trench_coat_belted'`, `'knit_top_cream'`.
- **Bottoms (`styles.bottomStyle`, 3 items):** `'pants'` (default), `'sweatpants_jogger'`, `'straight_jeans'`.
- **Footwear (`styles.footwearStyle`, 3 items):** `'shoes'` (default), `'knit_socks'`, `'honeycomb_sandals'`.

### Available Parameters
- Colors: `colors.shirt`, `colors.coatColor`, `colors.coatShadow`, `colors.accent`, `colors.trim`, `colors.pants`, `colors.shoes`.
- Flags: `styles.coatOpen` (for `trench_coat_belted`).
- Sleeves: controlled in `src/character/parts/Limbs.tsx` via sub-path splitting (`t = 0..splitT`) and `getAllfSleeve()` in `OutfitAllf.tsx`.
- **Custom chest prints/patterns:** not present.

### How a New Clothing Item Is Registered (KR-05 Pattern, `src/character/parts/OutfitAllf.tsx`)

Additive outfits map onto a base outfit's geometry in `resolveAllfOutfitAppearance()` (called inside `Character.tsx`) while preserving the requested name in `styles.extendedOutfit` so `Torso.tsx`, `Limbs.tsx`, and `OutfitAllf.tsx` draw its details:

```ts
// src/character/parts/OutfitAllf.tsx (lines 33–58, excerpt)
export function resolveAllfOutfitAppearance(app: CharacterAppearance): CharacterAppearance {
  const outfit = app.styles.outfitStyle;
  if (!outfit || !isAllfOutfit(outfit)) return app;
  const c = app.colors;
  switch (outfit) {
    case 'oversized_tee':
    case 'knit_top_cream':
      return { ...app, styles: { ...app.styles, outfitStyle: 'tshirt', extendedOutfit: outfit } };
    case 'bomber_jacket':
      return {
        ...app,
        colors: { ...c, shirt: c.coatColor ?? '#4F5B3A', accent: c.shirt },
        styles: { ...app, ...app.styles, outfitStyle: 'open_jacket', extendedOutfit: outfit },
      };
    // ...
  }
}

export function getAllfSleeve(app: CharacterAppearance) {
  switch (app.styles.extendedOutfit) {
    case 'oversized_tee':
      return { ratio: 0.44, color: app.colors.shirt, extraWidth: 6 };
    case 'bomber_jacket':
      return { ratio: 0.9, color: app.colors.shirt, extraWidth: 2.5, cuff: app.colors.trim ?? '#2F3722', pocket: true };
    default:
      return null;
  }
}
```

---

## 6. Headwear, Hair & Accessories

### Existing Items (`src/character/types.ts`)
- **Hair (`styles.hairStyle`, 20 items):** `'short_spiky'`, `'side_part'`, `'middle_part'`, `'wolf_cut'`, `'long_wavy'`, `'bun'`, `'high_ponytail'`, `'messy_bedhead'`, `'slick_back_executive'`, `'bald'`, `'pompadour'`, `'bob_cut'`, `'twin_tails'`, `'layered_mens'`, `'low_bun'`, `'long_natural'`, `'hr_tight_bun'`, `'shaggy_it_hair'`, plus KR-04 `'messy_fringe_short'`, `'half_up_bun_shoulder'`.
- **Beard (`styles.beardStyle`, 7 items):** `'none'`, `'stubble'`, `'mustache'`, `'goatee'`, `'chin_strap'`, `'full_beard'`, `'trimmed_executive_beard'`.
- **Headwear (`accessories.hat`, 6 items):** `'cap'`, `'beanie'`, `'fedora'`, `'chef_hat'`, `'beret'`, `'headband'`.
- **Glasses (`accessories.glasses`, 6 items):** `'round'`, `'square'`, `'sunglasses'`, `'tinted_round'`, `'sharp_hr_glasses'`, `'round_wire_thin'`.
- **Scarf (`accessories.scarf`, 1 item):** `'scarf_knit'` (rendered in `OutfitAllf.tsx`, colored by `colors.scarf`/`scarfShadow`).
- **Other accessories:** `earring` (`hoop_left`, `hoop_right`, `hoop_earrings`, `stud_left`, `stud_right`), `earbud` (`left`, `right`, `both`), `necklace` (`gold_chain`, `pendant`, `tie`, `lanyard`, `neck_headphones`), `backpack` (`school`, `cape`, `crossbody`), `leftWrist`/`rightWrist` (`watch`, `bracelet`).

### Registration & Real Example

Hats are rendered in `renderHat()` inside `src/character/parts/Accessories.tsx`, anchored to `rig.headCenter` and rotated by `rig.effectiveHeadTiltDeg`, drawing both `outline` and `fill` passes:

```tsx
// src/character/parts/Accessories.tsx (lines 51–82, excerpt)
const headTransform = `translate(${rig.headCenter.x}, ${rig.headCenter.y}) rotate(${rig.effectiveHeadTiltDeg})`;
const crownBaseY = -r * 0.44;
const hatCrownTopY = -r * 1.24;

return (
  <g data-part="hat" transform={headTransform}>
    {hatType === 'cap' && (
      <>
        {rig.isBack ? (
          <path
            d={`M ${-r * 0.96} ${crownBaseY}
                C ${-r * 1.0} ${-r * 1.06}, ${-r * 0.56} ${hatCrownTopY}, 0 ${hatCrownTopY}
                C ${r * 0.56} ${hatCrownTopY}, ${r * 1.0} ${-r * 1.06}, ${r * 0.96} ${crownBaseY}
                Q 0 ${crownBaseY + 10}, ${-r * 0.96} ${crownBaseY} Z`}
            {...(isOutline ? outlineProps : { fill: '#E85D4A', stroke: 'none' })}
          />
        ) : isProfile ? ( /* side view */ ) : ( /* front & 3/4 view */ )}
      </>
    )}
  </g>
);
```

Hair splits into `layer="back"` (`zIndex` behind head) and `layer="front"` (`zIndex` in front of face) in `src/character/parts/Hair.tsx`, delegating KR-04 styles to `HairAllf.tsx`.

---

## 7. Props

Three attachment mechanisms exist:

1. **Built-in Held & Two-Hand Props (`src/character/parts/Accessories.tsx`):**
   - `accessories.leftHandProp` / `rightHandProp` (`HeldProp`, 15 items): `'coffee_cup'`, `'coffee_mug'`, `'water_cup'`, `'microphone'`, `'paintbrush'`, `'phone'`, `'smartphone'`, `'umbrella'`, `'book'`, `'camera'`, `'flashlight'`, `'tennis_racket'`, `'shopping_bag'`, `'cup_noodles'`, `'paper_coffee_cup'`.
   - `accessories.twoHandProp` (`TwoHandProp`, 5 items): `'box'`, `'laptop'`, `'guitar'`, `'house_model'`, `'sketch_paper'`.
   - Attached at `rig.sockets.leftPalm`/`rightPalm` (or midpoint for `twoHandProp`). Grip layering (`grip_back` vs `grip_palm`) is decided by `shouldUseGripBack()` in `HandsAndFeet.tsx`.
2. **Tier-2 Scene-Owned `customSlots` (`CharacterCustomSlots` in `types.ts` & `Character.tsx`):**
   - Arbitrary `<g>`/`ReactNode` injected at exact character Z-layers: `behindBody`, `torsoFront` (at `rig.chest` rotated by `bodyLean`), `leftHand` / `rightHand` (at palm socket), `twoHand` (at palm midpoint), `head` (at `headTop`), `ears` (at `headCenter`).
3. **Standalone World Props (`src/character/props/`):**
   - Currently one component: `<SuitcaseTrolley />` (`src/character/props/SuitcaseTrolley.tsx`) exporting `getSuitcaseHandleGrip()`, paired with `solveWorldArmTarget()` / `getCharacterWorldSockets()` in `src/character/interaction.ts`.

### Real Example (`src/character/parts/Accessories.tsx`, lines 2100–2112)

```ts
export function getHeldPropAnchors(prop: HeldProp): { steamAnchor?: { x: number; y: number } } {
  switch (prop) {
    case 'cup_noodles':
      return { steamAnchor: { x: -4, y: -22 } };
    case 'paper_coffee_cup':
      return { steamAnchor: { x: 3, y: -20 } };
    case 'coffee_cup':
    case 'coffee_mug':
      return { steamAnchor: { x: 0, y: -18 } };
    default:
      return {};
  }
}
```

---

## 8. Poses & Gestures / Actions

### How a Pose Is Defined (`PoseConfig` in `src/character/presets/poses.ts`)

A pose is a static snapshot (not a keyframe timeline) specifying:
- Body: `bodyLean` (deg), `squashY`, `headTilt` (deg), optional `seatDrop` (px), `faceDownHead`, `farArmOverFarLeg`, `armLayerOrder`, `lowerArmBehindHead`.
- Limbs: `leftArmTarget` / `rightArmTarget` (px relative to shoulder + `elbowBend`, or explicit `elbowPoint`, or FK `{ shoulderDegFromDown, elbowFlexDeg }`); `leftLegTarget` / `rightLegTarget` (px relative to hip + `kneeBend`, `ankleAngle`, or explicit `kneePoint`).
- Hands: `leftHand`, `rightHand` (`HandGesture`), plus optional wrist/ankle rotation overrides.

`resolvePoseForView(name, turnX, proportions, isBack, accessories)` scales default proportions and adapts arm/leg targets to the current view.

### Existing Poses & Gestures
- **`PosePresetName` (41 presets in `poses.ts` + `posesAllf.ts`):** `idle`, `wave_right`, `point_forward`, `thinking`, `hands_on_hips`, `hands_clasped`, `surprised_jump`, `catching_breath`, `reach`, `sit_chair`, `sit_typing`, `slump_desk`, `sit_floor`, `crouch`, `crossed_arms`, `bow`, `carry_two_hands`, `thumbs_up`, `thumbs_down`, `whisper_secret`, `zombie_slouch`, `show_phone`, `hide_behind_back`, `sip_cup`, `toast_cup`, `shake_phone`, `train_hold_rail`, `sitting_lean_wall`, `facepalm`, `hug_reunion`, `sitting_chin_rest`, `put_on_earbud`, `wrap_sweater`, `lying_sleep`, `sitting_curled_sofa`, `sitting_floor_hug_knees`, `reach_door_handle`, `phone_to_ear`, `voice_record_hold`, `sit_stairs`, `present_two_hands`.
- **Horizontal lying poses (`src/character/presets/posesLying.ts`, 3 presets):** `lying_side_facing_camera`, `lying_side_phone_up`, `lying_back_asleep` via `resolveLyingPose()`.
- **`HandGesture` (14 gestures in `types.ts` / `HandsAndFeet.tsx`):** `idle`, `open`, `reach`, `plea_open`, `point`, `fist`, `hold`, `thumbs_up`, `thumbs_down`, `wave`, `typing_palm_down`, `pinch`, `grab_pull`, `palm_push`.

### Timing, Loops & Frame Events
- **Timing:** Stateless pure functions evaluated per frame in Remotion. Examples: `blendPoses(a, b, progress)` (`poses.ts`), `computeWipeTearsArm(frame, eye, ...)` (24-frame action in `posesAllf.ts`), `computeSuitcasePullWalk(...)` (`posesAllf.ts`).
- **Loops:** Procedural cycles exist for locomotion (`computeLocomotionPose('walk' | 'run', frame, fps, ..., cadenceScale)` in `poses.ts`, returning `{ pose, bounceY }`) and auto-blink (`computeAutoBlink(frame)` in `FaceFeatures.tsx`). General keyframe/clip looping: **not present**.
- **Frame event emitters from gestures/actions:** **not present**.

---

## 9. Expressions & Face

### System (`src/character/presets/emotions.ts`, `parts/FaceFeatures.tsx`, `parts/Mouth.tsx`)
- **Eyes (`EyeStyle`, 7 styles):** `'normal'`, `'happy_arc'`, `'squint'`, `'wide'`, `'angry_lid'`, `'sad_droop'`, `'wink'`, plus `upperLid`, `lowerLid`, `lidAngleDeg`, `lowerLidRaise`, `outerLidDroop`, `pupilScale`, `eyeLookX`/`eyeLookY`, and auto-blink every 90 frames (overridable via `performance.blinkOverride`).
- **Brows:** `leftBrowAngle`, `rightBrowAngle`, `leftBrowY`, `rightBrowY`, `browInward`, `browAsymmetry`.
- **Extras:** `showBlush`/`defaultBlush`, `showQueasyTint`, `showSweatDrop`, `showTiredCircles`, `defaultTearLevel`, `tearStreaks`, `chinCrease`, `cheekRaise`.
- **35 Existing `EmotionType` presets:** `neutral`, `happy`, `laugh`, `sad`, `angry`, `surprised`, `suspicious`, `smug`, `panicked`, `dreamy`, `tired_monday`, `awkward_sweat`, `excited_gossip`, `wink_smug`, `cold_pro`, `happy_bright`, `relaxed_closed`, `stressed`, `gentle_patient`, `excited_emotional`, `soft_smile`, `wistful_sad`, `peaceful_sleep`, `hurt_pouty`, `crying_teary`, `radiant_happy`, `overwhelmed_joy`, `disgusted_green`, plus KR-03 `sleepy_heavy`, `worried_soft`, `relieved_exhale`, `choked_up`, `laugh_through_tears`, `dozing`, `longing_gaze`.
- **Blending:** `blendEmotions(emotionA, emotionB, progress)` in `emotions.ts`.

### How Expressions Combine with Lip-Sync
- `FaceFeatures.tsx` reads `EMOTION_PRESETS[performance.emotion]` for eyes, brows, blush, tears, and expression mouth modifiers (`mouthCurve`, `mouthSmirk`).
- For the mouth: if `performance.mouthParams` (from lip-sync) is provided, `<Mouth />` renders those continuous 7 parameters (`open`, `width`, `round`, `teeth`, `tongue`, `press`, `tuck`) **modulated by** the emotion's `mouthCurve` and `mouthSmirk`. Otherwise it falls back to `preset.defaultMouthParams` or `performance.mouthOverride ?? preset.defaultMouth`.
- `performance.speechCoupling` (from `sampleSpeechCoupling()`) additively layers subtle head nod, brow raise, torso breath, and phrase-end blinks on top of the active emotion.

---

## 10. Lip-Sync & ElevenLabs

### Inside `@pinla/character-kit` (`src/character/lipsync/`)
**ElevenLabs integration is not present inside `@pinla/character-kit`.** The kit is TTS-agnostic and consumes text, word timings, SRT, Rhubarb JSON, or audio waveforms:

```text
Input source                        -> VisemeTrack (A–H + X cues)         -> Per-frame MouthParams + SpeechCoupling
──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
WordTiming[] (from ElevenLabs etc.) -> fromWordTimings()   (textTiming.ts) -> sampleMouth(track, timeSec)         (sampler.ts)
Plain text + duration               -> fromTextAndDuration()(textTiming.ts)-> sampleSpeechCoupling(track, timeSec)(sampler.ts)
SRT string                          -> fromSrtToVisemeTrack()(textTiming.ts)
Rhubarb JSON                        -> fromRhubarbJson()   (track.ts)
Audio PCM / Remotion AudioData      -> fromAudioSamples()  (audioEnvelope.ts) / useParametricLipSync() (useAutoLipSync.ts)
```

`wordToVisemes()` (`src/character/lipsync/textTiming.ts`) explicitly strips Vietnamese diacritics (`đ/Đ` → `D`, NFD normalization) before mapping graphemes to Rhubarb visemes `A–H` + `X` (`src/character/lipsync/visemes.ts`).

### In the Host Project (`Video-Products`)
ElevenLabs TTS lives in the host repo:
- Scripts: `scripts/generate-office-voice.ts` and `scripts/generate-quan-tra-da-voice.ts`
- Voice configs: `src/office-english-series/voiceConfig.ts` and `src/quan-tra-da/voices/voices.config.ts`
- Env vars: `ELEVENLABS_API_KEY` (process env or root `.env`), `ELEVENLABS_MODEL_ID` (defaults to `'eleven_v4'`)
- Endpoint: `POST https://api.elevenlabs.io/v1/text-to-speech/{voiceId}/with-timestamps?output_format=mp3_44100_128` → writes `.mp3` + `.timestamps.json` + normalized master MP3 + `_timeline.json` with word timestamps for `fromWordTimings()` / Remotion `visualizeAudio()`.

---

## 11. Secondary Motion / Physics

There is **no** internal spring or physics simulator in the kit. Instead, `SecondaryMotion` (`src/character/types.ts`, lines 253–264) accepts caller-driven normalized per-frame values on `performance.secondary`:

```ts
export interface SecondaryMotion {
  hairSway?: number;     // -1..1: loose locks rotate up to ±6° (KR-04 styles in HairAllf.tsx)
  scarfSway?: number;    // -1..1: scarf tails swing (KR-06 scarf_knit in OutfitAllf.tsx)
  beltSway?: number;     // -1..1: trench belt ends swing (KR-05 trench_coat_belted in OutfitAllf.tsx)
  glassesGlint?: number; // 0..1: diagonal lens glint (KR-06 round_wire_thin in Accessories.tsx)
  chinWobble?: number;   // 0..1: ~6 Hz, 1.5px lower-lip/chin tremble (FaceFeatures.tsx)
}
```

Every field defaults to `0`. Callers compute procedural sine/spring values from `frame`/`fps` and pass them in.

---

## 12. Art Style Constants

- **Line style:** 2D flat thick-stroke vector. `DEFAULT_CHARACTER` (`poses.ts`) uses `strokeWidth: 3`, `strokeColor: '#18181B'`; newer presets/looks use `strokeWidth: 3.5` and dark tinted outlines (e.g. `#1E293B`).
- **Two-pass outline technique:** Most body parts render an `outline` pass with `strokeWidth * 2`, `strokeLinecap="round"`, `strokeLinejoin="round"` strictly behind the flat `fill` pass (`stroke="none"`), so outer silhouettes have uniform thickness without internal double-strokes.
- **Shading approach:** Flat cel-style fills with optional explicit shadow/highlight color slots (`skinShadow`, `hairShadow`, `hairHighlight`, `coatShadow`, `scarfShadow`). No gradients or drop-shadow filters on the rig itself.
- **Turnaround & proportion constants (`src/character/rigMath.ts`):**
  - `HEAD_TURNAROUND_GUIDES` (`hairCrownTopY: -1.36`, `eyebrowY: -0.285`, `eyeCenterY: 0.015`, `noseTipY: 0.235`, `mouthCenterY: 0.455`, `chinBottomY: 1.04`, `faceCenterOffsetY: 0.05` in `headRadius` units).
  - `getFrontBackWidthScale(turnX)` — narrows torso/shoulder/hip width by 12% in front/back views (`|turnX| < 0.5`).
- **Color palette helpers:** Only a private `darken(hex, amount)` helper inside `src/character/parts/OutfitAllf.tsx`; a shared exported color palette helper is **not present**.

---

## 13. Extension Guide

All extensions in `@pinla/character-kit` are **additive** (new union members & optional fields; existing defaults stay unchanged).

1. **Add an Outfit (`OutfitStyle` / `BottomStyle`):**
   - Add the literal to `OutfitStyle` (or `BottomStyle`) in `src/character/types.ts` (and any optional color slot on `CharacterAppearance['colors']`).
   - Map it onto a base geometry in `resolveAllfOutfitAppearance()` + sleeve spec in `getAllfSleeve()` in `src/character/parts/OutfitAllf.tsx` (or add a dedicated branch in `Torso.tsx` / `Limbs.tsx`).
   - Draw fill-pass details for front, 3/4, profile, and back views inside `AllfTorsoDetails` / `Torso.tsx` (and `Limbs.tsx` for leg garments).
2. **Add a Hairstyle (`HairStyle`):**
   - Add the literal to `HairStyle` in `src/character/types.ts`.
   - Implement `layer="back"` and `layer="front"` across all 6 views in `src/character/parts/HairAllf.tsx` (preferred for new styles with `hairSway`) or `Hair.tsx`, and register it in `ALLF_HAIR_STYLES` so `Hair.tsx` delegates to it.
3. **Add Headwear or Accessory (`hat`, `glasses`, `scarf`, etc.):**
   - Add the literal to the relevant union in `CharacterAppearance['accessories']` (`src/character/types.ts`).
   - Implement the renderer branch across all 6 views in `src/character/parts/Accessories.tsx` (`renderHat`, `renderGlasses`, `renderNecklace`, `renderBackpack`, `renderWristAccessory`) or `OutfitAllf.tsx` (for torso-anchored items like scarves).
   - If it needs a new Z-layer, add it to `BodyLayerId` and `computeSortedLayers()` in `src/character/rigMath.ts`, then wire it in `Character.tsx`.
4. **Add a Held or Two-Hand Prop (`HeldProp` / `TwoHandProp`):**
   - Add the literal to `HeldProp` or `TwoHandProp` in `src/character/types.ts`.
   - Add the SVG drawing in `renderHeldProp()` or `renderTwoHandProp()` inside `src/character/parts/Accessories.tsx`.
   - Optionally export attachment points (e.g. `steamAnchor`) from `getHeldPropAnchors()` in `Accessories.tsx`.
5. **Add a Pose or Action (`PosePresetName`):**
   - Add the literal to `PosePresetName` in `src/character/presets/poses.ts` (and `ALLF_POSE_NAMES` in `posesAllf.ts` if using the additive module).
   - Author the base front-view `PoseConfig` at default proportions (`A = 130`, `L = 156`) and view-aware overrides in `resolveAllfPose()` / `resolvePoseForView()`.
   - For multi-frame actions, export a pure function taking `(frame, ...)` (like `computeWipeTearsArm` in `posesAllf.ts`).
6. **Add an Expression (`EmotionType`):**
   - Add the literal to `EmotionType` in `src/character/types.ts`.
   - Add its `EmotionConfig` entry to `EMOTION_PRESETS` in `src/character/presets/emotions.ts` (set `mouthCurve`, `mouthSmirk`, `defaultMouthParams`, and lid/brow/tear flags directly on the preset so `FaceFeatures.tsx` picks them up automatically).
7. **Demo & Verify:**
   - Add a visual test case in `src/demo/KitExtensionsDemo.tsx` and inspect via `npm run studio` inside the kit repo.
