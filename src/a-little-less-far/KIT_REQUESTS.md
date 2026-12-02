# Kit change requests — `@pinla/character-kit`

This file is where approved kit extensions are specified. The kit (`D:\Character-Kit`) may only be changed to implement items here with status `approved`.

Rules for every kit change:
- Additive only; default visuals and behavior stay unchanged.
- Backward compatible.
- Follows the kit's patterns and naming.
- Added to the kit's demo/preview.
- Documented.
- Committed separately in the kit repo.

Status values: `pending` · `approved` · `rejected` · `done`.

## Template
```
### KR-XX <short title>
- Status: pending
- Need: what the film needs
- Shots affected: …
- Why project-side fails: what was tried / why customSlots, sockets or IK cannot do it
- Proposed kit API: smallest change that solves it
- Fallback until decided: what we ship meanwhile
```

---

### KR-01 Shorts (bottom garment style)
- **Status:** rejected / closed (2026-12-01). Not needed: Huy wears long dark-grey sweatpants (`colors.pants: '#3A4256'`). Kept below for the record.
- **Need:** Huy wears dark shorts at home (oversized heather-grey tee + dark shorts).
- **Shots affected:** every home shot of Huy (HuyRoom, HuyKitchen), which is most of Acts 1–3.
- **Why project-side fails:**
  - The kit has a single `outfitStyle` and always draws the legs as `pants`, from hip to ankle.
  - Option 1, a skin-colored `pants` fill plus shorts drawn in `customSlots.torsoFront`: this fails because `torsoFront` is anchored at the chest and rotated only by `bodyLean`. It cannot follow the thigh angle or the knee bend in seated, running or lying poses across 6 views.
  - Option 2, clipping the leg pass: the slots expose no per-leg clip.
- **Proposed kit API:**
  - `styles.bottomStyle?: 'pants' | 'shorts'` (default `'pants'`).
  - With `'shorts'`, the leg outline is split at about 45% of the thigh: `pants` color above, `skin` below. This would reuse the existing limb Bezier from `computeLimbBezier`.
  - Optional field `colors.shorts?`.
- **Fallback until decided:** dark long pants (`colors.pants` = dark navy).

---

### KR-02 (deferred): smooth emotion blending
- **Status:** deferred. Will be specified in a later prompt.
- Do not touch `blendEmotions` or the emotion-switching logic in `FaceFeatures` for this item.
- Until then, the project switches emotions only on hidden frames (`cast/acting.ts → switchEmotion`).

---

