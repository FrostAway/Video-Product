import type { CastComponentProps } from '../../characters/base';

type Face = Pick<CastComponentProps,
  'emotion' | 'browAsymmetry' | 'headPitchOffset' | 'eyeLookX' | 'eyeLookY' | 'mouthOverride' | 'showSweatDrop'>;

type ReviewFace = { label: string; pose: Face };

export const EP04_REVIEW_FACES = {
  minh: [
    { label: 'Tự tin', pose: { emotion: 'neutral', headPitchOffset: -5, browAsymmetry: 2 } },
    { label: 'Bất bình', pose: { emotion: 'angry', browAsymmetry: 5 } },
    { label: 'Hét', pose: { emotion: 'angry', mouthOverride: 'talk_a' } },
    { label: 'Bối rối', pose: { emotion: 'awkward_sweat', eyeLookX: -0.45 } },
    { label: 'Cố điềm tĩnh', pose: { emotion: 'soft_smile', browAsymmetry: 5 } },
    { label: 'Trang nghiêm', pose: { emotion: 'cold_pro', headPitchOffset: -6 } },
    { label: 'Ngượng', pose: { emotion: 'worried_soft', eyeLookY: 0.45, mouthOverride: 'neutral' } },
    { label: 'Cứng họng', pose: { emotion: 'speechless', showSweatDrop: false } },
  ],
  hung: [
    { label: 'Đắc ý', pose: { emotion: 'smug' } },
    { label: 'Cà khịa', pose: { emotion: 'smug', browAsymmetry: 8, eyeLookX: 0.45 } },
    { label: 'Giả ngạc nhiên', pose: { emotion: 'surprised', browAsymmetry: 9, mouthOverride: 'talk_o' } },
    { label: 'Cắt lời', pose: { emotion: 'squint', mouthOverride: 'talk_a', headPitchOffset: -5 } },
    { label: 'Cười', pose: { emotion: 'laugh' } },
  ],
  tuan: [
    { label: 'Đắc thắng', pose: { emotion: 'excited_gossip', browAsymmetry: 4 } },
    { label: 'Hoài niệm', pose: { emotion: 'dreamy', eyeLookY: -0.38 } },
    { label: 'Cười', pose: { emotion: 'laugh' } },
    { label: 'Cứng họng', pose: { emotion: 'speechless', showSweatDrop: false } },
  ],
  luc: [
    { label: 'Ngái ngủ', pose: { emotion: 'sleepy_heavy' } },
    { label: 'Đồng tình', pose: { emotion: 'gentle_patient', headPitchOffset: 4 } },
  ],
  chuBay: [
    { label: 'Tò mò', pose: { emotion: 'neutral', browAsymmetry: 9, eyeLookX: -0.3 } },
    { label: 'Băn khoăn', pose: { emotion: 'suspicious', browAsymmetry: 6 } },
    { label: 'Tỉnh bơ', pose: { emotion: 'tired_monday', mouthOverride: 'neutral' } },
  ],
} as const satisfies Record<string, readonly ReviewFace[]>;
