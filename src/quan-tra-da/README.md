# Quán Trà Đá

Animated Vietnamese football comedy/satire short-film series built in Remotion with `@pinla/character-kit` and ElevenLabs TTS.

- **Format:** `1080×1920` (9:16 vertical YouTube Shorts), `30 fps`, target 40–120 s (defined in `series.config.ts`)
- **Language:** Vietnamese (full diacritics, `Be Vietnam Pro` via `@remotion/google-fonts`, Northern accent TTS via ElevenLabs `eleven_v4`)
- **Direction convention:** `"character's left/right"` = character's own body side; `"screen-left/screen-right"` = viewer's side (front view: character's left = screen-right; back view: character's left = screen-left).

## Folder Layout

```text
src/quan-tra-da/
  index.ts                    # barrel exports for Root.tsx and external consumers
  series.config.ts            # WIDTH, HEIGHT, FPS, SAFE_ZONE, font & audio paths
  characters/
    base.tsx                  # kit adapter, emotion/gesture mapping, swappable outfit engine
    index.ts                  # extensible CHARACTER_REGISTRY & CharacterId union
    hung.ts                   # Hùng "Pháo" (Arsenal fan)
    tuan.ts                   # Tuấn "Xỉa" (Man United fan)
    luc.ts                    # Lực "Lọ Mọ" (Bandwagon fan)
    chuBay.ts                 # Chú Bảy (Stall owner)
  voiceConfig.ts              # SpeakerId -> ElevenLabs eleven_v4 voiceId, settings, direction notes
  sets/
    TraDaStall.tsx            # shared sidewalk iced-tea stall set
    PlasticStool.tsx          # plastic_stool (red/blue, seat or footrest)
    LowTable.tsx              # low_table + getLowTableSurface() alignment helper
    TeaGlass.tsx              # tea_glass (fill, jump, spilled)
    SeedPlate.tsx             # seed_plate
    Teapot.tsx                # teapot (counter & held modes + getTeapotSpoutTip())
    Counter.tsx               # stall_counter
    SmallTV.tsx               # small_tv (with injectable screen slot)
  episodes/
    ep01-mua-tai/
      props/                  # Episode 1 props (installment_notebook, sunflower_seeds, phone_case_13, hand_fan, debt_ledger, tea_stream/tea_puddle)
      prints/                 # Episode 1 shirt prints (cannon_print, devil_face_print)
      script.ts               # typed Episode -> scenes[] -> beats[] data
      Episode.tsx             # CastLineup & Episode01 placeholder compositions
      PropShowcase.tsx        # QuanTraDa-Ep01-PropShowcase composition
  shared/
    types.ts                  # Episode, Scene, Beat, OutfitSpec, lip-sync timing types
    Subtitle.tsx              # Vietnamese subtitle overlay (Be Vietnam Pro)
  KIT_GAPS.md                 # Missing @pinla/character-kit features & specs
  README.md
```

## Code Organization Rules

1. **`src/quan-tra-da/sets/`** — shared scenery only: the neighborhood and tea stall, **including the stall's fixed furniture and tableware** (`LowTable`, `PlasticStool`, `Counter`, `SmallTV`, `TeaGlass`, `SeedPlate`, `Teapot`).
2. **`src/quan-tra-da/episodes/epXX/`** — everything specific to an episode: props attached via `customSlots` / `backPocketSlot`, shirt-print artwork (`prints/`), and staging.
3. **Promotion rule:** an item lives in the first episode that uses it. When a second episode needs it, move it to `src/quan-tra-da/shared/props/` or `src/quan-tra-da/shared/prints/` and update imports in both episodes. **Never import across episodes** and never import from `episodes/` inside `characters/`.
4. **Naming:** all new prop/print IDs are lowercase **snake_case** (e.g. `installment_notebook`, `cannon_print`). React component names stay PascalCase.
5. **Art style:** match `@pinla/character-kit` (two-pass thick-stroke outline, flat cel fills). All Vietnamese text uses `Be Vietnam Pro` with full diacritics.

## Composition IDs

Registered in `src/Root.tsx` under `<Folder name="Quan-Tra-Da">`:

- `QuanTraDa-CastLineup` — all 4 Episode 1 characters on `TraDaStall` with name labels
- `QuanTraDa-Ep01` — Episode 1 ("Mùa Tái") placeholder composition
- `QuanTraDa-Ep01-PropShowcase` — showcase of all stall props, Ep 1 props/prints, poses, and insert shot

Quick smoke render:

```bash
npx remotion still QuanTraDa-CastLineup out/quan-tra-da-cast.png --frame=0
```

## How to Add a New Character

1. Create `src/quan-tra-da/characters/<id>.ts` exporting `<id>Definition`, `<id>Outfits`, `defaultOutfit`, `signature`, and `<Name>` via `createCastComponent`.
2. Add one entry to `CHARACTER_REGISTRY` in `src/quan-tra-da/characters/index.ts`.
3. Add one matching voice entry in `src/quan-tra-da/voices/voices.config.ts` (TypeScript will require it automatically because `QUAN_TRA_DA_VOICES` is keyed by `CharacterId`).

Outfits are swappable per episode or per scene via `outfit` prop (either a named variant like `outfit="default"` or an inline override like `<Hung outfit={{ ...hungOutfits.default, headwear: null }} />`).

## Adding a New Episode

1. Create `src/quan-tra-da/episodes/epNN-short-title/` (kebab-case directory, e.g. `ep02-cup-dien/`) with `script.ts`, `Episode.tsx`, and any episode-specific `props/`, `prints/`, `screens/`, or showcases.
2. Add `compositions.tsx` in that folder wrapping all compositions for that episode inside `<Folder name="EpNN-Short-Title">` (Title-Case with hyphens matching the folder name, e.g. `Ep02-Cup-Dien`), listing the main episode composition (`QuanTraDa-EpNN`) first, followed by any test/showcase compositions for that episode.
3. Append the exported component to `EPISODES` in `src/quan-tra-da/episodes/index.ts`. Do not register episode compositions in `src/Root.tsx` directly.
4. Use the shared [EpisodeWatermark](shared/EpisodeWatermark.tsx) in the main episode composition. It displays `@peacebongda` centered horizontally at 40% of the frame height from the top, in white, 40 px bold, at 35% opacity. Show it from the opening through the final scene and hide it during the end card.

## How to Generate Voices

1. Set `ELEVENLABS_API_KEY` in your environment or `.env` at the repo root (never commit keys).
2. Replace `TODO_VOICE_*` placeholders in `src/quan-tra-da/voices/voices.config.ts` with real ElevenLabs voice IDs.
3. Run a dry run first, then generate:

```bash
npm run voice:quantrada -- --ep ep01-mua-tai --dry-run
npm run voice:quantrada -- --ep ep01-mua-tai
```

The script caches each line by a SHA-256 hash of `text + voiceId + modelId + voiceSettings` (skipping unchanged lines unless `--force` or `--only <lineId>` is passed) and outputs:

- `public/quan-tra-da/audio/<ep>_lines/<lineId>.mp3` + `.timestamps.json`
- `public/quan-tra-da/audio/<ep>_master_voice.mp3`
- `public/quan-tra-da/audio/<ep>_timeline.json` (word timings ready for `@pinla/character-kit/lipsync`'s `fromWordTimings`)
