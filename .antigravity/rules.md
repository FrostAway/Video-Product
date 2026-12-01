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