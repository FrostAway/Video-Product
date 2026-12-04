# `@pinla/character-kit` Gaps — Quán Trà Đá

Everything the Episode 1 cast needs that `@pinla/character-kit` (v0.2.0) does not yet support natively.
Each character currently uses the closest existing kit option as a placeholder; **do not modify the kit during initial scaffolding**.

---

## 1. Outfits & Garment Graphics

### 1.1 Custom chest prints / graphics on tops
- **Characters:** `hung` (large cannon print on chest), `tuan` (red devil face holding trident, partly cracked/faded)
- **Current placeholder:** Solid `tshirt` (`#B83A3A` for Hùng, `#1E1F24` for Tuấn).
- **Spec:** Add an optional torso graphic slot or preset decal system (`styles.chestPrint?: 'cannon' | 'devil_trident_cracked' | null` or SVG decal callback clipped & perspective-shifted by `turnX` across `front`, `three_quarter_*`, and `side_*`, hidden in `back`). Note: `customSlots.torsoFront` only anchors at chest with `bodyLean` and does not foreshorten with `turnX`.

### 1.2 Raglan / contrast-color sleeves on T-shirt
- **Character:** `hung` (faded red T-shirt body with white sleeves)
- **Current placeholder:** Solid red `tshirt` (`colors.trim` stores `#F2EFE9` as reference).
- **Spec:** Add `outfitStyle: 'raglan_tee'` (or optional `colors.sleeveColor`) so short sleeves render in white while the torso stays `colors.shirt`.

### 1.3 Layered multi-color T-shirts (2–3 visible collars)
- **Character:** `luc` (bandwagon fan wearing several layered T-shirts of different club colors)
- **Current placeholder:** `oversized_tee` (single blue tee with yellow trim).
- **Spec:** Add `outfitStyle: 'layered_tees'` with `colors.collarLayers?: string[]` (2–3 concentric crew-neck collars + peeking hem strips in distinct colors, visible in all 6 views).

### 1.4 Yellowed white tank top + open plaid shirt
- **Character:** `chuBay`
- **Current placeholder:** `open_jacket` (`colors.shirt: '#EAE2C6'`, `colors.coatColor: '#5E6F52'`).
- **Spec:** Add `outfitStyle: 'open_plaid_over_tank'` (scoop-neck tank top underneath + short-sleeve open button-up with subtle plaid crosshatch lines in `colors.coatShadow`/`colors.trim`).

---

## 2. Headwear & Accessories

### 2.1 Baseball cap worn backwards
- **Character:** `hung` (red cap worn backwards)
- **Current placeholder:** `accessories.hat: 'cap'` (faces forward).
- **Spec:** Add `'cap_backwards'` to `accessories.hat` (brim projecting behind the head in 3/4 and side views; forehead adjuster strap/arch visible in front view; full brim visible in back view).

### 2.2 Vietnamese pith helmet (nón cối)
- **Character:** `luc`
- **Current placeholder:** `accessories.hat: 'fedora'` with olive green `colors.accent`.
- **Spec:** Add `'pith_helmet'` to `accessories.hat`: domed olive-green (`#556B2F`) crown, full stiff sloping brim, thin chinstrap/band detail, consistent across all 6 views.

### 2.3 Two-tone striped scarf
- **Character:** `tuan` (red-black scarf worn even in summer)
- **Current placeholder:** Native `accessories.scarf: 'scarf_knit'` (solid red with black shadow).
- **Spec:** Add `'scarf_striped'` (or optional `colors.scarfStripe`) to render alternating horizontal red/black bands along the wrap and hanging tails, reusing `scarfSway`.

### 2.4 Shoulder-draped towel (khăn vắt vai)
- **Character:** `chuBay`
- **Current placeholder:** Omitted.
- **Spec:** Add `accessories.shoulderTowel?: 'folded' | null` anchored at the character's right shoulder socket, hanging down front and back of the torso (respecting `turnX` and `isBack`), colored via `colors.accent`.

### 2.5 Reading glasses perched low on the nose
- **Character:** `chuBay`
- **Current placeholder:** `accessories.glasses: 'round_wire_thin'` (sits centered on eyes).
- **Spec:** Add `'reading_low'` glasses style (or optional `glassesOffsetY` in `styles`/`accessories`) that draws half-moon or small round lenses shifted ~6–8px down onto the nose bridge so eyes peer over the top rim.

