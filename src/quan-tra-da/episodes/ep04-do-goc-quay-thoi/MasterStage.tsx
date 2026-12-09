import React from 'react';
import { ChuBay, Hung, Luc, Minh, TuanLegacy as Tuan } from '../../characters';
import { TraDaStall } from '../../sets/TraDaStall';
import { getParallaxTransform, PARALLAX_FACTORS, type StallCamera } from '../../sets/tra_da_stall/anchors';
import { LowTable } from '../../sets/tra_da_stall/LowTable';
import { Pavement } from '../../sets/tra_da_stall/Pavement';
import { PlasticStool } from '../../sets/tra_da_stall/PlasticStool';
import { SeedPlate } from '../../sets/tra_da_stall/SeedPlate';
import { TeaGlass } from '../../sets/tra_da_stall/TeaGlass';
import { Scoreboard } from '../../shared/Scoreboard';
import { DevilFacePrint } from '../../shared/prints/DevilFacePrint';
import { LongNeckBirdPrint } from '../../shared/prints/LongNeckBirdPrint';
import { HandFan } from '../../shared/props/HandFan';
import { PhoneCase13 } from '../../shared/props/PhoneCase13';
import { SunflowerSeeds } from '../../shared/props/SunflowerSeeds';
import { EP04_PAYMENT, EP04_STAGING as stage } from './staging';
import type { CastComponentProps } from '../../characters/base';
import type { SpeakerId } from '../../shared/types';
import { DebtLedger } from '../../shared/props/DebtLedger';
import { EP04_CHU_BAY_COUNTER, EP04_HUNG_REST, EP04_LUC_REST, EP04_MINH_REST, EP04_TUAN_REST, paymentPose } from './poses';
import { EpisodePhone } from './FootballGraphics';
import type { Scene1Performance } from './Scene1Acting';
import type { Scene2Performance } from './Scene2Acting';
import { SCENE3_COUNTER_PROPS, type Scene3Performance } from './Scene3Acting';
import { Banknote } from './Banknote';
import type { CounterDeparture, Scene4Performance } from './Scene4Acting';

interface MasterStageProps {
  freezePose?: boolean;
  instancePrefix?: string;
  sampleSpeech?: (speaker: SpeakerId) => Pick<CastComponentProps, 'mouthParams' | 'speechCoupling'>;
  payment?: 'ledger' | 'look' | 'inspect';
  camera?: StallCamera;
  acting?: Scene1Performance;
  nextDay?: Scene2Performance;
  history?: Scene3Performance;
  departure?: CounterDeparture;
  paymentScene?: Scene4Performance;
}

