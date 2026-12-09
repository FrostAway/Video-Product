import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ChuBay, Hung, Luc, Minh, TuanLegacy as Tuan } from '../../characters';
import { FPS, HEIGHT, WIDTH } from '../../series.config';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { Banknote } from './Banknote';
import { ArchaeologyStone, ExcavationBrush, ExcavationScene } from './Excavation';
import { EP04_REVIEW_FACES } from './expressions';
import { EpisodePhone, OdegaardIllustration, TouchlineGraphic } from './FootballGraphics';
import { MasterStage } from './MasterStage';
import { EP04_ARCHAEOLOGIST } from './poses';
import { EP04_PAYMENT } from './staging';

const PAGE_SECONDS = 5;
const PAGE_FRAMES = FPS * PAGE_SECONDS;
export const EP04_REVIEW_FRAMES = 6 * PAGE_FRAMES;

const ink = '#21312C';
const muted = '#4D645A';
const cream = '#EFEBDD';
const paper = '#FAF7EF';
const line = '#CBD2BC';
const headings = ['Bố cục quán trà', 'Chú Bảy thu tiền', 'Bóng và màn hình điện thoại', 'Minh đi khảo cổ', 'Tờ mười nghìn', 'Biểu cảm nhân vật'];

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string }> = ({
  x, y, children, size = 25, color = ink,
}) => <text x={x} y={y} fill={color} fontSize={size} fontWeight={750}>{children}</text>;

const Card: React.FC<{
  x: number; y: number; w: number; h: number; label?: string; children: React.ReactNode;
}> = ({ x, y, w, h, label, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={24} fill={paper} stroke={line} strokeWidth={2} />
    {label && <Label x={24} y={44}>{label}</Label>}
    {children}
  </g>
);

function RouteGuides() {
  const points = (route: readonly { x: number; y: number }[]) => route.map(({ x, y }) => `${x},${y}`).join(' ');
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={points(EP04_PAYMENT.counterApproach)} stroke="#DA6A4A" strokeWidth={8} strokeDasharray="10 8" />
      <path d="M889 1007l23 33m0-33-23 33" stroke="#B62F32" strokeWidth={7} />
      <polyline points={points(EP04_PAYMENT.arrival)} stroke="#267962" strokeWidth={8} strokeDasharray="10 8" />
      <path d="M766 1181l-20 19 27 4" stroke="#267962" strokeWidth={7} />
      <ellipse cx={719} cy={1277} rx={30} ry={12} stroke="#267962" strokeWidth={5} />
    </g>
  );
}

function BlockingPage() {
  const examples = [['ledger', 'Đứng cạnh Minh'], ['look', 'Nhìn xuống bàn'], ['inspect', 'Cúi xem tờ tiền']] as const;
  const ledger = EP04_PAYMENT.ledgerOnTable;
  return (
    <>
      <Card x={54} y={180} w={972} h={807}>
        <svg x={18} y={18} width={936} height={695} viewBox="352 640 700 737" overflow="hidden">
          <MasterStage freezePose instancePrefix="ep04-review-route" />
          <RouteGuides />
        </svg>
        <Label x={36} y={752} color="#A13732">Lối phải bị chặn · khe quầy–cột khoảng 31 px</Label>
        <Label x={36} y={788} size={21} color={muted}>Nét xanh là đoạn tiếp cận bàn sau khi đã ra ngoài quầy.</Label>
      </Card>
      {examples.map(([mode, label], i) => (
        <Card key={mode} x={54 + i * 329} y={1020} w={314} h={684} label={label}>
          <svg x={10} y={72} width={294} height={555} viewBox="518 867 269 450" overflow="hidden">
            <MasterStage freezePose payment={mode} instancePrefix={`ep04-review-${mode}`} />
            {mode !== 'ledger' && <>
              <g transform={`translate(${ledger.x} ${ledger.y}) scale(1 .5)`}><DebtLedger scale={0.68} rotationDeg={-10} /></g>
              <Banknote {...EP04_PAYMENT.noteOnTable} view="tabletop" scale={0.26} rotation={-4} />
            </>}
          </svg>
        </Card>
      ))}
      <Label x={56} y={1760} size={22} color={muted}>Lối ra chưa xác nhận. Cảnh chính chuyển vị trí bằng cú cắt S42.</Label>
    </>
  );
}

