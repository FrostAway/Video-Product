# EP05 Prompt B review

The asset reviews use the Quán Trà Đá publication settings at 1080 × 1920 and 30 fps. The production composition still uses the Prompt A timeline and normal series end card. The new warranty artwork is a separate review composition. Dialogue and voice files are untouched.

## Review compositions

| Composition | Coverage |
| --- | --- |
| `ep05-character-review` | Six views per cast member, standing and seated presets, episode wardrobe, and the 26 mapped expressions |
| `ep05-prop-review` | Notebook cover and opening, both service plans and six highlights, five phone states, Chú Bảy’s ledger insert, and optional museum concept |
| `ep05-motion-review` | Pinch, notebook and phone grips, hands-on-head pose, restrained laughter, breathing, tea reaction, sit-to-stand, and CayFx |
| `ep05-glass-review` | Intact, slide, tip, fall, impact, and stationary debris |
| `ep05-tea-spit-review` | Lực drinks, startles, withdraws the glass, sprays, returns the glass and blinks |
| `ep05-hook-review` | Hùng and the scoreboard, Minh’s reaction, rewind text, and the reset to Scene 1 |
| `ep05-end-card-review` | 2.5-second warranty receipt artwork using the shared series end card as its base |

The hook uses the same master cast, phone case and notebook as the warranty scene. The connected hook state carries no operator activity. The reset restores hidden phone, pocket notebook, seeds and intact glasses. The episode state exposes the speakerphone, glass, fan and debt ledger transitions for the final shot pass.

## Movement and rig audit

| Movement | Current support and review status |
| --- | --- |
| A. Both hands on head | Frontal seated pose with independent anatomical-side arm IK and open hands. A longer approach and recovery need shot-level elbow and hair clearance checks. |
| B. Thumb-index pinch | Native `pinch` gesture, shown with the world IK wrist target. |
| C. One-hand mouth cover | Reviewed as a held pose with open-palm IK and a forearm kept on the near side. The animated approach and exit still need clearance checks in the shot. |
| D. Restrained seated laughter | Closed-mouth expression, small frame-driven lean and squash, supported seated placement. |
| E. Seated deep breath | `relieved_exhale` and torso squash with pelvis in place. The controls support stylized breath, with no separate ribcage control. |
| F. Sit-to-stand | Hip rise and forward weight shift with independent world leg IK and fixed sole targets, following the EP03 precedent. The final stool, floor and table coordinates still need to be validated together for S48. |
| G. Two-hand VAR rectangle | For S55, suggest the VAR frame with two existing `open` hand shapes. Position the palms at opposite corners of an implied frame using shoulder and elbow movement. Guide the gaze into the framed space and keep both wrists close to the forearm angle. |
| H. Writing on a fixed surface | Hand IK and grip slots can place a pen. The kit has no calibrated pen-tip contact constraint or path-driven stroke system for S54/S56. The review uses the completed line and the existing pointing insert. A reusable pen-tip socket and surface-constrained stroke sampler could support live writing. |
| I. Open installment notebook | Shared book geometry, six contact targets for pointing, supporting and offering coordinates, and a stylized opening review. The transition presents the opening by changing the projected spread width. S25 needs separate hinge and supporting-hand locks for a physically matched opening. The nearest existing system is a single hand slot and the shared flat spread. A dual-contact hinged prop would make the opening reusable. |
| J. Drink from a tea glass | Cup follows the solved palm. The tea-spit origin derives from the face socket and the kit’s mouth-height guide. Final S30/S41–S43 staging needs room for the cup withdrawal and spray. |
| K. Smartphone operation | Existing hand slots support a steady `hold` grip and an upright screen. For S38, use the free hand's existing `point` shape and move the forearm toward the speaker control. Use the screen's state change to confirm activation. Keep the gripping wrist steady and verify clearance against the phone body. |
| L. Offer an open notebook | One-hand support and outward arm motion are available. The recipient’s handoff and two-handed support need authored contacts if used in S57. |

The CayFx review uses the kit's existing bottom-up neck and face flush and its closed-mouth controls. A pair of optional ear sockets lets the original EP03 smoke originate at the physical ears. The recurring bird print remains static.

Lực's override uses the kit's layered tee colors and native collar and waist hem rendering. The red inner neckline is very narrow and the current limb renderer paints a single sleeve length in the outer color. A red under-sleeve hem across front, turned and profile views requires per-layer sleeve lengths in character-kit. This is an outfit constraint across the episode, including H03 and the S30/S41–S43 tea poses. The closest existing options are the native layered neckline and a single full-sleeve color override. No kit changes were made.

## Sound inventory

| Requested sound | Existing asset or gap |
| --- | --- |
| Rewind sting | `public/office-english/sfx/rewind_whoosh.wav` is an existing workspace candidate. |
| Street ambience | `street_ambience` |
| Sunflower crack | No dedicated asset found. |
| Dramatic hit | `dun_dun_dunnn`, or `comedic_sting` for the lighter beat |
| Whoosh | `swoosh`, `whoosh_rise` |
| Crow or crickets | `crow_caw`, `crickets` |
| Mafia sting | `mafia_sting` |
| Paper rustle | No dedicated sheet-rustle asset found. `paper_drop.wav` in Office English is a candidate for document handling. |
| Service ding | `ding` |
| Phone dial | No dedicated dialing or speaker activation tone found. |
| Comedic glass shatter for S42 | `comedic_sting` is an available punctuation candidate. A distinct comedic shatter recording was not found. |
| Tea spit | `pour_spill` is a liquid texture candidate. No dedicated spit transient found. |
| Dramatic drums | No isolated drum cue found. `dun_dun_dunnn` is a scored sting candidate. |
| Kettle whistle | `kettle_whistle` |
| Pop | `pop` |
| Chair scrape | No dedicated asset found. |
| Table bump | `table_slap` is an impact candidate. |
| Glass slide | No dedicated glass-on-table slide found. |
| Physical glass break for S50 | `glass_shatter` |
| Pen write | `pen_scratch` |
| Notebook tap | `book_slam` and `cane_tap` are possible sources. No quiet notebook tap found. |

No cues were added to the episode mix. The physical shatter is reserved for the impact cue.

## Shared surfaces

The shared installment notebook gained optional custom spread artwork and a closed state. Existing pocket and held calls keep their prior geometry and default content. The existing EP03 CayFx gained optional ear coordinates with its original fallback. No asset relocation or import migration is needed. Additional promotion can wait for a second consumer.

## Files and validation

- Added `appearance.tsx`, `Props.tsx`, `Effects.tsx`, `MotionReviews.tsx` and `Reviews.tsx`.
- Updated `MasterStage.tsx`, `narrativeState.ts` and `compositions.tsx`.
- Typechecked with `npx tsc --noEmit`. Checked the six glass phases and settled contact numerically, plus the flash-forward reset and call, glass, fan and ledger state transitions.
- Remotion rendered the main episode smoke frames and sample PNGs for all seven asset review compositions. It also exported both 3-second effect clips. Full-size review stills and smaller MP4 previews are under `out/ep05-prompt-b/`.
- The renderer reported duplicate Mediabunny loading from the existing project and linked kit. The smoke stills and effect clips completed.
