/**
 * ALLF-Set-HuyKitchen (studio only).
 *  - every camera setup in its main variant, full width and as Huy's frame-left split half (placeholder
 *    frame-right half + Seam), Huy placed where the shots need him (idle life on);
 *  - 'wide' in all 4 variants (strip, 2 × 2);
 *  - calendarECU in 'dayCycle' running 8 beats (one dayIndex step = one more red X per beat);
 *  - HuyRoom deskReverse / crack again, with the 4B carry-over polish.
 * Dead-frame overlay visible here only.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { castBBox, castLightRig } from '../cast/CastMember';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Snow } from '../craft/atmos';
import { ColorGrade, MoodSaturation } from '../craft/grade';
import { LifeOverlay, LifeProvider } from '../craft/life/LifeContext';
import { CharacterShade, ContactShadow, LightProvider, LightSource, screenGlowIntensity, screenLights, type LocalLight } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import { FRAMES_PER_BEAT as BEAT_FRAMES } from '../timeline/beat';
import { HUY_KITCHEN_SCALE, HUY_KITCHEN_SETUPS, HUY_KITCHEN_VARIANTS, HuyKitchen, KETTLE_PHONE, KITCHEN_SETUPS, TABLE_PHONE, kitchenLook, type HuyKitchenSetup, type HuyKitchenVariant } from '../sets/huyKitchen';
import { FullClip as HuyRoomFullClip } from './SetHuyRoom';

export const HUY_KITCHEN_CLIP = 180;
const DAY_CYCLE_BEATS = 8;
const DAY_CYCLE_LEN = Math.ceil(DAY_CYCLE_BEATS * BEAT_FRAMES);
export const HUY_KITCHEN_PREVIEW_LEN = HUY_KITCHEN_SETUPS.length * 2 * HUY_KITCHEN_CLIP + HUY_KITCHEN_CLIP + DAY_CYCLE_LEN + HUY_KITCHEN_CLIP;

/** Pretend the clips sit in chorus 1 (beat reactions). */
const CHORUS_GLOBAL = 1513;

const KitchenHuy: React.FC<{ setup: HuyKitchenSetup; uid: string }> = ({ setup, uid }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = KITCHEN_SETUPS[setup].huy;
  if (!p) return null;
  const props: HuyProps = {
    id: `hk-${setup}-${uid}`,
    view: p.view,
    pose: p.pose,
    emotion: setup === 'floorCorner' ? 'sad' : 'longing_gaze',
    x: p.x,
    floorY: p.floorY,
    scale: HUY_KITCHEN_SCALE,
    gaze: p.gaze,
    clockFrame: CHORUS_GLOBAL + f,
    ...(p.phone === 'hands' ? { handNodes: { frameRight: <Phone screen="chat" width={20} frame={f} /> } } : {}),
    ...(p.lean !== undefined ? { performance: { bodyLean: p.lean } } : {}),
  };
  const built = buildHuy(props, f, fps);
  const rig = castLightRig(built);
  const bbox = castBBox(built);
  const R = rig.anatomy.headRadius;
  const face = rig.anatomy.faceCenter;
  const glow = screenGlowIntensity('chat', f);
  let local: LocalLight[] = [];
  if (p.phone === 'hands') local = screenLights({ phone: rig.sockets.leftPalm, face, bodyHeight: bbox.h, headRadius: R, intensity: glow });
  if (p.phone === 'kettle' || p.phone === 'table') {
    const ph = p.phone === 'kettle' ? KETTLE_PHONE : TABLE_PHONE;
    local = screenLights({ phone: ph, face, bodyHeight: bbox.h, headRadius: R, intensity: glow });
    // the propped phone faces him: a faint cool screen glow on the side of his face toward it
    const dir = Math.sign(ph.x - face.x) || 1;
    local = [...local, { x: face.x + dir * R * 0.9, y: face.y + R * 0.5, color: '#CFE0FF', intensity: 0.3 * glow, radius: R * 1.8 }];
  }
  return (
    <g data-part={`huy-${setup}`}>
      <ContactShadow id={`hk-feet-${setup}-${uid}`} x={p.x} y={p.floorY + 4} rx={110} opacity={0.42} color="#0B0F1C" />
      <CharacterShade appearanceId={built.appearance.id} bbox={bbox} anatomy={rig.anatomy} eyes={rig.eyes} depth={0.4} rim local={local}>
        <Huy {...props} />
      </CharacterShade>
    </g>
  );
};