---

## 3. Props

### 3.1 Crumpled installment notebook in back pocket
- **Character:** `hung`
- **Current placeholder:** Omitted.
- **Spec:** Add a hip/back-pocket accessory slot (e.g. `accessories.pocketProp?: 'crumpled_notebook' | null`) peeking out of the hip in `3/4`, `side`, and `back` views, plus `'notebook'` in `HeldProp` when pulled out.

### 3.2 Sunflower seeds (hướng dương)
- **Character:** `hung` (and shared table prop)
- **Current placeholder:** Drawn statically on the table in `TraDaStall.tsx`.
- **Spec:** Add `'sunflower_seeds'` (small pinch/packet) to `HeldProp` for chewing/spitting shell gags.

### 3.3 Phone with custom back-case graphic ("13")
- **Character:** `tuan`
- **Current placeholder:** Native `rightHandProp: 'smartphone'`.
- **Spec:** Optional `propText` / case decal on `smartphone` (or `'smartphone_13'` variant) so `"13"` is readable when holding the phone up toward the camera.

### 3.4 Vietnamese teapot (ấm trà)
- **Character:** `chuBay`
- **Current placeholder:** Omitted (counter thermos drawn in `TraDaStall.tsx`).
- **Spec:** Add `'teapot'` to `HeldProp` (classic ceramic/aluminum spouted teapot with top handle) for pouring tea scenes.

### 3.5 Hand fan (quạt nan / quạt giấy)
- **Character:** `chuBay`
- **Current placeholder:** Omitted.
- **Spec:** Add `'hand_fan'` to `HeldProp` (woven bamboo or folded paper fan) with optional wrist-flick oscillation.

### 3.6 Debt ledger (sổ ghi nợ)
- **Character:** `chuBay`
- **Current placeholder:** Native `leftHandProp: 'book'`.
- **Spec:** Add `'debt_ledger'` to `HeldProp` (thick worn spiral/stitched notebook with a pen tucked in and "SỔ NỢ" cover hint).

---

## 4. Poses & Expressions

### 4.1 Leaning back with feet up on a plastic stool
- **Character:** `hung`
- **Current placeholder:** `sit_chair` / `idle`.
- **Spec:** Add `'sit_reclined_feet_up'` pose preset (negative `bodyLean`, knees bent with feet resting at stool height, arms crossed or resting behind head).

### 4.2 Low Vietnamese plastic-stool seated pose & deep counter squat
- **Characters:** All (`seated` on low plastic stools); `chuBay` (`squatting` behind counter)
- **Current placeholder:** `sit_chair` (for `seated`) and `crouch` (for `squatting`).
- **Spec:** Add `'sit_low_stool'` (knees higher than hips, elbows able to rest on knees — similar to `sit_stairs` but upright/conversational) and `'squat_vietnamese'` (heel-flat deep squat with slight hunch for Chú Bảy).

### 4.3 Table-slap gesture
- **Characters:** `hung`, `tuan` (and future cast)
- **Current placeholder:** `hands_on_hips`.
- **Spec:** Add `'table_slap'` pose/action helper (raised open palm slamming down onto table surface height with squash/recoil).

### 4.4 Dedicated speechless / deadpan-dot-eyes emotion & nodding helper
- **Characters:** All (especially `luc` nodding, all cast for speechless punchline beats)
- **Current placeholder:** `speechless` maps to `awkward_sweat`; `nodding` maps to `idle` (can be animated via `headTiltOffset`).
- **Spec:** Add `'speechless'` emotion (tiny dot pupils, flat tiny mouth, zero brow tilt — classic comedy deadpan freeze) and an optional `computeNodHeadTilt(frame, fps)` helper in the kit.

### 4.5 Two-finger ("V" / "2") hand gesture
- **Character:** `bac_tai` (ep03 S09 — raises 2 fingers at "Trà đá hay cuốc xe?")
- **Current placeholder:** kit `HandGesture` has no two-finger shape; ep03 renders `leftHandGesture: 'fist'` + an episode-level `TwoFingers` overlay in `customSlots.leftHand` (`episodes/ep03-tra-gop-diem/BacTaiStaging.tsx`).
- **Spec:** Add `'two_fingers'` (index + middle extended, others curled) to `HandGesture`, all views.
