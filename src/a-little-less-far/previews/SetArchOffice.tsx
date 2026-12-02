/**
 * ALLF-Set-ArchOffice (studio only).
 * - Wide strip (2 × 2): officeWide in rainyMorning / lunchBright / crack, and stairsWide in stairsCold;
 * - All 7 setups (officeDoor, maiDesk, glassECU, officeWide, stairsWide, stairsMid, binECU) in their main
 *   variant: full width and as Mai's frame-right split half (placeholder frame-left half for Huy + Seam),
 *   with Mai placed and idle life running.
 * Dead-frame overlay visible here only.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { castArmChains, castBBox, castLightRig } from '../cast/CastMember';
import { switchEmotion } from '../cast/acting';
import { buildMai, Mai, type MaiProps } from '../cast/Mai';
import { reach } from '../cast/interaction';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Rain } from '../craft/atmos';
import { ColorGrade, MoodSaturation } from '../craft/grade';
import { LifeOverlay, LifeProvider, useLifeMotion } from '../craft/life/LifeContext';
import { CharacterShade, ContactShadow, LightProvider, LightSource, screenGlowIntensity, screenLights, type LocalLight } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import {
  ARCH_OFFICE_SETUPS,
  ARCH_OFFICE_SETUPS_MAP,
  ArchOffice,
  MAI_DESK_TOP,
  MAI_PHONE,
  MAI_OFFICE_SCALE,
  MAI_STAIRS_SCALE,
  archOfficeLook,
  type ArchOfficeSetup,
  type ArchOfficeVariant,
} from '../sets/archOffice';

export const ARCH_OFFICE_CLIP = 180;
export const ARCH_OFFICE_PREVIEW_LEN = ARCH_OFFICE_CLIP + ARCH_OFFICE_SETUPS.length * 2 * ARCH_OFFICE_CLIP;

/** Pretend clips sit in chorus 1 (beat reactions). Matches HuyKitchen preview beat clock. */
const CHORUS_GLOBAL = 1513;
/** Strong bar downbeat inside the 180-frame preview clip — synced with HuyKitchen TABLE_EAT_LAUGH_AT (72). */
export const ARCH_OFFICE_LAUGH_AT = 72;

type Pt = { x: number; y: number };

const useOfficeMai = (setup: ArchOfficeSetup, variant: ArchOfficeVariant, uid: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = ARCH_OFFICE_SETUPS_MAP[setup].mai;
  if (!p) return null;

  const isLunchLaugh = variant === 'lunchBright' && p.action === 'deskSit';
  const laugh = isLunchLaugh
    ? f < ARCH_OFFICE_LAUGH_AT + 12
      ? switchEmotion(f, ARCH_OFFICE_LAUGH_AT, 'soft_smile', 'laugh', 'blink')
      : switchEmotion(f, ARCH_OFFICE_LAUGH_AT + 24, 'laugh', 'soft_smile', 'blink')
    : null;
  const laughChuckle =
    isLunchLaugh && f >= ARCH_OFFICE_LAUGH_AT && f <= ARCH_OFFICE_LAUGH_AT + 24
      ? Math.sin(((f - ARCH_OFFICE_LAUGH_AT) / 24) * Math.PI)
      : 0;

  const scale = variant === 'stairsCold' ? MAI_STAIRS_SCALE : MAI_OFFICE_SCALE;
  const perfOverride = {
    ...(p.lean !== undefined ? { bodyLean: p.lean } : {}),
    ...(p.headTilt !== undefined ? { headTilt: p.headTilt } : {}),
    ...(laugh?.blinkOverride !== undefined ? { blinkOverride: laugh.blinkOverride } : {}),
    ...(laughChuckle > 0 ? { squashY: 1 - 0.022 * Math.abs(Math.sin((f - ARCH_OFFICE_LAUGH_AT) * 0.65)) * laughChuckle } : {}),
  };

  const base: MaiProps = {
    id: `ao-${setup}-${uid}`,
    view: p.view,
    pose: p.pose,
    outfit: p.outfit,
    emotion: laugh ? laugh.emotion : p.emotion,
    x: p.x,
    ...(p.y !== undefined ? { y: p.y } : { floorY: p.floorY }),
    scale,
    gaze: p.gaze,
    clockFrame: CHORUS_GLOBAL + f,
    ...(p.phone === 'both' ? { handNodes: { both: <Phone screen="chat" width={20} frame={f} /> } } : {}),
    ...(Object.keys(perfOverride).length ? { performance: perfOverride } : {}),
  };

  const built0 = buildMai(base, f, fps);
  let patch = {};
  if (p.action === 'deskSit' && setup === 'maiDesk') {
    // relaxed frame-left forearm resting on desk beside the phone while chin rests on frame-right hand
    patch = { ...reach(built0, 'frameLeft', { x: p.x - 95, y: MAI_DESK_TOP.back + 14 }, 0.35) };
  }
  const props: MaiProps = { ...base, performance: { ...(base.performance ?? {}), ...patch } };
  const built = Object.keys(patch).length ? buildMai(props, f, fps) : built0;
  return { p, props, built, scale };
};

