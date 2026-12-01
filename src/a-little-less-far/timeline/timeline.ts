/**
 * SINGLE SOURCE OF TRUTH for every frame number in "A Little Less Far".
 *
 * All ranges are global frames, [from, to) end-exclusive, at 30 fps.
 * Boundaries were measured from the audio (+/- 1 s), then snapped to the waveform
 * on 2026-12-01 (break 1459, chorus1/N2 1513, post 2107, verse2 2287, pre2 2827,
 * chorus2/N3 3097, bridgeA 3727, final/N4 4357, outro 5005, fadeStart 5203). To re-time the film,
 * edit ONLY the numbers in SHOT_ENDS / SECTION_BOUNDS / ACT_BOUNDS / HITS below;
 * everything else is derived, and validateTimeline() (run on import) throws if
 * an edit breaks contiguity or alignment.
 */
import { TOTAL_FRAMES } from '../constants';

// ---------------------------------------------------------------------------
// Editable data
// ---------------------------------------------------------------------------

export type SectionId =
  | 'intro'
  | 'verse1'
  | 'pre1'
  | 'break'
  | 'chorus1'
  | 'post'
  | 'verse2'
  | 'pre2'
  | 'chorus2'
  | 'bridgeA'
  | 'bridgeLull'
  | 'rebuild'
  | 'final'
  | 'outro';

/** Section START frames, in order. Each section ends where the next begins; the last ends at TOTAL_FRAMES. */
const SECTION_STARTS: ReadonlyArray<readonly [SectionId, number]> = [
  ['intro', 0],
  ['verse1', 360],
  ['pre1', 1245],
  ['break', 1459],
  ['chorus1', 1513],
  ['post', 2107],
  ['verse2', 2287],
  ['pre2', 2827],
  ['chorus2', 3097],
  ['bridgeA', 3727],
  ['bridgeLull', 4050],
  ['rebuild', 4260],
  ['final', 4357],
  ['outro', 5005],
];

export type ActKey = 'act1' | 'act2' | 'act3' | 'act4';

const ACT_STARTS: ReadonlyArray<readonly [ActKey, number, string]> = [
  ['act1', 0, 'Routine'],
  ['act2', 2287, 'Crack'],
  ['act3', 3097, 'Bottom'],
  ['act4', 4357, 'Reunion'],
];

export type HitId = 'N1' | 'N2' | 'N3' | 'N4' | 'peakA' | 'hug' | 'fadeStart';

export const HITS: Readonly<Record<HitId, number>> = {
  N1: 360, // drums in
  N2: 1513, // chorus 1
  N3: 3097, // chorus 2
  N4: 4357, // final chorus
  peakA: 4500,
  hug: 4680,
  fadeStart: 5203,
};

/** End frame (exclusive) of shots 1..40. Shot n starts where shot n-1 ends; shot 1 starts at 0. */
const SHOT_ENDS: readonly number[] = [
  120, 240, 360, 495, 645, 795, 945, 1080, 1245, 1350, // 1-10
  1459, 1513, 1680, 1830, 1980, 2107, 2287, 2415, 2550, 2685, // 11-20
  2827, 2955, 3097, 3255, 3405, 3555, 3630, 3727, 3885, 4050, // 21-30
  4170, 4260, 4357, 4500, 4680, 4830, 5005, 5203, 5370, 5400, // 31-40
];

/** Full-frame shots (no seam). Every other shot is split: Huy frame-left, Mai frame-right. */
const FULL_FRAME_SHOTS: ReadonlySet<number> = new Set([3, 13, 14, 15, 16, 19, 36, 37, 38, 39, 40]);

/** First shot that uses the shared warm reunion palette (seam gone). */
export const REUNION_PALETTE_FROM_SHOT = 36;

/** Working description per shot (from PLAN.md §1c). Story notes only — no timing here. */
const SHOT_NOTES: Readonly<Record<number, string>> = {
  4: 'N1 · title "A Little Less Far"',
  7: 'Huy drapes the sweater over his own shoulders',
  12: 'break',
  13: 'N2 · DreamRoom · Mai appears frame-right on the first strong beat · "one beat, two hearts"',
  14: 'DreamRoom · both characters',
  15: 'DreamRoom · both characters',
  16: 'DreamRoom · ECU two hands on the glass',
  17: 'Mai whispers "good night" (silent)',
  19: 'PhoneChat · chat UI only, no characters',
  20: 'chat messages (English)',
  22: 'Huy picks the sweater up from the floor, drapes it again',
  24: 'N3 · "a world apart" cracks, then heals',
  28: 'Huy "good night" + Mai "good morning" (silent)',
  34: 'N4 · Huy carries the sweater folded',
  35: 'peakA',
  36: 'hug · seam gone · warm reunion palette',
  37: 'Huy drapes the sweater over Mai · "a little less far"',
  38: 'Mai wears the sweater on her shoulders',
  39: 'fadeStart · Mai wears the sweater',
  40: 'title "A Little Less Far"',
};

/**
 * Shot-local named beats (frames from the shot's start), read with beat(n, key).
 * Filled in as shots are animated in Phase 5; never put literals in shot files.
 */
const SHOT_BEATS: Readonly<Record<number, Readonly<Record<string, number>>>> = {};

// ---------------------------------------------------------------------------
// Derived data
// ---------------------------------------------------------------------------

export type Layout = 'split' | 'full';
export type ActNumber = 1 | 2 | 3 | 4;

