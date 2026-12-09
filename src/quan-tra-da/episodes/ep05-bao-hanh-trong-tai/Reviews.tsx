import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CharacterView } from '@pinla/character-kit/types';
import { ChuBay, Hung, Luc, Minh, TuanLegacy as Tuan } from '../../characters';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { DebtLedgerCloseUp } from '../../shared/props/DebtLedger';
import { EpisodeEndCard } from '../../shared/EndCard';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { CannonPrint } from '../../shared/prints/CannonPrint';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { getLowTableSurface, LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { expressions, luc_ep05_outfit } from './appearance';
import { GLASS_CONTACT_SEC, GlassBreak, type GlassGeometry } from './Effects';
import { CayReview, GestureReview, RiseReview, SipReview } from './MotionReviews';
import { MuseumDisplayCase, ServiceNotebook, WarrantyPhone, warrantyScreenStates, type ServiceHighlight } from './Props';

const views: readonly CharacterView[] = ['front', 'three_quarter_left', 'three_quarter_right', 'side_left', 'side_right', 'back'];
const viewNames = ['Chính diện', 'Ba phần tư trái', 'Ba phần tư phải', 'Nghiêng trái', 'Nghiêng phải', 'Mặt sau'];

const cast = [
  { name: 'Hùng', component: Hung, moods: expressions.hung, outfit: undefined, print: <CannonPrint flipX /> },
  { name: 'Minh', component: Minh, moods: expressions.minh, outfit: undefined, print: <LongNeckBirdPrint /> },
  { name: 'Tuấn', component: Tuan, moods: expressions.tuan, outfit: undefined, print: <DevilFacePrint /> },
  { name: 'Lực', component: Luc, moods: expressions.luc, outfit: luc_ep05_outfit, print: undefined },
  { name: 'Chú Bảy', component: ChuBay, moods: expressions.chu_bay, outfit: undefined, print: undefined },
] as const;

const bg = '#222C36';
const text = '#F7EBD9';
const board = (children: React.ReactNode, color = bg) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fontFamily={VIETNAMESE_FONT_FAMILY}>{children}</svg>
  </AbsoluteFill>
);
const heading = (title: string, note?: string) => (
  <g textAnchor="middle">
    <text x={WIDTH / 2} y={215} fontSize={54} fontWeight={900} fill={text}>{title}</text>
    {note && <text x={WIDTH / 2} y={276} fontSize={32} fill="#BDC9CF">{note}</text>}
  </g>
);

export const REVIEW_PAGE_FRAMES = 2 * FPS;
export const CHARACTER_REVIEW_FRAMES = 2 * cast.length * REVIEW_PAGE_FRAMES;

export const CharacterReview: React.FC = () => {
  const page = Math.floor(useCurrentFrame() / REVIEW_PAGE_FRAMES);
  const { component: Actor, name, moods, outfit, print } = cast[page % cast.length];
  const faces = page >= cast.length;
  const cells = faces ? Object.entries(moods).map(([label, props]) => ({ label, props, view: 'front' as const }))
    : views.map((view, i) => ({ label: viewNames[i], props: {}, view }));
  const tileH = faces ? 323 : 422;
  return board(<>
    {heading(name, faces ? 'Biểu cảm' : 'Góc nhìn và trang phục')}
    {cells.map(({ label, props, view }, i) => {
      const x = 93 + (i % 2) * 454;
      const y = 321 + Math.floor(i / 2) * tileH;
      return <g key={label}>
        <rect x={x} y={y} width={437} height={tileH - 16} rx={15} fill="#DADED9" />
        <svg x={x} y={y} width={437} height={tileH - 65} viewBox={faces ? '0 -30 420 258' : '0 -41 420 425'}>
          {!faces && i % 3 === 0 && <PlasticStool x={210} y={304} scale={0.72} />}
          <Actor instanceId={`ep05-cast-${page}-${i}`} x={210} y={faces ? 337 : 224} scale={faces ? 1.21 : 0.87}
            view={view} outfit={outfit} gesture={faces || i % 3 !== 0 ? 'idle' : 'sit_low_stool'}
            tshirtPrint={print ? { component: print, wear: 0.2 } : undefined} freezePose {...props} />
        </svg>
        <text x={x + 218.5} y={y + tileH - 34} textAnchor="middle" fill="#222C36" fontSize={24} fontWeight={700}>
          {faces ? label.replace(/_/g, ' ') : label}
        </text>
      </g>;
    })}
  </>);
};

const highlights: readonly ServiceHighlight[] = ['basic_heading', 'basic_penalty', 'basic_goal', 'premium_heading', 'premium_penalty', 'premium_goal'];
export const PROP_REVIEW_FRAMES = 9 * REVIEW_PAGE_FRAMES;

