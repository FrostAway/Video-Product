/**
 * craft/light/shading — FORM SHADING (Phase 3b). Characters, props and set objects obey the set's light.
 *
 * How it works (all synchronous SVG, no feImage — Chrome ignores feImage element references and loads
 * data-URI feImages asynchronously):
 *  - the lit thing is defined once in <defs> and drawn with <use>;
 *  - an "irradiance map" (ambient-tinted shade colour, gradient toward the key light, fills from other
 *    lights, soft occlusion, local screen light) is drawn on top with mix-blend-mode: multiply, masked to
 *    the silhouette (<mask mask-type="alpha"> holding a second <use>), inside an isolated group;
 *  - rim light: a third <use> through a filter that cuts a 1.5–2 px inner band on the edges facing the
 *    light (feOffset/feComposite on SourceAlpha), flooded with the rim colour and masked by a vertical
 *    falloff (head/shoulders strongest, nothing on the shoes).
 * Cost: the character is rasterised 2–3 times (budget: 400 ms/frame typical, PLAN §6).
 * Regions use userSpaceOnUse, 20 % larger than the bbox; ids are suffixed with the instance id.
 */
import React from 'react';
import { type Rect, useCamera } from '../../core/cameraContext';
import {
  type Ambient,
  type LightInfo,
  type RGB,
  addRgb,
  ambientRgb,
  autoExposure,
  falloff,
  hexRgb,
  hueOf,
  lightAt,
  luminance,
  mixRgb,
  rgbCss,
  scaleRgb,
  strongestLight,
  toward,
  towardWhite,
  useAmbient,
  useLights,
} from './context';

/** Pads a bbox by `k` (0.2 = 20 % of its size on every side). */
export const padRect = (r: Rect, k = 0.2): Rect => ({ x: r.x - r.w * k, y: r.y - r.h * k, w: r.w * (1 + 2 * k), h: r.h * (1 + 2 * k) });

/** A light that only touches the character it is passed to (a phone screen). */
export interface LocalLight {
  x: number;
  y: number;
  color: string;
  /** 0..1 — opacity of the light colour at the centre of the pool. */
  intensity: number;
  radius: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const min1 = (c: RGB): RGB => [Math.min(1, c[0]), Math.min(1, c[1]), Math.min(1, c[2])];

// ------------------------------------------------------------------ rim primitives
interface RimSpec {
  /** Unit vector from the character toward the light. */
  u: { x: number; y: number };
  color: string;
  /** Peak opacity (head / shoulders). */
  intensity: number;
  width: number;
  inset: number;
  /** Fade the rim out over the lower 25 % of the body (false when the source is low). */
  fadeLow: boolean;
}

const rimFor = (key: LightInfo | null, bbox: Rect, cfg: { intensity?: number; width?: number; inset?: number }): RimSpec | null => {
  if (!key || key.intensity <= 0.01) return null;
  const c = { x: bbox.x + bbox.w / 2, y: bbox.y + bbox.h * 0.35 };
  const t = toward(c, key);
  // clamped inverse-square: full strength within ~1.6 radii, then (r/d)², never below 15 %
  const dist = clamp(((key.radius * 1.6) / t.d) ** 2, 0.15, 1);
  return {
    u: { x: t.x, y: t.y },
    color: towardWhite(key.color, 0.2),
    intensity: clamp((cfg.intensity ?? 0.9) * Math.min(1.2, key.intensity) * dist, 0, 1),
    width: clamp(cfg.width ?? 1.75, 1.5, 2),
    inset: cfg.inset ?? 0.5,
    fadeLow: key.y < bbox.y + bbox.h * 0.75,
  };
};

/** Vertical falloff of the rim (head/shoulders strongest, nothing on the shoes): an alpha mask. */
const RimMask: React.FC<{ id: string; bbox: Rect; region: Rect; rim: RimSpec }> = ({ id, bbox, region, rim }) => {
  const at = (k: number) => bbox.y + bbox.h * k;
  const o = (y: number) => clamp((y - region.y) / region.h, 0, 1);
  const I = rim.intensity;
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h} style={{ maskType: 'alpha' }}>
      <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={0} y1={region.y} x2={0} y2={region.y + region.h}>
        <stop offset={o(at(0))} stopColor="#FFF" stopOpacity={I} />
        <stop offset={o(at(0.32))} stopColor="#FFF" stopOpacity={I} />
        <stop offset={o(at(0.55))} stopColor="#FFF" stopOpacity={I * 0.7} />
        {rim.fadeLow ? (
          <>
            <stop offset={o(at(0.75))} stopColor="#FFF" stopOpacity={I * 0.5} />
            <stop offset={o(at(0.93))} stopColor="#FFF" stopOpacity={0} />
          </>
        ) : (
          <stop offset={o(at(1))} stopColor="#FFF" stopOpacity={I * 0.6} />
        )}
      </linearGradient>
      <rect x={region.x} y={region.y} width={region.w} height={region.h} fill={`url(#${id}-g)`} />
    </mask>
  );
};

