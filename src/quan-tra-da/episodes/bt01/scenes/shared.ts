import { portraitCharacterToHeadBox } from '../../../ban-tin';
import { BT01_STAGING } from '../staging';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const { atRest, visitingPositions } = BT01_STAGING;

export const BT01_HEAD_BOXES = {
  luc: portraitCharacterToHeadBox({
    portraitX: atRest.luc.portraitX,
    portraitY: atRest.luc.portraitY,
    scale: atRest.luc.scale,
    headRadius: 58,
    torsoHeight: 126,
    shoulderWidth: 92,
    seatDrop: 0,
  }),
  chuBay: portraitCharacterToHeadBox({
    portraitX: atRest.chu_bay.portraitX,
    portraitY: atRest.chu_bay.portraitY,
    scale: atRest.chu_bay.scale,
    headRadius: 53,
    torsoHeight: 122,
    shoulderWidth: 82,
    seatDrop: 16,
  }),
  hung: portraitCharacterToHeadBox({
    portraitX: visitingPositions.bt_behind_counter_mid.portraitX,
    portraitY: visitingPositions.bt_behind_counter_mid.portraitY,
    scale: visitingPositions.bt_behind_counter_mid.scale,
    headRadius: 56,
    torsoHeight: 132,
    shoulderWidth: 96,
    seatDrop: 0,
  }),
  cuong: portraitCharacterToHeadBox({
    portraitX: visitingPositions.bt_behind_counter_right.portraitX,
    portraitY: visitingPositions.bt_behind_counter_right.portraitY,
    scale: visitingPositions.bt_behind_counter_right.scale,
    headRadius: 55,
    torsoHeight: 124,
    shoulderWidth: 81,
    seatDrop: 0,
  }),
  khai: portraitCharacterToHeadBox({
    portraitX: atRest.luc.portraitX,
    portraitY: visitingPositions.bt_walk_lane.portraitY,
    scale: visitingPositions.bt_walk_lane.scale,
    headRadius: 52,
    torsoHeight: 138,
    shoulderWidth: 78,
    seatDrop: 0,
  }),
  tuanRight: portraitCharacterToHeadBox({
    portraitX: visitingPositions.bt_enter_right.portraitX,
    portraitY: visitingPositions.bt_enter_right.portraitY,
    scale: visitingPositions.bt_enter_right.scale,
    headRadius: 51,
    torsoHeight: 138,
    shoulderWidth: 70,
    seatDrop: 0,
  }),
  phongLeft: portraitCharacterToHeadBox({
    portraitX: visitingPositions.bt_peek_left.portraitX + 20,
    portraitY: 960,
    scale: 0.82,
    headRadius: 54,
    torsoHeight: 126,
    shoulderWidth: 82,
    seatDrop: 0,
  }),
} as const;
