# Video Series Execution Rules

## 1. Strict Package Boundary
- Consume `@pinla/character-kit` strictly via its public package exports.
- NEVER copy, fork, or patch rig internals (`rigMath`, SVG parts, Z-order hacks) inside this repo.
- If a scene requires a missing pose, accessory, or rig fix, stop and list the exact change needed in `D:\Character-Kit`.

## 2. Cast Consistency & Type Safety
- Always import recurring characters from the central cast registry; never redefine character appearance inline per episode.
- Use only valid, exported pose, emotion, accessory, and locomotion identifiers from `@pinla/character-kit` (never invent unverified string literals).

## 3. Staging & Animation Hygiene
- Character entries and exits MUST use proper walk/run locomotion cycles with matching facing direction (`turnX`) — never slide static poses across the floor or teleport/fly characters out of frame.
- Keep shot framing, scale, floor baseline (`y`), and prop Z-order consistent across consecutive cuts to avoid jump-cuts.

## 4. Scope, Token Hygiene & Verification
- Edit only files belonging to the current episode or explicitly requested task; never modify older episodes or unrelated configs.
- Read only targeted files; keep explanations concise and skip narrating obvious diffs.
- **Acceptance Criteria:** Run `npx tsc --noEmit` once after completing all edits. Do not run full video renders unless explicitly requested.


## 5. Hand shapes and wrist movement

- Use existing character-kit hand shapes. Preserve their proportions, silhouette, outline thickness, and flat 2D style.
- Do not draw custom hands, individual fingers, finger joints, fingernails, or shot-specific SVG hand geometry. Avoid individual finger articulation.
- Build gestures primarily with shoulder, elbow, and forearm motion. Keep wrist rotation small and naturally aligned with the forearm.
- Attach props using verified rig sockets and grip points.
- When an exact gesture is unavailable, convey its meaning with the closest existing hand shape, arm movement, facial expression, head movement, and eye direction. Prefer a simple, readable pose with plausible contact.
- Do not extend or modify character-kit merely to reproduce a single shot-specific hand gesture.

## 6. Elbow motion and arm layering

- Determine the anatomical side and which arm is farther from the camera from the rig view. Facing screen-left in `three_quarter_left` or `side_left`, the right arm is far. Facing screen-right in `three_quarter_right` or `side_right`, the left arm is far.
- Use `naturalElbowBend(view, side, magnitude)` from `shared/shots/armIk.ts` for ordinary IK. In turned views the natural `elbowBend` sign is the same for both arms. It is negative when facing screen-left and positive when facing screen-right.
- When computing an explicit `elbowPoint` for front/turned poses (resting, table-bracing, coiling, reaching, or holding), prefer `naturalElbowPole(hand, armLength, view, side)` from `shared/shots/armIk.ts` over pure `lowElbowPole`. Pure `lowElbowPole` picks solely by lowest `y`, which can tuck elbows inward across the torso in `front` view or bend elbows forward across the chest in turned views. Always ensure resting arm coordinates match the active `view` (do not reuse `front` rest offsets in `three_quarter_*`).
- For pointing, holding a prop near the face, and other gestures where the wrist passes close to the shoulder in projection, check the solved elbow across the entire move. A valid palm target can still make the IK solver switch elbow branches. When that happens, use an explicit shoulder-relative `elbowPoint` with a continuous path from the resting elbow to the gesture and back. Keep the elbow below the shoulder and on the natural outward side for everyday gestures, and respect the rig's projected limb lengths. Interpolate wrist angles along the shortest arc when the intended gesture calls for a small turn.
- In a turned view, keep the far upper arm and forearm behind the torso where they pass behind it. Use `farArmOverFarLeg: false` for gestures where a seated preset raises the far arm above the torso. Keep the part of the hand needed for the action visible beyond the silhouette. Use a foreground layer only when the action physically brings the arm in front.
- Before sign-off, sample the rig over consecutive frames from anticipation through the return to rest, including cuts that continue the action. Check for elbow flips or sudden jumps, verify the torso occlusion and hand-to-prop contact, and confirm the seated pelvis and feet stay in place.