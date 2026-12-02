/**
 * ALLF-Set-HuyRoom (studio only). For every camera setup: a 6-second clip in its main variant, once at FULL
 * width and once as Huy's FRAME-LEFT split half (placeholder frame-right half + the Seam), with Huy (idle life
 * on) placed where the shots need him. Then one strip: the 'wide' setup in all 6 variants (3 × 2 grid).
 * Dead-frame overlay visible here only.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { castBBox, castLightRig } from '../cast/CastMember';
import { HUY_LOOKS } from '../cast/looks';
import { lyingOnSide, lyingUpperArmLocal } from '../cast/poses';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Snow } from '../craft/atmos';
import { ColorGrade, MoodSaturation } from '../craft/grade';
import { LifeOverlay, LifeProvider } from '../craft/life/LifeContext';
import { CharacterShade, ContactShadow, LightProvider, LightSource, ObjectOcclusion, screenGlowIntensity, screenLights, useLights, type LightInfo, type LocalLight } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import type { Rect } from '../core/cameraContext';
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

/** Huy placed for a setup: CharacterShade (form, face priority, catchlights, rim), contact shadow, phone light. */
const useHuyForSetup = (setup: HuyRoomSetup, uid: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = CAMERA_SETUPS[setup].huy;
  if (!p) return null;
  const props: HuyProps = {
    id: `hr-${setup}-${uid}`,
    view: p.view,
    ...(p.turn !== undefined ? { turn: p.turn } : {}),
    ...(p.custom === 'lyingSide' ? { poseConfig: lyingOnSide(HUY_LOOKS.home.proportions) } : { pose: p.pose }),
    emotion: 'longing_gaze',
    x: p.x,
    ...(p.floorY !== undefined ? { floorY: p.floorY } : { y: p.y }),
    rotation: p.rotation,
    scale: HUY_ROOM_SCALE,
    gaze: p.gaze,
    clockFrame: CHORUS_GLOBAL + f,
    life: p.rotation ? { intensity: 0.6 } : undefined,
    ...(p.phone === 'hand' ? { handNodes: { frameRight: <Phone screen="chat" width={20} frame={f} /> } } : {}),
  };
  return { p, props, built: buildHuy(props, f, fps) };
};