/** Filter: a w-px inner band on the light-facing edges, flooded with the rim colour. */
const RimFilter: React.FC<{ id: string; rim: RimSpec; region: Rect }> = ({ id, rim, region }) => {
  const a = rim.inset;
  const b = rim.inset + rim.width;
  return (
    <filter id={id} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h}>
      {/* alpha(p + a·u) and alpha(p + b·u): feOffset moves content by d, so d = −a·u */}
      <feOffset in="SourceAlpha" dx={-rim.u.x * a} dy={-rim.u.y * a} result="rimA" />
      <feOffset in="SourceAlpha" dx={-rim.u.x * b} dy={-rim.u.y * b} result="rimB" />
      <feComposite in="rimA" in2="rimB" operator="out" result="rimBand0" />
      <feComposite in="rimBand0" in2="SourceAlpha" operator="in" result="rimBand" />
      <feFlood floodColor={rim.color} result="rimCol" />
      <feComposite in="rimCol" in2="rimBand" operator="in" />
    </filter>
  );
};

/** Draws `children` once (in defs) and returns the pieces every lit wrapper needs. */
const useInstance = (prefix: string, id: string) => ({ charId: `${prefix}-src-${id}`, silId: `${prefix}-sil-${id}`, rimMaskId: `${prefix}-rimmask-${id}`, rimFId: `${prefix}-rimf-${id}` });

// ------------------------------------------------------------------ CharacterShade
export interface CharacterAnatomy {
  /** World position of the collar socket (base of the neck). */
  collar: { x: number; y: number };
  faceCenter: { x: number; y: number };
  /** World px. */
  headRadius: number;
  /** Half the shoulder width, world px. */
  shoulderHalf: number;
  torsoHeight: number;
  /** false in back view (no face priority, no catchlights). */
  faceVisible?: boolean;
}

export interface CharacterShadeProps {
  /** appearance.id — keys the filter ids. */
  appearanceId: string;
  bbox: Rect;
  /** For occlusion under the chin and where the arms meet the torso. Omit → no occlusion. */
  anatomy?: CharacterAnatomy;
  /**
   * Overall exposure of the character for this shot. 'auto' = luminance of the light reaching them
   * (night-interior rule: never brighter than the brightest pool near them). Default 'auto'.
   */
  exposure?: number | 'auto';
  /** How much darker the side away from the key light is (0.30–0.45). */
  depth?: number;
  /** How strongly the shadow side is tinted toward the set's ambient hue (0..1). */
  ambientTint?: number;
  /** Soft darkening under the chin / at the armpits (0.08–0.12). */
  occlusion?: number;
  /** Rim light from the key light (medium + close shots). true or tuning. */
  rim?: boolean | { intensity?: number; width?: number; inset?: number };
  /** Local lights that only touch this character (screenLights()). */
  local?: LocalLight[];
  /** Override the set's ambient. */
  ambient?: Ambient;
  /** Override the key light (default: strongest non-screen light at the character). */
  keyLight?: LightInfo | null;
  /**
   * Face priority (default on with anatomy): the face stays the most readable area — its darkening is
   * limited to `faceFloor` (max 25 % → 0.75) of the lit value, plus a warm cheek/temple term on the lit side.
   */
  faceFloor?: number;
  /**
   * 'soft' (default): a gentle terminator across the head. 'split': a tight terminator down the middle of the
   * face — the half toward the key is lit, the other half drops to `faceFloor` (single-source split lighting).
   */
  terminator?: 'soft' | 'split';
  /** Eye catchlights (castLightRig(built).eyes): tiny white dots drawn above the shading, following the gaze. */
  eyes?: ReadonlyArray<{ x: number; y: number; r: number }>;
  children: React.ReactNode;
}

