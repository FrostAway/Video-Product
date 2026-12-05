import {
  applySeatDrop, solveWorldArmTarget, solveWorldLegTarget,
} from '@pinla/character-kit/interaction';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import { chuBayDefinition, chuBayOutfits, lucDefinition, lucOutfits, minhDefinition, minhOutfits } from '../../characters';
import { buildCastState, type CastComponentProps } from '../../characters/base';
import { naturalElbowBend } from '../../shared/shots/armIk';
import type { OutfitSpec } from '../../shared/types';
import { EP04_PAYMENT, EP04_STAGING } from './staging';

type Side = 'left' | 'right';

function seatedRest(definition: typeof minhDefinition, outfits: typeof minhOutfits, placement: typeof EP04_STAGING.minh | typeof EP04_STAGING.luc, headPitchOffset: number) {
  const props = { ...placement, gesture: 'sit_low_stool', headPitchOffset } as const;
  const { appearance, performance } = buildCastState(definition, outfits, props);
  const origin = applySeatDrop(placement, performance);
  const rig = computeCharacterRig(appearance, performance);
  const handOnKnee = (side: Side) => {
    const knee = (side === 'left' ? rig.leftLeg : rig.rightLeg).control;
    return solveWorldArmTarget(appearance, performance, placement, side, {
      x: origin.x + knee.x * placement.scale,
      y: origin.y + knee.y * placement.scale - 7,
    }, naturalElbowBend('front', side, 0.18), { palmInset: 6 });
  };
  return { ...props, leftArmTarget: handOnKnee('left'), rightArmTarget: handOnKnee('right') };
}

export const EP04_MINH_REST = seatedRest(minhDefinition, minhOutfits, EP04_STAGING.minh, -2);
export const EP04_LUC_REST = seatedRest(lucDefinition, lucOutfits, EP04_STAGING.luc, 9);

export const EP04_HUNG_REST = {
  ...EP04_STAGING.hung, gesture: 'sit_low_stool', emotion: 'smug', farArmOverFarLeg: false,
  rightArmTarget: { x: 50, y: 64, elbowBend: 0.6 }, handGesture: 'idle',
} as const;

export const EP04_TUAN_REST = {
  ...EP04_STAGING.tuan, gesture: 'sit_low_stool', emotion: 'cold_pro', bodyLeanOffset: 5,
  leftArmTarget: { x: -26, y: 80, elbowBend: -0.65 }, leftHandGesture: 'hold', leftHandGripMode: 'grip_back',
} as const;

export const EP04_CHU_BAY_COUNTER = {
  ...EP04_STAGING.chuBay, gesture: 'sit_low_stool', seatDropOverride: 0,
  rightArmTarget: { x: -64, y: -24, elbowBend: -1, elbowPoint: { x: -72, y: 20 } },
  leftArmTarget: { x: 42, y: 28, elbowBend: 1, elbowPoint: { x: 56, y: 6 } },
} as const;

export const EP04_ARCHAEOLOGIST: OutfitSpec = {
  ...minhOutfits.default,
  top: 'collared_shirt',
  bottom: 'pants',
  headwear: 'pith_helmet',
  hatColor: '#B59A67',
  colors: {
    ...minhOutfits.default.colors,
    shirt: '#C7A978', sleeve: '#B69464', pants: '#A4895F', trim: '#775D42',
  },
};

export function paymentPose(mode: 'ledger' | 'look' | 'inspect'): CastComponentProps {
  const standing = EP04_PAYMENT.standing;
  const inspecting = mode === 'inspect';
  const pose = {
    ...standing,
    y: standing.y + (inspecting ? 33 : 0),
    gesture: 'idle',
    seatDropOverride: 0,
    emotion: mode === 'ledger' ? 'neutral' : 'suspicious',
    bodyLeanOffset: inspecting ? -46 : -4,
    headPitchOffset: inspecting ? 25 : mode === 'look' ? 19 : 8,
    eyeLookX: -0.24,
    eyeLookY: inspecting ? 0.7 : 0.35,
  } as const;
  const { appearance, performance } = buildCastState(chuBayDefinition, chuBayOutfits, pose);
  const foot = (side: Side) => solveWorldLegTarget(
    appearance, performance, pose, side, EP04_PAYMENT.footTargets[side], { kneeBend: -0.28 },
  );
  const leftArmTarget = inspecting
    ? solveWorldArmTarget(appearance, performance, pose, 'left',
      EP04_PAYMENT.noteOnTable, naturalElbowBend(pose.view, 'left'), { palmInset: 8 })
    : { x: -46, y: 64, elbowBend: -0.48 };
  return {
    ...pose, leftArmTarget, leftHandGesture: inspecting ? 'open' : 'hold',
    leftHandGripMode: 'grip_back', leftLegTarget: foot('left'), rightLegTarget: foot('right'),
  };
}
