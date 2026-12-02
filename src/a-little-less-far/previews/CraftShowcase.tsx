/**
 * ALLF-CraftShowcase (studio only): six 5-second vignettes built with the real craft + core components.
 * Furniture is placeholder geometry; light, atmosphere and life are final quality.
 * Each vignette shows the dead-frame overlay in a corner (dev only).
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { getHeldPropAnchors } from '@pinla/character-kit';
import { getCharacterWorldSockets } from '@pinla/character-kit/interaction';
import { castBBox, castLightRig } from '../cast/CastMember';
import { buildHuy, Huy, type HuyProps } from '../cast/Huy';
import { buildMai, Mai, type MaiProps } from '../cast/Mai';
import { Phone } from '../cast/props/Phone';
import { HEIGHT, WIDTH } from '../constants';
import { Bokeh, DustMotes, Haze, Rain, RainOnGlass, Snow, Steam } from '../craft/atmos';
import { DepthBlur, ForegroundOccluder, ParallaxLayer } from '../craft/depth';
import { LifeOverlay, LifeProvider, useLifeMotion } from '../craft/life/LifeContext';
import { BoilPath, Clock, Drift, Sway, blink, flicker, neonDropout } from '../craft/life/motion';
import { wind } from '../craft/life/wind';
import { CharacterShade, CharacterTint, ContactShadow, GlassReflections, Lit, LightCone, LightProvider, LightSource, TrafficSweep, WindowLightPatch, screenGlowIntensity, screenLights, type Ambient, type LightInfo } from '../craft/light';
import { PaperGrain, Vignette } from '../craft/surface';
import { SplitStage } from '../core/SplitStage';
import { VirtualCamera } from '../core/VirtualCamera';
import { beatInBar, energy, pulse } from '../timeline/beat';

export const CRAFT_VIGNETTE_LEN = 150;
export const CRAFT_VIGNETTES = 6;

export interface CraftShowcaseProps {
  grain?: 'pattern' | 'turbulence';
  overlay?: boolean;
  logLow?: boolean;
  /** Seam demo: frame-left 'crack' saturation via feColorMatrix ('filter') or baked palettes ('baked'). */
  saturation?: 'filter' | 'baked';
  [key: string]: unknown;
}

/** Pretend each vignette sits in chorus 1 so beat/energy reactions are visible. */
const CHORUS_GLOBAL = 1513;

const Stage: React.FC<{ id: string; overlay: boolean; logLow: boolean; grain: 'pattern' | 'turbulence'; vignette?: string; ambient?: Ambient; lights?: LightInfo[]; children: React.ReactNode }> = ({ id, overlay, logLow, grain, vignette = '#120E16', ambient, lights, children }) => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <LifeProvider>
        <LightProvider ambient={ambient} lights={lights}>
          {children}
          <Vignette strength={0.15} color={vignette} />
          {overlay && <LifeOverlay logLow={logLow} label={id} />}
        </LightProvider>
      </LifeProvider>
    </svg>
    <PaperGrain mode={grain} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------------------------------------
// 1. Night room corner (Huy). Phase 3b lighting: warm lamp (key) vs cool window (second source, #6C8EBF).
//    Layers: z0.15 sky · z0.35 city · z0.85 back wall (window, curtain, bookshelf, clock) · z1 desk + Huy ·
//    z1.35 out-of-focus chair back (frame-left). Huy: CharacterShade (form shading toward the lamp, cool
//    ambient shadow side, chin/armpit occlusion, rim) + phone light that starts AT the phone.
//    Set objects are <Lit>: dim blue-grey outside the lamp pool, warm only on the side facing the lamp.
const NIGHT_AMBIENT = { color: '#4A5F92', level: 0.42 };
const NIGHT_LAMP = { x: 1330, y: 560 };
const NIGHT_WINDOW = { x: 250, y: 160, w: 520, h: 460 };
const NIGHT_LIGHTS = [
  { id: 'lamp', kind: 'lamp' as const, x: NIGHT_LAMP.x, y: NIGHT_LAMP.y + 14, color: '#FFC27A', intensity: 1.1, radius: 330 },
  { id: 'window', kind: 'window' as const, x: 510, y: 430, color: '#6C8EBF', intensity: 0.42, radius: 520 },
];