export const PropReview: React.FC = () => {
  const frame = useCurrentFrame();
  const page = Math.floor(frame / REVIEW_PAGE_FRAMES);
  const phase = frame % REVIEW_PAGE_FRAMES;
  if (page === 7) return board(<DebtLedgerCloseUp entries={['Minh – Vỡ cốc: 30.000đ']} pointerIndex={0} />);
  if (page === 8) return board(<>{heading('Hiện vật bóng đá', 'Phương án insert S18')}
    <g transform={`translate(540 926) scale(${1.35 + 0.07 * phase / REVIEW_PAGE_FRAMES})`}><MuseumDisplayCase /></g></>);
  if (page < 2) return board(<>{heading('Sổ trả góp', page === 0 ? 'Bìa và động tác mở' : 'Hai gói dịch vụ VAR')}
    <g transform={`translate(540 900) scale(${page === 0 ? 11 : 14})`}>
      <ServiceNotebook state={page === 0 ? (phase < 13 ? 'closed' : 'opening') : 'open'}
        progress={Math.min(1, Math.max(0, (phase - 13) / 32))}
        highlight={page === 1 ? highlights[Math.min(5, Math.floor(phase / 10))] : undefined} />
    </g></>);
  const phoneState = warrantyScreenStates[page - 2];
  const labels = ['Chờ cuộc gọi', 'Đang kết nối', 'Đã kết nối', 'Đã bật loa', 'Đã kết thúc'];
  return board(<>{heading('Màn hình tổng đài', labels[page - 2])}
    <g transform="translate(540 930) scale(20)"><WarrantyPhone state={phoneState} /></g></>);
};

const breakTable = { x: 350, y: 905, scale: 2.05 };
const glassScene: GlassGeometry = {
  start: { x: 493, y: 936 }, edgeX: getLowTableSurface(breakTable.x, breakTable.y, breakTable.scale).rightX,
  groundY: 1310, scale: 2,
};
export const GlassReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const bump = interpolate(time, [GLASS_CONTACT_SEC, GLASS_CONTACT_SEC + 0.1, GLASS_CONTACT_SEC + 0.24], [0, -15, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return board(<>
    <Pavement lighting="day" />
    <rect width={WIDTH} height={360} fill={bg} />
    {heading('Cốc trà rơi và vỡ', 'Thử nghiệm va chạm')}
    <LowTable {...breakTable} x={breakTable.x + bump} />
    <GlassBreak time={time} geometry={glassScene} />
    <path d={`M 70 ${glassScene.groundY} H 1000`} stroke="#572F27" strokeDasharray="9 10" opacity={0.6} strokeWidth={3} />
  </>, '#BA7961');
};

export const MOTION_REVIEW_FRAMES = 19 * FPS;
export const TeaSpitReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return board(<>{heading('Uống trà và phun trà')}<SipReview frame={frame} fps={fps} /></>);
};
export const MotionReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titles = ['Ngón cái và ngón trỏ', 'Mở sổ và đưa ra', 'Cầm điện thoại',
    'Ôm đầu và nín cười', 'Hít thở khi ngồi', 'Uống trà và phun trà', 'Đứng dậy', 'Cay và độc thoại'];
  const page = frame < 10 * fps ? Math.floor(frame / (2 * fps)) : 5 + Math.floor((frame - 10 * fps) / (3 * fps));
  return board(<>
    {heading(titles[page])}
    {page < 5 ? <GestureReview frame={frame} />
      : page === 5 ? <SipReview frame={frame - 10 * fps} fps={fps} />
      : page === 6 ? <RiseReview frame={frame - 13 * fps} />
      : <CayReview frame={frame - 16 * fps} fps={fps} />}
  </>);
};

const treatment = [
  ['ANH TÀI', 'Đã cố gắng hết sức'],
  ['HÀNG CÔNG', 'Không tìm thấy'],
  ['KẾT QUẢ XỬ LÝ', 'Không cứu được'],
] as const;

export const WarrantyEndCardReview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return board(<>
    <EpisodeEndCard shotTimeSec={frame / fps} />
    <g textAnchor="middle" opacity={Math.min(1, frame / (0.2 * fps))}>
      <text x={540} y={258} fontSize={37} letterSpacing={3} fontWeight={800} fill="#F4EBD0">QUÁN TRÀ ĐÁ – TẬP 5</text>
      <text x={540} y={366} fontSize={72} fontWeight={900} fill="#FFFFFF">BẢO HÀNH TRỌNG TÀI</text>
      <rect x={126} y={465} width={828} height={859} rx={20} fill="#F4EBD0" />
      <text x={540} y={574} fill="#293850" fontSize={40} fontWeight={900}>PHIẾU XỬ LÝ BẢO HÀNH</text>
      <path d="M 192 625 H 888" stroke="#A79471" strokeWidth={3} strokeDasharray="8 10" />
      {treatment.map(([label, result], i) => (
        <g key={label} transform={`translate(540 ${710 + 164 * i})`}>
          <text y={0} fill="#5B4D3A" fontSize={30} fontWeight={800}>{label}</text>
          <text y={61} fill={i === 2 ? '#A32D34' : '#293850'} fontSize={51} fontWeight={900}>{result}</text>
        </g>
      ))}
      <rect x={206} y={1191} width={668} height={81} rx={12} fill="#222F43" />
      <text x={540} y={1245} fill="#FFFFFF" fontSize={36} fontWeight={900}>CHELSEA 3–0 LIVERPOOL</text>
    </g>
  </>, '#000');
};
