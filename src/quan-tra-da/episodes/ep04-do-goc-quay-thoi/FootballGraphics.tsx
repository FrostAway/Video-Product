import React from 'react';

import { PhoneCase13, type PhoneCase13Props } from '../../shared/props/PhoneCase13';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

export const FOOTBALL_GEOMETRY = { lineInnerX: -12, lineOuterX: 0, ballX: 17, ballRadius: 24 } as const;
export const FOOTBALL_VIEWS = { low: [13, -22], elevated: [43, -22], overhead: [90, 0] } as const;
type FootballView = keyof typeof FOOTBALL_VIEWS;

export const TouchlineGraphic: React.FC<{ view?: FootballView; guides?: boolean }> = ({
  view = 'low', guides = false,
}) => {
  const radians = Math.PI / 180;
  const [elevation, yaw] = FOOTBALL_VIEWS[view].map((angle) => angle * radians);
  const { lineInnerX, lineOuterX, ballX, ballRadius } = FOOTBALL_GEOMETRY;
  const project = (x: number, depth: number, height = 0) => {
    const across = x * Math.cos(yaw) - depth * Math.sin(yaw);
    const along = x * Math.sin(yaw) + depth * Math.cos(yaw);
    return { x: 206 + across, y: 144 + along * Math.sin(elevation) - height * Math.cos(elevation) };
  };
  const band = (from: number, to: number) =>
    [project(from, -800), project(to, -800), project(to, 800), project(from, 800)]
      .map(({ x, y }) => `${x},${y}`).join(' ');
  const ball = project(ballX, 0, ballRadius);
  const contact = project(ballX, 0);
  const outsideEdge = project(lineOuterX, 0);
  return (
    <svg width={420} height={256} viewBox="0 0 420 256" overflow="hidden" data-graphic={`ep04-touchline-${view}`}>
      <rect width={420} height={256} fill="#377E4A" />
      <polygon points={band(-1000, lineInnerX)} fill="#489454" />
      {[-360, -252, -144, 60, 168, 276].map((x) =>
        <polygon key={x} points={band(x, x + 41)} fill="#D6E9A0" opacity={0.09} />)}
      {Array.from({ length: 44 }, (_, i) => {
        const point = project(((i * 83) % 505) - 250, ((i * 147) % 740) - 370);
        return <path key={i} d={`M${point.x} ${point.y} l6 -2`} stroke="#285D3F" opacity={0.38} strokeWidth={2} />;
      })}
      <polygon points={band(lineInnerX, lineOuterX)} fill="#FFF9E8" />
      <ellipse cx={contact.x} cy={contact.y + 1} rx={20} ry={Math.max(3, 12 * Math.sin(elevation))} fill="#183B29" opacity={0.38} />
      {guides && <g stroke="#FFD77D" strokeWidth={2.5} strokeDasharray="5 4">
        <line x1={outsideEdge.x} y1={outsideEdge.y} x2={contact.x} y2={contact.y} />
        <line x1={contact.x} y1={contact.y} x2={ball.x} y2={ball.y} />
      </g>}
      <g transform={`translate(${ball.x} ${ball.y})`} stroke="#172820" strokeWidth={2.6} strokeLinejoin="round">
        <circle r={ballRadius} fill="#FFF9E8" />
        <path d="M-7 -6 3 -10 11 -2 7 8 -5 9 -11 1Z M-20 -11 -17 -15 -12 -10 -14 -5 -22 -4Z M14 -17 18 -12 14 -7 9 -10Z M-14 17 -7 21 -2 17 -5 12 -11 12Z M18 7 22 3 22 11 17 16 12 13Z" fill="#25372B" />
        <path d="M-7 -6-12-10 M11-2l6-5 M7 8l5 5 M-5 9l-1 6 M3-10l1-10" fill="none" strokeWidth={1.4} />
      </g>
      <rect x={16} y={15} width={128} height={24} rx={12} fill="#19392B" />
      <text x={80} y={32} fill="#FFF9E8" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={800} fontSize={13}>MINH HỌA LUẬT</text>
    </svg>
  );
};

export const REFEREE_HEADLINE = 'TRỌNG TÀI THỪA NHẬN SAI SÓT';

