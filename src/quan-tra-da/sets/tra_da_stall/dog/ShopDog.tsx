import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { StallAmbientContext } from '../ambient';
import { STALL_STYLE } from '../anchors';
import {
  SHOP_DOG_ID,
  SHOP_DOG_PLACEMENTS,
  type DogAction,
  type DogLookTarget,
  type DogPose,
  type ShopDogProps,
} from './dogTypes';

/**
 * Resident shop dog: a standalone SVG cartoon with its own small rig (the character kit has no animals).
 * Vietnamese yellow street dog lying on the tiles. Signature: the ear nearer the camera is floppy/folded,
 * the far ear stands upright — in every pose.
 *
 * Local rig space: origin on the ground under the body centre, facing frame-LEFT by default,
 * ~185 x 75 units lying (scaled by the placement to ≈ 15% x 5% of a 9:16 frame).
 * Everything animates with transform / opacity only.
 */

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

interface DogPalette {
  fur: string;
  furShade: string;
  cream: string;
  nose: string;
  collar: string;
  tag: string;
  mouth: string;
  tongue: string;
  shadow: string;
}

const DAY: DogPalette = {
  fur: '#D9963F',
  furShade: '#B8772C',
  cream: '#F3DDB3',
  nose: '#2A1E18',
  collar: '#C8372D',
  tag: '#E2B33C',
  mouth: '#5A1E1A',
  tongue: '#E0707A',
  shadow: '#5E2A1C',
};

const NIGHT: DogPalette = {
  fur: '#7C5D3E',
  furShade: '#604630',
  cream: '#A2937E',
  nose: '#1A1310',
  collar: '#7C2C27',
  tag: '#8E7636',
  mouth: '#3A1412',
  tongue: '#8A4A50',
  shadow: '#1E1A2A',
};

/* ------------------------------------------------------------------ */
/* Pose / timeline maths (pure, deterministic per frame)               */
/* ------------------------------------------------------------------ */

const TRANSITION_SEC = 0.4;
const LOOK_SEC = 0.3;
const BARK_SEC = 0.25;
const BARK_REPEAT_SEC = 0.35;
const WAG_DEFAULT_SEC = 1.5;

const LOOK_VALUE: Record<DogLookTarget, number> = {
  frame_left: -1,
  camera: 0,
  frame_right: 1,
};

const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const frac = (v: number) => v - Math.floor(v);

/** Value of a property tweened to a new target at each event (eased over `dur`), evaluated at `t`. */
function tweenTrack(initial: number, events: ReadonlyArray<{ at: number; to: number }>, dur: number, t: number): number {
  let from = initial;
  let to = initial;
  let start = -Infinity;
  const valueAt = (time: number) => lerp(from, to, easeInOut(clamp01((time - start) / dur)));
  for (const e of events) {
    if (e.at > t) break;
    const current = valueAt(e.at);
    from = current;
    to = e.to;
    start = e.at;
  }
  return valueAt(t);
}

export interface DogRigState {
  /** 0 = asleep (head on paws), 1 = alert (head raised). */
  alert: number;
  /** Head facing: -1 frame-left, 0 camera, +1 frame-right. */
  face: number;
  /** Whole-dog hop (px, up). */
  hop: number;
  mouthOpen: boolean;
  /** Extra ear rotation (deg) for bark bounce. */
  earBounce: number;
  /** Near-ear twitch while asleep (deg). */
  nearEarTwitch: number;
  /** Tail rotation around its base (deg). */
  tail: number;
  /** Body breathing scaleY. */
  breath: number;
  /** Eye openness 0..1 when awake (blinks). */
  eyeOpen: number;
  /** Rising "z" while asleep (null = none). */
  z: { rise: number; opacity: number } | null;
}

