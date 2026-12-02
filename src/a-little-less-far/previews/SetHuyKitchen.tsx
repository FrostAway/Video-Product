/**
 * ALLF-Set-HuyKitchen (studio only).
 *  - 'wide' in all 4 variants (strip, 2 × 2);
 *  - stove / eveningWarm, calendarECU / eveningWarm, tableEat / nightBright, floorCorner / bottom — full width
 *    and as Huy's frame-left split half (placeholder frame-right half + Seam), Huy placed and DOING the action;
 *  - calendarECU / dayCycle running 8 beats (one new red X drawn per beat).
 * Dead-frame overlay visible here only.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { castArmChains, castBBox, castLightRig } from '../cast/CastMember';
import { switchEmotion } from '../cast/acting';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { reach } from '../cast/interaction';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Snow } from '../craft/atmos';
import { ColorGrade, MoodSaturation } from '../craft/grade';
import { LifeOverlay, LifeProvider, useLifeMotion } from '../craft/life/LifeContext';
import { CharacterShade, ContactShadow, LightProvider, LightSource, ObjectOcclusion, screenGlowIntensity, screenLights, type LocalLight } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import { FRAMES_PER_BEAT } from '../timeline/beat';
import { BOWL, HUY_KITCHEN_SCALE, HUY_KITCHEN_VARIANTS, HuyKitchen, KETTLE_PHONE, KITCHEN_SETUPS, POT_TOP, TABLE_PHONE, TABLE_TOP, kitchenLook, type HuyKitchenSetup, type HuyKitchenVariant } from '../sets/huyKitchen';
import { COUNTER } from '../sets/huyKitchen/geometry';

export const HUY_KITCHEN_CLIP = 180;
const DAY_CYCLE_BEATS = 8;
const DAY_CYCLE_LEN = Math.ceil(DAY_CYCLE_BEATS * FRAMES_PER_BEAT);
/** Setups previewed with Huy (full + frame-left half). */
const SHOWN: readonly HuyKitchenSetup[] = ['stove', 'calendarECU', 'tableEat', 'floorCorner'];
export const HUY_KITCHEN_PREVIEW_LEN = HUY_KITCHEN_CLIP + SHOWN.length * 2 * HUY_KITCHEN_CLIP + DAY_CYCLE_LEN;

/** Pretend the clips sit in chorus 1 (beat reactions). */
const CHORUS_GLOBAL = 1513;
/** Strong bar downbeat inside the 180-frame preview clip (CHORUS_GLOBAL + 72 = beat 88, bar start). */
export const TABLE_EAT_LAUGH_AT = 72;
const STIR_PERIOD = 40;

type Pt = { x: number; y: number };

/** Everything about Huy in a setup this frame: props (with the action's arm IK), the built rig, chopsticks. */
const useKitchenHuy = (setup: HuyKitchenSetup, uid: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = KITCHEN_SETUPS[setup].huy;
  if (!p) return null;
  const laugh =
    p.action === 'tableSit'
      ? f < TABLE_EAT_LAUGH_AT + 12
        ? switchEmotion(f, TABLE_EAT_LAUGH_AT, 'soft_smile', 'laugh', 'blink')
        : switchEmotion(f, TABLE_EAT_LAUGH_AT + 24, 'laugh', 'soft_smile', 'blink')
      : null;
  const laughChuckle =
    p.action === 'tableSit' && f >= TABLE_EAT_LAUGH_AT && f <= TABLE_EAT_LAUGH_AT + 24
      ? Math.sin(((f - TABLE_EAT_LAUGH_AT) / 24) * Math.PI)
      : 0;
  const perfOverride = {
    ...(p.lean !== undefined ? { bodyLean: p.lean } : {}),
    ...(p.headTilt !== undefined ? { headTilt: p.headTilt } : {}),
    ...(p.faceDownHead !== undefined ? { faceDownHead: p.faceDownHead } : {}),
    ...(laugh?.blinkOverride !== undefined ? { blinkOverride: laugh.blinkOverride } : {}),
    ...(laughChuckle > 0 ? { blushIntensity: 0.15 + 0.18 * laughChuckle, squashY: 1 - 0.025 * Math.abs(Math.sin((f - TABLE_EAT_LAUGH_AT) * 0.65)) * laughChuckle } : {}),
  };
  const base: HuyProps = {
    id: `hk-${setup}-${uid}`,
    view: p.view,
    pose: p.pose,
    emotion: setup === 'floorCorner' ? 'sad' : laugh ? laugh.emotion : 'neutral',
    x: p.x,
    ...(p.y !== undefined ? { y: p.y } : { floorY: p.floorY }),
    scale: HUY_KITCHEN_SCALE,
    gaze: p.gaze,
    clockFrame: CHORUS_GLOBAL + f,
    ...(p.phone === 'both' ? { handNodes: { both: <Phone screen="chat" width={22} frame={f} /> } } : {}),
    ...(Object.keys(perfOverride).length ? { performance: perfOverride } : {}),
  };
  const built0 = buildHuy(base, f, fps);
  let patch = {};
  let tips: { from: Pt; to: Pt } | null = null;
  if (p.action === 'stir') {
    // hand holding chopsticks ABOVE the pot, tips inside; other hand rests on the counter edge
    const a = (f / STIR_PERIOD) * Math.PI * 2;
    const tip = { x: POT_TOP.x - 8 + Math.cos(a) * 16, y: POT_TOP.y + 10 + Math.sin(a) * 4 };
    const hand = { x: tip.x - 28, y: tip.y - 52 };
    patch = { ...reach(built0, 'frameRight', hand, 0.45), ...reach(built0, 'frameLeft', { x: p.x + 35, y: COUNTER.topY + 6 }, 0.4) };
    tips = { from: hand, to: tip };
  } else if (p.action === 'tableSit') {
    // both forearms rest on the table, hands relaxed near the bowl
    patch = {
      ...reach(built0, 'frameLeft', { x: BOWL.x - 76, y: TABLE_TOP.back + 12 }, 0.38),
      ...reach(built0, 'frameRight', { x: BOWL.x + 76, y: TABLE_TOP.back + 14 }, 0.38),
    };
  }
  const props: HuyProps = { ...base, performance: { ...(base.performance ?? {}), ...patch } };
  const built = Object.keys(patch).length ? buildHuy(props, f, fps) : built0;
  return { p, props, built, tips };
};

