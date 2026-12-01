import { getWaveformPortion, useAudioData } from '@remotion/media-utils';
import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, FPS, TOTAL_FRAMES, WIDTH } from '../constants';
import {
  BEAT_OFFSET,
  BPM,
  FRAMES_PER_BEAT,
  barIndex,
  beatFrame,
  beatInBar,
  beatPosition,
  pulse,
} from '../timeline/beat';
import { HITS, SECTIONS, SHOTS, sectionAt, shotAt } from '../timeline/timeline';

const UI_FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
/** Visible window around the playhead, in frames (±). */
const HALF_WINDOW = 90;
const WAVE_TOP = 260;
const WAVE_H = 420;
const OVERVIEW_TOP = 860;
const OVERVIEW_H = 120;

const SECTION_COLORS = ['#2E4A7A', '#3F6FAA', '#6C8EBF', '#9A7BD0', '#F4B942', '#D9734E', '#3F6FAA', '#6C8EBF', '#F4B942', '#7A5A9A', '#2E3A55', '#8A6FB0', '#F2A07B', '#B0865A'];

/**
 * Studio tool to check BPM / BEAT_OFFSET and timeline marks against the waveform.
 * Top: zoomed waveform (±3 s) with beat grid (thin), bar lines (thick), shot cuts (cyan),
 * section starts (yellow) and hits (red). Bottom: whole-song overview with sections.
 * Play it with sound: the big circle must flash exactly on the kick/snare.
 */
