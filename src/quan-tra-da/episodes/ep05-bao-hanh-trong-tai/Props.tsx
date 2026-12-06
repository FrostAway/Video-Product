import React from 'react';
import { InstallmentNotebook } from '../../shared/props/InstallmentNotebook';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';

export type ServiceHighlight = `${'basic' | 'premium'}_${'heading' | 'penalty' | 'goal'}`;

const plans = [
  { id: 'basic', title: 'GÓI CƠ BẢN', goal: '×', x: -13 },
  { id: 'premium', title: 'GÓI CAO CẤP', goal: '✓', x: 13 },
] as const;

const lines = (title: string, goal: string) => [
  { id: 'heading', text: title, y: -3, fontSize: 2.12 },
  { id: 'penalty', text: '✓ Hỗ trợ tránh penalty', y: 2.3, fontSize: 1.84 },
  { id: 'goal', text: `${goal} Hỗ trợ ghi bàn`, y: 7, fontSize: 1.84 },
] as const;

export const RefereeServicePages: React.FC<{ highlight?: ServiceHighlight }> = React.memo(({ highlight }) => (
  <g data-asset="referee_service_pages" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY} fill="#2B3A67">
    {plans.map(({ id, x, title, goal }) => (
      <g key={id} transform={`translate(${x} 0)`}>
        <text y={-10} fontSize={1.96} fontWeight={800}>DỊCH VỤ VAR</text>
        {lines(title, goal).map((line) => {
          const active = highlight === `${id}_${line.id}`;
          return <g key={line.id}>
            <rect x={-11.4} y={line.y - 2.5} width={22.8} height={3.8} rx={0.9} fill="#EFC65B" opacity={active ? 0.72 : 0} />
            <text y={line.y} fontSize={line.fontSize} fontWeight={line.id === 'heading' ? 900 : 650}
              fontStyle={line.id === 'heading' ? 'normal' : 'italic'}>{line.text}</text>
          </g>;
        })}
        <g transform="translate(0 11.3) rotate(-6)">
          <rect x={-7.7} y={-2.1} width={15.4} height={4.1} rx={0.7} fill="none" stroke="#B93F3F" strokeWidth={0.4} />
          <text y={0.8} fill="#B93F3F" fontSize={1.9} fontWeight={900}>CÓ TRẢ GÓP</text>
        </g>
      </g>
    ))}
  </g>
));

/** Contact points in the shared spread's local units, before its view transform. */
export const serviceNotebookAnchors = {
  support: { x: 5, y: 20 }, openCover: { x: -28, y: 4 },
  table: { x: 0, y: 15 }, offer: { x: 26, y: 13 },
  basicHeading: { x: -13, y: -3 }, premiumHeading: { x: 13, y: -3 },
  basicPenalty: { x: -13, y: 2.3 }, premiumPenalty: { x: 13, y: 2.3 },
  basicGoal: { x: -13, y: 7 }, premiumGoal: { x: 13, y: 7 },
} as const;

export const ServiceNotebook: React.FC<{
  state?: 'closed' | 'opening' | 'open' | 'on_table' | 'held_out';
  progress?: number;
  highlight?: ServiceHighlight;
}> = ({ state = 'open', progress = 1, highlight }) => {
  const open = state === 'opening' ? Math.max(0, Math.min(1, progress)) : 1;
  if (state === 'closed' || open === 0) return <InstallmentNotebook state="closed" />;
  return (
    <g transform={state === 'on_table' ? 'scale(1 .44)' :
      state === 'opening' ? `scale(${0.43 + 0.57 * open} 1)` : undefined}>
      <InstallmentNotebook state="held" strokeWidth={1.1} spread={<RefereeServicePages highlight={highlight} />} />
    </g>
  );
};

export type WarrantyScreenState = 'idle' | 'dialing' | 'connected' | 'speaker_on' | 'ended';
export const warrantyScreenStates: readonly WarrantyScreenState[] = ['idle', 'dialing', 'connected', 'speaker_on', 'ended'];
const phoneStatus: Record<WarrantyScreenState, string> = {
  idle: 'Sẵn sàng', dialing: 'Đang kết nối...', connected: 'Đã kết nối',
  speaker_on: 'Đã kết nối', ended: 'Đã kết thúc',
};