export interface Range {
  from: number;
  to: number;
  durationInFrames: number;
}

export interface Section extends Range {
  id: SectionId;
}

export interface Act extends Range {
  key: ActKey;
  n: ActNumber;
  name: string;
}

export interface Shot extends Range {
  n: number;
  /** Zero-padded id, e.g. 'Shot07'. */
  id: string;
  layout: Layout;
  section: SectionId;
  act: ActNumber;
  note: string;
  beats: Readonly<Record<string, number>>;
}

const toRanges = <T>(starts: ReadonlyArray<readonly [T, number, ...unknown[]]>) =>
  starts.map(([key, from], i) => {
    const to = i + 1 < starts.length ? starts[i + 1][1] : TOTAL_FRAMES;
    return { key, from, to, durationInFrames: to - from };
  });

export const SECTIONS: readonly Section[] = toRanges(SECTION_STARTS).map(({ key, ...r }) => ({ id: key, ...r }));

export const ACTS: readonly Act[] = toRanges(ACT_STARTS).map(({ key, ...r }, i) => ({
  key,
  n: (i + 1) as ActNumber,
  name: ACT_STARTS[i][2],
  ...r,
}));

const containing = <T extends Range>(list: readonly T[], frame: number): T => {
  const hit = list.find((r) => frame >= r.from && frame < r.to);
  if (!hit) {
    throw new Error(`[timeline] frame ${frame} is outside every range`);
  }
  return hit;
};

export const SHOTS: readonly Shot[] = SHOT_ENDS.map((to, i) => {
  const n = i + 1;
  const from = i === 0 ? 0 : SHOT_ENDS[i - 1];
  return {
    n,
    id: `Shot${String(n).padStart(2, '0')}`,
    from,
    to,
    durationInFrames: to - from,
    layout: FULL_FRAME_SHOTS.has(n) ? 'full' : 'split',
    section: containing(SECTIONS, from).id,
    act: containing(ACTS, from).n,
    note: SHOT_NOTES[n] ?? '',
    beats: SHOT_BEATS[n] ?? {},
  };
});

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export const shot = (n: number): Shot => {
  const s = SHOTS[n - 1];
  if (!s) throw new Error(`[timeline] no shot ${n}`);
  return s;
};

/** Shot-local frame of a named beat. Throws if the beat is not defined in SHOT_BEATS. */
export const beat = (n: number, key: string): number => {
  const v = shot(n).beats[key];
  if (v === undefined) throw new Error(`[timeline] shot ${n} has no beat "${key}"`);
  return v;
};

export const shotAt = (frame: number): Shot => containing(SHOTS, frame);
export const sectionAt = (frame: number): Section => containing(SECTIONS, frame);
export const actAt = (frame: number): Act => containing(ACTS, frame);
export const act = (n: ActNumber): Act => ACTS[n - 1];
export const shotsInAct = (n: ActNumber): Shot[] => SHOTS.filter((s) => s.act === n);

// ---------------------------------------------------------------------------
// Validation (runs on import)
// ---------------------------------------------------------------------------

export const validateTimeline = (): void => {
  const errors: string[] = [];
  const checkContiguous = (name: string, list: readonly Range[]) => {
    if (list[0]?.from !== 0) errors.push(`${name}: first range must start at 0`);
    if (list[list.length - 1]?.to !== TOTAL_FRAMES) errors.push(`${name}: last range must end at ${TOTAL_FRAMES}`);
    list.forEach((r, i) => {
      if (r.durationInFrames <= 0) errors.push(`${name}[${i}]: empty or negative range ${r.from}-${r.to}`);
      if (i > 0 && list[i - 1].to !== r.from) errors.push(`${name}[${i}]: gap/overlap at ${list[i - 1].to} vs ${r.from}`);
    });
  };
  checkContiguous('SECTIONS', SECTIONS);
  checkContiguous('ACTS', ACTS);
  checkContiguous('SHOTS', SHOTS);
  if (SHOTS.length !== 40) errors.push(`expected 40 shots, got ${SHOTS.length}`);

  const shotStarts = new Set(SHOTS.map((s) => s.from));
  for (const s of SECTIONS) if (!shotStarts.has(s.from)) errors.push(`section ${s.id} starts at ${s.from}, not on a shot boundary`);
  for (const a of ACTS) if (!shotStarts.has(a.from)) errors.push(`act ${a.key} starts at ${a.from}, not on a shot boundary`);
  for (const [id, f] of Object.entries(HITS)) {
    if (f < 0 || f >= TOTAL_FRAMES) errors.push(`hit ${id} at ${f} is outside the film`);
  }
  // The four structural hits are cut points: each must start a shot.
  for (const id of ['N1', 'N2', 'N3', 'N4'] as const) {
    if (!shotStarts.has(HITS[id])) errors.push(`hit ${id} at ${HITS[id]} is not on a shot boundary`);
  }
  for (const n of FULL_FRAME_SHOTS) if (n < 1 || n > SHOTS.length) errors.push(`FULL_FRAME_SHOTS has unknown shot ${n}`);
  for (const s of SHOTS) {
    for (const [k, v] of Object.entries(s.beats)) {
      if (v < 0 || v >= s.durationInFrames) errors.push(`shot ${s.n} beat "${k}"=${v} is outside the shot (0..${s.durationInFrames - 1})`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`[timeline] validateTimeline failed:\n- ${errors.join('\n- ')}`);
  }
};

validateTimeline();