const Chopsticks: React.FC<{ tips: { from: Pt; to: Pt } }> = ({ tips }) => {
  const { from, to } = tips;
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const nx = (to.x - from.x) / len;
  const ny = (to.y - from.y) / len;
  const a = { x: from.x - nx * 30, y: from.y - ny * 30 };
  return (
    <g data-part="chopsticks" strokeLinecap="round">
      <line x1={a.x} y1={a.y} x2={to.x} y2={to.y} stroke="#C8A070" strokeWidth={4} />
      <line x1={a.x + 4} y1={a.y - 2} x2={to.x + 3} y2={to.y + 2} stroke="#B89060" strokeWidth={4} />
    </g>
  );
};

const KitchenHuy: React.FC<{ setup: HuyKitchenSetup; uid: string }> = ({ setup, uid }) => {
  const f = useCurrentFrame();
  const h = useKitchenHuy(setup, uid);
  useLifeMotion(`hk-phone-pulse-${uid}`, 0, undefined, Boolean(h?.p.phone === 'both'));
  if (!h) return null;
  const { p, props, built, tips } = h;
  const rig = castLightRig(built);
  const bbox = castBBox(built);
  const R = rig.anatomy.headRadius;
  const face = rig.anatomy.faceCenter;
  const glow = screenGlowIntensity('chat', f);
  let local: LocalLight[] = [];
  if (p.phone === 'both') {
    const palms = { x: (rig.sockets.leftPalm.x + rig.sockets.rightPalm.x) / 2, y: (rig.sockets.leftPalm.y + rig.sockets.rightPalm.y) / 2 };
    local = screenLights({ phone: palms, face, bodyHeight: bbox.h, headRadius: R, intensity: glow });
  }
  if (p.phone === 'kettle' || p.phone === 'table') {
    const ph = p.phone === 'kettle' ? KETTLE_PHONE : TABLE_PHONE;
    local = screenLights({ phone: ph, face, bodyHeight: bbox.h, headRadius: R, intensity: glow });
    const dir = Math.sign(ph.x - face.x) || 1;
    local = [...local, { x: face.x + dir * R * 0.9, y: face.y + R * 0.5, color: '#CFE0FF', intensity: 0.3 * glow, radius: R * 1.8 }];
  }
  const floorContact = p.y !== undefined ? p.y + 6 : (p.floorY ?? 0) + 4;
  return (
    <g data-part={`huy-${setup}`}>
      {p.backAO && <ObjectOcclusion id={`hk-backao-${setup}-${uid}`} x={p.backAO.x} y={p.backAO.y} w={p.backAO.w} h={p.backAO.h} spread={20} opacity={0.5} />}
      <ContactShadow id={`hk-feet-${setup}-${uid}`} x={p.x} y={floorContact} rx={p.y !== undefined ? 150 : 110} opacity={0.45} color="#0B0F1C" />
      <CharacterShade appearanceId={built.appearance.id} bbox={bbox} anatomy={rig.anatomy} eyes={rig.eyes} depth={0.4} rim local={local}>
        <Huy {...props} />
      </CharacterShade>
      {p.action === 'stir' && tips && <Chopsticks tips={tips} />}
    </g>
  );
};