const BOOK_COLORS = ['#5A4636', '#3E5068', '#6B4A4A', '#4D5A3E', '#5E5470', '#7A6248'];
const Bookshelf: React.FC = () => {
  // frame-left of the window, against the back wall; books are seeded once
  const x0 = 40;
  const shelves = [380, 560, 740, 920];
  return (
    <g data-part="bookshelf">
      <rect x={x0} y={210} width={170} height={750} fill="#2A2C3E" stroke="#171826" strokeWidth={4} />
      <rect x={x0} y={200} width={170} height={12} fill="#3A3448" stroke="#171826" strokeWidth={2} />
      {shelves.map((sy, i) => (
        <g key={sy}>
          {Array.from({ length: 9 }, (_, j) => {
            const w = 12 + ((i * 7 + j * 5) % 9);
            const h = 96 + ((i * 11 + j * 13) % 56);
            const lean = j === 7 && i % 2 === 0 ? -9 : 0;
            const bx = x0 + 10 + j * 17.5;
            return <rect key={j} x={bx} y={sy - h} width={w} height={h} fill={BOOK_COLORS[(i * 3 + j) % BOOK_COLORS.length]} stroke="#171826" strokeWidth={1.5} transform={lean ? `rotate(${lean} ${bx} ${sy})` : undefined} />;
          })}
          <rect x={x0} y={sy} width={170} height={10} fill="#3A3448" stroke="#171826" strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

const NightRoom: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = CHORUS_GLOBAL + f;
  const lampBoost = 1 + (beatInBar(g) === 0 ? 0.08 * pulse(g, 0.6) : 0);
  const huyP: HuyProps = { id: 'cs-night', view: '3/4-frame-right', pose: 'show_phone', emotion: 'longing_gaze', x: 820, floorY: 960, scale: 1.05, gaze: { x: 0.4, y: 0.5 }, handNodes: { frameRight: <Phone screen="chat" width={20} frame={f} /> } };
  const built = buildHuy(huyP, f, fps);
  const sk = getCharacterWorldSockets(built.appearance, built.performance, built.transform);
  const glow = screenGlowIntensity('chat', f);
  const bbox = castBBox(built);
  const sc = built.transform.scale ?? 1;
  const pr = built.appearance.proportions;
  const lamp = NIGHT_LAMP;
  const W = NIGHT_WINDOW;
  // the phone is held in the frame-right hand = the kit's LEFT hand in this 3/4-frame-right view
  const phone = { x: sk.leftPalm.x, y: sk.leftPalm.y };
  const local = screenLights({ phone, face: sk.faceCenter, bodyHeight: bbox.h, headRadius: pr.headRadius * sc, intensity: glow });
  return (
    <VirtualCamera x={960 + Math.sin(f / 150) * 8} y={540} zoom={1.02}>
      {/* z0.15 — night sky */}
      <ParallaxLayer z={0.15}>
        <rect x={-200} y={-200} width={2400} height={1500} fill="#0D1426" />
        <rect x={W.x} y={W.y} width={W.w} height={W.h} fill="#1A2744" />
        <Drift id="plane" x0={250} x1={770} speed={0.9} y={230}>
          <circle r={3} fill="#FF6B6B" opacity={blink(f, 41, 4)} />
        </Drift>
      </ParallaxLayer>
      {/* z0.35 — city through the window */}
      <ParallaxLayer z={0.35}>
        <path d="M 240 520 L 300 470 L 330 500 L 380 430 L 430 470 L 470 400 L 540 460 L 590 420 L 640 480 L 700 440 L 780 500 L 780 630 L 240 630 Z" fill="#141D33" />
        <Bokeh id="night-city" rect={{ x: 260, y: 360, w: 500, h: 250 }} count={32} maxR={14} />
      </ParallaxLayer>
      {/* z0.85 — back wall: window, glass, curtain (backlit), bookshelf, clock, sweep, window light on the wall */}
      <ParallaxLayer z={0.85}>
        <path d="M -400 -300 L 2400 -300 L 2400 1400 L -400 1400 Z M 250 160 L 250 620 L 770 620 L 770 160 Z" fill="#26324F" fillRule="evenodd" />
        <TrafficSweep id="night-ceiling" rect={{ x: -100, y: -40, w: 2100, h: 620 }} exclude={[W]} firstAt={1.1} opacity={0.2} band={0.09} />
        <GlassReflections id="night-glass" rect={W} sheen={{ angle: 30, at: 0.34, width: 110, opacity: 0.06 }} glows={[{ x: 735, y: 575, r: 70, color: '#FFC27A', opacity: 0.16 }]} />
        <BoilPath id="win-frame" d="M 246 156 L 774 156 L 774 624 L 246 624 Z M 510 156 L 510 624 M 246 390 L 774 390" fill="none" stroke="#141B2E" strokeWidth={10} />
        <rect x={232} y={620} width={556} height={16} fill="#2E3550" stroke="#161B2C" strokeWidth={3} />
        {/* the window's cool light thrown onto the wall beside it (mullion bars = shadow) */}
        <WindowLightPatch id="night-wall" window={W} cols={2} rows={2} bar={10} color="#6C8EBF" intensity={0.2} brightEdge="left" transform="matrix(0.5 0.22 0 0.78 775 318)" soften={5} />
        <Lit id="night-shelf" bbox={{ x: 40, y: 200, w: 170, h: 760 }} keyGain={0.9}>
          <Bookshelf />
        </Lit>
        <Sway id="curtain" amplitude={1.6} period={103} pivot={{ x: 820, y: 120 }} windSet="room-night" windGain={1.2} bbox={{ x: 760, y: 120, w: 140, h: 620 }}>
          <defs>
            <linearGradient id="allf-night-curtain" x1="0" x2="1" y1="0" y2="0">
              {/* backlit: the edge over the glass glows, the body is dark */}
              <stop offset="0" stopColor="#5C74A8" />
              <stop offset="0.16" stopColor="#2E3A60" />
              <stop offset="0.85" stopColor="#222B48" />
              <stop offset="1" stopColor="#2A3456" />
            </linearGradient>
          </defs>
          <path d="M 780 120 L 880 120 Q 870 400, 890 740 L 790 740 Q 800 400, 780 120 Z" fill="url(#allf-night-curtain)" stroke="#161C30" strokeWidth={3} />
          {/* folds: light shows through the thin crests */}
          <path d="M 812 126 Q 806 420 818 736" stroke="#4C6293" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
          <path d="M 846 126 Q 842 420 856 736" stroke="#3E5180" strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />
          <path d="M 829 130 Q 826 420 836 734" stroke="#151A2C" strokeWidth={6} fill="none" opacity={0.4} strokeLinecap="round" />
          <path d="M 785 124 Q 796 420 792 738" stroke="#8FA6D6" strokeWidth={2} fill="none" opacity={0.5} />
        </Sway>
        <Lit id="night-clock" bbox={{ x: 1550, y: 250, w: 100, h: 100 }} keyGain={0.55} wrap={0.05}>
          <Clock id="clock-hn" x={1600} y={300} r={46} city="hanoi" hanoiHoursAtStart={22.5} secondsAtStart={12} />
        </Lit>
      </ParallaxLayer>
      {/* z1 — floor, window light on the floor, desk, lamp, Huy */}
      <rect x={-200} y={960} width={2400} height={400} fill="#1C2338" />
      <WindowLightPatch id="night-floor" window={W} cols={2} rows={2} bar={10} color="#6C8EBF" intensity={0.26} brightEdge="bottom" transform="matrix(1 0 -0.42 -0.2 262 1092)" soften={4} />
      <Lit id="night-desk" bbox={{ x: 1180, y: 740, w: 520, h: 220 }} keyGain={0.8}>
        <rect x={1180} y={740} width={520} height={26} fill="#5A463E" stroke="#22191A" strokeWidth={3} />
        <rect x={1210} y={766} width={18} height={194} fill="#4A3A34" stroke="#22191A" strokeWidth={2} />
        <rect x={1650} y={766} width={18} height={194} fill="#4A3A34" stroke="#22191A" strokeWidth={2} />
        <rect x={1240} y={766} width={400} height={40} fill="#4E3D36" stroke="#22191A" strokeWidth={2} />
        <rect x={1560} y={704} width={70} height={36} rx={3} fill="#8C8578" stroke="#3A332C" strokeWidth={2} />
        <rect x={1566} y={696} width={64} height={10} rx={2} fill="#A59C8C" stroke="#3A332C" strokeWidth={2} />
      </Lit>
      <BoilPath id="lamp-stem" d={`M 1400 740 L 1400 640 L ${lamp.x + 8} ${lamp.y + 6}`} fill="none" stroke="#6A4A26" strokeWidth={6} strokeLinecap="round" />
      <rect x={1370} y={732} width={60} height={10} rx={4} fill="#5A3E1E" />
      <BoilPath id="lamp-shade" d={`M ${lamp.x - 40} ${lamp.y - 22} L ${lamp.x + 30} ${lamp.y - 22} L ${lamp.x + 18} ${lamp.y + 10} L ${lamp.x - 28} ${lamp.y + 10} Z`} fill="#C88A3A" stroke="#4A2E14" strokeWidth={4} />
      <LightSource id="lamp" kind="lamp" x={lamp.x} y={lamp.y + 14} color="#FFC27A" intensity={1.1} radius={330} boost={lampBoost} core={10} pool={{ y: 742, rx: 240, ry: 22, opacity: 0.7 }} />
      <LightCone id="lamp-cone" apex={{ x: lamp.x, y: lamp.y + 12 }} apexHalf={22} base={{ y: 740, x0: 1180, x1: 1480 }} color="#FFD49A" intensity={0.22}>
        <DustMotes id="lamp-dust" rect={{ x: 1180, y: lamp.y, w: 300, h: 190 }} count={40} hot={{ x: lamp.x, y: lamp.y + 60, r: 90 }} />
      </LightCone>
      <ContactShadow id="huy-feet" x={huyP.x} y={962} rx={95} opacity={0.4} />
      <CharacterShade
        appearanceId={built.appearance.id}
        bbox={bbox}
        anatomy={{ collar: sk.collar, faceCenter: sk.faceCenter, headRadius: pr.headRadius * sc, shoulderHalf: (pr.shoulderWidth / 2) * sc, torsoHeight: pr.torsoHeight * sc }}
        depth={0.4}
        eyes={castLightRig(built).eyes}
        rim
        local={local}
      >
        <Huy {...huyP} performance={{ secondary: { glassesGlint: glow * 0.5 } }} />
      </CharacterShade>
      {/* z1.35 — out-of-focus chair back, frame-left edge */}
      <ParallaxLayer z={1.35}>
        <DepthBlur id="night-fg" std={6} rect={{ x: -200, y: 500, w: 600, h: 700 }}>
          <ForegroundOccluder id="night-fg" shape="chairBack" side="frame-left" color="#0C0E18" rim="#FFC27A" />
        </DepthBlur>
      </ParallaxLayer>
    </VirtualCamera>
  );
};

// ------------------------------------------------------------------------------------------------
// 2. Rainy office window by day: RainOnGlass + Rain outside + haze.
const RainyOffice: React.FC = () => {
  const f = useCurrentFrame();
  const g = CHORUS_GLOBAL + f;
  const speed = 1 + 0.35 * energy(g, 'high');
  return (
    <VirtualCamera x={960} y={540} zoom={1 + f * 0.0002}>
      <ParallaxLayer z={0.1} atmosphere={0.0}>
        <rect x={-200} y={-200} width={2400} height={1500} fill="#AEB9C6" />
      </ParallaxLayer>
      <ParallaxLayer z={0.3} atmosphere={0.38} skyColor="#B9C4D0">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={120 + i * 260} y={300 - (i % 3) * 80} width={200} height={900} fill="#7B8796" />
        ))}
      </ParallaxLayer>
      <Haze id="office-haze" rect={{ x: 0, y: 150, w: 1920, h: 600 }} color="#E6ECF2" />
      <ParallaxLayer z={0.55} atmosphere={0.18} skyColor="#B9C4D0">
        <rect x={-100} y={560} width={2200} height={600} fill="#5F6B7A" />
      </ParallaxLayer>
      <Rain id="office-rain" rect={{ x: 140, y: 80, w: 1640, h: 820 }} angle={6} setId="office-day" groundY={880} speed={speed} color="#E3EAF2" />
      <LightSource id="daylight" kind="window" x={960} y={420} color="#EAF2FF" intensity={0.55} radius={900} />
      <ParallaxLayer z={1}>
        {/* window mullions + sill + desk silhouette (interior) */}
        <path d="M -100 -100 L 2020 -100 L 2020 80 L -100 80 Z M -100 900 L 2020 900 L 2020 1200 L -100 1200 Z M -100 -100 L 140 -100 L 140 1200 L -100 1200 Z M 1780 -100 L 2020 -100 L 2020 1200 L 1780 1200 Z" fill="#3C4552" />
        <rect x={950} y={80} width={20} height={820} fill="#3C4552" />
        <RainOnGlass id="office-glass" rect={{ x: 140, y: 80, w: 1640, h: 820 }} count={72} />
        <Sway id="office-plant" amplitude={1.2} period={53} pivot={{ x: 1620, y: 900 }} bbox={{ x: 1500, y: 640, w: 260, h: 260 }}>
          <path d="M 1620 900 Q 1560 760, 1500 700 Q 1590 740, 1620 900 Q 1650 720, 1740 660 Q 1680 780, 1620 900 Z" fill="#46604A" />
        </Sway>
        <rect x={1540} y={900} width={160} height={60} fill="#5C4A3A" />
      </ParallaxLayer>
      <ParallaxLayer z={1.35}>
        <ForegroundOccluder id="office-fg" shape="pole" side="frame-right" color="#1B2028" />
      </ParallaxLayer>
    </VirtualCamera>
  );
};

// ------------------------------------------------------------------------------------------------
// 3. Kitchen: steam rising from cup noodles under a warm bulb, with wind gusts (window gap draught).
const Kitchen: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const huyP: HuyProps = { id: 'cs-kitchen', view: '3/4-frame-right', hold: { frameRight: 'cup_noodles' }, emotion: 'sleepy_heavy', x: 900, floorY: 980, scale: 1.1, life: { setId: 'kitchen', windStrength: 0.5 } };
  const built = buildHuy(huyP, f, fps);
  const palm = getCharacterWorldSockets(built.appearance, built.performance, built.transform).leftPalm;
  const a = getHeldPropAnchors('cup_noodles').steamAnchor ?? { x: 0, y: -20 };
  const s = built.transform.scale ?? 1;
  const bbox = castBBox(built);
  const swing = Math.sin((f / 113) * Math.PI * 2) * 2 + wind(f, 'kitchen') * 2.5;
  const bulb = { x: 1000 + Math.sin((swing * Math.PI) / 180) * 260, y: 300 };
  useLifeMotion('bulb-swing', 113, { x: 900, y: 40, w: 200, h: 280 });
  return (
    <VirtualCamera x={960} y={560} zoom={1.04}>
      <rect x={-200} y={-200} width={2400} height={1500} fill="#3A2A22" />
      <ParallaxLayer z={0.6}>
        {/* tiled wall */}
        {Array.from({ length: 12 }, (_, r) =>
          Array.from({ length: 20 }, (_, c) => <rect key={`${r}-${c}`} x={c * 104} y={60 + r * 64} width={100} height={60} fill="#5A4436" opacity={0.6 + ((r + c) % 3) * 0.08} />)
        )}
        <rect x={1460} y={180} width={300} height={260} fill="#18213A" />
        <Bokeh id="kitchen-win" rect={{ x: 1470, y: 300, w: 280, h: 130 }} count={12} maxR={10} />
      </ParallaxLayer>
      <ParallaxLayer z={1}>
        <rect x={-200} y={760} width={2400} height={40} fill="#6A4E3A" />
        <rect x={-200} y={800} width={2400} height={500} fill="#2A1E18" />
        <g transform={`rotate(${swing}, 1000, 40)`}>
          <line x1={1000} y1={40} x2={1000} y2={286} stroke="#1C1410" strokeWidth={3} />
          <path d="M 970 286 L 1030 286 L 1018 300 L 982 300 Z" fill="#2A221E" />
        </g>
        <Clock id="clock-kitchen" x={300} y={260} r={40} city="hanoi" hanoiHoursAtStart={23.75} />
        <circle cx={1620} cy={740} r={4} fill="#FF5A4A" opacity={flicker('standbyLed', f, 'kettle')} />
        <rect x={1560} y={680} width={110} height={80} rx={18} fill="#8C8F94" />
      </ParallaxLayer>
      <LightSource id="bulb" kind="lamp" x={bulb.x} y={bulb.y + 8} color="#FFB867" intensity={1.15} radius={620} core={12} pool={{ x: bulb.x, y: 790, rx: 420, ry: 40, opacity: 0.5 }} />
      <ContactShadow id="kitchen-feet" x={huyP.x} y={982} rx={100} />
      <CharacterTint appearanceId={built.appearance.id} bbox={bbox} color="#FFC890" amount={0.14}>
        <Huy {...huyP} />
      </CharacterTint>
      <Steam id="noodle-steam" anchor={{ x: palm.x + a.x * s, y: palm.y + a.y * s }} height={170} ribbons={4} setId="kitchen" scale={1.1} />
    </VirtualCamera>
  );
};