export function computeDogRigState(
  t: number,
  pose: DogPose,
  actions: readonly DogAction[],
  ambient: boolean,
  /** True when the rig is drawn mirrored (head on the frame-RIGHT): frame directions flip in rig space. */
  mirror = false
): DogRigState {
  const sorted = [...actions].sort((a, b) => a.atSec - b.atSec);

  const alert = tweenTrack(
    pose === 'alert' ? 1 : 0,
    sorted.filter((a) => a.type === 'wake' || a.type === 'sleep').map((a) => ({ at: a.atSec, to: a.type === 'wake' ? 1 : 0 })),
    TRANSITION_SEC,
    t
  );
  const look = tweenTrack(
    LOOK_VALUE.frame_left,
    sorted.filter((a) => a.type === 'look').map((a) => ({ at: a.atSec, to: (mirror ? -1 : 1) * LOOK_VALUE[a.target ?? 'camera'] })),
    LOOK_SEC,
    t
  );
  // Asleep, the head rests facing frame-left on its paws; looking only applies as it wakes.
  const face = lerp(LOOK_VALUE.frame_left, look, alert);

  let hop = 0;
  let mouthOpen = false;
  let earBounce = 0;
  let wag: number | null = null;
  for (const a of sorted) {
    if (a.atSec > t) break;
    if (a.type === 'bark') {
      const repeats = a.durationSec ? Math.max(1, Math.round(a.durationSec / BARK_REPEAT_SEC)) : 1;
      for (let k = 0; k < repeats; k++) {
        const local = t - (a.atSec + k * BARK_REPEAT_SEC);
        if (local < 0) continue;
        if (local < BARK_SEC) {
          mouthOpen = true;
          hop = Math.max(hop, 6 * Math.sin((Math.PI * local) / BARK_SEC));
        }
        if (local < 0.4) earBounce = 12 * Math.sin((2 * Math.PI * local) / 0.2) * (1 - local / 0.4);
      }
    }
    if (a.type === 'wag') {
      const local = t - a.atSec;
      if (local < (a.durationSec ?? WAG_DEFAULT_SEC)) wag = 25 * Math.sin(2 * Math.PI * 4 * local);
    }
  }

  // Ambient idles (follow the set's `ambient` prop).
  let tail = 0;
  let nearEarTwitch = 0;
  let breath = 1;
  let eyeOpen = 1;
  let z: DogRigState['z'] = null;
  if (ambient) {
    breath = 1 + 0.02 * (1 - Math.cos((2 * Math.PI * t) / 3));
    // Alert: easy wag ±15° at 2 Hz.
    tail = 15 * Math.sin(2 * Math.PI * 2 * t) * alert;
    // Asleep: every ~6 s the near ear twitches or the tail tip flicks (alternating).
    const cycle = Math.floor(t / 6);
    const local = t - cycle * 6 - 2.5;
    if (local >= 0 && local < 0.35) {
      const amp = Math.sin((Math.PI * local) / 0.35) * (1 - alert);
      if (cycle % 2 === 0) nearEarTwitch = -18 * amp;
      else tail += 14 * amp;
    }
    // Blink about every 3.7 s while awake.
    if (frac(t / 3.7) * 3.7 < 0.14) eyeOpen = 0.1;
    // Tiny "z" rising every 4 s while asleep.
    if (alert < 0.3) {
      const u = frac(t / 4);
      z = { rise: 24 * u, opacity: 0.75 * (1 - u) * (1 - alert / 0.3) };
    }
  }
  if (wag !== null) tail = wag;

  return { alert, face, hop, mouthOpen, earBounce, nearEarTwitch, tail, breath, eyeOpen, z };
}

/* ------------------------------------------------------------------ */
/* Rig drawing                                                         */
/* ------------------------------------------------------------------ */

/** Face feature layout for facing frame-LEFT; frame-RIGHT is its mirror; camera is the frontal layout. */
const FACE_LEFT = {
  muzzle: { x: -20, y: 8, rx: 15, ry: 11 },
  nose: { x: -33, y: 4 },
  eyeNear: { x: -12, y: -4, s: 1 },
  eyeFar: { x: 4, y: -6, s: 0.82 },
  mouthX: -22,
};
const FACE_CAMERA = {
  muzzle: { x: 0, y: 10, rx: 13, ry: 10 },
  nose: { x: 0, y: 5 },
  eyeNear: { x: -10, y: -6, s: 1 },
  eyeFar: { x: 10, y: -6, s: 1 },
  mouthX: 0,
};