export const BeatCalibrator: React.FC = () => {
  const frame = useCurrentFrame();
  const audioData = useAudioData(staticFile(AUDIO_SRC));

  const overview = useMemo(() => {
    if (!audioData) return [];
    return getWaveformPortion({
      audioData,
      startTimeInSeconds: 0,
      durationInSeconds: TOTAL_FRAMES / FPS,
      numberOfSamples: 960,
    });
  }, [audioData]);

  const windowStart = frame - HALF_WINDOW;
  const pxPerFrame = WIDTH / (HALF_WINDOW * 2);
  const xOf = (f: number) => (f - windowStart) * pxPerFrame;

  const zoomed = useMemo(() => {
    if (!audioData) return [];
    const startSec = Math.max(0, windowStart / FPS);
    const endSec = Math.min(audioData.durationInSeconds, (frame + HALF_WINDOW) / FPS);
    if (endSec <= startSec) return [];
    return getWaveformPortion({
      audioData,
      startTimeInSeconds: startSec,
      durationInSeconds: endSec - startSec,
      numberOfSamples: Math.max(1, Math.round((endSec - startSec) * FPS * 2)),
    }).map((s, i, arr) => ({
      x: xOf(startSec * FPS + ((i + 0.5) / arr.length) * (endSec - startSec) * FPS),
      amp: s.amplitude,
    }));
    // xOf only depends on `frame` (via windowStart), so [audioData, frame] is complete.
  }, [audioData, frame]);

  const firstBeat = Math.ceil(beatPosition(windowStart));
  const lastBeat = Math.floor(beatPosition(frame + HALF_WINDOW));
  const beats: number[] = [];
  for (let b = firstBeat; b <= lastBeat; b++) beats.push(b);

  const inWindow = (f: number) => f >= windowStart && f <= frame + HALF_WINDOW;
  const p = pulse(frame, 0.4);
  const isBar = beatInBar(frame) === 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B0E14', color: '#E8ECF2', fontFamily: UI_FONT }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      {/* Header */}
      <div style={{ position: 'absolute', top: 30, left: 50, fontSize: 34, fontVariantNumeric: 'tabular-nums' }}>
        <b>ALLF Beat Calibrator</b> · BPM {BPM} · BEAT_OFFSET {BEAT_OFFSET} f · {FRAMES_PER_BEAT.toFixed(2)} f/beat
        <div style={{ fontSize: 28, opacity: 0.8, marginTop: 8 }}>
          frame {frame} · {(frame / FPS).toFixed(2)} s · bar {barIndex(frame) + 1} beat {beatInBar(frame) + 1} · {shotAt(Math.min(frame, TOTAL_FRAMES - 1)).id} ·{' '}
          {sectionAt(Math.min(frame, TOTAL_FRAMES - 1)).id}
        </div>
      </div>

      {/* Beat flash */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          right: 70,
          width: 150,
          height: 150,
          borderRadius: 75,
          background: isBar ? '#FF5A5A' : '#FFFFFF',
          opacity: 0.15 + 0.85 * p,
          transform: `scale(${0.8 + 0.3 * p})`,
        }}
      />

      {/* Zoomed waveform with markers */}
      <svg style={{ position: 'absolute', top: WAVE_TOP, left: 0 }} width={WIDTH} height={WAVE_H}>
        <rect width={WIDTH} height={WAVE_H} fill="#121722" />
        {beats.map((b) => {
          const x = xOf(beatFrame(b));
          const bar = ((b % 4) + 4) % 4 === 0;
          return <line key={`b${b}`} x1={x} x2={x} y1={0} y2={WAVE_H} stroke={bar ? '#8FA3C7' : '#3A4560'} strokeWidth={bar ? 3 : 1} />;
        })}
        {zoomed.map((s, i) => (
          <line key={i} x1={s.x} x2={s.x} y1={WAVE_H / 2 - s.amp * WAVE_H * 0.48} y2={WAVE_H / 2 + s.amp * WAVE_H * 0.48} stroke="#C9D4E6" strokeWidth={2} />
        ))}
        {SHOTS.filter((s) => inWindow(s.from)).map((s) => (
          <g key={s.id}>
            <line x1={xOf(s.from)} x2={xOf(s.from)} y1={0} y2={WAVE_H} stroke="#38D6E8" strokeWidth={2} strokeDasharray="8 6" />
            <text x={xOf(s.from) + 6} y={WAVE_H - 12} fill="#38D6E8" fontSize={22}>
              {s.id} {s.from}
            </text>
          </g>
        ))}
        {SECTIONS.filter((s) => inWindow(s.from)).map((s) => (
          <g key={s.id}>
            <line x1={xOf(s.from)} x2={xOf(s.from)} y1={0} y2={WAVE_H} stroke="#F4D35E" strokeWidth={3} />
            <text x={xOf(s.from) + 6} y={30} fill="#F4D35E" fontSize={26}>
              {s.id} {s.from}
            </text>
          </g>
        ))}
        {(Object.entries(HITS) as [string, number][]).filter(([, f]) => inWindow(f)).map(([id, f]) => (
          <g key={id}>
            <line x1={xOf(f)} x2={xOf(f)} y1={0} y2={WAVE_H} stroke="#FF5A5A" strokeWidth={4} />
            <text x={xOf(f) + 6} y={62} fill="#FF5A5A" fontSize={26} fontWeight={700}>
              {id} {f}
            </text>
          </g>
        ))}
        {/* Playhead */}
        <line x1={WIDTH / 2} x2={WIDTH / 2} y1={0} y2={WAVE_H} stroke="#FFFFFF" strokeWidth={2} />
      </svg>
      <div style={{ position: 'absolute', top: WAVE_TOP + WAVE_H + 14, left: 50, fontSize: 22, opacity: 0.7 }}>
        ±{HALF_WINDOW / FPS}s window · thin grey = beat · thick = bar (grid bar 0 = beat 0) · cyan = shot cut · yellow = section · red = hit
      </div>

      {/* Whole-song overview */}
      <svg style={{ position: 'absolute', top: OVERVIEW_TOP, left: 0 }} width={WIDTH} height={OVERVIEW_H}>
        {SECTIONS.map((s, i) => (
          <rect key={s.id} x={(s.from / TOTAL_FRAMES) * WIDTH} width={(s.durationInFrames / TOTAL_FRAMES) * WIDTH} y={0} height={OVERVIEW_H} fill={SECTION_COLORS[i % SECTION_COLORS.length]} opacity={0.35} />
        ))}
        {overview.map((s, i) => {
          const x = ((i + 0.5) / overview.length) * WIDTH;
          return <line key={i} x1={x} x2={x} y1={OVERVIEW_H / 2 - s.amplitude * OVERVIEW_H * 0.48} y2={OVERVIEW_H / 2 + s.amplitude * OVERVIEW_H * 0.48} stroke="#DDE4F0" strokeWidth={1.5} />;
        })}
        {(Object.values(HITS) as number[]).map((f) => (
          <line key={f} x1={(f / TOTAL_FRAMES) * WIDTH} x2={(f / TOTAL_FRAMES) * WIDTH} y1={0} y2={OVERVIEW_H} stroke="#FF5A5A" strokeWidth={2} />
        ))}
        <line x1={(frame / TOTAL_FRAMES) * WIDTH} x2={(frame / TOTAL_FRAMES) * WIDTH} y1={0} y2={OVERVIEW_H} stroke="#FFFFFF" strokeWidth={3} />
      </svg>
    </AbsoluteFill>
  );
};
