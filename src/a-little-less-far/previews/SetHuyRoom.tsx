/**
 * ALLF-Set-HuyRoom (studio only). For every camera setup: a 6-second clip in its main variant, once at FULL
 * width and once as Huy's FRAME-LEFT split half (placeholder frame-right half + the Seam), with Huy (idle life
 * on) placed where the shots need him. Then one strip: the 'wide' setup in all 6 variants (3 × 2 grid).
 * Dead-frame overlay visible here only.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { castBBox, castLightRig, castLyingSockets } from '../cast/CastMember';
import { HUY_LOOKS } from '../cast/looks';
import { castLying } from '../cast/poses';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Snow } from '../craft/atmos';
import { ColorGrade, MoodSaturation } from '../craft/grade';
import { LifeOverlay, LifeProvider } from '../craft/life/LifeContext';
import { DepthBlur } from '../craft/depth';
import { CharacterShade, ContactShadow, LightProvider, LightSource, Lit, ObjectOcclusion, screenGlowIntensity, screenLights, useLights, type LightInfo, type LocalLight } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import type { Rect } from '../core/cameraContext';
import { mcuFraming } from '../sets/huyRoom/cameras';
import { CAMERA_SETUPS, HUY_ROOM_SCALE, HUY_ROOM_SETUPS, HUY_ROOM_VARIANTS, HuyRoom, NIGHTSTAND_PHONE, VARIANTS, type HuyRoomSetup, type HuyRoomVariant } from '../sets/huyRoom';

export const HUY_ROOM_CLIP = 180;
/** Extra full-width checks (director review 4A-2) besides every setup in its main variant. */
const EXTRAS: ReadonlyArray<{ setup: HuyRoomSetup; variant: HuyRoomVariant }> = [
  { setup: 'bedClose', variant: 'reunion' },
  { setup: 'bed', variant: 'dawn' },
];
export const HUY_ROOM_PREVIEW_LEN = (HUY_ROOM_SETUPS.length * 2 + EXTRAS.length + 1) * HUY_ROOM_CLIP;

/** Pretend the clips sit in chorus 1 so beat reactions (lamp breath) are visible. */
const CHORUS_GLOBAL = 1513;

