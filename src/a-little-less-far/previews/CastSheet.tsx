/**
 * ALLF-CastSheet (studio only): Huy and Mai in every outfit × 6 views, the 7 new emotions,
 * and the yellow sweater in its 4 states. Four pages of 60 frames each.
 */
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import type { EmotionType } from '@pinla/character-kit/types';
import type { CastView } from '../cast/CastMember';
import { Huy } from '../cast/Huy';
import { HUY_LOOKS, MAI_LOOKS, type HuyOutfit, type MaiOutfit } from '../cast/looks';
import { Mai } from '../cast/Mai';
import { SweaterHanging, SweaterHeap } from '../cast/props/YellowSweater';

export const CAST_SHEET_PAGE = 60;
export const CAST_SHEET_PAGES = 4;

const FONT = '"Segoe UI", Arial, sans-serif';
const VIEWS: CastView[] = ['front', '3/4-frame-left', 'profile-frame-left', 'back', 'profile-frame-right', '3/4-frame-right'];

const Page: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <AbsoluteFill style={{ backgroundColor: '#EFEBE3' }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      {/* neutral grid */}
      {Array.from({ length: 13 }, (_, i) => (
        <line key={`v${i}`} x1={i * 160} y1={0} x2={i * 160} y2={1080} stroke="#E0DACE" strokeWidth={1} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 160} x2={1920} y2={i * 160} stroke="#E0DACE" strokeWidth={1} />
      ))}
      <text x={960} y={40} textAnchor="middle" fontSize={28} fontFamily={FONT} fill="#2A2622">{title}</text>
      {children}
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{ x: number; y: number; t: string; size?: number; anchor?: 'start' | 'middle' }> = ({ x, y, t, size = 16, anchor = 'middle' }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontFamily={FONT} fill="#4A443C">{t}</text>
);

const OutfitPage: React.FC<{ who: 'huy' | 'mai' }> = ({ who }) => {
  const outfits = (who === 'huy' ? Object.keys(HUY_LOOKS) : Object.keys(MAI_LOOKS)) as Array<HuyOutfit | MaiOutfit>;
  const rowH = 330;
  const scale = 0.6;
  return (
    <Page title={who === 'huy' ? 'Huy (frame-left · cool) — home / outside / airport × 6 views' : 'Mai (frame-right · warm) — indoor / outdoor / airport × 6 views'}>
      {VIEWS.map((v, i) => (
        <Label key={v} x={160 + i * 320} y={72} t={v} />
      ))}
      {outfits.map((o, r) => {
        const floorY = 90 + (r + 1) * rowH - 10;
        return (
          <g key={o}>
            <Label x={14} y={floorY - rowH + 50} t={o} anchor="start" size={18} />
            {VIEWS.map((v, i) =>
              who === 'huy' ? (
                <Huy key={v} id={`sheet-${o}-${i}`} outfit={o as HuyOutfit} view={v} x={160 + i * 320} floorY={floorY} scale={scale} emotion="soft_smile" />
              ) : (
                <Mai key={v} id={`sheet-${o}-${i}`} outfit={o as MaiOutfit} view={v} x={160 + i * 320} floorY={floorY} scale={scale} emotion="soft_smile" />
              )
            )}
          </g>
        );
      })}
    </Page>
  );
};

const NEW_EMOTIONS: EmotionType[] = ['sleepy_heavy', 'worried_soft', 'relieved_exhale', 'choked_up', 'laugh_through_tears', 'dozing', 'longing_gaze'];

const EmotionPage: React.FC = () => {
  const colW = 1920 / NEW_EMOTIONS.length;
  return (
    <Page title="KR-03 emotions — Huy front · Mai 3/4-frame-left (life layer on)">
      {NEW_EMOTIONS.map((e, i) => (
        <g key={e}>
          <Label x={colW * (i + 0.5)} y={80} t={e} />
          <Huy id={`emo-h-${i}`} view="front" emotion={e} x={colW * (i + 0.5)} y={560} scale={1.15} life={{ blinks: 0 }} performance={e === 'choked_up' ? { secondary: { chinWobble: 1 } } : undefined} />
          <Mai id={`emo-m-${i}`} view="3/4-frame-left" emotion={e} x={colW * (i + 0.5)} y={1040} scale={1.15} life={{ blinks: 0 }} performance={e === 'choked_up' ? { secondary: { chinWobble: 1 } } : undefined} />
        </g>
      ))}
    </Page>
  );
};

const SweaterPage: React.FC = () => (
  <Page title="Yellow sweater (prop) — hanging · onFloor · folded · draped (Huy and Mai, incl. back view)">
    <Label x={160} y={110} t="hanging (by Huy's door)" />
    <rect x={60} y={130} width={200} height={420} fill="#C9C3B6" stroke="#8C8577" strokeWidth={3} />
    <SweaterHanging x={210} y={210} scale={1.1} sway={0.3} />
    <Label x={160} y={760} t="onFloor" />
    <line x1={20} y1={900} x2={320} y2={900} stroke="#8C8577" strokeWidth={2} />
    <SweaterHeap x={170} y={900} scale={1.2} />
    <Label x={520} y={110} t="folded (two hands)" />
    <Huy id="sw-fold" view="3/4-frame-right" pose="carry_two_hands" sweater={{ state: 'folded' }} x={520} floorY={1000} scale={0.85} />
    {(['front', '3/4-frame-right', 'back'] as CastView[]).map((v, i) => (
      <g key={v}>
        <Label x={860 + i * 240} y={110} t={`Huy draped · ${v}`} />
        <Huy id={`sw-dh-${i}`} view={v} sweater={{ state: 'draped' }} x={860 + i * 240} floorY={1000} scale={0.85} />
      </g>
    ))}
    {(['3/4-frame-left', 'back'] as CastView[]).map((v, i) => (
      <g key={v}>
        <Label x={1600 + i * 220} y={110} t={`Mai draped · ${v}`} />
        <Mai id={`sw-dm-${i}`} outfit="airport" view={v} sweater={{ state: 'draped' }} x={1600 + i * 220} floorY={1000} scale={0.85} />
      </g>
    ))}
  </Page>
);

export const CastSheet: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={CAST_SHEET_PAGE} name="Huy outfits">
      <OutfitPage who="huy" />
    </Sequence>
    <Sequence from={CAST_SHEET_PAGE} durationInFrames={CAST_SHEET_PAGE} name="Mai outfits">
      <OutfitPage who="mai" />
    </Sequence>
    <Sequence from={CAST_SHEET_PAGE * 2} durationInFrames={CAST_SHEET_PAGE} name="Emotions">
      <EmotionPage />
    </Sequence>
    <Sequence from={CAST_SHEET_PAGE * 3} durationInFrames={CAST_SHEET_PAGE} name="Sweater">
      <SweaterPage />
    </Sequence>
  </AbsoluteFill>
);