> Conventions for KR-03..KR-09:
> - Directions use **frame-left / frame-right** (viewer's perspective), or "character's own left/right" for anatomy.
> - The kit names limbs and eyes anatomically: `leftShoulder` sits at +x, which is frame-right in front view.
> - All new fields are optional, and every existing default is unchanged.

### KR-03 Seven new emotions
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Need:** faces for sleepy, worried, relieved, choked-up, bittersweet-laugh, dozing and longing beats. They must work in all views where the face is visible.
- **Spec:** values are relative to `neutral`.
  - `sleepy_heavy`
    - Upper lids 55% closed, slightly droopy at the outer corners.
    - Brows relaxed and 2px lower.
    - Mouth closed and soft, with a tiny gap at the center.
    - Pupils 10% smaller.
  - `worried_soft`
    - Inner brow ends raised 6px and pulled together.
    - Eyes 10% wider.
    - Mouth a short flat line, pulled slightly toward the character's own left; lower lip tense.
  - `relieved_exhale`
    - Eyes closed in soft upward arcs.
    - Brows lifted 3px and relaxed.
    - Mouth a small rounded open shape (exhale); cheeks slightly raised.
    - The shoulder cue is left to the pose layer.
  - `choked_up`
    - Inner brows raised strongly (8px); lower lids raised 30%.
    - Eyes glossy: tear highlight on the lower lid, the look of `tearLevel` 0.5.
    - Lips pressed together with corners pulled down; small chin crease.
    - **Optional `chinWobble` 0..1:** a 1.5px vertical tremble at about 6 Hz on the lower lip and chin.
  - `laugh_through_tears`
    - Open laugh mouth, BUT inner brows raised (bittersweet).
    - Crescent eyes with visible tear streaks; blush 0.4.
    - The key emotion of shots 23 and 32.
  - `dozing`
    - Upper lids 80% closed.
    - Mouth slack and slightly open; brows fully relaxed.
  - `longing_gaze`
    - Soft closed-mouth smile, one corner slightly higher.
    - Lids 15% lowered; inner brow ends raised 2px.
- **Existing equivalents checked:** `tired_monday`, `peaceful_sleep`, `wistful_sad`, `overwhelmed_joy` and `dreamy` are close, but each differs in a key feature (mouth, eye shape, brow direction or tears). All 7 are new.
- **Kit API:**
  - `EmotionType` gets 7 new members, each with an `EMOTION_PRESETS` entry.
  - `FaceFeatures` gets mouth-curve entries, a chin crease, `chinWobble`, and tear streaks on crescent eyes.
  - New optional field `performance.secondary.chinWobble`.

### KR-04 Two hairstyles with sway
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:** all 6 views. Optional `hairSway` 0..1, driven by the project per frame: loose locks rotate around their roots by up to 6°.
  - `messy_fringe_short` (Huy)
    - Short black hair `#1C1F2B`, highlight `#3A4258`.
    - Uneven fringe of 4 locks falling to the brow line. The lock nearest frame-left in front view is slightly longer and curls inward.
    - Small cowlick tuft at the crown; short tapered sides above the ears.
    - Back view shows the cowlick swirl.
  - `half_up_bun_shoulder` (Mai)
    - Dark brown `#3B2620`, highlight `#6B4637`.
    - Shoulder-length, straight, with a slight outward flip at the ends.
    - The top half is gathered into a small loose bun at the back of the crown: a bump in front view, fully visible in profile and back.
    - Two thin face-framing strands reach the jaw. These are the swaying locks.
- **Existing equivalents checked:**
  - `messy_bedhead` and `wolf_cut` have no cowlick or 4-lock fringe.
  - No half-up style exists.
- **Kit API:**
  - `HairStyle` gets `'messy_fringe_short' | 'half_up_bun_shoulder'`.
  - `performance.secondary.hairSway`.
  - Colors come from `colors.hair` / `colors.hairHighlight`.

### KR-05 Outfits
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:** all 6 views; colors via the existing `appearance.colors` slots.
  - `oversized_tee` (Huy at home)
    - Heather grey `#8A94A6`, shadow `#6E788B`.
    - Dropped shoulder seams 15% below the shoulder point.
    - Wide short sleeves ending just above the elbow; ribbed crew neck.
    - Loose straight hem covering the hip.
    - Faint folds at the elbow crease when the arm bends.
  - `sweatpants_jogger` (Huy at home)
    - `#3A4256`.
    - Elastic cuffs gathered at the ankle, drawstring at the waist.
    - Soft bunching folds above the cuffs.
  - `bomber_jacket` (Huy, airport; worn open over the tee)
    - Moss green `#4F5B3A`, shadow `#3A4429`.
    - Ribbed collar, cuffs and hem in `#2F3722`.
    - Zipper line visible on both open front edges.
    - Zip pocket on the upper sleeve of the character's own left arm.
  - `trench_coat_belted` (Mai outdoors)
    - Beige `#D8C3A0`, shadow `#B9A27E`.
    - Notched lapels; double-breasted, 2×3 dark buttons `#6B5640`; epaulettes; knee length.
    - Fabric belt tied at the waist, with two hanging ends that get a sway param.
    - Can be worn open over the knit top.
  - `knit_top_cream` (Mai indoors)
    - Cream `#F3E6CF`, fine vertical rib lines, crew neck.
    - Sleeves to the wrist, slightly pushed up.
    - Paired with straight jeans `#4A5A78`.
- **Existing equivalents checked:** the user asked for all five to be built new (2026-12-01), including bomber and trench. They may reuse internal geometry helpers.
- **Kit API:**
  - `OutfitStyle` gets `'oversized_tee' | 'bomber_jacket' | 'trench_coat_belted' | 'knit_top_cream'`.
  - New `styles.bottomStyle?: 'pants' | 'sweatpants_jogger' | 'straight_jeans'`. Unset draws legs exactly as before.
  - `performance.secondary.beltSway`.
  - Outerwear worn open over a top uses `colors.coatColor` / `coatShadow` for the coat and `colors.shirt` for the top.

### KR-06 Accessories
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:**
  - `scarf_knit` (Mai)
    - Red `#B5332E`, shadow `#8E2522`.
    - Wrapped once around the neck. Two tails hang in front to mid-chest, one longer than the other.
    - Chunky rib texture lines; the tails sway.
  - `round_wire_thin` glasses (Huy)
    - Thin round frames, 1.5px, `#8C8577`; lens radius about 1.6× the eye radius.
    - Faint diagonal glint on each lens, animatable (`glint` 0..1, for screen light in dark scenes).
- **Existing equivalents checked:**
  - `round` glasses use a 0.7× stroke (2.1px) with the stroke color and have no glint.
  - `round_wire_thin` is built as a variant on the round-lens code path rather than a duplicate.
  - No scarf exists.
- **Kit API:**
  - `accessories.scarf?: 'scarf_knit' | null`, with colors `colors.scarf?` / `colors.scarfShadow?`.
  - `glasses: 'round_wire_thin'`.
  - `performance.secondary.scarfSway`, `performance.secondary.glassesGlint`.

### KR-07 Poses and actions
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:**
  - `phone_to_ear`: the hand of the character's own right arm brings the phone flat against the ear. Elbow raised to shoulder height; head tilted 5° toward the phone.
  - `voice_record_hold`
    - Phone held horizontally about 10 cm below the mouth, with both hands; thumb on the screen.
    - Head tilted down 8°; shoulders slightly hunched.
  - `wipe_tears` (action, 24 frames; parameter: which eye)
    - Frames 0–8: the back of the index finger rises to just under the eye.
    - Frames 8–16: it sweeps outward 12px along the cheekbone.
    - Frames 16–24: the hand lowers.
  - `sit_stairs`
    - Pelvis lowered to step height, knees raised high, both feet on the step below.
    - Forearms resting on the knees, hands loosely together between the knees (a phone can sit in them).
  - Seated pelvis drop: optional `seatDrop` (px) so the pelvis sits ON the seat.
  - `present_two_hands`: both hands hold an object at chest-to-face height toward the camera, elbows bent 90°, slight forward lean.
  - `suitcase_pull_walk`: normal walk cycle, but the trailing arm extends backward and down to hold a telescopic handle at hip height behind the body.
  - Locomotion: optional `cadenceScale` (default 1) for walk/run.
- **Existing equivalents checked:** `carry_two_hands` only holds at waist or chest height. There is no ear, stairs or record pose and no wipe action.
- **Kit API:**
  - `PosePresetName` gets `'phone_to_ear' | 'voice_record_hold' | 'sit_stairs' | 'present_two_hands'`.
  - `seatDrop?: number` on `PoseConfig` / `CharacterPerformance`. Existing presets keep it unset, so they are unchanged. `recommendedSeatDrop(pose, proportions)` is exported.
  - `computeWipeTearsArm(frame, eye, …)` and `computeSuitcasePullWalk(…)` helpers.
  - `computeLocomotionPose(…, cadenceScale = 1)`, a new trailing parameter.

### KR-08 Held / two-hand props
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:**
  - `house_model`: two-hand prop, about 1.3× head width.
    - Small foam-board model with off-white walls `#F2EEE6` and gable roof `#D9D2C4`.
    - Two square windows glowing warm `#FFD98A`; a tiny door.
  - `sketch_paper`: held with two hands.
    - A4 sheet `#F6F1E7` with a slight corner curl.
    - Loose pencil portrait of a young woman: simple grey strokes `#7D7A73`, half-up hair visible.
  - `cup_noodles`
    - Paper cup `#EDE6D8` with a red band `#C73B32`.
    - Lid peeled half open, chopsticks resting across the top.
    - Exported `steamAnchor` for project-side steam.
  - `paper_coffee_cup`: white cup with a kraft sleeve `#B98A5A` and a plastic lid.
- **Existing equivalents checked:** `coffee_cup` is similar, but the user asked for a new `paper_coffee_cup` (2026-12-01).
- **Kit API:**
  - `HeldProp` gets `'cup_noodles' | 'paper_coffee_cup'`.
  - `TwoHandProp` gets `'house_model' | 'sketch_paper'`.
  - `getHeldPropAnchors(prop)` returns `{ steamAnchor? }` in palm-local coordinates.

### KR-09 World prop: suitcase_trolley
- **Status:** done — kit `ab94c1b` (+ fixes `2fad0b6`), demo `KitExt-*`, docs `D:\Character-Kit\EXTENSIONS.md`
- **Spec:**
  - Hard shell, mustard `#C9922E` with darker vertical ridges `#A9771F`.
  - Telescopic handle (`handleExtend` 0..1).
  - 4 spinner wheels whose rotation follows the distance traveled.
  - Red luggage tag `#B5332E` hanging from the side handle, with a sway param.
  - Not held by default; attachable to a palm socket.
- **Kit API:** `<SuitcaseTrolley x y scale handleExtend distanceTraveled tagSway facing />` plus `getSuitcaseHandleGrip()`, from the new subpath `@pinla/character-kit/props/SuitcaseTrolley`.

---

### KR-10 Lying poses authored in a horizontal frame + lying sockets
- **Status:** done — kit `f10e0a9`, demo `KitExt-Lying`, docs `D:\Character-Kit\EXTENSIONS.md` (KR-10)
- **Need:** Huy lying on his side in bed (shots 3, 10, 11, 12, 17), holding the phone (10, 12), and on his back asleep (base for 38).
- **Why project-side failed:** a standing pose rotated ~90° (Phase 4A-2) left the upper arm sticking up from the shoulder and the torso did not read as one horizontal body from the neck to the hips under the duvet.
- **Spec:**
  - `lying_side_facing_camera`: head on the pillow tilted ~10°, face to camera; shoulders stacked; torso horizontal and continuous; lower hand tucked under the pillow; upper arm along the side, elbow at the waist, hand at the chest/face (can hold a phone); knees bent ~40°, stacked.
  - `lying_side_phone_up`: same; the upper hand holds the phone in front of the face (25–30 cm), elbow resting on the mattress.
  - `lying_back_asleep`: on the back, face turned slightly toward the camera, arms relaxed.
  - Sockets: pillow contact point, the duvet line (where a duvet top edge crosses the body) and the top-surface contour (shoulder, hip, knee bumps).
- **Kit API:** `resolveLyingPose(name, proportions, head: 'frame-left' | 'frame-right')` → `{ pose, view, rotationDeg }` from `@pinla/character-kit/presets/posesLying` (+ `lyingUpperHand(head)`); `getLyingSockets(appearance, performance, transform)` from `@pinla/character-kit/interaction`. Additive only.

---

## Watch list (not requests yet)
These are being solved project-side first. Each one escalates to a KR only if its GapTest fails.

| Item | Project-side approach | Escalate if… |
|---|---|---|
| Emotion blending | Now KR-02 (deferred) | — |