function FootballPage() {
  const phones = [
    ['touchline_replay', 'Tình huống vạch biên'],
    ['referee_admission', 'Trọng tài thừa nhận'],
    ['odegaard_2023', 'Tình huống năm 2023'],
  ] as const;
  const angles = [
    ['low', 'Góc xiên thấp', 'Thấy khoảng cách ở mặt cỏ'],
    ['elevated', 'Góc xiên cao', 'Thấy rõ mép vạch và quả bóng'],
    ['overhead', 'Từ trên xuống', 'Một phần bóng vẫn phủ mép vạch'],
  ] as const;
  return (
    <>
      {phones.map(([state, label], i) => (
        <Card key={state} x={54 + i * 329} y={175} w={314} h={490} label={label}>
          <g transform="translate(157 290) scale(7.8)"><EpisodePhone state={state} anchor="center" /></g>
        </Card>
      ))}
      {angles.map(([view, label, caption], i) => (
        <Card key={view} x={54} y={693 + i * 353} w={520} h={325} label={label}>
          <g transform="translate(24 62) scale(.91)"><TouchlineGraphic view={view} guides /></g>
          <Label x={28} y={309} size={19} color={muted}>{caption}</Label>
        </Card>
      ))}
      <Card x={597} y={693} w={429} h={455} label="Ødegaard · minh họa">
        <g transform="translate(19 68) scale(.93)"><OdegaardIllustration /></g>
        <Label x={24} y={365} size={21} color={muted}>Tư thế cầu thủ là tượng trưng.</Label>
        <Label x={24} y={402} size={21} color={muted}>Dùng cho S28 và điện thoại.</Label>
      </Card>
      <Card x={597} y={1172} w={429} h={553} label="Một quả bóng, một vạch">
        <Label x={25} y={125} size={23}>Khoảng hở dưới bóng</Label>
        <Label x={25} y={159} size={22} color={muted}>Điểm chạm cỏ đã ngoài vạch.</Label>
        <Label x={25} y={227} size={23}>Phần bóng nằm trên vạch</Label>
        <Label x={25} y={261} size={22} color={muted}>Mép bóng vẫn phủ lên vạch.</Label>
        <Label x={25} y={363} size={23}>Minh họa quy tắc</Label>
        <Label x={25} y={397} size={21} color={muted}>Áp dụng hình học giống nhau</Label>
        <Label x={25} y={428} size={21} color={muted}>ở cả ba góc máy.</Label>
      </Card>
    </>
  );
}

function ArchaeologyPage() {
  return (
    <>
      <Card x={54} y={175} w={972} h={952} label="Bố cục đề xuất cho S35">
        <g transform="translate(12 87) scale(1.185)"><ExcavationScene dustAgeSec={0.15} /></g>
      </Card>
      <Card x={54} y={1155} w={470} h={550} label="Trang phục của Minh">
        <svg x={14} y={65} width={440} height={465} viewBox="80 80 260 450" overflow="hidden">
          <Minh instanceId="ep04-review-minh-costume" x={210} y={335} scale={1.05}
            view="three_quarter_right" gesture="idle" outfit={EP04_ARCHAEOLOGIST} freezePose />
        </svg>
      </Card>
      <Card x={545} y={1155} w={481} h={550} label="Chổi và bia đá">
        <g transform="translate(163 161) scale(4.2)"><ExcavationBrush /></g>
        <g transform="translate(235 309) scale(1.38)"><ArchaeologyStone x={0} y={0} /></g>
        <Label x={24} y={509} size={21} color={muted}>Mũ cối màu kaki · khăn đỏ</Label>
      </Card>
    </>
  );
}

const noteViews = [
  ['face', 'Chính diện'], ['left', 'Xiên trái'], ['right', 'Xiên phải'],
  ['overhead', 'Từ trên xuống'], ['held', 'Cầm trên tay'], ['tabletop', 'Nằm trên mặt bàn'],
] as const;

