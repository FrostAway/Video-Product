import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FPS } from '../constants';
import { BPM, barIndex, beatInBar, pulse } from '../timeline/beat';
import { seamAt } from '../timeline/seamKeys';
import { HITS, REUNION_PALETTE_FROM_SHOT, montageCuts, type Shot } from '../timeline/timeline';
import { Seam } from '../core/Seam';
import { HEIGHT, WIDTH } from '../constants';

/** Debug-only UI font for the animatic (final on-screen text uses Caveat). */
const UI_FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

const PALETTE = {
  huyDeep: '#1E2A4A', // night navy (frame-left, cool)
  huyLight: '#6C8EBF', // pale blue
  maiDeep: '#7A3A22', // darkened burnt orange (frame-right, warm)
  maiLight: '#F4B942', // sunny yellow
  reunionA: '#F2A07B',
  reunionB: '#F4B942',
};

const timecode = (frame: number) => {
  const s = Math.floor(frame / FPS);
  const f = frame % FPS;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${String(f).padStart(2, '0')}`;
};

const HIT_WINDOW = 12;

/**
 * Animatic placeholder for one shot. Rendered inside a <Sequence> that starts at the shot,
 * so useCurrentFrame() is shot-local; the global frame is shot.from + local.
 */
export const PlaceholderShot: React.FC<{ shot: Shot }> = ({ shot }) => {
  const local = useCurrentFrame();
  const global = shot.from + local;
  const reunion = shot.n >= REUNION_PALETTE_FROM_SHOT;
  const split = shot.layout === 'split';
  const seam = seamAt(shot.n, local);
  const beatPulse = pulse(global, 0.45);
  const activeHit = (Object.entries(HITS) as [string, number][]).find(([, f]) => global >= f && global < f + HIT_WINDOW);

  const cuts = montageCuts(shot.n);
  const cutIndex = cuts.filter((c) => c <= local).length - 1;
  const onCut = cuts.includes(local);

  const leftBg = reunion ? PALETTE.reunionA : PALETTE.huyDeep;
  const rightBg = reunion ? PALETTE.reunionB : PALETTE.maiDeep;
  const ink = reunion ? '#3A1E14' : '#F5F1EA';

  return (
    <AbsoluteFill style={{ fontFamily: UI_FONT, color: ink }}>
      {split ? (
        <>
          {/* frame-left half: Huy, cool */}
          <AbsoluteFill style={{ width: '50%', background: `linear-gradient(160deg, ${leftBg}, #0E1424)` }} />
          {/* frame-right half: Mai, warm */}
          <AbsoluteFill style={{ left: '50%', width: '50%', background: `linear-gradient(200deg, ${rightBg}, #2A140C)` }} />
          <div style={{ position: 'absolute', left: 60, bottom: 150, fontSize: 34, color: PALETTE.huyLight, letterSpacing: 4 }}>
            HUY · frame-left
          </div>
          <div style={{ position: 'absolute', right: 60, bottom: 150, fontSize: 34, color: PALETTE.maiLight, letterSpacing: 4, textAlign: 'right' }}>
            MAI · frame-right
          </div>
        </>
      ) : (
        <AbsoluteFill
          style={{
            background: reunion
              ? `linear-gradient(90deg, ${PALETTE.reunionA}, ${PALETTE.reunionB})`
              : `linear-gradient(90deg, ${PALETTE.huyDeep}, #3A2A3A 50%, ${PALETTE.maiDeep})`,
          }}
        />
      )}

      {seam && (
        <AbsoluteFill>
          <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ overflow: 'visible' }}>
            <Seam state={seam} globalFrame={global} seed={`animatic-${shot.n}`} />
          </svg>
        </AbsoluteFill>
      )}

      {/* Montage: white flash on each internal cut */}
      {onCut && <AbsoluteFill style={{ backgroundColor: '#FFFFFF', opacity: 0.35 }} />}

      {/* Shot header */}
      <div style={{ position: 'absolute', top: 50, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 30, letterSpacing: 8, opacity: 0.75 }}>
          ACT {shot.act} · {shot.section.toUpperCase()} · {split ? 'SPLIT' : 'FULL FRAME'}
          {cuts.length > 0 && ` · MONTAGE CUT ${cutIndex + 1}/${cuts.length}`}
        </div>
        <div style={{ fontSize: 190, fontWeight: 800, lineHeight: 1.05 }}>{String(shot.n).padStart(2, '0')}</div>
        <div style={{ fontSize: 32, maxWidth: 1300, margin: '0 auto', opacity: 0.9 }}>{shot.note}</div>
      </div>

      {/* Hit banner */}
      {activeHit && (
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: 80,
            fontWeight: 800,
            color: '#FF4D4D',
            opacity: 1 - (global - activeHit[1]) / HIT_WINDOW,
          }}
        >
          ● {activeHit[0]}
        </div>
      )}

      {/* Beat indicator: 4 dots, current beat pulses */}
      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28 }}>
        {[0, 1, 2, 3].map((b) => {
          const on = b === beatInBar(global);
          return (
            <div
              key={b}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                background: on ? '#FFFFFF' : 'rgba(255,255,255,0.18)',
                transform: `scale(${on ? 1 + 0.6 * beatPulse : 1})`,
              }}
            />
          );
        })}
      </div>

      {/* Footer: frames, timecode, beat */}
      <div style={{ position: 'absolute', bottom: 60, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontSize: 28, fontVariantNumeric: 'tabular-nums' }}>
        <span>
          {timecode(global)} · frame {global} · local {local}/{shot.durationInFrames - 1}
        </span>
        <span>
          {shot.id} [{shot.from}–{shot.to}) · bar {barIndex(global) + 1} beat {beatInBar(global) + 1} · {BPM} BPM
        </span>
      </div>
      <div style={{ position: 'absolute', bottom: 30, left: 60, right: 60, height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4 }}>
        <div style={{ width: `${(local / Math.max(1, shot.durationInFrames - 1)) * 100}%`, height: '100%', background: ink, borderRadius: 4 }} />
      </div>
    </AbsoluteFill>
  );
};