// ------------------------------------------------------------------------------------------------
// 4. Snowy apartment window at night with a warm desk lamp inside.
const SnowWindow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <VirtualCamera x={960 - f * 0.08} y={540} zoom={1.03}>
      <ParallaxLayer z={0.15}>
        <rect x={-200} y={-200} width={2400} height={1500} fill="#101A2E" />
        <Bokeh id="snow-city" rect={{ x: 420, y: 420, w: 1080, h: 260 }} count={30} maxR={16} palette={['#FFD59A', '#BFD8FF', '#FFE9C7']} />
        <Drift id="ship" x0={300} x1={1600} speed={0.55} y={700}>
          <rect x={-40} y={-8} width={80} height={10} fill="#0A0F1A" />
          <circle cx={30} cy={-12} r={3} fill="#FFE08A" opacity={0.4 + 0.6 * blink(f, 59, 20)} />
        </Drift>
      </ParallaxLayer>
      <Snow id="snow" rect={{ x: 380, y: 140, w: 1160, h: 640 }} setId="snow-night" />
      <ParallaxLayer z={1}>
        <path d="M -200 -200 L 2200 -200 L 2200 140 L -200 140 Z M -200 780 L 2200 780 L 2200 1300 L -200 1300 Z M -200 -200 L 380 -200 L 380 1300 L -200 1300 Z M 1540 -200 L 2200 -200 L 2200 1300 L 1540 1300 Z" fill="#3B2C2A" />
        <rect x={950} y={140} width={20} height={640} fill="#2A1F1E" />
        <rect x={380} y={450} width={1160} height={14} fill="#2A1F1E" />
        <Sway id="snow-curtain" amplitude={1.2} period={97} pivot={{ x: 360, y: 120 }} windSet="snow-night" windGain={0.6} bbox={{ x: 260, y: 120, w: 160, h: 720 }}>
          <path d="M 270 120 L 420 120 Q 400 480, 430 840 L 280 840 Q 300 480, 270 120 Z" fill="#7A3E36" stroke="#4A221C" strokeWidth={3} />
        </Sway>
        <rect x={1180} y={860} width={560} height={30} fill="#4A3426" />
        <path d="M 1580 860 L 1580 760 L 1530 716" fill="none" stroke="#4A2E14" strokeWidth={6} strokeLinecap="round" />
        <rect x={1555} y={852} width={50} height={10} rx={4} fill="#4A2E14" />
        <path d="M 1470 690 L 1560 690 L 1540 718 L 1490 718 Z" fill="#C88A3A" stroke="#4A2E14" strokeWidth={4} />
      </ParallaxLayer>
      <LightSource id="desk-lamp" kind="lamp" x={1515} y={724} color="#FFC07A" intensity={1.05} radius={520} core={9} pool={{ y: 862, rx: 260, ry: 24, opacity: 0.65 }} />
      <LightCone id="desk-cone" apex={{ x: 1515, y: 720 }} apexHalf={20} base={{ y: 860, x0: 1380, x1: 1650 }} color="#FFD49A" intensity={0.2}>
        <DustMotes id="desk-dust" rect={{ x: 1380, y: 720, w: 270, h: 140 }} count={18} hot={{ x: 1515, y: 760, r: 70 }} />
      </LightCone>
    </VirtualCamera>
  );
};

