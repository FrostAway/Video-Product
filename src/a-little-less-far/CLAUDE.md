# A Little Less Far — project rules

2D animated music video, 3:00, `1920x1080`, 30 fps, **5400 frames** (frames 0..5399).
- Format constants live in `constants.ts` (`WIDTH`, `HEIGHT`, `FPS`, `TOTAL_FRAMES`). Never hard-code them anywhere else.
- The plan, timeline spec, cast design, kit API notes and gap analysis are in `PLAN.md`. Read it before building a new shot, set or cast feature.

## Permanent rules

1. **Never draw characters by hand.** Always use `@pinla/character-kit` through the wrappers `cast/Huy.tsx` and `cast/Mai.tsx`.
   - Shots never import `Character` from the kit directly.
   - Every on-screen instance gets a unique `appearance.id` suffix. The kit keys its head clip path on that id, so duplicates collide.
   - Do not use the kit's "kit look" styles. They force a `#1E293B` outline and overwrite colors: `hr_tight_bun`, `shaggy_it_hair`, `stiff_smart_casual`, `it_casual_friday`, `sharp_hr_glasses`, `neck_headphones`.

2. **All timing comes from `timeline/timeline.ts`.** No hard-coded frame numbers inside shots.
   - Shot-local beats (a glance, a prop pickup, a whisper) are named keys in the timeline, read with `beat(n, 'key')`.
   - Musical timing (100 BPM, measured from the audio) comes from `timeline/beat.ts`.
   - Sets and background layers get their frame from the timeline too.
   - To re-time the film, edit only the shot end frames in `timeline.ts`. `validateTimeline()` must keep passing.

3. **Randomness only via Remotion's `random(seed)`**, through `craft/random.ts`. Never `Math.random()`, never `Date`, never `performance.now()`. Seeds are stable strings.

4. **Sets are pure SVG/React. No raster images.**
   - Vector style with bold 3–4px outlines in a dark shade of the local color. Never pure black.
   - Flat color with soft gradients, motivated lighting, and subtle texture.
   - The "dark shade of the local color" outline rule applies to **sets and props only**.
   - Characters use one stroke color each:
     - **Huy** `#1B2238` (dark navy).
     - **Mai** `#4A2A1E` (dark warm brown).

5. **Every set must be readable as a place where someone lives:** at least 12 storytelling props per interior set, each with a reason to exist.