/** World mask around the upper arm of a lying Huy (so it can be drawn again ON TOP of the duvet). */
const UpperArmOnDuvet: React.FC<{ setup: HuyRoomSetup; uid: string }> = ({ setup, uid }) => {
  const h = useHuyForSetup(setup, uid);
  if (!h || h.p.custom !== 'lyingSide') return null;
  const { built } = h;
  const s = HUY_ROOM_SCALE;
  const px = built.transform.x;
  const py = built.transform.y;
  // rotation −90°: local (lx, ly) → world (px + ly·s, py − lx·s)
  const w = (q: { x: number; y: number }) => ({ x: px + q.y * s, y: py - q.x * s });
  const arm = lyingUpperArmLocal(HUY_LOOKS.home.proportions);
  const rig = castLightRig(built);
  const pts = [w(arm.shoulder), w(arm.elbow), rig.sockets.leftWrist, rig.sockets.leftPalm];
  const mid = `hr-arm-mask-${setup}-${uid}`;
  return (
    <g data-part="upper-arm-on-duvet">
      <defs>
        <mask id={mid} maskUnits="userSpaceOnUse" x={px - 600} y={py - 400} width={1200} height={800}>
          <path d={pts.map((q, i) => `${i ? 'L' : 'M'} ${q.x} ${q.y}`).join(' ')} stroke="#FFFFFF" strokeWidth={34 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {phoneMaskCircle(h.p.phone, rig.sockets.leftPalm, s)}
        </mask>
      </defs>
      <g mask={`url(#${mid})`}>
        <HuyInRoom setup={setup} uid={uid} pass="arm" />
      </g>
    </g>
  );
};

/** Keep the phone in the hand visible over the duvet too. */
const phoneMaskCircle = (phone: unknown, palm: { x: number; y: number }, s: number) => (phone === 'hand' ? <circle cx={palm.x} cy={palm.y} r={30 * s} fill="#FFFFFF" /> : null);

const HuyInRoom: React.FC<{ setup: HuyRoomSetup; uid: string; pass?: 'main' | 'arm' }> = ({ setup, uid, pass = 'main' }) => {
  const f = useCurrentFrame();
  const lights = useLights();
  const h = useHuyForSetup(setup, uid);
  if (!h) return null;
  const { p, props, built } = h;
  const phoneLevel = screenGlowIntensity('chat', f);
  const rig = castLightRig(built);
  const upright = castBBox(built);
  const bbox = p.rotation ? rotateBBox(upright, built.transform.x, built.transform.y, p.rotation) : upright;
  const R = rig.anatomy.headRadius;
  const face = rig.anatomy.faceCenter;
  let local: LocalLight[] = [];
  let phoneProp: React.ReactNode = null;
  if (p.phone === 'hand') {
    local = screenLights({ phone: rig.sockets.leftPalm, face, bodyHeight: upright.h, headRadius: R, intensity: phoneLevel });
  } else if (p.phone === 'besideFace') {
    // on the pillow beside his face (frame-left of it, lower), screen turned toward him — never over the face
    const ph = { x: face.x - R * 1.7, y: face.y + R * 0.75 };
    local = screenLights({ phone: { x: ph.x + 10, y: ph.y }, face, bodyHeight: upright.h, headRadius: R, intensity: phoneLevel });
    phoneProp = (
      <g transform={`translate(${ph.x}, ${ph.y}) rotate(-14) scale(0.6, 1)`} data-part="phone-beside-face">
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
  if (p.warmFromFrameRight) local = [...local, { x: face.x + R * 1.3, y: face.y - R * 0.1, color: '#FFC877', intensity: 0.42, radius: R * 2.3 }];
  const lying = Boolean(p.rotation);
  const shaded = (
    <CharacterShade appearanceId={`${built.appearance.id}${pass === 'arm' ? '-arm' : ''}`} bbox={bbox} anatomy={rig.anatomy} eyes={pass === 'main' ? rig.eyes : []} depth={0.4} rim={lying ? { intensity: 0.5 } : true} local={local} {...(keyLight ? { keyLight } : {})}>
      <Huy {...props} id={pass === 'arm' ? `${props.id}-arm` : props.id} />
    </CharacterShade>
  );
  if (pass === 'arm') return shaded;
  return (
    <g data-part={`huy-${setup}`}>
      {p.backAO && <ObjectOcclusion id={`hr-backao-${setup}-${uid}`} x={p.backAO.x} y={p.backAO.y} w={p.backAO.w} h={p.backAO.h} spread={20} opacity={0.55} />}
      {!lying && <ContactShadow id={`hr-huy-feet-${setup}-${uid}`} x={p.x} y={(p.floorY ?? 0) + 4} rx={110} opacity={0.42} color="#0B0F1C" />}
      {shaded}
      {phoneProp}
    </g>
  );
};

/** One room instance for a setup / variant (used by the full and half clips and the strip). */
const Room: React.FC<{ setup: HuyRoomSetup; variant: HuyRoomVariant; framing: 'full' | 'half'; uid: string; withHuy: boolean }> = ({ setup, variant, framing, uid, withHuy }) => {
  const f = useCurrentFrame();
  const p = CAMERA_SETUPS[setup].huy;
  return (
    <HuyRoom
      variant={variant}
      setup={setup}
      framing={framing}
      uid={uid}
      globalFrame={CHORUS_GLOBAL + f}
      huyInBed={withHuy && Boolean(p?.inBed)}
      chair={CAMERA_SETUPS[setup].chair ?? true}
      defocus={CAMERA_SETUPS[setup].defocus}
      phoneOnStand={setup === 'nightstandECU' ? (f % 150 > 90 ? 'incoming' : 'chat') : null}
      characters={withHuy ? <HuyInRoom setup={setup} uid={uid} /> : null}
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

const FullClip: React.FC<{ setup: HuyRoomSetup; variant?: HuyRoomVariant }> = ({ setup, variant }) => {
  const s = CAMERA_SETUPS[setup];
  const vName = variant ?? s.mainVariant;
  const v = VARIANTS[vName];
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <MoodSaturation id={`hr-full-${setup}-${vName}`} mood={v.mood}>
            <VirtualCamera {...s.full}>
              <Room setup={setup} variant={vName} framing="full" uid={`full-${setup}-${vName}`} withHuy />
            </VirtualCamera>
          </MoodSaturation>
          <ColorGrade id={`hr-full-${setup}-${vName}`} mood={v.mood} side="left" />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huyroom-${setup}-full`} />
          <Label text={`${setup} · full · ${vName}`} sub={`${s.label} — shots ${s.shots} · L5: ${s.occluder.shape} (${s.occluder.side})`} />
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
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <SplitStage
            id={`hr-half-${setup}`}
            seam={{ gap: 0, glow: 0.6, crack: v.mood === 'crack' ? 0.5 : 0, tilt: 0 }}
            globalFrame={CHORUS_GLOBAL + f}
            left={{ mood: v.mood, camera: s.half, children: <Room setup={setup} variant={s.mainVariant} framing="half" uid={`half-${setup}`} withHuy /> }}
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