// ------------------------------------------------------------------------------------------------
// 5. Fluorescent stairwell: tube flicker with a rare stutter, cold green-white light, contact shadows.
const Stairwell: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tube = flicker('fluorescent', f, 'stair-tube');
  const maiP: MaiProps = { id: 'cs-stairs', outfit: 'outdoor', view: '3/4-frame-left', pose: 'sit_stairs', emotion: 'tired_monday', x: 1040, floorY: 980, scale: 1.05, handNodes: { both: <Phone screen="chat" width={16} frame={f} /> } };
  const built = buildMai(maiP, f, fps);
  const sk = getCharacterWorldSockets(built.appearance, built.performance, built.transform);
  const bbox = castBBox(built);
  const seatY = built.transform.y + (built.performance.seatDrop ?? 0) * (built.transform.scale ?? 1) + 16;
  const exitDrop = neonDropout(f, 'exit', 4);
  const glow = screenGlowIntensity('chat', f) * 0.7;
  const sc = built.transform.scale ?? 1;
  useLifeMotion('exit-neon', 0, { x: 420, y: 220, w: 160, h: 60 });
  return (
    <VirtualCamera x={980} y={560} zoom={1.03} shake={1.2} seed="stairs">
      <rect x={-200} y={-200} width={2400} height={1500} fill="#4E5A55" />
      <ParallaxLayer z={0.7}>
        <rect x={-200} y={-200} width={2400} height={720} fill="#5D6A64" />
        {/* EXIT sign */}
        <rect x={420} y={220} width={160} height={60} rx={6} fill="#1A2420" />
        {'EXIT'.split('').map((ch, i) => (
          <text key={i} x={448 + i * 30} y={262} fontSize={34} fontFamily="Arial Black, Arial" fill="#4CFF8A" opacity={exitDrop === i ? 0.15 : flicker('neon', f, `exit-${i}`)}>
            {ch}
          </text>
        ))}
        <Sway id="stair-cable" amplitude={1.5} period={61} pivot={{ x: 1500, y: 0 }} bbox={{ x: 1460, y: 0, w: 80, h: 360 }}>
          <path d="M 1500 0 Q 1510 180, 1490 340" fill="none" stroke="#2A302D" strokeWidth={4} />
        </Sway>
      </ParallaxLayer>
      <ParallaxLayer z={1}>
        {/* stairs: upper step = seat, lower floor */}
        <rect x={760} y={seatY} width={700} height={980 - seatY} fill="#8E9A93" stroke="#56615B" strokeWidth={4} />
        <rect x={-200} y={980} width={2400} height={300} fill="#7C8882" stroke="#56615B" strokeWidth={4} />
        <rect x={760} y={seatY} width={700} height={10} fill="#B3BEB7" />
      </ParallaxLayer>
      <LightSource id="tube" kind="fluorescent" x={980} y={70} color="#E4F5E8" intensity={tube} radius={900} pool={{ y: 980, rx: 520, ry: 46, opacity: 0.35 }} />
      <rect x={780} y={58} width={400} height={18} rx={9} fill="#F4FFF6" opacity={0.5 + 0.5 * tube} />
      <LightCone id="tube-cone" apex={{ x: 980, y: 76 }} apexHalf={200} base={{ y: 980, x0: 520, x1: 1440 }} color="#E4F5E8" intensity={0.12 * tube}>
        <DustMotes id="stair-dust" rect={{ x: 600, y: 80, w: 760, h: 880 }} count={24} hot={{ x: 980, y: 200, r: 200 }} color="#EFFFF2" />
      </LightCone>
      <ContactShadow id="mai-seat" x={maiP.x - 10} y={seatY + 2} rx={110} opacity={0.36} />
      <ContactShadow id="mai-feet" x={maiP.x - 70} y={982} rx={90} opacity={0.3} />
      <CharacterShade
        appearanceId={built.appearance.id}
        bbox={bbox}
        anatomy={{ collar: sk.collar, faceCenter: sk.faceCenter, headRadius: built.appearance.proportions.headRadius * sc, shoulderHalf: (built.appearance.proportions.shoulderWidth / 2) * sc, torsoHeight: built.appearance.proportions.torsoHeight * sc }}
        depth={0.32}
        eyes={castLightRig(built).eyes}
        rim
        local={screenLights({ phone: { x: (sk.leftPalm.x + sk.rightPalm.x) / 2, y: (sk.leftPalm.y + sk.rightPalm.y) / 2 }, face: sk.faceCenter, bodyHeight: bbox.h, headRadius: built.appearance.proportions.headRadius * sc, intensity: glow })}
      >
        <Mai {...maiP} />
      </CharacterShade>
    </VirtualCamera>
  );
};