/** Screen content in PhoneCase13's 24×40 viewport. Omit activity for the hook. */
export const WarrantyCallScreen: React.FC<{ state: WarrantyScreenState; activity?: number }> = ({ state, activity }) => (
  <g data-asset="warranty_call_screen" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY}>
    <rect width={24} height={40} fill="#10283C" />
    <text x={12} y={6} fontSize={2.12} fontWeight={900} fill="#EAF5FA">TỔNG ĐÀI</text>
    <text x={12} y={9.1} fontSize={2.12} fontWeight={900} fill="#EAF5FA">BẢO HÀNH</text>
    <text x={12} y={15} fontSize={2.12} fill="#BEE6D9">{phoneStatus[state]}</text>
    {state === 'speaker_on' && activity !== undefined && Array.from({ length: 7 }, (_, i) => {
      const height = 0.7 + 3.7 * Math.abs(Math.sin(activity + i * 1.3));
      return <rect key={i} x={6.1 + i * 1.75} y={21.5 - height / 2} width={0.7} height={height} rx={0.35} fill="#8BE0C5" />;
    })}
    <circle cx={6} cy={30.1} r={3.25} fill={state === 'speaker_on' ? '#A3E4CA' : '#314D63'} />
    <path d="M 4.5 29.5 H 5.6 L 7.2 28.3 V 31.9 L 5.6 30.7 H 4.5 Z"
      fill={state === 'speaker_on' ? '#10283C' : '#F4FAFC'} />
    <circle cx={18} cy={30.1} r={3.25} fill="#B63C4B" />
    <path d="M 16 30.4 Q 18 28.7 20 30.4" stroke="#fff" strokeWidth={0.95} strokeLinecap="round" fill="none" />
    <text x={6} y={36.7} fill="#EAF5FA" fontSize={1.64}>Loa</text>
    <text x={18} y={36.7} fill="#EAF5FA" fontSize={1.64}>Kết thúc</text>
  </g>
);

export const WarrantyPhone: React.FC<{ state: WarrantyScreenState; activity?: number }> = ({ state, activity }) => (
  <PhoneCase13 side="screen" anchor="center" strokeWidth={0.9}
    screen={<WarrantyCallScreen state={state} activity={activity} />} />
);

export const MuseumDisplayCase: React.FC = () => (
  <g data-asset="museum_display_case" textAnchor="middle" fontFamily={VIETNAMESE_FONT_FAMILY}>
    <path d="M -130 -240 H 130 L 310 130 H -310 Z" fill="#C49A54" opacity={0.18} />
    <rect x={-280} y={-175} width={560} height={360} rx={12} fill="#5C625E" fillOpacity={0.37} stroke="#C2CBC4" strokeWidth={4} />
    <path d="M -260 -150 L -215 -100 M -257 -133 L -224 -160 M -246 -140 Q -237 -143 -233 -151 M -242 -134 Q -226 -135 -222 -148"
      fill="none" stroke="#D7D8C9" strokeWidth={2} opacity={0.55} />
    <path d="M -226 123 Q 0 100 226 123" stroke="#D8B480" opacity={0.38} strokeWidth={7} strokeDasharray="2 14" />
    <g data-asset="museum_usb" transform="translate(0 -5) rotate(-10)">
      <rect x={63} y={-22} width={56} height={44} rx={4} fill="#B5A99B" />
      <path d="M 102 -13 V -4 M 102 4 V 13" stroke="#3F3B37" strokeWidth={7} />
      <rect x={-113} y={-40} width={200} height={80} rx={14} fill="#4C3730" stroke="#201A19" strokeWidth={4} />
      <text x={-14} y={1} fill="#F0E5CA" fontSize={24} fontWeight={800}>ØDEGAARD</text>
      <text x={-14} y={24} fill="#F0E5CA" fontSize={17}>2023</text>
    </g>
    <rect x={-302} y={154} width={604} height={114} rx={8} fill="#543927" stroke="#221C1B" strokeWidth={5} />
    <rect x={-185} y={172} width={370} height={72} rx={4} fill="#D6B474" />
    <text y={203} fill="#2B241D" fontSize={23} fontWeight={900}>HIỆN VẬT BÓNG ĐÁ</text>
    <text y={227} fill="#2B241D" fontSize={17} fontWeight={700}>NĂM 2023</text>
  </g>
);