const OfficeMai: React.FC<{ setup: ArchOfficeSetup; variant: ArchOfficeVariant; uid: string }> = ({ setup, variant, uid }) => {
  const f = useCurrentFrame();
  const m = useOfficeMai(setup, variant, uid);
  useLifeMotion(`ao-phone-pulse-${uid}`, 0, undefined, Boolean(m?.p.phone === 'both'));
  if (!m) return null;
  const { p, props, built } = m;
  const rig = castLightRig(built);
  const bbox = castBBox(built);
  const R = rig.anatomy.headRadius;
  const face = rig.anatomy.faceCenter;
  const glow = screenGlowIntensity('chat', f);
  let local: LocalLight[] = [];
  if (p.phone === 'both') {
    const palms = { x: (rig.sockets.leftPalm.x + rig.sockets.rightPalm.x) / 2, y: (rig.sockets.leftPalm.y + rig.sockets.rightPalm.y) / 2 };
    local = screenLights({ phone: palms, face, bodyHeight: bbox.h, headRadius: R, intensity: glow });
  } else if (p.phone === 'desk') {
    local = screenLights({ phone: MAI_PHONE, face, bodyHeight: bbox.h, headRadius: R, intensity: glow * 0.7 });
  }
  const floorContact = p.y !== undefined ? p.y + 115 : (p.floorY ?? 0) + 4;
  return (
    <g data-part={`mai-${setup}`}>
      <ContactShadow id={`ao-feet-${setup}-${uid}`} x={p.x} y={floorContact} rx={95} opacity={0.4} color="#0E121A" />
      <CharacterShade appearanceId={built.appearance.id} bbox={bbox} anatomy={rig.anatomy} eyes={rig.eyes} depth={0.38} rim local={local}>
        <Mai {...props} />
      </CharacterShade>
    </g>
  );
};

/** maiDesk / officeWide: Mai's forearms drawn over the desk top (behind monitors/items). */
const OfficeMaiOverDesk: React.FC<{ setup: ArchOfficeSetup; variant: ArchOfficeVariant; uid: string }> = ({ setup, variant, uid }) => {
  const m = useOfficeMai(setup, variant, uid);
  if (!m || m.p.action !== 'deskSit') return null;
  const { props, built, scale } = m;
  const arms = castArmChains(built);
  const rig = castLightRig(built);
  const mid = `ao-forearms-${setup}-${uid}`;
  const chain = (c: { elbow: Pt; wrist: Pt }, palm: Pt) => `M ${c.elbow.x} ${c.elbow.y} L ${c.wrist.x} ${c.wrist.y} L ${palm.x} ${palm.y}`;
  return (
    <g data-part="mai-forearms-over-desk">
      <defs>
        <mask id={mid} maskUnits="userSpaceOnUse" x={built.transform.x - 600} y={built.transform.y - 600} width={1200} height={1200}>
          <path d={chain(arms.frameLeft, rig.sockets.rightPalm)} stroke="#FFFFFF" strokeWidth={28 * scale} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={chain(arms.frameRight, rig.sockets.leftPalm)} stroke="#FFFFFF" strokeWidth={28 * scale} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </mask>
      </defs>
      <g mask={`url(#${mid})`}>
        <CharacterShade appearanceId={`${built.appearance.id}-arms`} bbox={castBBox(built)} anatomy={rig.anatomy} depth={0.38}>
          <Mai {...props} id={`${props.id}-arms`} />
        </CharacterShade>
      </g>
    </g>
  );
};

const Office: React.FC<{ setup: ArchOfficeSetup; variant: ArchOfficeVariant; framing: 'full' | 'half'; uid: string; withMai: boolean }> = ({
  setup,
  variant,
  framing,
  uid,
  withMai,
}) => {
  const f = useCurrentFrame();
  const p = ARCH_OFFICE_SETUPS_MAP[setup].mai;
  const doorOpen = setup === 'officeDoor' ? 0.55 : 0;
  return (
    <ArchOffice
      variant={variant}
      setup={setup}
      framing={framing}
      uid={uid}
      globalFrame={CHORUS_GLOBAL + f}
      doorOpen={doorOpen}
      phoneOnDesk={withMai && p?.phone === 'desk' ? 'chat' : null}
      characters={withMai ? <OfficeMai setup={setup} variant={variant} uid={uid} /> : null}
      front={withMai && p?.action === 'deskSit' ? <OfficeMaiOverDesk setup={setup} variant={variant} uid={uid} /> : null}
    />
  );
};

const Label: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => (
  <g fontFamily='"Segoe UI", Arial, sans-serif'>
    <rect x={20} y={992} width={Math.max(540, text.length * 13)} height={56} rx={8} fill="#111418" opacity={0.72} />
    <text x={34} y={1014} fontSize={20} fill="#FFFFFF">
      {text}
    </text>
    {sub && (
      <text x={34} y={1038} fontSize={14} fill="#C8CED6">
        {sub}
      </text>
    )}
  </g>
);

