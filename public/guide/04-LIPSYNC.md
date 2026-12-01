# 04 — Lip-sync

## Goal
Mouth motion that reads as natural speech: smooth, slightly ahead of the sound, with closures on
P/B/M, supported by head, brow and blink behaviour. It must work with or without external tools.

## Canonical data: `VisemeTrack`
```ts
{ version: 1, duration: number, cues: [{ start: number, end: number, viseme: 'A'|'B'|...|'X' }] }
```
Seconds from the start of the audio clip. Sorted, non-overlapping; gaps = silence (X).
Every input path produces this format. Implemented in `src/character/lipsync/track.ts`.

## Viseme set (Rhubarb A–H + X)
| Id | Sounds | Shape |
|---|---|---|
| X | silence | idle, lips nearly closed |
| A | P, B, M | lips pressed |
| B | K, S, T, EE | teeth together, lips apart |
| C | EH, AE | open, medium |
| D | AA | wide open |
| E | AO, ER | rounded, medium |
| F | UW, OW, W | puckered |
| G | F, V | upper teeth on lower lip |
| H | L | tongue up |
Each id maps to numbers in `VISEME_PARAMS` (`open, width, round, teeth, tongue, press, tuck`).

## Input paths (all produce a VisemeTrack)
1. **Rhubarb Lip Sync (best for English).** `rhubarb -f json -o out.json audio.wav` (add `-d transcript.txt`
   for dialog-assisted accuracy; for non-English audio use `-r phonetic`). Convert with `fromRhubarbJson`.
   Convert audio to WAV first if needed: `npx remotion ffmpeg -i in.mp3 -ar 16000 -ac 1 out.wav`.
2. **Amplitude fallback (any language, no tools).** `scripts/analyze-audio.ts` decodes a PCM WAV,
   computes an RMS envelope (~100 Hz), and emits a VisemeTrack: silence → X; low energy → B; mid → C;
   high → D; sharp onsets after silence → A closure for ≥ 0.05 s; alternation between C/E/F-style rounded
   shapes driven by spectral hints is optional. Optional input: word timestamps to gate speech/pause.
3. **Text-timing fallback.** Words with start/end times (from a transcript or aligner) are expanded
   into cues using a grapheme/vowel heuristic (a, e, i, o, u, b/p/m, f/v, l, ...), spread evenly inside
   each word. Works for English and Latin-script languages including Vietnamese vowels.
Pick per clip via a `source` field in the script; all three share the same sampler and coupling.

## Sampling: `sampleMouth(track, t, options)`
Stateless kernel smoothing: each cue contributes in proportion to how much of a raised-cosine window
(half-width 0.075 s) it covers around `t + lead` (lead 0.04 s). Uncovered time counts as idle (X).
This gives co-articulation, smooth transitions, and anticipation without frame history. Peak change
per second is `1/halfWidth`, which bounds the per-frame jump at 30 fps.

Pre-clean tracks with `cleanTrack` (minDuration ≈ 0.05 s) to remove flicker. Closures (A) are kept.

## Rendering the mouth
- Final mouth = `sampleMouth` params, combined with expression `mouthCurve/mouthSmirk` (smiling while
  talking keeps corners raised; `open` and `width` come from speech).
- Never swap drawings; draw from parameters (docs/02).
- While speaking, the whole mouth group drops `open * 3` units for a jaw feel.

## Speech coupling (Phase 6)
Derived from the envelope and cues, all stateless:
- Stress detection: local maxima of the smoothed envelope above a threshold → pulses (Gaussian, σ ≈ 0.07 s).
- Head pitch/nod pulse 2–4° on stress; brow raise 0.2–0.4 on stress and question starts.
- Gesture beat triggers on strong stress (rate-limited to ≥ 0.6 s apart).
- Phrase boundaries (silence ≥ 0.3 s): inhale before long phrases; blink near phrase ends.
- Silence: mouth to idle, expression drifts back to base.

## Audio in Remotion
- Play with `<Audio src={staticFile(...)} startFrom/endAt>` inside a `<Sequence>`.
- Lip-sync time for a clip = `(frame - sequenceStartFrame) / fps - audioOffsetSeconds`.
- Keep audio files in `public/audio/`; keep generated tracks in `public/lipsync/*.json`.
- Use short synthetic audio for demos so the repo stays small and offline-friendly (`scripts/make-test-audio.ts`).

## Tests required
Sustained cue reaches target; params stay within viseme bounds; per-frame deltas ≤ 0.45 at 30 fps;
bilabial closure visible; mouth leads audio; empty/out-of-range is idle; evaluation-order independent;
`cleanTrack` and adapters validated (several already exist in `lipsync.test.ts`).
