## Hand shapes and wrist movement

- Use existing character-kit hand shapes. Preserve their proportions, silhouette, outline thickness, and flat 2D style.
- Do not draw custom hands, individual fingers, finger joints, fingernails, or shot-specific SVG hand geometry. Avoid individual finger articulation.
- Build gestures primarily with shoulder, elbow, and forearm motion. Keep wrist rotation small and naturally aligned with the forearm.
- Attach props using verified rig sockets and grip points.
- When an exact gesture is unavailable, convey its meaning with the closest existing hand shape, arm movement, facial expression, head movement, and eye direction. Prefer a simple, readable pose with plausible contact.
- Do not extend or modify character-kit merely to reproduce a single shot-specific hand gesture.

## Elbow motion and arm layering

- Determine the anatomical side and which arm is farther from the camera from the rig view. Facing screen-left in `three_quarter_left` or `side_left`, the right arm is far. Facing screen-right in `three_quarter_right` or `side_right`, the left arm is far.
- Use `naturalElbowBend(view, side, magnitude)` from `shared/shots/armIk.ts` for ordinary IK. In turned views the natural `elbowBend` sign is the same for both arms. It is negative when facing screen-left and positive when facing screen-right.
- For pointing, holding a prop near the face, and other gestures where the wrist passes close to the shoulder in projection, check the solved elbow across the entire move. A valid palm target can still make the IK solver switch elbow branches. When that happens, use an explicit shoulder-relative `elbowPoint` with a continuous path from the resting elbow to the gesture and back. Keep the elbow below the shoulder and on the natural outward side for everyday gestures, and respect the rig's projected limb lengths. Interpolate wrist angles along the shortest arc when the intended gesture calls for a small turn.
- In a turned view, keep the far upper arm and forearm behind the torso where they pass behind it. Use `farArmOverFarLeg: false` for gestures where a seated preset raises the far arm above the torso. Keep the part of the hand needed for the action visible beyond the silhouette. Use a foreground layer only when the action physically brings the arm in front.
- Before sign-off, sample the rig over consecutive frames from anticipation through the return to rest, including cuts that continue the action. Check for elbow flips or sudden jumps, verify the torso occlusion and hand-to-prop contact, and confirm the seated pelvis and feet stay in place. S05 in episode 4 is a reference for pointing at a phone with the far arm.