const FullClip: React.FC<{ setup: ArchOfficeSetup; variant?: ArchOfficeVariant }> = ({ setup, variant }) => {
  const s = ARCH_OFFICE_SETUPS_MAP[setup];
  const vName = variant ?? s.mainVariant;
  const L = archOfficeLook(vName);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <MoodSaturation id={`ao-full-${setup}-${vName}`} mood={L.mood}>
            <VirtualCamera {...s.full}>
              <Office setup={setup} variant={vName} framing="full" uid={`full-${setup}-${vName}`} withMai />
            </VirtualCamera>
          </MoodSaturation>
          <ColorGrade id={`ao-full-${setup}-${vName}`} mood={L.mood} side="right" />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`archoffice-${setup}-full`} />
          <Label text={`${setup} · full · ${vName}`} sub={`${s.label} — shots ${s.shots}${s.occluder ? ` · L4: ${s.occluder.shape}` : ''}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

/** Placeholder frame-left half (Huy's side in cool tones) with its own motions. */
const PlaceholderLeft: React.FC = () => (
  <LightProvider ambient={{ color: '#4A6898', level: 0.45 }}>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#1A243C" />
    <Rain id="ao-ph-rain" rect={{ x: 0, y: 0, w: 960, h: 1080 }} counts={[16, 14, 8]} color="#9BB8DE" />
    <LightSource id="ao-ph-lamp" kind="lamp" x={440} y={640} color="#8CB4E8" intensity={0.85} radius={340} flicker="screen" />
    <text x={480} y={980} fontSize={28} fontFamily='"Segoe UI", Arial' fill="#B8D0F0" opacity={0.65} textAnchor="middle">
      frame-left placeholder (Huy)
    </text>
  </LightProvider>
);

const HalfClip: React.FC<{ setup: ArchOfficeSetup }> = ({ setup }) => {
  const f = useCurrentFrame();
  const s = ARCH_OFFICE_SETUPS_MAP[setup];
  const L = archOfficeLook(s.mainVariant);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <SplitStage
            id={`ao-half-${setup}`}
            seam={{ gap: 0, glow: 0.6, crack: 0, tilt: 0 }}
            globalFrame={CHORUS_GLOBAL + f}
            left={{ mood: L.mood === 'bottom' ? 'bottom' : 'warm', camera: { x: 960, y: 540, zoom: 1 }, children: <PlaceholderLeft /> }}
            right={{ mood: L.mood, camera: s.half, children: <Office setup={setup} variant={s.mainVariant} framing="half" uid={`half-${setup}`} withMai /> }}
          />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`archoffice-${setup}-half`} x={1020} />
          <Label text={`${setup} · frame-right half · ${s.mainVariant}`} sub={`motions: ${s.motions}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

const STRIP_ITEMS: ReadonlyArray<{ setup: ArchOfficeSetup; variant: ArchOfficeVariant }> = [
  { setup: 'officeWide', variant: 'rainyMorning' },
  { setup: 'officeWide', variant: 'lunchBright' },
  { setup: 'officeWide', variant: 'crack' },
  { setup: 'stairsWide', variant: 'stairsCold' },
];

const VariantStrip: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#08090C' }}>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <LifeProvider>
        {STRIP_ITEMS.map(({ setup, variant }, i) => {
          const s = ARCH_OFFICE_SETUPS_MAP[setup];
          const L = archOfficeLook(variant);
          const x = (i % 2) * 960;
          const y = Math.floor(i / 2) * 520 + 30;
          return (
            <g key={`${setup}-${variant}`}>
              <svg x={x} y={y} width={960} height={540} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                <MoodSaturation id={`ao-strip-${variant}`} mood={L.mood}>
                  <VirtualCamera {...s.full}>
                    <Office setup={setup} variant={variant} framing="full" uid={`strip-${variant}`} withMai />
                  </VirtualCamera>
                </MoodSaturation>
                <ColorGrade id={`ao-strip-${variant}`} mood={L.mood} side="right" />
              </svg>
              <text x={x + 16} y={y + 30} fontSize={20} fontFamily='"Segoe UI", Arial' fill="#FFFFFF">
                {setup} · {variant} — {L.label}
              </text>
            </g>
          );
        })}
      </LifeProvider>
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);

export const SetArchOffice: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={ARCH_OFFICE_CLIP} name="wide · all 4 variants">
      <VariantStrip />
    </Sequence>
    {ARCH_OFFICE_SETUPS.flatMap((setup, i) => [
      <Sequence key={`${setup}-full`} from={(1 + i * 2) * ARCH_OFFICE_CLIP} durationInFrames={ARCH_OFFICE_CLIP} name={`${setup} · full`}>
        <FullClip setup={setup} />
      </Sequence>,
      <Sequence key={`${setup}-half`} from={(2 + i * 2) * ARCH_OFFICE_CLIP} durationInFrames={ARCH_OFFICE_CLIP} name={`${setup} · half`}>
        <HalfClip setup={setup} />
      </Sequence>,
    ])}
  </AbsoluteFill>
);