const Kitchen: React.FC<{ setup: HuyKitchenSetup; variant: HuyKitchenVariant; framing: 'full' | 'half'; uid: string; withHuy: boolean; dayIndex?: number }> = ({ setup, variant, framing, uid, withHuy, dayIndex = 0 }) => {
  const f = useCurrentFrame();
  const p = KITCHEN_SETUPS[setup].huy;
  return (
    <HuyKitchen
      variant={variant}
      dayIndex={dayIndex}
      setup={setup}
      framing={framing}
      uid={uid}
      globalFrame={CHORUS_GLOBAL + f}
      phoneAtKettle={withHuy && p?.phone === 'kettle' ? 'chat' : null}
      phoneOnTable={withHuy && p?.phone === 'table' ? 'chat' : null}
      characters={withHuy ? <KitchenHuy setup={setup} uid={uid} /> : null}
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
  const dayIndex = dayDriven ? Math.floor(f / BEAT_FRAMES) : 0;
  const L = kitchenLook(vName, dayIndex);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <LifeProvider>
          <MoodSaturation id={`hk-full-${setup}-${vName}`} mood={L.mood}>
            <VirtualCamera {...s.full}>
              <Kitchen setup={setup} variant={vName} framing="full" uid={`full-${setup}-${vName}`} withHuy dayIndex={dayIndex} />
            </VirtualCamera>
          </MoodSaturation>
          <ColorGrade id={`hk-full-${setup}-${vName}`} mood={L.mood} side="left" />
          <Vignette strength={0.16} color="#0A0E1C" />
          <LifeOverlay label={`huykitchen-${setup}-full`} />
          <Label text={`${setup} · full · ${vName}${dayDriven ? ` · day ${dayIndex} (${L.label})` : ''}`} sub={`${s.label} — shots ${s.shots}${s.occluder ? ` · L4: ${s.occluder.shape} (${s.occluder.side})` : ''}`} />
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
            const dayIndex = variant === 'dayCycle' ? Math.floor(f / BEAT_FRAMES) : 0;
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

export const SetHuyKitchen: React.FC = () => {
  const n = HUY_KITCHEN_SETUPS.length;
  return (
    <AbsoluteFill>
      {HUY_KITCHEN_SETUPS.flatMap((setup, i) => [
        <Sequence key={`${setup}-full`} from={i * 2 * HUY_KITCHEN_CLIP} durationInFrames={HUY_KITCHEN_CLIP} name={`${setup} · full`}>
          <FullClip setup={setup} />
        </Sequence>,
        <Sequence key={`${setup}-half`} from={(i * 2 + 1) * HUY_KITCHEN_CLIP} durationInFrames={HUY_KITCHEN_CLIP} name={`${setup} · half`}>
          <HalfClip setup={setup} />
        </Sequence>,
      ])}
      <Sequence from={n * 2 * HUY_KITCHEN_CLIP} durationInFrames={HUY_KITCHEN_CLIP} name="wide · all variants">
        <VariantStrip />
      </Sequence>
      <Sequence from={(n * 2 + 1) * HUY_KITCHEN_CLIP} durationInFrames={DAY_CYCLE_LEN} name="calendarECU · dayCycle (8 beats)">
        <FullClip setup="calendarECU" variant="dayCycle" dayDriven />
      </Sequence>
      <Sequence from={(n * 2 + 1) * HUY_KITCHEN_CLIP + DAY_CYCLE_LEN} durationInFrames={HUY_KITCHEN_CLIP} name="HuyRoom deskReverse · crack (4B polish)">
        <HuyRoomFullClip setup="deskReverse" variant="crack" />
      </Sequence>
    </AbsoluteFill>
  );
};