function faceLayout(face: number) {
  // face: -1 left .. 0 camera .. +1 right (right = mirrored left)
  const src = face <= 0 ? FACE_LEFT : FACE_CAMERA;
  const dst = face <= 0 ? FACE_CAMERA : mirrorFace(FACE_LEFT);
  const p = face <= 0 ? face + 1 : face;
  return {
    muzzle: {
      x: lerp(src.muzzle.x, dst.muzzle.x, p),
      y: lerp(src.muzzle.y, dst.muzzle.y, p),
      rx: lerp(src.muzzle.rx, dst.muzzle.rx, p),
      ry: lerp(src.muzzle.ry, dst.muzzle.ry, p),
    },
    nose: { x: lerp(src.nose.x, dst.nose.x, p), y: lerp(src.nose.y, dst.nose.y, p) },
    eyeNear: {
      x: lerp(src.eyeNear.x, dst.eyeNear.x, p),
      y: lerp(src.eyeNear.y, dst.eyeNear.y, p),
      s: lerp(src.eyeNear.s, dst.eyeNear.s, p),
    },
    eyeFar: {
      x: lerp(src.eyeFar.x, dst.eyeFar.x, p),
      y: lerp(src.eyeFar.y, dst.eyeFar.y, p),
      s: lerp(src.eyeFar.s, dst.eyeFar.s, p),
    },
    mouthX: lerp(src.mouthX, dst.mouthX, p),
  };
}

function mirrorFace(f: typeof FACE_LEFT): typeof FACE_LEFT {
  return {
    muzzle: { ...f.muzzle, x: -f.muzzle.x },
    nose: { ...f.nose, x: -f.nose.x },
    eyeNear: { ...f.eyeNear, x: -f.eyeNear.x },
    eyeFar: { ...f.eyeFar, x: -f.eyeFar.x },
    mouthX: -f.mouthX,
  };
}

/** Head centre / tilt per pose (head pivots at the neck). */
const HEAD_SLEEP = { x: -62, y: -27, tilt: 4 };
const HEAD_ALERT = { x: -54, y: -56, tilt: -10 };
/** Neck pivot in head-local coordinates. */
const NECK = { x: 22, y: 8 };
/** Tail base in dog-local coordinates. */
const TAIL_BASE = { x: 60, y: -30 };

