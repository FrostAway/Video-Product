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

## Watch list (not requests yet)
These are being solved project-side first. Each one escalates to a KR only if its GapTest fails.

| Item | Project-side approach | Escalate if… |
|---|---|---|
| Mai's red knit scarf | `cast/props/Scarf.tsx`: neck wrap in `torsoFront` against the `collar` socket, tails with `Sway`, back part in `behindBody` | The neck wrap visibly detaches from the neck during head turns or 3/4 ↔ side transitions |
| Mai's half-up bun | Base `bob_cut`/`long_natural` + `cast/props/HalfUpBun.tsx` in `customSlots.head` | The bun cannot sit correctly on the crown in all 6 views |
| Emotion blending | Switch `emotion` on blink/occlusion; tween continuous fields | A shot needs a slow on-camera expression change with no blink available |