export const RefereeAdmission: React.FC<{ headline?: string }> = ({ headline = REFEREE_HEADLINE }) => (
  <svg width={420} height={420} viewBox="0 0 420 420" overflow="hidden" data-graphic="ep04-referee-admission">
    <rect width={420} height={420} fill="#F4E9D4" />
    <rect x={34} y={35} width={352} height={350} rx={22} fill="#FFF9EE" stroke="#263841" strokeWidth={4} />
    <path d="M35 115 H385 V57 Q385 35 362 35 H58 Q35 35 35 57Z" fill="#254958" />
    <text x={210} y={83} fill="#FFF9EE" textAnchor="middle" fontSize={25} fontWeight={800} fontFamily={VIETNAMESE_FONT_FAMILY}>MINH HỌA TIN</text>
    <g transform="translate(210 174)" stroke="#263841" strokeWidth={4} strokeLinejoin="round">
      <circle r={38} fill="#F1CB70" />
      <path d="M-28 12 -8 12A18 18 0 1 0 5-11 H-6 L-25 -1Z" fill="#FFFFF5" />
      <circle cx={10} cy={3} r={5} fill="#263841" stroke="none" />
      <path d="M13-24l6-9 M25-19l10-5" strokeLinecap="round" />
    </g>
    <foreignObject x={56} y={244} width={308} height={125}>
      <div style={{ color: '#263841', fontFamily: VIETNAMESE_FONT_FAMILY, fontWeight: 800, fontSize: 34, lineHeight: 1.16, textAlign: 'center', textWrap: 'balance' }}>{headline}</div>
    </foreignObject>
  </svg>
);

export const OdegaardIllustration: React.FC = () => (
  <svg width={420} height={256} viewBox="0 0 420 256" overflow="hidden" data-graphic="ep04-symbolic-handball">
    <rect width={420} height={256} fill="#3F8651" />
    <path d="M0 208H388V50H0 M0 160H286V90H0" fill="none" stroke="#E7F0D6" strokeWidth={5} opacity={0.82} />
    <ellipse cx={184} cy={224} rx={82} ry={14} fill="#245333" opacity={0.38} />
    <g stroke="#252522" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M154 172l-17 39-25 12 37 0 27-31 14 18 28 9 18-7-27-20-11-26Z" fill="#F6EDDB" />
      <path d="M145 145l6 36 47-2 10-33Z" fill="#FBF7EB" />
      <path d="M142 115l-25 34-13-7 21-39 M198 105l25 35 30-10 3 13-35 16-35-27" fill="#DDA97C" />
      <path d="M146 96l-23 8-7 16 27 13 M191 99l14 4 14 25-21 16" fill="#F1EEE5" />
      <path d="M145 96q23 16 43 0l14 15 5 51q-30 11-62-1l-5-47Z" fill="#C83A3A" />
      <circle cx={168} cy={72} r={27} fill="#DDA97C" />
      <path d="M143 70q-3-31 24-30 21 0 30 19-20 0-27-7-5 13-27 18Z" fill="#6B4B37" />
      <circle cx={271} cy={128} r={16} fill="#F6F0DF" />
      <path d="M266 122l9-2 5 7-6 7-8-4Z" fill="#252522" strokeWidth={2} />
    </g>
    <path d="M258 104l3 10 M282 101l-5 11 M293 120l-11 2" stroke="#FFD565" strokeWidth={4} strokeLinecap="round" />
    <g fill="#FFF9E8" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={800}>
      <text x={334} y={65} fontSize={38}>2023</text>
      <text x={306} y={231} fontSize={14}>MINH HỌA TƯỢNG TRƯNG</text>
    </g>
  </svg>
);

export type EpisodePhoneState = 'touchline_replay' | 'referee_admission' | 'odegaard_2023';

export function episodePhoneGrip(turn: number) {
  const phoneScreen = turn < 0;
  return {
    phoneScreen,
    gripMode: phoneScreen ? 'grip_palm_open' as const : 'grip_back' as const,
    phoneWidth: Math.max(0.16, Math.abs(turn)),
    // As the screen turns forward, show the supporting hand below the bottom bezel.
    phoneOffsetY: 7 * Math.min(0, turn),
  };
}

export const EpisodePhoneScreen: React.FC<{ state: EpisodePhoneState }> = ({ state }) => {
  const referee = state === 'referee_admission';
  return (
    <svg width={24} height={40} viewBox="0 0 240 400" data-phone-state={state}>
      <rect width={240} height={400} fill={referee ? '#F4E9D4' : '#17342C'} />
      {referee
        ? <g transform="translate(0 80) scale(.5714)"><RefereeAdmission /></g>
        : <g transform="translate(0 105) scale(.5714)">
            {state === 'touchline_replay' ? <TouchlineGraphic /> : <OdegaardIllustration />}
          </g>}
      <path d="M90 365h60" stroke={referee ? '#263841' : '#F4E9D4'} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

export const EpisodePhone: React.FC<{
  state: EpisodePhoneState;
} & Pick<PhoneCase13Props, 'anchor' | 'scale' | 'rotationDeg'>> = ({
  state, anchor = 'grip', ...props
}) => (
  <PhoneCase13 {...props} side="screen" anchor={anchor} screen={<EpisodePhoneScreen state={state} />} />
);