/** Upright bbox rotated about the pelvis (lying poses). */
const rotateBBox = (b: Rect, px: number, py: number, deg: number): Rect => {
  const r = (deg * Math.PI) / 180;
  const pts = [
    [b.x, b.y],
    [b.x + b.w, b.y],
    [b.x, b.y + b.h],
    [b.x + b.w, b.y + b.h],
  ].map(([x, y]) => [px + (x - px) * Math.cos(r) - (y - py) * Math.sin(r), py + (x - px) * Math.sin(r) + (y - py) * Math.cos(r)]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

/** Huy placed for a setup (KR-10 lying presets for the bed setups). */
const useHuyForSetup = (setup: HuyRoomSetup, uid: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = CAMERA_SETUPS[setup].huy;
  if (!p) return null;
  const lying = p.lying ? castLying(p.lying, HUY_LOOKS.home.proportions, 'frame-left') : null;
  const props: HuyProps = {
    id: `hr-${setup}-${uid}`,
    view: lying ? lying.view : p.view,
    ...(p.turn !== undefined ? { turn: p.turn } : {}),
    ...(lying ? { poseConfig: lying.poseConfig } : { pose: p.pose }),
    emotion: 'longing_gaze',
    x: p.x,
    ...(p.floorY !== undefined ? { floorY: p.floorY } : { y: p.y }),
    rotation: lying ? lying.rotation : p.rotation,
    scale: HUY_ROOM_SCALE,
    gaze: p.gaze,
    clockFrame: CHORUS_GLOBAL + f,
    // lying: breathing and blinks only — no weight shift / head drift / sway on top of the kit's pose
    life: lying ? { weight: 0, head: 0, sway: 0 } : undefined,
    ...(p.phone === 'hand' ? { handNodes: { [lying ? lying.freeHand : 'frameRight']: <Phone screen="chat" width={20} frame={f} /> } } : {}),
    ...(p.lean !== undefined || p.glint !== undefined
      ? { performance: { ...(p.lean !== undefined ? { bodyLean: p.lean } : {}), ...(p.glint !== undefined ? { secondary: { glassesGlint: p.glint } } : {}) } }
      : {}),
  };
  const built = buildHuy(props, f, fps);
  return { p, props, built, lying, freePalm: (lying?.freeHand ?? 'frameRight') === 'frameRight' ? 'leftPalm' as const : 'rightPalm' as const };
};

/** The lying Huy's body sockets (kit KR-10 duvet line + contour + pillow contact) for the set's duvet. */
const useLyingBody = (setup: HuyRoomSetup, uid: string) => {
  const h = useHuyForSetup(setup, uid);
  return h?.lying ? castLyingSockets(h.built) : undefined;
};

/** World mask around the upper (free) arm of a lying Huy, so it is drawn again ON TOP of the duvet. */
const UpperArmOnDuvet: React.FC<{ setup: HuyRoomSetup; uid: string }> = ({ setup, uid }) => {
  const h = useHuyForSetup(setup, uid);
  if (!h || !h.lying) return null;
  const s = HUY_ROOM_SCALE;
  const body = castLyingSockets(h.built);
  const rig = castLightRig(h.built);
  const wrist = h.freePalm === 'leftPalm' ? rig.sockets.leftWrist : rig.sockets.rightWrist;
  const palm = rig.sockets[h.freePalm];
  // shoulder → elbow (at the waist, on the body's top surface) → wrist → palm
  const pts = [body.contour.shoulder, body.contour.waist, wrist, palm];
  const mid = `hr-arm-mask-${setup}-${uid}`;
  return (
    <g data-part="upper-arm-on-duvet">
      <defs>
        <mask id={mid} maskUnits="userSpaceOnUse" x={h.built.transform.x - 700} y={h.built.transform.y - 500} width={1400} height={1000}>
          <path d={pts.map((q, i) => `${i ? 'L' : 'M'} ${q.x} ${q.y}`).join(' ')} stroke="#FFFFFF" strokeWidth={34 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {h.p.phone === 'hand' && <circle cx={palm.x} cy={palm.y} r={30 * s} fill="#FFFFFF" />}
        </mask>
      </defs>
      <g mask={`url(#${mid})`}>
        <HuyInRoom setup={setup} uid={uid} pass="arm" />
      </g>
    </g>
  );
};

const HuyInRoom: React.FC<{ setup: HuyRoomSetup; uid: string; pass?: 'main' | 'arm'; variant?: HuyRoomVariant }> = ({ setup, uid, pass = 'main', variant }) => {
  const f = useCurrentFrame();
  const lights = useLights();
  const h = useHuyForSetup(setup, uid);
  if (!h) return null;
  const { p, props, built } = h;
  const v = VARIANTS[variant ?? CAMERA_SETUPS[setup].mainVariant];
  const phoneLevel = screenGlowIntensity('chat', f);
  const rig = castLightRig(built);
  const upright = castBBox(built);
  const rotation = built.transform.rotationDeg ?? 0;
  const bbox = rotation ? rotateBBox(upright, built.transform.x, built.transform.y, rotation) : upright;
  const R = rig.anatomy.headRadius;
  const face = rig.anatomy.faceCenter;
  let local: LocalLight[] = [];
  let phoneProp: React.ReactNode = null;
  if (p.phone === 'hand') {
    local = screenLights({ phone: rig.sockets[h.freePalm], face, bodyHeight: upright.h, headRadius: R, intensity: phoneLevel });
  } else if (p.phone === 'besideFace') {
    // leaning against the pillow beside his face at ~35° (never upright, never over the face), screen toward him
    const ph = { x: face.x - R * 1.75, y: face.y + R * 0.8 };
    local = screenLights({ phone: { x: ph.x + 12, y: ph.y - 4 }, face, bodyHeight: upright.h, headRadius: R, intensity: phoneLevel });
    phoneProp = (
      <g transform={`translate(${ph.x}, ${ph.y}) rotate(-55) scale(0.5, 1)`} data-part="phone-beside-face">
        <Phone screen="chat" width={22} frame={f} />
      </g>
    );
  } else if (p.phone) {
    local = screenLights({ phone: p.phone, face, bodyHeight: upright.h, headRadius: R, intensity: phoneLevel });
    phoneProp = (
      <g transform={`translate(${p.phone.x}, ${p.phone.y}) rotate(${p.phone.rotate ?? 0})`}>
        <Phone screen="chat" width={22} frame={f} />
      </g>
    );
  }
  // key light: the set's strongest (auto), the desk monitor, or a cool monitor right beside the camera
  let keyLight: LightInfo | undefined;
  if (p.key === 'monitor') {
    keyLight = lights.filter((l) => l.kind === 'monitor').sort((a, b) => b.intensity - a.intensity)[0];
  } else if (p.key === 'cameraMonitor') {
    keyLight = { id: 'hr-cam-monitor', kind: 'monitor', x: face.x - R * 2.6, y: face.y + R * 0.5, color: '#9FB8FF', intensity: 0.9, radius: 320 };
  }
  // the lamp (frame-right) warms his face, or his frame-right shoulder when seen from the back — only when on
  if (v.lamp > 0 && (p.warmFromFrameRight || p.key === 'monitor')) {
    const at = rig.anatomy.faceVisible ? { x: face.x + R * 1.3, y: face.y - R * 0.1 } : { x: rig.anatomy.collar.x + rig.anatomy.shoulderHalf, y: rig.anatomy.collar.y + R * 0.2 };
    local = [...local, { x: at.x, y: at.y, color: '#FFC877', intensity: 0.38 * Math.min(1, v.lamp), radius: R * 2.2 }];
  }
  // monitor as the only key (no lamp): cool light on the frame-left side of his face, glasses and upper chest;
  // the frame-right side of his face and body falls into deep shadow
  const dark = p.key === 'cameraMonitor' && v.lamp === 0;
  if (dark) {
    local = [
      ...local,
      { x: face.x - R * 0.55, y: face.y - R * 0.05, color: '#9FB8FF', intensity: 0.5, radius: R * 1.25 },
      { x: rig.anatomy.collar.x - rig.anatomy.shoulderHalf * 0.45, y: rig.anatomy.collar.y + R * 0.75, color: '#9FB8FF', intensity: 0.32, radius: R * 1.5 },
    ];
  }
  const lying = Boolean(h.lying);
  const shaded = (
    <CharacterShade
      appearanceId={`${built.appearance.id}${pass === 'arm' ? '-arm' : ''}`}
      bbox={bbox}
      anatomy={rig.anatomy}
      eyes={pass === 'main' ? rig.eyes : []}
      depth={dark ? 0.6 : 0.4}
      exposure={dark ? 0.45 : 'auto'}
      ambientTint={dark ? 0.7 : 0.55}
      faceFloor={dark ? 0.45 : 0.75}
      terminator={dark ? 'split' : 'soft'}
      rim={lying ? { intensity: 0.5 } : true}
      local={local}
      {...(keyLight ? { keyLight } : {})}
    >
      <Huy {...props} id={pass === 'arm' ? `${props.id}-arm` : props.id} />
    </CharacterShade>
  );
  if (pass === 'arm') return shaded;
  // deskOTS: his chair's backrest in front of his lower back (we look over it)
  const pelvisY = built.transform.y + (built.performance.seatDrop ?? 0) * HUY_ROOM_SCALE;
  const chair =
    p.chair === 'backrest' ? (
      <Lit id={`hr-otschair-${uid}`} bbox={{ x: p.x - 110, y: pelvisY - 150, w: 220, h: (p.floorY ?? pelvisY) - pelvisY + 170 }} keyGain={0.6}>
        <rect x={p.x - 8} y={pelvisY + 20} width={16} height={(p.floorY ?? pelvisY) - pelvisY - 40} fill="#22242C" />
        <path d={`M ${p.x - 80} ${(p.floorY ?? pelvisY) - 6} L ${p.x} ${(p.floorY ?? pelvisY) - 26} L ${p.x + 80} ${(p.floorY ?? pelvisY) - 6}`} fill="none" stroke="#22242C" strokeWidth={9} strokeLinecap="round" />
        <rect x={p.x - 92} y={pelvisY - 140} width={184} height={150} rx={26} fill="#454A58" stroke="#16181E" strokeWidth={4} />
        <rect x={p.x - 74} y={pelvisY - 124} width={148} height={112} rx={18} fill="#3A3E4A" />
        <path d={`M ${p.x - 70} ${pelvisY - 132} Q ${p.x} ${pelvisY - 142} ${p.x + 70} ${pelvisY - 132}`} stroke="#9FB8FF" strokeWidth={3} opacity={0.35} fill="none" />
      </Lit>
    ) : null;
  // deskReverse: his chair behind him (his back is toward frame-right) …
  const sh = rig.anatomy.shoulderHalf;
  const chairBehind =
    p.chair === 'behind' ? (
      <Lit id={`hr-revchair-${uid}`} bbox={{ x: p.x, y: pelvisY - 300, w: sh * 3, h: 340 }} keyGain={0.4}>
        <rect x={p.x + sh * 0.5} y={pelvisY - 290} width={sh * 2.1} height={300} rx={30} fill="#3A3E4A" stroke="#14161C" strokeWidth={4} />
        <rect x={p.x + sh * 0.8} y={pelvisY - 268} width={sh * 1.5} height={240} rx={22} fill="#30343E" />
      </Lit>
    ) : null;
  // … and the desk in front of him: keyboard under his hands, the desk plane running down toward the
  // frame bottom (lowered desk line), a cool pool of monitor light on it, keys catching faint highlights,
  // and a few soft-focus objects (drawing tablet + pen, cable, mug)
  const palms = [rig.sockets.leftPalm, rig.sockets.rightPalm];
  const deskY = Math.max(...palms.map((q) => q.y)) + 6;
  const kx0 = Math.min(...palms.map((q) => q.x)) - 90;
  const kx1 = Math.max(...palms.map((q) => q.x)) + 70;
  const kw = kx1 - kx0;
  const front = deskY + 150; // the desk's front edge, low in frame
  const deskFront = p.deskFront ? (
    <DepthBlur id={`hr-revdesk-${uid}`} std={2.5} rect={{ x: kx0 - 1000, y: deskY - 120, w: 2600, h: 1000 }}>
      <defs>
        <linearGradient id={`hr-revdesk-top-${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} stopColor="#3E2C20" />
          <stop offset={1} stopColor="#5A4030" />
        </linearGradient>
        <radialGradient id={`hr-revdesk-pool-${uid}`}>
          <stop offset={0} stopColor="#9FB8FF" stopOpacity={dark ? 0.55 : 0.35} />
          <stop offset={0.6} stopColor="#9FB8FF" stopOpacity={dark ? 0.18 : 0.1} />
          <stop offset={1} stopColor="#9FB8FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`hr-revkeys-${uid}`} x1="0" x2="1" y1="0" y2="0">
          {/* keys toward the monitor (frame-left) catch more light */}
          <stop offset={0} stopColor="#C8D6FF" stopOpacity={0.55} />
          <stop offset={1} stopColor="#9FB8FF" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      <Lit id={`hr-revdesk-lit-${uid}`} bbox={{ x: kx0 - 800, y: deskY - 40, w: 2000, h: 700 }} keyGain={0.45}>
        {/* desk top plane (back edge behind the keyboard → front edge low in frame) + front face */}
        <path d={`M ${kx0 - 900} ${deskY - 34} L ${kx1 + 500} ${deskY - 34} L ${kx1 + 560} ${front} L ${kx0 - 900} ${front} Z`} fill={`url(#hr-revdesk-top-${uid})`} stroke="#1E140C" strokeWidth={4} />
        <path d={`M ${kx0 - 900} ${front} H ${kx1 + 560}`} stroke="#8A6A50" strokeWidth={3} opacity={0.5} />
        <rect x={kx0 - 900} y={front} width={kw + 1460} height={600} fill="#2E2018" />
        {/* drawing tablet + pen (frame-left of the keyboard) and its cable */}
        <path d={`M ${kx0 - 330} ${deskY + 6} L ${kx0 - 90} ${deskY + 4} L ${kx0 - 70} ${deskY + 70} L ${kx0 - 360} ${deskY + 74} Z`} fill="#1E2028" stroke="#0E1016" strokeWidth={3} />
        <path d={`M ${kx0 - 300} ${deskY + 20} L ${kx0 - 120} ${deskY + 18} L ${kx0 - 108} ${deskY + 58} L ${kx0 - 320} ${deskY + 62} Z`} fill="#2A2E3A" />
        <line x1={kx0 - 250} y1={deskY + 48} x2={kx0 - 160} y2={deskY + 30} stroke="#3A3E48" strokeWidth={7} strokeLinecap="round" />
        <path d={`M ${kx0 - 340} ${deskY + 40} Q ${kx0 - 520} ${deskY + 60} ${kx0 - 600} ${deskY + 120} T ${kx0 - 900} ${deskY + 110}`} stroke="#14161C" strokeWidth={5} fill="none" />
        {/* mug (frame-right of the keyboard) */}
        <g transform={`translate(${kx1 + 180}, ${deskY + 40})`}>
          <path d="M -34 -60 L -30 6 Q 0 16 30 6 L 34 -60 Z" fill="#3A4258" stroke="#14161C" strokeWidth={3} />
          <path d="M 34 -46 q 22 4 20 22 q -2 14 -22 12" fill="none" stroke="#14161C" strokeWidth={5} />
          <ellipse cx={0} cy={-60} rx={34} ry={7} fill="#1A1E28" stroke="#14161C" strokeWidth={3} />
          <path d="M -30 -54 L -27 2" stroke="#9FB8FF" strokeWidth={3} opacity={0.5} />
        </g>
      </Lit>
      {/* cool pool of monitor light on the desk surface (from frame-left) */}
      <ellipse cx={kx0 - 40} cy={deskY + 40} rx={kw * 0.9 + 260} ry={95} fill={`url(#hr-revdesk-pool-${uid})`} style={{ mixBlendMode: 'screen' }} />
      {/* keyboard under his hands; keycaps catch faint highlights */}
      <rect x={kx0} y={deskY - 16} width={kw} height={24} rx={6} fill="#1A1D26" stroke="#0A0C12" strokeWidth={3} />
      {Array.from({ length: 3 }, (_, row) =>
        Array.from({ length: 16 }, (_, k) => (
          <rect key={`${row}-${k}`} x={kx0 + 8 + k * ((kw - 16) / 16)} y={deskY - 13 + row * 6} width={(kw - 16) / 16 - 3} height={4} rx={1} fill={`url(#hr-revkeys-${uid})`} />
        ))
      )}
    </DepthBlur>
  ) : null;
  // glasses glint on the LIT lens only (frame-left eye, toward the monitor)
  const litEye = dark && rig.eyes.length ? [...rig.eyes].sort((a, b) => a.x - b.x)[0] : null;
  const lensGlint = litEye ? (
    <g data-part="lens-glint" style={{ mixBlendMode: 'screen' }}>
      <path d={`M ${litEye.x - R * 0.22} ${litEye.y - R * 0.02} L ${litEye.x - R * 0.06} ${litEye.y - R * 0.2}`} stroke="#DCE6FF" strokeWidth={R * 0.07} strokeLinecap="round" opacity={0.85} />
      <circle cx={litEye.x - R * 0.02} cy={litEye.y - R * 0.12} r={R * 0.05} fill="#FFFFFF" opacity={0.8} />
    </g>
  ) : null;
  return (
    <g data-part={`huy-${setup}`}>
      {chairBehind}
      {p.backAO && <ObjectOcclusion id={`hr-backao-${setup}-${uid}`} x={p.backAO.x} y={p.backAO.y} w={p.backAO.w} h={p.backAO.h} spread={20} opacity={0.55} />}
      {!lying && <ContactShadow id={`hr-huy-feet-${setup}-${uid}`} x={p.x} y={(p.floorY ?? 0) + 4} rx={110} opacity={0.42} color="#0B0F1C" />}
      {shaded}
      {lensGlint}
      {chair}
      {deskFront}
      {phoneProp}
    </g>
  );
};

/** Camera for a setup: static poses, except deskReverse whose MCU framing is computed from Huy's body. */
const useSetupCamera = (setup: HuyRoomSetup, framing: 'full' | 'half') => {
  const h = useHuyForSetup(setup, 'cam');
  const s = CAMERA_SETUPS[setup];
  if (setup !== 'deskReverse' || !h) return framing === 'full' ? s.full : s.half;
  const rig = castLightRig(h.built);
  const hands = Math.max(rig.sockets.leftPalm.y, rig.sockets.rightPalm.y);
  return mcuFraming({ headTop: castBBox(h.built).y + rig.anatomy.headRadius * 0.15, hands, faceX: rig.anatomy.faceCenter.x }, framing);
};

/** One room instance for a setup / variant (used by the full and half clips and the strip). */
const Room: React.FC<{ setup: HuyRoomSetup; variant: HuyRoomVariant; framing: 'full' | 'half'; uid: string; withHuy: boolean; cam?: { x: number; y: number } }> = ({ setup, variant, framing, uid, withHuy, cam }) => {
  const f = useCurrentFrame();
  const p = CAMERA_SETUPS[setup].huy;
  const body = useLyingBody(setup, uid);
  return (
    <HuyRoom
      variant={variant}
      setup={setup}
      framing={framing}
      cameraBase={cam}
      uid={uid}
      globalFrame={CHORUS_GLOBAL + f}
      huyInBed={withHuy && Boolean(p?.inBed)}
      duvetBody={withHuy ? body : undefined}
      fairyBokehTop={setup === 'bedClose'}
      backgroundDim={setup === 'deskReverse' && VARIANTS[variant].lamp === 0 ? 0.5 : 0}
      chair={CAMERA_SETUPS[setup].chair ?? true}
      defocus={CAMERA_SETUPS[setup].defocus}
      phoneOnStand={setup === 'nightstandECU' ? (f % 150 > 90 ? 'incoming' : 'chat') : null}
      characters={withHuy ? <HuyInRoom setup={setup} uid={uid} variant={variant} /> : null}
      front={withHuy && p?.inBed ? <UpperArmOnDuvet setup={setup} uid={uid} /> : null}
    />
  );
};

const Label: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => (
  <g fontFamily='"Segoe UI", Arial, sans-serif'>
    <rect x={20} y={1010} width={Math.max(460, text.length * 13)} height={sub ? 56 : 38} rx={8} fill="#111418" opacity={0.72} transform={sub ? 'translate(0, -18)' : undefined} />
    <text x={34} y={sub ? 1014 : 1036} fontSize={20} fill="#FFFFFF">
      {text}
    </text>
    {sub && (
      <text x={34} y={1038} fontSize={14} fill="#C8CED6">
        {sub}
      </text>
    )}
  </g>
);

export const FullClip: React.FC<{ setup: HuyRoomSetup; variant?: HuyRoomVariant }> = ({ setup, variant }) => {
  const s = CAMERA_SETUPS[setup];
  const vName = variant ?? s.mainVariant;
  const v = VARIANTS[vName];
  const cam = useSetupCamera(setup, 'full');
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <MoodSaturation id={`hr-full-${setup}-${vName}`} mood={v.mood}>
            <VirtualCamera {...cam}>
              <Room setup={setup} variant={vName} framing="full" uid={`full-${setup}-${vName}`} withHuy cam={cam} />
            </VirtualCamera>
          </MoodSaturation>
          <ColorGrade id={`hr-full-${setup}-${vName}`} mood={v.mood} side="left" />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huyroom-${setup}-full`} />
          <Label text={`${setup} · full · ${vName}`} sub={`${s.label} — shots ${s.shots} · L5: ${s.occluder ? `${s.occluder.shape} (${s.occluder.side})` : 'chair backrest (in scene)'}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

/** Placeholder frame-right half (Mai's side): warm, simple, with its own 3 motions so the counter stays honest. */
const PlaceholderRight: React.FC = () => (
  <LightProvider ambient={{ color: '#F2A07B', level: 0.6 }}>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#4A2A22" />
    <rect x={1100} y={700} width={900} height={500} fill="#5A3428" />
    <Snow id="hr-ph-snow" rect={{ x: 960, y: 0, w: 960, h: 1080 }} counts={[18, 14, 8]} setId="hr-ph" color="#FFF1E0" />
    <LightSource id="hr-ph-lamp" kind="lamp" x={1480} y={640} color="#FFC07A" intensity={0.9} radius={340} flicker="candle" />
    <text x={1440} y={980} fontSize={28} fontFamily='"Segoe UI", Arial' fill="#FFE0C0" opacity={0.6} textAnchor="middle">
      frame-right placeholder (Mai)
    </text>
  </LightProvider>
);

const HalfClip: React.FC<{ setup: HuyRoomSetup }> = ({ setup }) => {
  const f = useCurrentFrame();
  const s = CAMERA_SETUPS[setup];
  const v = VARIANTS[s.mainVariant];
  const halfCam = useSetupCamera(setup, 'half');
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <SplitStage
            id={`hr-half-${setup}`}
            seam={{ gap: 0, glow: 0.6, crack: v.mood === 'crack' ? 0.5 : 0, tilt: 0 }}
            globalFrame={CHORUS_GLOBAL + f}
            left={{ mood: v.mood, camera: halfCam, children: <Room setup={setup} variant={s.mainVariant} framing="half" uid={`half-${setup}`} withHuy cam={halfCam} /> }}
            right={{ mood: v.mood === 'reunion' ? 'reunion' : 'warm', camera: { x: 960, y: 540, zoom: 1 }, children: <PlaceholderRight /> }}
          />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huyroom-${setup}-half`} x={560} />
          <Label text={`${setup} · frame-left half · ${s.mainVariant}`} sub={`motions: ${s.motions}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

const VariantStrip: React.FC = () => {
  const s = CAMERA_SETUPS.wide;
  return (
    <AbsoluteFill style={{ backgroundColor: '#08090C' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          {HUY_ROOM_VARIANTS.map((variant, i) => {
            const v = VARIANTS[variant];
            const x = (i % 3) * 640;
            const y = Math.floor(i / 3) * 540 + 90;
            return (
              <svg key={variant} x={x} y={y} width={640} height={360} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                <MoodSaturation id={`hr-strip-${variant}`} mood={v.mood}>
                  <VirtualCamera {...s.full}>
                    <Room setup="wide" variant={variant} framing="full" uid={`strip-${variant}`} withHuy={false} />
                  </VirtualCamera>
                </MoodSaturation>
                <ColorGrade id={`hr-strip-${variant}`} mood={v.mood} side="left" />
                <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="none" stroke="#2A2E38" strokeWidth={6} />
              </svg>
            );
          })}
          {HUY_ROOM_VARIANTS.map((variant, i) => (
            <text key={variant} x={(i % 3) * 640 + 16} y={Math.floor(i / 3) * 540 + 480} fontSize={22} fontFamily='"Segoe UI", Arial' fill="#E8ECF2">
              {variant} — {VARIANTS[variant].label}
            </text>
          ))}
          <text x={16} y={50} fontSize={26} fontFamily='"Segoe UI", Arial' fill="#FFFFFF">
            HuyRoom · wide · all variants
          </text>
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

export const SetHuyRoom: React.FC = () => (
  <AbsoluteFill>
    {HUY_ROOM_SETUPS.flatMap((setup, i) => [
      <Sequence key={`${setup}-full`} from={i * 2 * HUY_ROOM_CLIP} durationInFrames={HUY_ROOM_CLIP} name={`${setup} · full`}>
        <FullClip setup={setup} />
      </Sequence>,
      <Sequence key={`${setup}-half`} from={(i * 2 + 1) * HUY_ROOM_CLIP} durationInFrames={HUY_ROOM_CLIP} name={`${setup} · half`}>
        <HalfClip setup={setup} />
      </Sequence>,
    ])}
    {EXTRAS.map((e, i) => (
      <Sequence key={`${e.setup}-${e.variant}`} from={(HUY_ROOM_SETUPS.length * 2 + i) * HUY_ROOM_CLIP} durationInFrames={HUY_ROOM_CLIP} name={`${e.setup} · ${e.variant}`}>
        <FullClip setup={e.setup} variant={e.variant} />
      </Sequence>
    ))}
    <Sequence from={(HUY_ROOM_SETUPS.length * 2 + EXTRAS.length) * HUY_ROOM_CLIP} durationInFrames={HUY_ROOM_CLIP} name="wide · all variants">
      <VariantStrip />
    </Sequence>
  </AbsoluteFill>
);
