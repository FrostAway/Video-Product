import type {
  NewsPanelContent,
  NewsPanelMode,
  NewsPanelTheme,
  RentCounterStep,
  SceneDef,
  SceneEvalContext,
  SceneFrameOutput,
  SceneLucLayerChange,
  ScenePanelCue,
  SceneSfxCue,
  SceneShotDef,
} from '../../../ban-tin';
import { resolveAnchorSec } from '../../../shared/shots/timing';
import type { DialogueBeat } from '../../../shared/types';
import { buildLucBt01Outfit, type LucBt01MiddleLayer } from '../staging';
import { scene01MoMan } from './scene01-mo-man';
import { scene02GiuaTuan } from './scene02-giua-tuan';
import { scene03Derby } from './scene03-derby';
import { scene04ManCity } from './scene04-man-city';
import { scene05Mu } from './scene05-mu';
import { scene06GocTroiAu } from './scene06-goc-troi-au';
import { scene07TinNhanh } from './scene07-tin-nhanh';
import { scene08Chelsea } from './scene08-chelsea';
import { scene09BxhLich } from './scene09-bxh-lich';
import { scene10Ket } from './scene10-ket';
import { clamp01 } from './shared';

export const BT01_SCENES: readonly SceneDef[] = [
  scene01MoMan,
  scene02GiuaTuan,
  scene03Derby,
  scene04ManCity,
  scene05Mu,
  scene06GocTroiAu,
  scene07TinNhanh,
  scene08Chelsea,
  scene09BxhLich,
  scene10Ket,
];

export interface ResolvedBt01Shot {
  shot: SceneShotDef;
  scene: SceneDef;
  startSec: number;
  endSec: number;
}

export interface MergedBt01Timeline {
  shots: readonly SceneShotDef[];
  resolvedShots: readonly ResolvedBt01Shot[];
  shotStartById: ReadonlyMap<string, number>;
  shotEndById: ReadonlyMap<string, number>;
  rentSteps: readonly RentCounterStep[];
  panelCues: readonly (ScenePanelCue & { atSec: number })[];
  layerChanges: readonly (SceneLucLayerChange & { atSec: number })[];
  sfxCues: readonly (SceneSfxCue & { atSec: number; endSec?: number })[];
}

/**
 * Merges the ordered `SceneDef` list into continuous episode timelines for shots,
 * NewsPanel cues, RentCounter/tally steps, Lực outfit swaps, and SFX.
 */
export function mergeBt01Scenes(
  scenes: readonly SceneDef[],
  beats: readonly DialogueBeat[]
): MergedBt01Timeline {
  const shots: SceneShotDef[] = [];
  const resolvedShots: ResolvedBt01Shot[] = [];
  const shotStartById = new Map<string, number>();
  const shotEndById = new Map<string, number>();

  for (const scene of scenes) {
    for (const shot of scene.shots) {
      const startSec = resolveAnchorSec(shot.start, beats);
      const endSec = resolveAnchorSec(shot.end, beats);
      shots.push(shot);
      resolvedShots.push({ shot, scene, startSec, endSec });
      shotStartById.set(shot.id, startSec);
      shotEndById.set(shot.id, endSec);
    }
  }

  const rentSteps: RentCounterStep[] = [];
  const panelCues: Array<ScenePanelCue & { atSec: number }> = [];
  const layerChanges: Array<SceneLucLayerChange & { atSec: number }> = [];
  const sfxCues: Array<SceneSfxCue & { atSec: number; endSec?: number }> = [];

  for (const scene of scenes) {
    for (const r of scene.rentSteps ?? []) {
      rentSteps.push({
        atSec: shotStartById.get(r.startShot) ?? 0,
        amountVnd: r.amountVnd,
        shakeDeg: r.shakeDeg,
      });
    }
    for (const p of scene.panelCues ?? []) {
      panelCues.push({ ...p, atSec: shotStartById.get(p.startShot) ?? 9999 });
    }
    for (const l of scene.lucLayerChanges ?? []) {
      layerChanges.push({ ...l, atSec: shotStartById.get(l.startShot) ?? 9999 });
    }
    for (const s of scene.sfxCues ?? []) {
      const base = s.fromEnd
        ? (shotEndById.get(s.shotId) ?? 0)
        : (shotStartById.get(s.shotId) ?? 0);
      const endSec = s.endAt ? resolveAnchorSec(s.endAt, beats) : undefined;
      sfxCues.push({ ...s, atSec: base + (s.offsetSec ?? 0), endSec });
    }
  }

  return {
    shots,
    resolvedShots,
    shotStartById,
    shotEndById,
    rentSteps,
    panelCues,
    layerChanges,
    sfxCues,
  };
}

