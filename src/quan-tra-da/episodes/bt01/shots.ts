import type { BanTinFramingCode, SceneShotDef } from '../../ban-tin';
import { BT01_BEATS } from './dialogue';
import { BT01_SCENES, mergeBt01Scenes } from './scenes';

export type Bt01FramingCode = BanTinFramingCode;
export type Bt01Shot = SceneShotDef;

/** Exact Vietnamese card copy for S04 (title card) and S61 (end card). */
export const BT01_CARD_TEXTS = {
  title: {
    main: 'TIN NÓNG NHƯ TRÀ… ĐÁ',
    sub: 'SỐ 1 · TUẦN 01–07/12/2026',
  },
  end: {
    main: 'TIN NÓNG NHƯ TRÀ… ĐÁ',
    cta: 'Hẹn tuần sau',
    dataDate: 'Số liệu tính đến ngày 07/12/2026.',
    disclaimer:
      'Kênh giải trí do fan làm, không liên kết với CLB hay giải đấu nào.',
  },
} as const;

export const BT01_SHOTS: readonly Bt01Shot[] = mergeBt01Scenes(BT01_SCENES, BT01_BEATS).shots;