const Eye: React.FC<{
  x: number;
  y: number;
  s: number;
  closed: boolean;
  open: number;
  palette: DogPalette;
}> = ({ x, y, s, closed, open, palette }) => {
  if (closed) {
    return (
      <path
        d={`M ${x - 5 * s} ${y} Q ${x} ${y + 4 * s}, ${x + 5 * s} ${y}`}
        fill="none"
        stroke={palette.nose}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * open})`}>
      <ellipse cx={0} cy={0} rx={3.6} ry={4.6} fill={palette.nose} />
      {open > 0.5 && <circle cx={1.2} cy={-1.6} r={1.4} fill="#FFFFFF" />}
    </g>
  );
};

export const DogRig: React.FC<{ state: DogRigState; palette: DogPalette; mirror?: boolean }> = ({
  state,
  palette,
  mirror = false,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const a = state.alert;
  const head = {
    x: lerp(HEAD_SLEEP.x, HEAD_ALERT.x, a),
    y: lerp(HEAD_SLEEP.y, HEAD_ALERT.y, a),
    tilt: lerp(HEAD_SLEEP.tilt, HEAD_ALERT.tilt, a),
  };
  const f = faceLayout(state.face);
  const eyesClosed = a < 0.5;
  // Far ear: always upright (slightly laid back asleep). Near ear: floppy, lifted halfway when alert.
  const farEarAngle = lerp(14, 0, a) + state.earBounce * 0.6;
  const nearEarAngle = lerp(0, -22, a) + state.nearEarTwitch + state.earBounce;
  const mouthY = f.muzzle.y + 7;

  return (
    <g data-rig={SHOP_DOG_ID}>
      {/* Soft flat shadow on the tiles (stays on the ground while hopping) */}
      <ellipse
        data-part="dog_shadow"
        cx={-2}
        cy={-1}
        rx={88 - state.hop * 2}
        ry={9}
        fill={palette.shadow}
        opacity={0.3}
      />

      <g data-part="dog_root" transform={state.hop ? `translate(0 ${-state.hop})` : undefined}>
        {/* Tail (pivot at base): curled, cream tip */}
        <g data-part="dog_tail" transform={`translate(${TAIL_BASE.x} ${TAIL_BASE.y}) rotate(${state.tail})`}>
          <path d="M 0 0 C 16 -4, 28 -20, 20 -36 C 14 -46, 2 -40, 6 -30" fill="none" stroke={stroke} strokeWidth={14} strokeLinecap="round" />
          <path d="M 0 0 C 16 -4, 28 -20, 20 -36" fill="none" stroke={palette.fur} strokeWidth={8} strokeLinecap="round" />
          <path d="M 20 -36 C 14 -46, 2 -40, 6 -30" fill="none" stroke={palette.cream} strokeWidth={8} strokeLinecap="round" />
        </g>

        {/* Body (breathing scaleY around the ground line) */}
        <g data-part="dog_body" transform={`scale(1 ${state.breath})`}>
          <ellipse cx={8} cy={-27} rx={58} ry={27} fill={palette.fur} stroke={stroke} strokeWidth={sw} />
          {/* Shade on the lower back (sun from top-left) */}
          <path d="M 64 -27 Q 62 -6, 30 -2 Q 52 -14, 56 -34 Z" fill={palette.furShade} opacity={0.7} />
          {/* Cream belly */}
          <ellipse cx={0} cy={-8} rx={40} ry={8} fill={palette.cream} />
          {/* Haunch + back foot folded under */}
          <ellipse cx={38} cy={-20} rx={22} ry={16} fill={palette.fur} stroke={stroke} strokeWidth={2.6} />
          <path d="M 50 -32 Q 60 -22, 52 -8" fill="none" stroke={palette.furShade} strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={58} cy={-5} rx={13} ry={5.5} fill={palette.cream} stroke={stroke} strokeWidth={2.4} />
          {/* Red collar with brass tag */}
          <ellipse cx={-42} cy={-31} rx={6} ry={17} fill={palette.collar} stroke={stroke} strokeWidth={2.4} transform="rotate(-14 -42 -31)" />
          <circle cx={-45} cy={-13} r={4} fill={palette.tag} stroke={stroke} strokeWidth={1.8} />
        </g>

        {/* Far front paw */}
        <ellipse cx={-52} cy={-6} rx={14} ry={6} fill={palette.furShade} stroke={stroke} strokeWidth={2.4} />

        {/* Head (pivot at the neck) */}
        <g
          data-part="dog_head"
          transform={`translate(${head.x} ${head.y}) rotate(${head.tilt} ${NECK.x} ${NECK.y})`}
        >
          {/* Far ear: upright (signature) */}
          <g data-part="dog_ear_far" transform={`translate(10 -20) rotate(${farEarAngle})`}>
            <path d="M -7 2 Q -5 -16, 3 -28 Q 11 -16, 9 2 Z" fill={palette.fur} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" />
            <path d="M -2 0 Q -1 -12, 3 -20 Q 6 -12, 5 0 Z" fill={palette.furShade} />
          </g>

          <circle cx={0} cy={0} r={27} fill={palette.fur} stroke={stroke} strokeWidth={sw} />
          <ellipse cx={8} cy={13} rx={15} ry={9} fill={palette.furShade} opacity={0.45} />

          {/* Muzzle + nose */}
          <ellipse cx={f.muzzle.x} cy={f.muzzle.y} rx={f.muzzle.rx} ry={f.muzzle.ry} fill={palette.cream} stroke={stroke} strokeWidth={2.4} />
          <ellipse cx={f.nose.x} cy={f.nose.y} rx={5} ry={4} fill={palette.nose} />

          {/* Mouth (closed / open) */}
          {state.mouthOpen ? (
            <g data-part="dog_mouth">
              <ellipse cx={f.mouthX} cy={mouthY + 3} rx={6} ry={5} fill={palette.mouth} stroke={stroke} strokeWidth={2} />
              <ellipse cx={f.mouthX} cy={mouthY + 6} rx={3.5} ry={2.4} fill={palette.tongue} />
            </g>
          ) : (
            <path
              data-part="dog_mouth"
              d={`M ${f.mouthX - 6} ${mouthY} Q ${f.mouthX} ${mouthY + 3}, ${f.mouthX + 6} ${mouthY}`}
              fill="none"
              stroke={stroke}
              strokeWidth={2}
              strokeLinecap="round"
            />
          )}

          {/* Eyes (closed arcs asleep, open ovals with highlight awake, blink) */}
          <g data-part="dog_eyes">
            <Eye {...f.eyeFar} closed={eyesClosed} open={state.eyeOpen} palette={palette} />
            <Eye {...f.eyeNear} closed={eyesClosed} open={state.eyeOpen} palette={palette} />
          </g>

          {/* Near ear: folded / floppy (signature), lifted halfway when alert */}
          <g data-part="dog_ear_near" transform={`translate(-8 -22) rotate(${nearEarAngle})`}>
            <path
              d="M -4 2 Q -6 -14, -18 -10 Q -27 -4, -21 9 Q -12 6, 6 2 Z"
              fill={palette.furShade}
              stroke={stroke}
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Near front paw (the sleeping chin rests on it) */}
        <g data-part="dog_paw_near">
          <ellipse cx={-38} cy={-5} rx={14} ry={6} fill={palette.fur} stroke={stroke} strokeWidth={2.4} />
          <line x1={-46} y1={-6} x2={-46} y2={-1} stroke={stroke} strokeWidth={1.4} />
          <line x1={-41} y1={-6} x2={-41} y2={-1} stroke={stroke} strokeWidth={1.4} />
        </g>

        {/* Tiny "z" while asleep */}
        {state.z && state.z.opacity > 0.01 && (
          <text
            x={0}
            y={0}
            transform={`translate(${head.x + 34} ${head.y - 30 - state.z.rise})${mirror ? ' scale(-1 1)' : ''}`}
            fill="#FFFFFF"
            stroke={STALL_STYLE.strokeColor}
            strokeWidth={3}
            paintOrder="stroke"
            opacity={state.z.opacity}
            fontSize={20}
            fontWeight={800}
            fontFamily="sans-serif"
          >
            z
          </text>
        )}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const NO_ACTIONS: readonly DogAction[] = [];

/**
 * The resident shop dog placed in the set (frame coordinates). Reads the frame for its timeline and idles;
 * idles (breathing, twitches, blink, alert wag, "z") follow the set's `ambient` context.
 */
export const ShopDog: React.FC<ShopDogProps> = ({
  showDog = true,
  dogPose = 'sleep',
  dogPlacement = 'counter_right',
  dogActions = NO_ACTIONS,
  lighting = 'day',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ambient = React.useContext(StallAmbientContext);
  if (!showDog || dogPlacement === 'hidden') return null;

  const place = SHOP_DOG_PLACEMENTS[dogPlacement];
  const state = computeDogRigState(frame / fps, dogPose, dogActions, ambient, place.mirror);
  const palette = lighting === 'night' ? NIGHT : DAY;

  return (
    <g
      data-prop={SHOP_DOG_ID}
      transform={`translate(${place.x} ${place.y}) scale(${place.mirror ? -place.scale : place.scale} ${place.scale})`}
      pointerEvents="none"
    >
      <DogRig state={state} palette={palette} mirror={place.mirror} />
    </g>
  );
};