/** Computes cumulative tally marks at `timeSec` from all scenes' rent/tally declarations. */
export function computeTallyCount(
  scenes: readonly SceneDef[],
  shotStartById: ReadonlyMap<string, number>,
  timeSec: number
): number {
  const s59 = shotStartById.get('S59') ?? 9999;
  if (timeSec >= s59) return 30;
  let marks = 12;
  for (const scene of scenes) {
    for (const step of scene.rentSteps ?? []) {
      if (!step.tallyAdd) continue;
      const atSec = shotStartById.get(step.startShot) ?? 9999;
      if (step.tallyRampSec && step.tallyRampSec > 0) {
        if (timeSec >= atSec) {
          marks += Math.round(clamp01((timeSec - atSec) / step.tallyRampSec) * step.tallyAdd);
        }
      } else if (timeSec >= atSec + 0.15) {
        marks += step.tallyAdd;
      }
    }
  }
  return marks;
}

/** Resolves continuous NewsPanel state (mode, content, prevContent, transitions) at `timeSec`. */
export function computePanelContinuity(
  panelCues: readonly (ScenePanelCue & { atSec: number })[],
  shotStartById: ReadonlyMap<string, number>,
  timeSec: number
): {
  mode: NewsPanelMode;
  prevMode: NewsPanelMode;
  modeChangeSec: number;
  currentCue: (ScenePanelCue & { content: NewsPanelContent; theme: NewsPanelTheme }) | null;
  prevCue: (ScenePanelCue & { content: NewsPanelContent; theme: NewsPanelTheme }) | null;
  lastContentChangeSec: number;
  s09Start: number;
} {
  let mode: NewsPanelMode = 'hidden';
  let prevMode: NewsPanelMode = 'hidden';
  let modeChangeSec = -10;
  let currentCue: (ScenePanelCue & { content: NewsPanelContent; theme: NewsPanelTheme }) | null = null;
  let prevCue: (ScenePanelCue & { content: NewsPanelContent; theme: NewsPanelTheme }) | null = null;
  let lastContentChangeSec = -10;

  for (const cue of panelCues) {
    if (timeSec < cue.atSec) break;
    if (cue.mode && cue.mode !== mode) {
      prevMode = mode;
      mode = cue.mode;
      modeChangeSec = cue.atSec;
    }
    if (cue.content) {
      prevCue = currentCue;
      currentCue = { ...cue, content: cue.content, theme: cue.theme ?? 'default' };
      lastContentChangeSec = cue.atSec;
    }
  }

  return {
    mode,
    prevMode,
    modeChangeSec,
    currentCue,
    prevCue,
    lastContentChangeSec,
    s09Start: shotStartById.get('S09') ?? 0,
  };
}

/** Resolves continuous Lực outfit (middle layer + outer layer + poof) from scene layer changes. */
export function computeLucOutfitContinuity(
  layerChanges: readonly (SceneLucLayerChange & { atSec: number })[],
  timeSec: number
) {
  let middle: LucBt01MiddleLayer = 'default';
  let outerState: 'on' | 'off' = 'on';
  let poof = 0;
  let prevMiddle: LucBt01MiddleLayer = 'default';
  let lastChangeSec = -10;
  let lastDuration = 0.35;

  for (const ch of layerChanges) {
    if (timeSec < ch.atSec) break;
    prevMiddle = middle;
    if (ch.middleLayer) middle = ch.middleLayer;
    if (ch.outerState) outerState = ch.outerState === 'held_off' ? 'off' : 'on';
    lastChangeSec = ch.atSec;
    lastDuration = ch.startShot === 'S34' ? 0.6 : 0.35;
    if (ch.poof && timeSec < ch.atSec + lastDuration) {
      poof = (timeSec - ch.atSec) / lastDuration;
    } else {
      poof = 0;
    }
  }

  if (poof > 0 && poof < 0.5 && outerState === 'on') {
    return buildLucBt01Outfit(prevMiddle, 'off', poof);
  }
  if (poof > 0 && poof < 0.5 && outerState === 'off') {
    return buildLucBt01Outfit(middle, 'on', poof);
  }
  return buildLucBt01Outfit(middle, outerState, poof);
}

/** Evaluates the active scene plus any cross-scene spill-over effects. */
export function evaluateBt01Scenes(
  scenes: readonly SceneDef[],
  activeScene: SceneDef,
  ctx: SceneEvalContext
): SceneFrameOutput {
  const primary = activeScene.evaluate?.(ctx) ?? {};
  let chuBayOverrides = primary.chuBayOverrides;

  for (const scene of scenes) {
    if (scene.id === activeScene.id || !scene.evaluate) continue;
    const spill = scene.evaluate(ctx);
    if (spill?.chuBayOverrides && !chuBayOverrides) {
      chuBayOverrides = spill.chuBayOverrides;
    }
  }

  return {
    ...primary,
    chuBayOverrides,
  };
}