// ------------------------------------------------------------------------------------------------
// 6. Seam demo: SplitStage cycling gap → crack → stitch → bloom → disappear, synced to the beat.
const SeamDemo: React.FC<{ saturation?: 'filter' | 'baked' }> = ({ saturation = 'filter' }) => {
  const f = useCurrentFrame();
  const g = CHORUS_GLOBAL + f;
  const seg = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const gap = f < 30 ? 30 * seg(0, 24) : f < 130 ? 30 * (1 - seg(60, 100)) : 0;
  const crack = f < 30 ? 0 : f < 60 ? seg(30, 54) : f < 90 ? 1 - seg(60, 88) : 0;
  const stitch = f >= 60 && f < 96 ? Math.sin(seg(60, 96) * Math.PI) : 0;
  const bloom = f >= 90 && f < 132 ? seg(90, 126) : 0;
  const slam = seg(126, 132);
  const flash = f >= 132 && f < 135 ? 1 - (f - 132) / 3 : 0;
  const glow = 0.6 + 0.4 * bloom;
  const gone = f >= 132;
  const leftScene = (
    <>
      <rect x={-200} y={-200} width={2400} height={1500} fill="#14203A" />
      <Bokeh id="seam-left-city" rect={{ x: 80, y: 520, w: 820, h: 260 }} count={22} maxR={18} palette={['#BFD8FF', '#9FB8E8', '#FFE9C7']} />
      <LightSource id="seam-left-lamp" kind="lamp" x={520} y={760} color="#9FC0FF" intensity={0.8} radius={300} />
      <Haze id="seam-left-haze" rect={{ x: 0, y: 300, w: 960, h: 500 }} color="#3A5080" period={743} />
    </>
  );
  const rightScene = (
    <>
      <rect x={-200} y={-200} width={2400} height={1500} fill="#4A2A22" />
      <Snow id="seam-right-snow" rect={{ x: 960, y: 0, w: 960, h: 1080 }} counts={[18, 14, 8]} setId="seam-right" color="#FFF1E0" />
      <LightSource id="seam-right-lamp" kind="lamp" x={1420} y={760} color="#FFC07A" intensity={0.9} radius={320} flicker="candle" />
    </>
  );
  const ratio = 0.5;
  return (
    <>
      <SplitStage
        id="seam-demo"
        seam={{ gap: gap * (1 - slam), glow, crack, tilt: crack * -2, bloom: bloom * (1 - slam * 0.5), stitch, flash }}
        ratio={ratio}
        globalFrame={g}
        showSeam={!gone || flash > 0}
        left={{ mood: 'crack', saturation, camera: { x: 960 - slam * 12, zoom: 1.02 }, children: leftScene }}
        right={{ mood: 'warm', camera: { x: 960 + slam * 12, zoom: 1.02 }, children: rightScene }}
      />
      <text x={40} y={1040} fontSize={22} fontFamily='"Segoe UI", Arial' fill="#FFFFFF" opacity={0.7}>
        {f < 30 ? 'gap' : f < 60 ? 'crack' : f < 90 ? 'stitch' : f < 126 ? 'bloom' : 'disappear (peakB)'}
      </text>
    </>
  );
};

