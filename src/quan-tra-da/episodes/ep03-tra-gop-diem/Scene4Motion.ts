import { FPS } from '../../series.config';
import { buildCastState } from '../../characters/base';
import { hungDefinition, hungOutfits } from '../../characters/hung';
import { FOREGROUND_BIKE_ORIGIN } from '../../sets/tra_da_stall/ForegroundBike';
import { EP03_BEATS } from './dialogue';
import { EP03_STAGING } from './staging';
import { sampleSmokeTrail, TAI_MOTORBIKE_ANCHORS, TAI_MOTORBIKE_WHEEL_R, type SmokeTrailProps } from '../../shared/props/TaiMotorbike';

export const RIDE_DURATION = 0.8;
export const RIDE_SCALE = FOREGROUND_BIKE_ORIGIN.scale;
const RIDE_GROUND_Y = FOREGROUND_BIKE_ORIGIN.y + 118 * RIDE_SCALE;
const RIDE_Y = RIDE_GROUND_Y - TAI_MOTORBIKE_WHEEL_R * RIDE_SCALE;
export const clampScene4 = (n: number) => Math.max(0, Math.min(1, n));

export function easeScene4(t: number, begin: number, end: number) {
  const p = clampScene4((t - begin) / (end - begin));
  return p * p * (3 - 2 * p);
}

export function ridePosition(sec: number) {
  const u = clampScene4(sec / RIDE_DURATION);
  const distance = 2080 * (0.3 * u + 0.7 * u * u);
  return {
    x: FOREGROUND_BIKE_ORIGIN.x - distance,
    y: RIDE_Y,
    distance,
    // In SVG a negative rotation moves the hanging card toward screen-right.
    signWindDeg: -17 * easeScene4(u, 0, 0.75),
  };
}

export function exhaustPosition(sec: number) {
  const ride = ridePosition(sec);
  return {
    x: ride.x + TAI_MOTORBIKE_ANCHORS.exhaustTip.x * RIDE_SCALE,
    y: ride.y + TAI_MOTORBIKE_ANCHORS.exhaustTip.y * RIDE_SCALE,
  };
}

const HUNG = EP03_STAGING.characters.hung;
export const HUNG_STAND = {
  ...HUNG, x: HUNG.x + 19, y: HUNG.y + 45,
  gesture: 'idle', seatDropOverride: 0, bodyLeanOffset: 4, headTiltOffset: -1,
} as const;
const hungStanding = buildCastState(hungDefinition, hungOutfits, HUNG_STAND);
export const SMOKE_TARGETS = {
  shoulders: hungStanding.worldSockets.collar,
  face: hungStanding.worldSockets.faceCenter,
  hair: hungStanding.worldSockets.headTop,
};

export const SCENE4_SMOKE: Omit<SmokeTrailProps, 'timeSec'> = {
  emitterAt: exhaustPosition,
  emitUntilSec: RIDE_DURATION,
  spacingSec: 1 / 60,
  lifeSec: 1.6,
  startR: 18,
  endR: 145,
  rise: 175,
  driftX: 128,
  colors: ['#9E9E9E', '#B8B8B8', '#D6D6D6'],
  liftAt: (origin, age) => {
    const nearHung = Math.exp(-(((origin.x - (SMOKE_TARGETS.face.x - 98)) / 220) ** 2));
    return 824 * nearHung * easeScene4(age, 0.07, 0.96);
  },
};

export function smokeCover(sec: number, target: { x: number; y: number }) {
  let uncovered = 1;
  for (const puff of sampleSmokeTrail({ ...SCENE4_SMOKE, timeSec: sec })) {
    const d = Math.hypot(target.x - puff.cx, target.y - puff.cy);
    uncovered *= 1 - puff.opacity * (1 - easeScene4(d, 0.69 * puff.r, puff.r));
  }
  return 1 - uncovered;
}

const departureBeat = EP03_BEATS.find(({ id }) => id === 'ep03_b24')!;
const rideFrames = Math.round(departureBeat.endSec! * FPS) - Math.round(departureBeat.startSec! * FPS);
const frameBudget = rideFrames + Math.round(departureBeat.pauseAfterSec * FPS);
function firstFrame(begin: number, condition: (frame: number) => boolean) {
  for (let frame = begin; frame < frameBudget; frame++) if (condition(frame)) return frame;
  return frameBudget;
}
const shoulders = firstFrame(0, (frame) => smokeCover(frame / FPS, SMOKE_TARGETS.shoulders) >= 0.55);
const face = firstFrame(0, (frame) => smokeCover(frame / FPS, SMOKE_TARGETS.face) >= 0.63);
const hair = firstFrame(0, (frame) => smokeCover(frame / FPS, SMOKE_TARGETS.hair) >= 0.58);
const freeze = firstFrame(Math.max(rideFrames + 5, face + 9, hair + 8), (frame) =>
  smokeCover(frame / FPS, SMOKE_TARGETS.face) < 0.1 &&
  smokeCover(frame / FPS, SMOKE_TARGETS.hair) < 0.14 &&
  smokeCover(frame / FPS, SMOKE_TARGETS.shoulders) < 0.22
);

export const SCENE4_SMOKE_FRAMES = { shoulders, face, hair, freeze, freezeLead: freeze - rideFrames };