export const MasterStage: React.FC<MasterStageProps> = ({
  freezePose = false, sampleSpeech = () => ({}), instancePrefix = 'ep04', payment, camera, acting, nextDay, history, departure, paymentScene,
}) => {
  const nearTransform = getParallaxTransform(camera, PARALLAX_FACTORS.near);
  const midTransform = getParallaxTransform(camera, PARALLAX_FACTORS.mid);
  const overTable = paymentScene?.minh.overTable ?? nextDay?.overTable ?? acting?.overTable;
  const minhLayer = (layer: CastComponentProps['renderLayer'], suffix = '') => (
    <Minh
      instanceId={`${instancePrefix}-minh${suffix}`}
      {...EP04_MINH_REST}
      emotion="neutral"
      tshirtPrint={{ component: <LongNeckBirdPrint />, scale: 1, wear: 0.2 }}
      freezePose={freezePose}
      {...sampleSpeech('minh')}
      {...acting?.minh}
      {...nextDay?.minh}
      {...history?.minh}
      {...paymentScene?.minh.pose}
      renderLayer={layer}
    />
  );
  const performance = nextDay ?? acting;
  const phoneRotation = performance?.phoneRotation ?? -25;
  const phone = performance?.phoneScreen
    ? <EpisodePhone state={nextDay ? 'referee_admission' : 'touchline_replay'} scale={0.95} rotationDeg={phoneRotation} />
    : <PhoneCase13 scale={0.95} rotationDeg={phoneRotation} />;
  const counterState = departure ?? history?.counter;
  const fan = <HandFan scale={0.78} rotationDeg={paymentScene ? -86 : counterState?.fanRotation ?? performance?.fanRotation ?? -12} />;
  const ledgerScale = 0.68 / EP04_CHU_BAY_COUNTER.scale;
  const paymentScale = paymentScene?.chuBay.scale ?? EP04_PAYMENT.standing.scale;
  const ledgerGripScale = EP04_CHU_BAY_COUNTER.scale / paymentScale;
  return (
  <g data-stage="ep04-master">
    <TraDaStall.Far lighting="day" camera={camera} />
    <g transform={nearTransform}><Pavement lighting="day" /></g>
    {!payment && !paymentScene && <g transform={midTransform}>
      <ChuBay
        instanceId={`${instancePrefix}-chu-bay`}
        {...EP04_CHU_BAY_COUNTER}
        {...acting?.chuBay}
        {...history?.counter.cast}
        {...departure?.pose}
        customSlots={{ rightHand: counterState ? counterState.fanResting ? undefined
          : <g transform={`scale(1 ${counterState.fanFlatten})`}>{fan}</g> : fan,
          leftHand: departure?.ledgerTaken ? <g transform={`scale(1 ${0.23 + 0.77 * departure.ledgerLift})`}>
            <DebtLedger x={8 * departure.ledgerLift} y={-10 * departure.ledgerLift}
              scale={ledgerScale} rotationDeg={-8 - 4 * departure.ledgerLift} />
          </g> : undefined }}
        freezePose={freezePose}
        {...sampleSpeech('chu_bay')}
      />
    </g>}
    <TraDaStall.Mid
      lighting="day"
      camera={camera}
      fanSpinning={!freezePose}
      tvScreen={<Scoreboard id="ep04_tv_scoreboard" score="LIVERPOOL 2–1" opponent="SUNDERLAND" />}
    />
    {(history || paymentScene) && !payment && <g transform={midTransform}>
      {history && !departure?.ledgerTaken && <g transform={`translate(${SCENE3_COUNTER_PROPS.ledger.x} ${SCENE3_COUNTER_PROPS.ledger.y}) scale(1 .23)`}>
        <DebtLedger scale={0.68} rotationDeg={-8} />
      </g>}
      {(counterState?.fanResting || paymentScene) && <g transform={`translate(${SCENE3_COUNTER_PROPS.fan.x} ${SCENE3_COUNTER_PROPS.fan.y}) scale(${EP04_CHU_BAY_COUNTER.scale} ${EP04_CHU_BAY_COUNTER.scale * 0.26})`}>
        {fan}
      </g>}
    </g>}
    <g transform={nearTransform}>
    {[stage.hung, stage.tuan, stage.minh, stage.luc].map(({ stoolX, stoolY, stoolColor, stoolScale }) =>
      <PlasticStool key={stoolX} x={stoolX} y={stoolY} color={stoolColor} scale={stoolScale} />,
    )}
    {minhLayer(overTable ? 'behind_desk' : 'all')}
    <Luc
      instanceId={`${instancePrefix}-luc`}
      {...EP04_LUC_REST}
      emotion="sleepy_heavy"
      {...acting?.luc}
      {...nextDay?.luc}
      {...history?.luc}
      {...paymentScene?.luc}
      freezePose={freezePose}
      {...sampleSpeech('luc')}
    />
    {payment && <ChuBay
      instanceId={`${instancePrefix}-chu-bay-payment`}
      {...paymentPose(payment)}
      customSlots={payment === 'ledger' ? { leftHand: <DebtLedger x={8 * ledgerGripScale} y={-10 * ledgerGripScale}
        scale={0.68 / paymentScale} rotationDeg={-12} /> } : undefined}
      freezePose={freezePose}
      {...sampleSpeech('chu_bay')}
    />}
    {paymentScene && <ChuBay
      instanceId={`${instancePrefix}-chu-bay-payment`}
      {...paymentScene.chuBay}
      customSlots={{ leftHand: <DebtLedger x={8 * ledgerGripScale} y={-10 * ledgerGripScale}
        scale={0.68 / paymentScale} rotationDeg={-12} /> }}
      {...sampleSpeech('chu_bay')}
    />}
    <LowTable {...stage.table} />
    <SeedPlate {...stage.seedPlate} />
    {stage.glasses.map(({ id, ...glass }, i) => <TeaGlass key={id}
      {...(id === 'minh' && nextDay ? nextDay.minhGlass : glass)} jump={(acting?.glassJump ?? 0) * (1 - i * 0.15)} />)}
    {paymentScene?.minh.note && <Banknote view="tabletop" {...paymentScene.minh.note} />}
    {overTable && minhLayer('arms_front', '-contact')}
    <Hung
      instanceId={`${instancePrefix}-hung`}
      {...EP04_HUNG_REST}
      {...acting?.hung}
      {...nextDay?.hung}
      customSlots={{ rightHand: <SunflowerSeeds scale={0.52} /> }}
      freezePose={freezePose}
      {...sampleSpeech('hung')}
      {...history?.hung}
      {...paymentScene?.hung}
    />
    {nextDay?.showTuan !== false && <Tuan
      instanceId={`${instancePrefix}-tuan`}
      {...EP04_TUAN_REST}
      {...acting?.tuan}
      tshirtPrint={{ component: <DevilFacePrint />, wear: 0.25, scale: 0.95, offsetY: -6 }}
      customSlots={{ leftHand: performance
        ? <g transform={`translate(0 ${performance.phoneOffsetY}) scale(${performance.phoneWidth} 1)`}>{phone}</g>
        : phone }}
      freezePose={freezePose}
      {...sampleSpeech('tuan')}
      {...nextDay?.tuan}
      {...(nextDay && !nextDay.tuan.mouthParams ? sampleSpeech('tuan') : {})}
      {...history?.tuan}
      {...paymentScene?.tuan}
    />}
    </g>
    <TraDaStall.Foreground lighting="day" camera={camera} showForegroundBike={false} />
  </g>
  );
};