6. **Screen direction:** "left" and "right" ALWAYS mean **frame-left** and **frame-right** (the viewer's perspective), never the character's own left or right.
   - Write `frame-left` / `frame-right` explicitly in code comments.
   - The kit has its own names. View `side_left` (`turnX = -1`) faces frame-left. **Kit eye and face naming is anatomical**, so `beautyMark: 'under_eye_right'` sits under the character's own right eye, which shows on **frame-left** in front view.
   - Verify the kit's `leftArm`/`leftHand` naming on the CastSheet.
   - The wrappers translate kit names to frame-left/frame-right and comment the mapping. Shots only use the wrapper vocabulary.

7. **Golden rule:** Huy lives on **frame-left** in **cool** colors. Mai lives on **frame-right** in **warm** colors.
   - This applies in split shots and in full-frame two-shots, including DreamRoom (13–16) and the whole reunion (34–40). Respect the 180-degree rule.
   - Positions never swap. "Becoming one" is shown through **color**: from shot 36, both sides share the warm reunion palette (`#F2A07B` / `#F4B942`) and the seam is gone.

8. **No dead frames.** Every frame must contain at least **3 independent background motions with different periods**.
   - They must be **in-world**: steam, rain, curtains, screen flicker, passing headlights, dust, and so on.
   - **Camera drift never counts.**
   - Periods must not be integer multiples of each other.

9. **Kit changes (`D:\Character-Kit`):**
   - The kit MAY be extended, but only to implement items listed **and approved** in `KIT_REQUESTS.md`.
   - Solve everything else project-side, using `customSlots`, sockets and IK.
   - Every kit change must:
     - follow the kit's existing patterns and naming (see `D:\Character-Kit\GEMINI.md` SOPs);
     - stay backward compatible, because other projects depend on it;
     - add the new item to the kit's own demo/preview;
     - be documented.
   - Never change the kit's existing default visuals or behavior. Additive changes only.
   - Kit work happens in its own commit in the kit repo, separate from project commits.

10. **The yellow sweater is always a prop** (`cast/props/YellowSweater`, `#F4B942`, chunky knit, Mai's).
    - Never an `outfitStyle` swap.
    - Huy drapes it over shoulders (`behindBody` + `torsoFront`, sag via `Sway`). Nobody puts it on.

11. **On-screen text:**
    - No lyric subtitles, no karaoke, and never burn in `subs.srt`.
    - Text appears only as handwriting inside the scene, in Caveat (`@remotion/google-fonts`) with a stroke-reveal animation:

      | Shot | Text |
      |---|---|
      | 13 | "one beat, two hearts" |
      | 24 | "a world apart" (cracks in two, then heals) |
      | 37 | "a little less far" |
      | 4 and 40 | title "A Little Less Far" |

    - Plus English chat messages in shots 19–20.

12. **Whispers are silent mouth movement only.** There is no voice audio.
    - Use `fromTextAndDuration` + `sampleMouth`, with `open × 0.4`.
    - Shot 17: Mai, "good night".
    - Shot 28: Huy "good night" and Mai "good morning", at the same time.

13. **Time zones:** Huy is in Hanoi; Mai is in Toronto, 12 h behind (Hanoi 22:00 = Toronto 10:00). Clocks, windows and light must agree with this.

14. **Git:** one commit per phase (see `PLAN.md` §5), so every phase can be rolled back. Never commit `.env`.

15. **All on-screen text is ENGLISH** — every set, prop, sign, label, screen, calendar and handwritten note
    (no Vietnamese and no unaccented Vietnamese). Names stay as they are (Huy, Mai, Lan). Example: the kitchen
    calendar reads "DECEMBER", "Lan's Grocery · Alley 42", weekday row MON…SUN, and Huy's note "Mai's back!".
    Code comments may still name Vietnamese objects (phích nước, hoa sắt) for the art reference.

## Cast layer (Phase 2) — how shots use characters
- `<Huy … />` / `<Mai … />` (cast/Huy.tsx, cast/Mai.tsx) are the only way to draw them.
  - Props are in wrapper vocabulary: `view` ('front' | 'back' | '3/4-frame-left' | '3/4-frame-right' | 'profile-frame-left' | 'profile-frame-right').
  - `hold.frameLeft` / `hold.frameRight`; `handNodes`.
  - `sweater` ({ state: 'draped', progress } | { state: 'folded' }).
  - `floorY` (feet on the floor; seated presets get seatDrop automatically) or `y` (pelvis).
- Every instance runs the idle-life layer (cast/life.ts): breathing, weight shift, saccades, irregular blinks, wind sway. Tune it with `life={{ intensity, gaze, state, setId }}`; never switch it off in a finished shot.
- Acting: `act(frame, keys, ctx)` from cast/acting.ts with key times from `beat(n, …)`. Emotions only change through `switchEmotion()` (on a blink, a turn or a cut).
- Contact: `buildHuy` / `buildMai` → cast/interaction.ts (`hug`, `headOnShoulder`, `handsOnGlass`, `drapeSweater`) → pass the returned patches as `performance`. Hug layering: partner `renderLayer="behind_desk"`, other character, partner `renderLayer="near_arm_front"`.
- Crowds: cast/crowd (`<Crowd>`, `jostle()`); never kit characters.

## Craft toolkit (Phase 3) — every set and shot
- **Motivated light**: wrap the stage in `<LightProvider ambient={{ color, level }} lights={[…]}>` — every set declares its ambient colour + level and its lights (static values, so objects drawn before their `<LightSource>` are still lit). Draw sources with `<LightSource kind …>` (glow + pool), god rays with `<LightCone>` (+ `<DustMotes>` inside). Windows are a second source: declare them (`kind: 'window'`), throw `<WindowLightPatch>` on floor/wall, add `<GlassReflections>`. Night rooms get `<TrafficSweep>` (with `exclude` for the glass).
- **Characters obey the light**: always `<ContactShadow>` + `<CharacterShade>` (form shading toward the key light, ambient-tinted shadow side 30–45 % darker, chin/armpit occlusion, `exposure` per character per shot — `'auto'` by default). `rim` is on for every medium and close shot. Phone light: `local={screenLights({ phone, face, … })}` — never a glow behind the head. Night-interior rule: no part of a character brighter than the brightest light pool near them.
- **Props and set objects obey the light**: wrap them in `<Lit>` (dim ambient outside pools, warm only on the side facing the lamp). Emissive things (bulbs, screens, neon) stay unwrapped. A white object in a dark room is never white.
- **Depth**: ≥ 5 `<ParallaxLayer z>` (0 far … 1 set … >1 foreground); far layers use `atmosphere` toward the sky colour; `<ForegroundOccluder>` for "shot through the world".
- **Life**: wrap in `<LifeProvider>`; moving things register via `useLifeMotion` (built into Sway, Drift, Clock, atmos, flicker lights, Seam). Use non-multiple periods (e.g. 37, 53, 89, 103). Check with `<LifeOverlay/>` (dev only, never in final renders).
- **Imperfection**: `<PaperGrain>` overlay (feTurbulence by default) + a soft elliptical `<Vignette>` only — never a hard dark band on a frame edge; `<BoilPath>` on set linework only (never characters).
- **Music**: `energy(globalFrame, band)` and `pulse()` from timeline/beat.ts — small reactions only (a lamp breathes on chorus downbeats, particles speed up with high-band energy). Regenerate energy with `npm run allf:energy`.
- **Split shots**: `<SplitStage>` (per-half camera, mood grade, seam on top); full-frame shots use `<VirtualCamera>` directly.

## Sets (Phase 4) — how shots use a set
- A set is ONE world canvas (e.g. `sets/huyRoom`, ≈3600×1500). Shots put `<HuyRoom variant setup framing globalFrame …>` inside a `VirtualCamera` (full) or a `SplitStage` half, and use the setup's pose from `CAMERA_SETUPS[setup].full | .half` (half = composed for Huy's frame-left 960 px).
- Characters go in the set's `characters` slot (they are lit by the set's LightProvider); `huyInBed` puts the duvet over him.
- Far layers are `ParallaxLayer`s with `anchor` = the window centre, so the view is authored around the window.
- Every set: `EdgeOcclusion` along ceiling line, wall/floor junction and corners, `ObjectOcclusion` under/behind furniture — near-black (#0B0F1C range) accents in every night frame.
- Characters: `castLightRig(built)` → `anatomy` + `eyes` for `CharacterShade` (face priority: face darkening ≤ 25 %, warm cheek on the lit side, catchlights).
- Several instances of one set on screen need distinct `uid`s (svg ids).
- **Hero props** (yellow sweater, photo-booth strip, fairy lights) go through `<HeroProp saturationBoost={1 / moodSaturation(mood)}>`: they always read as themselves (limited night tint, exempt from desaturating grades).
- **Foreground occluders (L5)**: only at frame edges, never over a window or a face, ≤ 12 % of the frame, 70 % opacity, recognisable shapes with a faint rim of the nearest light; in Huy's split half always on the outer (frame-left) edge.
- **Life periods**: every swaying instance gets its own prime period + seeded phase; a motion's reflection/shadow and identical tickers share a `lifeGroup` (one idea = one motion).
- **Glasses glints**: always `<LensGlint>` (clipped inside the lens, ≤ 60 % of its diameter, 2–3 px on screen) — never a free stroke.
- **Characters DO the action** in a setup (stir, eat, hold the phone): hands go to world points with `reach()` (cast/interaction); forearms over a table top are redrawn from `castArmChains()`.
- **Perspective**: sets use gentle one-point perspective (`VP`, `alongRay` in the set's geometry): side-wall slivers, ceiling and floor lines converge near the window.
- **Off-screen lights still light the scene** (e.g. the desk lamp's spill on the bed); reunion warmth comes from the fairy lights, not from a grade.

## Kit usage notes (details in PLAN.md §2)
- `<Character>` renders a `<g>`, so it must sit inside an `<svg>`. Its origin is the **pelvis**, not the feet.
- Pose transitions go through `cast/acting.ts`. The kit's `blendPoses` drops `fk`, `kneePoint`, `elbowPoint` and wrist overrides, and snaps hand gestures at t = 0.5.
- Emotions do not blend in the renderer.
  - Switch `emotion` on a blink or an occlusion.
  - Tween `tearLevel`, `blushIntensity`, `blinkOverride`, `browAngleOffset` and `eyeLookX/Y` instead.
- Set `blinkOverride` explicitly for asleep or dozing shots. The kit auto-blinks every 90 frames otherwise.
- Lying in bed: always the KR-10 presets through `castLying(name, proportions, head)` (never a rotated standing pose); drape duvets with `castLyingSockets(built)` (duvet line + contour) and redraw the free upper arm over the duvet.
- The kit has no back-3/4 view: where a back-3/4 is needed, use the back view.

## Performance
- No full-frame blur filters per frame. Glows are radial gradients. At most 2 blurred layers per frame, with `stdDeviation <= 6`.
- Budget: typical 400 ms/frame, hard max 1.0 s/frame (PLAN §6). Spend headroom on quality, not on savings.
- Particle caps: rain ≤ 160, dust ≤ 80, snow ≤ 120, glass drops ≤ 72, bokeh ≤ 80. Positions come from `random(seed)` inside `useMemo` and are animated by formula (RainOnGlass: deterministic cached simulation).
- Crowds are flat silhouettes from `cast/crowd`, never kit characters.
- The handwriting reveal uses `strokeDasharray` on memoized glyph paths, not masks.

## Commands
- Typecheck: `npx tsc --noEmit`
- Studio: `npm run dev` (folder `a-little-less-far`)
- Frame check: `npx remotion still ALittleLessFar out/check.png --frame=<N>`
- After a kit change: `node_modules/@pinla/character-kit` may be a JUNCTION to `D:\Character-Kit` (or a copy, depending on npm). NEVER delete or copy files inside it — through a junction that deletes the real kit. Check `(Get-Item node_modules/@pinla/character-kit).LinkType`; if it is a copy, refresh it with `npm install`. Either way delete `node_modules/.cache/webpack`, restart the Studio, and render CLI stills with `--bundle-cache=false` (webpack caches node_modules by package version — e.g. "getLyingSockets is not a function").

## Code style
TypeScript strict. Single quotes, 2-space indent, semicolons. No `any` without a comment explaining why.