function BanknotePage() {
  return (
    <>
      {noteViews.map(([view, label], i) => (
        <Card key={view} x={54 + i % 2 * 493} y={175 + Math.floor(i / 2) * 510} w={479} h={479} label={label}>
          {view === 'held' ? (
            <svg x={16} y={66} width={447} height={378} viewBox="100 118 235 275" overflow="hidden">
              <Minh instanceId="ep04-review-banknote-grip" x={220} y={405} scale={1.13} view="front"
                gesture="idle" freezePose rightArmTarget={{ x: 37, y: 48, elbowBend: 0.45 }}
                handGesture="pinch" rightHandGripMode="grip_back"
                customSlots={{ rightHand: <Banknote view="held" scale={0.50} rotation={-5} /> }} />
            </svg>
          ) : view === 'tabletop' ? (
            <>
              <svg x={14} y={76} width={451} height={380} viewBox="0 0 380 300" overflow="hidden">
                <LowTable x={190} y={133} scale={1.1} showTableAccessories={false} />
                <Banknote x={189} y={134} scale={1.27} view="tabletop" rotation={0} />
              </svg>
            </>
          ) : (
            <Banknote x={240} y={259} view={view} scale={2.6} />
          )}
        </Card>
      ))}
    </>
  );
}

const faceCast = { minh: Minh, hung: Hung, tuan: Tuan, luc: Luc, chuBay: ChuBay };
const faceNames = { minh: 'Minh', hung: 'Hùng', tuan: 'Tuấn', luc: 'Lực', chuBay: 'Chú Bảy' };
const faceSections = [
  { id: 'minh', y: 180, columns: 4, height: 236 },
  { id: 'hung', y: 740, columns: 5, height: 219 },
  { id: 'tuan', y: 1038, columns: 4, height: 219 },
  { id: 'luc', y: 1336, columns: 5, height: 228 },
  { id: 'chuBay', y: 1336, columns: 5, height: 228 },
] as const;

function ExpressionsPage() {
  return (
    <>
      {faceSections.map(({ id, y, columns, height }) => {
        const Cast = faceCast[id];
        const offset = id === 'chuBay' ? 2 : 0;
        const width = columns === 4 ? 234 : 186;
        return (
          <g key={id}>
            <Label x={54 + offset * (width + 11)} y={y + 30} size={32}>{faceNames[id]}</Label>
            {EP04_REVIEW_FACES[id].map(({ label, pose }, i) => (
              <Card key={label} x={54 + (offset + i % columns) * (width + 11)}
                y={y + 52 + Math.floor(i / columns) * (height + 13)} w={width} h={height}>
                <svg x={12} y={12} width={width - 24} height={height - 60}
                  viewBox="-84 -231 168 150" overflow="hidden">
                  <Cast instanceId={`ep04-face-${id}-${i}`} x={0} y={0} view="front" gesture="idle" {...pose} freezePose />
                </svg>
                <text x={width / 2} y={height - 20} fontSize={20} fontWeight={750} textAnchor="middle" fill={ink}>{label}</text>
              </Card>
            ))}
          </g>
        );
      })}
    </>
  );
}

const pages = [BlockingPage, FootballPage, ArchaeologyPage, BanknotePage, ExpressionsPage];

export const Ep04ReviewSheet: React.FC = () => {
  const page = Math.floor(useCurrentFrame() / PAGE_FRAMES);
  const Page = pages[page - 1];
  return (
    <AbsoluteFill style={{ backgroundColor: cream }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fontFamily={VIETNAMESE_FONT_FAMILY}>
        {page === 0 && <MasterStage freezePose />}
        {Page && <Page />}
        {page === 0 && <rect x={41} y={39} width={998} height={111} rx={24} fill={paper} fillOpacity={0.96} />}
        <Label x={58} y={78} size={20} color={muted}>TẬP 4 · TRANG DUYỆT {page + 1}/6</Label>
        <Label x={56} y={133} size={50}>{headings[page]}</Label>
      </svg>
    </AbsoluteFill>
  );
};