const VIGNETTES: Array<{ id: string; title: string; C: React.FC<{ saturation?: 'filter' | 'baked' }>; vignette?: string; ambient?: Ambient; lights?: LightInfo[] }> = [
  { id: 'night-room', title: '1 · Night room corner', C: NightRoom, vignette: '#0A0E1C', ambient: NIGHT_AMBIENT, lights: NIGHT_LIGHTS },
  { id: 'rainy-office', title: '2 · Rainy office window', C: RainyOffice, vignette: '#1A1E24' },
  { id: 'kitchen', title: '3 · Kitchen steam', C: Kitchen, vignette: '#1C120C' },
  { id: 'snow-window', title: '4 · Snowy window', C: SnowWindow, vignette: '#0C1020' },
  { id: 'stairwell', title: '5 · Fluorescent stairwell', C: Stairwell, vignette: '#101814', ambient: { color: '#CFE8D6', level: 0.62 } },
  { id: 'seam', title: '6 · Seam demo', C: SeamDemo },
];

export const CraftShowcase: React.FC<CraftShowcaseProps> = ({ grain = 'turbulence', overlay = true, logLow = false, saturation = 'filter' }) => (
  <AbsoluteFill>
    {VIGNETTES.map((v, i) => (
      <Sequence key={v.id} from={i * CRAFT_VIGNETTE_LEN} durationInFrames={CRAFT_VIGNETTE_LEN} name={v.title}>
        <Stage id={v.id} overlay={overlay} logLow={logLow} grain={grain} vignette={v.vignette} ambient={v.ambient} lights={v.lights}>
          <v.C saturation={saturation} />
        </Stage>
      </Sequence>
    ))}
  </AbsoluteFill>
);