/**
 * Form shading for a character: multiply by an irradiance map (lit side 0 %, far side `depth` darker and
 * tinted with the ambient), soft occlusion, local screen light, optional rim. One filter, one raster.
 */
export const CharacterShade: React.FC<CharacterShadeProps> = ({ appearanceId, bbox, anatomy, exposure = 'auto', depth = 0.4, ambientTint = 0.55, occlusion = 0.1, rim, local = [], ambient: ambientOverride, keyLight, faceFloor = 0.75, terminator = 'soft', eyes = [], children }) => {
  const lights = useLights();
  const setAmbient = useAmbient();
  const ambient = ambientOverride ?? setAmbient;
  const c = { x: bbox.x + bbox.w / 2, y: bbox.y + bbox.h * 0.4 };
  const key = keyLight === undefined ? strongestLight(lights, c.x, c.y) : keyLight;
  const ex = exposure === 'auto' ? autoExposure(lights, ambient, c.x, c.y) : exposure;
  const region = padRect(bbox);
  const irrId = `allf-irr-${appearanceId}`;
  const ids = useInstance('allf-shade', appearanceId);

  const hue = hueOf(ambient.color);
  const far = min1(scaleRgb(mixRgb([1, 1, 1], hue, ambientTint), ex * (1 - clamp(depth, 0, 0.6))));
  const lit = min1(scaleRgb(key ? mixRgb([1, 1, 1], hueOf(key.color), 0.18) : [1, 1, 1], ex));

  // key-light axis across the body (the arms make the bbox wider than the torso)
  const u = key ? toward(c, key) : { x: 1, y: 0, d: 1 };
  const ext = Math.abs(u.x) * bbox.w * 0.32 + Math.abs(u.y) * bbox.h * 0.5;
  // fills: every other non-screen light that reaches the character
  const fills = lights
    .filter((l) => l.kind !== 'screen' && l.id !== key?.id)
    .map((l) => ({ l, k: luminance(lightAt(l, c.x, c.y)) }))
    .filter((f) => f.k > 0.03);

  const rimSpec = rim ? rimFor(key, bbox, rim === true ? {} : rim) : null;
  // head: its own key gradient above the collar (needs anatomy)
  const head = anatomy && key ? { x: anatomy.faceCenter.x, y: anatomy.faceCenter.y, r: anatomy.headRadius * 1.15, split: anatomy.collar.y - anatomy.headRadius * 0.05 } : null;
  const hu = head && key ? toward(head, key) : u;
  const face =
    anatomy && anatomy.faceVisible !== false
      ? {
          x: anatomy.faceCenter.x,
          y: anatomy.faceCenter.y,
          r: anatomy.headRadius,
          floor: scaleRgb(lit, clamp(faceFloor, 0.5, 1)),
          // warm cheek / temple on the lit side, from the key light's colour
          cheek: min1(scaleRgb(key ? mixRgb([1, 1, 1], hueOf(key.color), 0.35) : [1, 1, 1], ex * 1.05)),
          cx: anatomy.faceCenter.x + hu.x * anatomy.headRadius * 0.45,
          cy: anatomy.faceCenter.y + hu.y * anatomy.headRadius * 0.45 - anatomy.headRadius * 0.1,
        }
      : null;

  return (
    <g data-part="character-shade">
      <defs>
        <g id={ids.charId}>{children}</g>
        <mask id={ids.silId} maskUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h} style={{ maskType: 'alpha' }}>
          <use href={`#${ids.charId}`} />
        </mask>
        <linearGradient id={`${irrId}-key`} gradientUnits="userSpaceOnUse" x1={c.x + u.x * ext} y1={c.y + u.y * ext} x2={c.x - u.x * ext} y2={c.y - u.y * ext}>
          <stop offset={0} stopColor={rgbCss(lit)} stopOpacity={1} />
          <stop offset={0.35} stopColor={rgbCss(lit)} stopOpacity={0.92} />
          <stop offset={0.7} stopColor={rgbCss(lit)} stopOpacity={0} />
        </linearGradient>
        {head && (
          // the head is a separate form: its own terminator across the face, from the key-light side
          <linearGradient id={`${irrId}-keyhead`} gradientUnits="userSpaceOnUse" x1={head.x + hu.x * head.r} y1={head.y + hu.y * head.r} x2={head.x - hu.x * head.r} y2={head.y - hu.y * head.r}>
            <stop offset={0} stopColor={rgbCss(lit)} stopOpacity={1} />
            <stop offset={terminator === 'split' ? 0.44 : 0.4} stopColor={rgbCss(lit)} stopOpacity={terminator === 'split' ? 1 : 0.9} />
            <stop offset={terminator === 'split' ? 0.56 : 0.82} stopColor={rgbCss(lit)} stopOpacity={0} />
          </linearGradient>
        )}
        {fills.map(({ l, k }) => {
          const v = toward(c, l);
          const fc = min1(addRgb(far, scaleRgb(hexRgb(l.color), k * 0.9)));
          return (
            <linearGradient key={l.id} id={`${irrId}-fill-${l.id}`} gradientUnits="userSpaceOnUse" x1={c.x + v.x * ext} y1={c.y + v.y * ext} x2={c.x - v.x * ext} y2={c.y - v.y * ext}>
              <stop offset={0} stopColor={rgbCss(fc)} stopOpacity={clamp(k * 2.2, 0, 0.75)} />
              <stop offset={0.55} stopColor={rgbCss(fc)} stopOpacity={0} />
            </linearGradient>
          );
        })}
        <radialGradient id={`${irrId}-occ`}>
          <stop offset={0} stopColor="#000" stopOpacity={occlusion} />
          <stop offset={0.6} stopColor="#000" stopOpacity={occlusion * 0.5} />
          <stop offset={1} stopColor="#000" stopOpacity={0} />
        </radialGradient>
        {local.map((L, i) => (
          <radialGradient key={i} id={`${irrId}-local-${i}`}>
            <stop offset={0} stopColor={L.color} stopOpacity={clamp(L.intensity, 0, 1)} />
            <stop offset={0.45} stopColor={L.color} stopOpacity={clamp(L.intensity * 0.4, 0, 1)} />
            <stop offset={1} stopColor={L.color} stopOpacity={0} />
          </radialGradient>
        ))}
        {face && (
          <>
            <radialGradient id={`${irrId}-facefloor`}>
              <stop offset={0} stopColor={rgbCss(face.floor)} stopOpacity={1} />
              <stop offset={0.62} stopColor={rgbCss(face.floor)} stopOpacity={0.9} />
              <stop offset={1} stopColor={rgbCss(face.floor)} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`${irrId}-cheek`}>
              <stop offset={0} stopColor={rgbCss(face.cheek)} stopOpacity={0.85} />
              <stop offset={1} stopColor={rgbCss(face.cheek)} stopOpacity={0} />
            </radialGradient>
          </>
        )}
        {rimSpec && <RimMask id={ids.rimMaskId} bbox={bbox} region={region} rim={rimSpec} />}
        {rimSpec && <RimFilter id={ids.rimFId} rim={rimSpec} region={region} />}
      </defs>
      <use href={`#${ids.charId}`} />
      {/* irradiance map × character */}
      <g mask={`url(#${ids.silId})`} style={{ mixBlendMode: 'multiply' }} data-part="irradiance">
        <rect x={region.x} y={region.y} width={region.w} height={region.h} fill={rgbCss(far)} />
        {fills.map(({ l }) => (
          <rect key={l.id} x={region.x} y={region.y} width={region.w} height={region.h} fill={`url(#${irrId}-fill-${l.id})`} />
        ))}
        {key && !head && <rect x={region.x} y={region.y} width={region.w} height={region.h} fill={`url(#${irrId}-key)`} />}
        {key && head && (
          <>
            <rect x={region.x} y={head.split} width={region.w} height={region.y + region.h - head.split} fill={`url(#${irrId}-key)`} />
            <rect x={region.x} y={region.y} width={region.w} height={head.split - region.y} fill={`url(#${irrId}-keyhead)`} />
          </>
        )}
        {anatomy && occlusion > 0 && (
          <>
            {/* under the chin */}
            <ellipse cx={anatomy.collar.x} cy={anatomy.collar.y - anatomy.headRadius * 0.12} rx={anatomy.headRadius * 0.85} ry={anatomy.headRadius * 0.38} fill={`url(#${irrId}-occ)`} />
            {/* where the arms meet the torso (frame-left / frame-right armpits) */}
            {[-1, 1].map((s) => (
              <ellipse key={s} cx={anatomy.collar.x + s * anatomy.shoulderHalf * 0.82} cy={anatomy.collar.y + anatomy.torsoHeight * 0.32} rx={anatomy.shoulderHalf * 0.38} ry={anatomy.torsoHeight * 0.32} fill={`url(#${irrId}-occ)`} />
            ))}
          </>
        )}
        {face && (
          // face priority: only ever LIFTS the map (lighten), never darkens the lit side
          <g style={{ mixBlendMode: 'lighten' }}>
            <ellipse cx={face.x} cy={face.y} rx={face.r * 0.95} ry={face.r * 1.02} fill={`url(#${irrId}-facefloor)`} />
            <circle cx={face.cx} cy={face.cy} r={face.r * 0.7} fill={`url(#${irrId}-cheek)`} />
          </g>
        )}
        {local.map((L, i) => (
          <circle key={i} cx={L.x} cy={L.y} r={L.radius} fill={`url(#${irrId}-local-${i})`} />
        ))}
      </g>
      {rimSpec && (
        <g mask={`url(#${ids.rimMaskId})`} data-part="rim">
          <use href={`#${ids.charId}`} filter={`url(#${ids.rimFId})`} />
        </g>
      )}
      {eyes.map((e, i) => (
        <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#FFFFFF" opacity={0.92} data-part="catchlight" />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ RimLight (standalone)
/**
 * Rim light alone (when CharacterShade is not used): a 1.5–2 px inner band on the edges facing the key
 * light, colour = light pushed 20 % toward white, inverse-square falloff, fading out over the lower 25 %
 * of the body unless the source is low. Allowed in every medium and close shot. Renders the character once.
 */
export const RimLight: React.FC<{ appearanceId: string; bbox: Rect; light?: LightInfo | { x: number; y: number; color: string; intensity?: number; radius?: number }; intensity?: number; width?: number; inset?: number; children: React.ReactNode }> = ({ appearanceId, bbox, light, intensity, width, inset, children }) => {
  const lights = useLights();
  const c = { x: bbox.x + bbox.w / 2, y: bbox.y + bbox.h * 0.4 };
  const key: LightInfo | null = light
    ? { id: 'rim-explicit', kind: 'lamp', intensity: 1, radius: 400, ...light }
    : strongestLight(lights, c.x, c.y);
  const rimSpec = rimFor(key, bbox, { intensity, width, inset });
  if (!rimSpec) return <>{children}</>;
  const region = padRect(bbox);
  const ids = useInstance('allf-rimonly', appearanceId);
  return (
    <g>
      <defs>
        <g id={ids.charId}>{children}</g>
        <RimMask id={ids.rimMaskId} bbox={bbox} region={region} rim={rimSpec} />
        <RimFilter id={ids.rimFId} rim={rimSpec} region={region} />
      </defs>
      <use href={`#${ids.charId}`} />
      <g mask={`url(#${ids.rimMaskId})`}>
        <use href={`#${ids.charId}`} filter={`url(#${ids.rimFId})`} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ Lit (props + set objects)
export interface LitProps {
  id: string;
  /** World bbox of the object. */
  bbox: Rect;
  /** Extra exposure multiplier for this object (default 1). */
  exposure?: number;
  /** How much of the key light the object picks up (0..1). */
  keyGain?: number;
  /** Key light reaching the far side (0 = hard terminator, 1 = flat). */
  wrap?: number;
  /** Hero prop: limited tint + luminance floor (use <HeroProp>). */
  hero?: boolean;
  children: React.ReactNode;
}

/**
 * Every set object / prop obeys the light: painted colour × (ambient + key light on the side facing it).
 * Inside a pool → lit; outside → ambient only (a white clock at night is dim blue-grey, warm on the lamp side).
 * Emissive things (lamp bulbs, screens, neon) are NOT wrapped.
 */
export const Lit: React.FC<LitProps> = ({ id, bbox, exposure = 1, keyGain = 0.7, wrap = 0.12, hero = false, children }) => {
  const lights = useLights();
  const ambient = useAmbient();
  const c = { x: bbox.x + bbox.w / 2, y: bbox.y + bbox.h / 2 };
  const key = strongestLight(lights, c.x, c.y);
  const base = ambientRgb(ambient);
  const kc = key ? scaleRgb(hexRgb(key.color), key.intensity * falloff(Math.hypot(key.x - c.x, key.y - c.y), key.radius) * keyGain) : ([0, 0, 0] as RGB);
  const lit0 = min1(scaleRgb(addRgb(base, kc), exposure));
  const far0 = min1(scaleRgb(addRgb(base, scaleRgb(kc, wrap)), exposure));
  const lit = hero ? heroIrradiance(lit0) : lit0;
  const far = hero ? heroIrradiance(far0) : far0;
  const u = key ? toward(c, key) : { x: 1, y: 0, d: 1 };
  const ext = (Math.abs(u.x) * bbox.w + Math.abs(u.y) * bbox.h) / 2;
  const region = padRect(bbox, 0.1);
  const ids = useInstance('allf-lit', id);
  const gid = `allf-lit-g-${id}`;
  return (
    <g data-part={`lit-${id}`}>
      <defs>
        <g id={ids.charId}>{children}</g>
        <mask id={ids.silId} maskUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h} style={{ maskType: 'alpha' }}>
          <use href={`#${ids.charId}`} />
        </mask>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={c.x + u.x * ext} y1={c.y + u.y * ext} x2={c.x - u.x * ext} y2={c.y - u.y * ext}>
          <stop offset={0} stopColor={rgbCss(lit)} />
          <stop offset={0.55} stopColor={rgbCss(far)} />
          <stop offset={1} stopColor={rgbCss(far)} />
        </linearGradient>
      </defs>
      <use href={`#${ids.charId}`} />
      <rect x={region.x} y={region.y} width={region.w} height={region.h} fill={`url(#${gid})`} mask={`url(#${ids.silId})`} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};

// ------------------------------------------------------------------ screen light (phones)
/**
 * Phone light is LOCAL and starts AT the phone. Pass the result as CharacterShade `local`.
 *  - always: the screen itself stays bright, plus a faint cool spill on the hand / chest around the phone,
 *    and an even fainter long reach (the underside of the chin when the phone is held low);
 *  - only when the phone is within 0.35 × body height of the face: an under-lighting pool on the face from
 *    the phone's direction, scaled by distance (touching = full).
 */
export const screenLights = ({ phone, face, bodyHeight, headRadius, intensity, color = '#CFE0FF' }: { phone: { x: number; y: number }; face: { x: number; y: number }; bodyHeight: number; headRadius: number; intensity: number; color?: string }): LocalLight[] => {
  if (intensity <= 0) return [];
  const d = Math.hypot(phone.x - face.x, phone.y - face.y);
  const near = clamp(1 - d / (0.35 * bodyHeight), 0, 1);
  const out: LocalLight[] = [
    { x: phone.x, y: phone.y, color: '#F4F8FF', intensity: clamp(intensity * 1.2, 0, 1), radius: headRadius * 0.45 },
    { x: phone.x, y: phone.y - headRadius * 0.2, color, intensity: intensity * 0.65, radius: bodyHeight * 0.15 },
    { x: phone.x, y: phone.y, color, intensity: intensity * 0.16, radius: d * 1.3 },
  ];
  if (near > 0) {
    out.push({ x: face.x + (phone.x - face.x) * 0.45, y: face.y + (phone.y - face.y) * 0.45 + headRadius * 0.35, color, intensity: intensity * 0.75 * near, radius: headRadius * 2.1 });
  }
  return out;
};

/** Face/screen-light intensity for a phone state (incoming calls pulse); also use it ×0.9 as Huy's glassesGlint. */
export type ScreenLightState = 'off' | 'on' | 'incoming' | 'call' | 'chat' | 'voice';
export const screenGlowIntensity = (state: ScreenLightState, frame: number): number => {
  switch (state) {
    case 'off':
      return 0;
    case 'incoming':
      return 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.35));
    default:
      return 0.6 + 0.03 * Math.sin(frame * 0.9);
  }
};

// ------------------------------------------------------------------ HeroProp
/**
 * HERO PROPS (the yellow sweater, the photo-booth strip, the fairy lights) must always read as themselves:
 *  - night tinting is limited: the irradiance keeps only 35 % of the ambient hue and never drops below
 *    a luminance of 0.66 (the prop stays clearly above the wall value behind it);
 *  - desaturating grades are cancelled: pass `saturationBoost = 1 / moodSaturation(mood)` — the prop is
 *    pre-saturated by that factor, so the half's feColorMatrix leaves it at full colour.
 * `emissive` props (lights) skip the lighting part and only get the saturation compensation.
 */
export const heroIrradiance = (c: RGB): RGB => {
  const L = Math.max(1e-3, luminance(c));
  const m = mixRgb([L, L, L], c, 0.35);
  const lm = Math.max(1e-3, luminance(m));
  return min1(lm < 0.66 ? scaleRgb(m, 0.66 / lm) : m);
};

export const HeroProp: React.FC<{ id: string; bbox: Rect; saturationBoost?: number; emissive?: boolean; keyGain?: number; children: React.ReactNode }> = ({ id, bbox, saturationBoost = 1, emissive = false, keyGain = 0.7, children }) => {
  const fid = `allf-hero-sat-${id}`;
  const region = padRect(bbox, 0.25);
  const inner = emissive ? (
    children
  ) : (
    <Lit id={`hero-${id}`} bbox={bbox} keyGain={keyGain} hero>
      {children}
    </Lit>
  );
  if (Math.abs(saturationBoost - 1) < 0.01) return <g data-part={`hero-${id}`}>{inner}</g>;
  return (
    <g data-part={`hero-${id}`}>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values={saturationBoost.toFixed(3)} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{inner}</g>
    </g>
  );
};

// ------------------------------------------------------------------ LensGlint
/**
 * A glint on ONE glasses lens (the lens facing a light). Clipped inside the lens shape (a circle of
 * `lensRadius` around the eye, ≈ 0.27 × head radius for the cast's round glasses); the streak is at most 60 %
 * of the lens diameter and 2–3 px wide ON SCREEN (stroke width follows the camera zoom).
 */
export const LensGlint: React.FC<{ id: string; eye: { x: number; y: number }; headRadius: number; intensity?: number; lensRadius?: number }> = ({ id, eye, headRadius, intensity = 0.85, lensRadius }) => {
  const cam = useCamera();
  const r = lensRadius ?? headRadius * 0.27;
  const len = 2 * r * 0.55; // ≤ 60 % of the lens diameter
  const w = 2.5 / Math.max(0.1, cam.zoom); // 2.5 px on screen
  const cx = eye.x - r * 0.25;
  const cy = eye.y - r * 0.3;
  const dx = (len / 2) * Math.cos(Math.PI / 4);
  const cid = `allf-lensglint-${id}`;
  return (
    <g data-part="lens-glint" style={{ mixBlendMode: 'screen' }}>
      <defs>
        <clipPath id={cid}>
          <circle cx={eye.x} cy={eye.y} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${cid})`} opacity={intensity}>
        <line x1={cx - dx} y1={cy + dx} x2={cx + dx} y2={cy - dx} stroke="#DCE6FF" strokeWidth={w} strokeLinecap="round" />
        <circle cx={cx + dx * 0.9} cy={cy - dx * 0.9} r={w * 0.9} fill="#FFFFFF" />
      </g>
    </g>
  );
};