/** tableEat: his forearms + hands drawn again ON TOP of the table (below the bowl/cup/phone). */
const KitchenHuyOverTable: React.FC<{ setup: HuyKitchenSetup; uid: string }> = ({ setup, uid }) => {
  const h = useKitchenHuy(setup, uid);
  if (!h || h.p.action !== 'tableSit') return null;
  const { props, built } = h;
  const arms = castArmChains(built);
  const rig = castLightRig(built);
  const s = HUY_KITCHEN_SCALE;
  const mid = `hk-forearms-${setup}-${uid}`;
  const chain = (c: { elbow: Pt; wrist: Pt }, palm: Pt) => `M ${c.elbow.x} ${c.elbow.y} L ${c.wrist.x} ${c.wrist.y} L ${palm.x} ${palm.y}`;
  return (
    <g data-part="forearms-over-table">
      <defs>
        <mask id={mid} maskUnits="userSpaceOnUse" x={built.transform.x - 600} y={built.transform.y - 600} width={1200} height={1200}>
          <path d={chain(arms.frameLeft, rig.sockets.rightPalm)} stroke="#FFFFFF" strokeWidth={30 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={chain(arms.frameRight, rig.sockets.leftPalm)} stroke="#FFFFFF" strokeWidth={30 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </mask>
      </defs>
      <g mask={`url(#${mid})`}>
        <CharacterShade appearanceId={`${built.appearance.id}-arms`} bbox={castBBox(built)} anatomy={rig.anatomy} depth={0.4}>
          <Huy {...props} id={`${props.id}-arms`} />
        </CharacterShade>
      </g>
    </g>
  );
};

const Kitchen: React.FC<{ setup: HuyKitchenSetup; variant: HuyKitchenVariant; framing: 'full' | 'half'; uid: string; withHuy: boolean; dayIndex?: number; markProgress?: number }> = ({ setup, variant, framing, uid, withHuy, dayIndex = 0, markProgress = 1 }) => {
  const f = useCurrentFrame();
  const p = KITCHEN_SETUPS[setup].huy;
  return (
    <HuyKitchen
      variant={variant}
      dayIndex={dayIndex}
      markProgress={markProgress}
      setup={setup}
      framing={framing}
      uid={uid}
      globalFrame={CHORUS_GLOBAL + f}
      phoneAtKettle={withHuy && p?.phone === 'kettle' ? 'chat' : null}
      phoneOnTable={withHuy && p?.phone === 'table' ? 'chat' : null}
      characters={withHuy ? <KitchenHuy setup={setup} uid={uid} /> : null}
      front={withHuy && p?.action === 'tableSit' ? <KitchenHuyOverTable setup={setup} uid={uid} /> : null}
    />
  );
};

const Label: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => (
  <g fontFamily='"Segoe UI", Arial, sans-serif'>
    <rect x={20} y={992} width={Math.max(520, text.length * 13)} height={56} rx={8} fill="#111418" opacity={0.72} />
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

const FullClip: React.FC<{ setup: HuyKitchenSetup; variant?: HuyKitchenVariant; dayDriven?: boolean }> = ({ setup, variant, dayDriven = false }) => {
  const f = useCurrentFrame();
  const s = KITCHEN_SETUPS[setup];
  const vName = variant ?? s.mainVariant;
  const dayIndex = dayDriven ? Math.floor(f / FRAMES_PER_BEAT) : 0;
  // the newest red X draws in over ~6 frames after each beat
  const markProgress = dayDriven ? Math.min(1, (f - dayIndex * FRAMES_PER_BEAT) / 6) : 1;
  const L = kitchenLook(vName, dayIndex);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <MoodSaturation id={`hk-full-${setup}-${vName}`} mood={L.mood}>
            <VirtualCamera {...s.full}>
              <Kitchen setup={setup} variant={vName} framing="full" uid={`full-${setup}-${vName}`} withHuy dayIndex={dayIndex} markProgress={markProgress} />
            </VirtualCamera>
          </MoodSaturation>
          <ColorGrade id={`hk-full-${setup}-${vName}`} mood={L.mood} side="left" />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huykitchen-${setup}-full`} />
          <Label text={`${setup} · full · ${vName}${dayDriven ? ` · day step ${dayIndex} (${L.label}) · crossed through ${L.crossedThrough}` : ''}`} sub={`${s.label} — shots ${s.shots}${s.occluder ? ` · L4: ${s.occluder.shape}` : ''}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

/** Placeholder frame-right half (Mai's side) with its own motions. */
const PlaceholderRight: React.FC = () => (
  <LightProvider ambient={{ color: '#F2A07B', level: 0.6 }}>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#4A2A22" />
    <Snow id="hk-ph-snow" rect={{ x: 960, y: 0, w: 960, h: 1080 }} counts={[18, 14, 8]} setId="hk-ph" color="#FFF1E0" />
    <LightSource id="hk-ph-lamp" kind="lamp" x={1480} y={640} color="#FFC07A" intensity={0.9} radius={340} flicker="candle" />
    <text x={1440} y={980} fontSize={28} fontFamily='"Segoe UI", Arial' fill="#FFE0C0" opacity={0.6} textAnchor="middle">
      frame-right placeholder (Mai)
    </text>
  </LightProvider>
);

const HalfClip: React.FC<{ setup: HuyKitchenSetup }> = ({ setup }) => {
  const f = useCurrentFrame();
  const s = KITCHEN_SETUPS[setup];
  const L = kitchenLook(s.mainVariant);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <SplitStage
            id={`hk-half-${setup}`}
            seam={{ gap: 0, glow: 0.6, crack: 0, tilt: 0 }}
            globalFrame={CHORUS_GLOBAL + f}
            left={{ mood: L.mood, camera: s.half, children: <Kitchen setup={setup} variant={s.mainVariant} framing="half" uid={`half-${setup}`} withHuy /> }}
            right={{ mood: L.mood === 'bottom' ? 'bottom' : 'warm', camera: { x: 960, y: 540, zoom: 1 }, children: <PlaceholderRight /> }}
          />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huykitchen-${setup}-half`} x={560} />
          <Label text={`${setup} · frame-left half · ${s.mainVariant}`} sub={`motions: ${s.motions}`} />
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

const VariantStrip: React.FC = () => {
  const f = useCurrentFrame();
  const s = KITCHEN_SETUPS.wide;
  return (
    <AbsoluteFill style={{ backgroundColor: '#08090C' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          {HUY_KITCHEN_VARIANTS.map((variant, i) => {
            const dayIndex = variant === 'dayCycle' ? Math.floor(f / FRAMES_PER_BEAT) : 0;
            const L = kitchenLook(variant, dayIndex);
            const x = (i % 2) * 960;
            const y = Math.floor(i / 2) * 520 + 30;
            return (
              <g key={variant}>
                <svg x={x} y={y} width={960} height={540} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                  <MoodSaturation id={`hk-strip-${variant}`} mood={L.mood}>
                    <VirtualCamera {...s.full}>
                      <Kitchen setup="wide" variant={variant} framing="full" uid={`strip-${variant}`} withHuy={false} dayIndex={dayIndex} />
                    </VirtualCamera>
                  </MoodSaturation>
                  <ColorGrade id={`hk-strip-${variant}`} mood={L.mood} side="left" />
                </svg>
                <text x={x + 16} y={y + 30} fontSize={20} fontFamily='"Segoe UI", Arial' fill="#FFFFFF">
                  {variant} — {L.label}
                </text>
              </g>
            );
          })}
        </LifeProvider>
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};

export const SetHuyKitchen: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={HUY_KITCHEN_CLIP} name="wide · all variants">
      <VariantStrip />
    </Sequence>
    {SHOWN.flatMap((setup, i) => [
      <Sequence key={`${setup}-full`} from={(1 + i * 2) * HUY_KITCHEN_CLIP} durationInFrames={HUY_KITCHEN_CLIP} name={`${setup} · full`}>
        <FullClip setup={setup} />
      </Sequence>,
      <Sequence key={`${setup}-half`} from={(2 + i * 2) * HUY_KITCHEN_CLIP} durationInFrames={HUY_KITCHEN_CLIP} name={`${setup} · half`}>
        <HalfClip setup={setup} />
      </Sequence>,
    ])}
    <Sequence from={(1 + SHOWN.length * 2) * HUY_KITCHEN_CLIP} durationInFrames={DAY_CYCLE_LEN} name="calendarECU · dayCycle (8 beats)">
      <FullClip setup="calendarECU" variant="dayCycle" dayDriven />
    </Sequence>
  </AbsoluteFill>
);
