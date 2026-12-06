import React from 'react';
import { computeCharacterRig } from '@pinla/character-kit/rigMath';
import type { CharacterView, EmotionType } from '@pinla/character-kit/types';
import type { PosePresetName } from '@pinla/character-kit/presets/poses';
import { Series } from 'remotion';
import { buildCastState, type CastComponentProps, type CharacterDefinition } from '../../characters/base';
import { FPS, HEIGHT, SHORTS_SAFE_ZONE, WIDTH } from '../../series.config';
import { VIETNAMESE_FONT_FAMILY } from '../../shared/Subtitle';
import { AndoniIraola, andoniIraolaDefinition } from '../characters/coaches/andoni_iraola';
import { XabiAlonso, xabiAlonsoDefinition } from '../characters/coaches/xabi_alonso';
import { neutralCoachingOutfit } from '../outfits/coaching';

const PAGE_FRAMES = 3 * FPS;
export const COACH_SHOWCASE_FRAMES = 4 * PAGE_FRAMES;

const VIEWS = [
  'front', 'three_quarter_left', 'side_left', 'back', 'side_right', 'three_quarter_right',
] as const satisfies readonly CharacterView[];

const EXPRESSIONS = [
  'neutral', 'happy', 'angry', 'surprised', 'suspicious', 'cold_pro',
] as const satisfies readonly EmotionType[];

const POSES = [
  'idle', 'crossed_arms', 'hands_on_hips', 'point_forward', 'thinking',
] as const satisfies readonly PosePresetName[];

type Coach = {
  definition: CharacterDefinition;
  Cast: React.FC<CastComponentProps<'default' | 'neutral'>>;
};

const xabi: Coach = { definition: xabiAlonsoDefinition, Cast: XabiAlonso };
const andoni: Coach = { definition: andoniIraolaDefinition, Cast: AndoniIraola };
const reviewWidth = WIDTH - SHORTS_SAFE_ZONE.left - SHORTS_SAFE_ZONE.right;
const columns = [0.25, 0.75].map((fraction) => SHORTS_SAFE_ZONE.left + reviewWidth * fraction);

const ReviewPage: React.FC<React.PropsWithChildren<{ title: string; section: string }>> = ({
  title, section, children,
}) => (
  <svg
    width={WIDTH}
    height={HEIGHT}
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{ display: 'block', backgroundColor: '#F4F1EA', fontFamily: VIETNAMESE_FONT_FAMILY }}
  >
    <text x={SHORTS_SAFE_ZONE.left} y={SHORTS_SAFE_ZONE.top + 46} fill="#1E1A18"
      fontSize={50} fontWeight={800}>
      {title}
    </text>
    <text x={SHORTS_SAFE_ZONE.left} y={SHORTS_SAFE_ZONE.top + 92} fill="#514A43"
      fontSize={29} fontWeight={700}>
      {section}
    </text>
    {children}
  </svg>
);

type SampleProps = {
  coach: Coach;
  x: number;
  y: number;
  label: string;
  scale: number;
  view?: CharacterView;
  emotion?: EmotionType;
  gesture?: PosePresetName;
  neutralOutfit?: boolean;
  portrait?: boolean;
};

const CoachSample: React.FC<SampleProps> = ({
  coach: { Cast, definition },
  x, y, label, scale, view = 'front', emotion = 'neutral', gesture = 'idle',
  neutralOutfit = false, portrait = false,
}) => {
  const props = {
    view,
    emotion,
    gesture,
    freezePose: true,
    blinkOverride: 0,
    outfit: neutralOutfit ? neutralCoachingOutfit : undefined,
    instanceId: `review-${view}-${emotion}-${gesture}-${portrait ? 'portrait' : 'body'}`,
  };
  const { appearance, performance } = buildCastState(definition, {}, props);
  const rig = computeCharacterRig(appearance, performance);
  const portraitWidth = reviewWidth / 2 - 24;
  const portraitHeight = Math.round(scale * 155);
  const soleY = Math.max(rig.leftLeg.end.y, rig.rightLeg.end.y) + 14;
  const ink = '#1E1A18';

  return (
    <g transform={`translate(${x}, ${y})`}>
      {portrait ? (
        <svg x={-portraitWidth / 2} width={portraitWidth} height={portraitHeight}>
          <Cast {...props} x={portraitWidth / 2 - rig.headCenter.x * scale}
            y={portraitHeight * 0.57 - rig.headCenter.y * scale} scale={scale} />
        </svg>
      ) : (
        <>
          <line x1={-142} x2={142} stroke="#CCC4B7" strokeWidth={1.5} />
          <Cast {...props} y={-soleY * scale} scale={scale} />
        </>
      )}
      <text y={portrait ? portraitHeight + 35 : 33} textAnchor="middle" fill={ink}
        fontSize={25} fontWeight={700}>
        {label}
      </text>
    </g>
  );
};

const CoachTurnaround: React.FC<{ coach: Coach }> = ({ coach }) => {
  const title = coach.definition.displayName;
  return (
    <Series>
      <Series.Sequence
        name="Toàn thân · 6 góc"
        durationInFrames={PAGE_FRAMES}
        style={{
          scale: 1.03
        }}
      >
        <ReviewPage title={title} section="Toàn thân · 6 góc">
          {VIEWS.map((view, index) => (
            <CoachSample key={view} coach={coach} view={view} label={view}
              x={columns[index % 2]} y={660 + Math.floor(index / 2) * 438} scale={0.84} />
          ))}
        </ReviewPage>
      </Series.Sequence>
      <Series.Sequence name="Cận mặt · 6 góc" durationInFrames={PAGE_FRAMES}>
        <ReviewPage title={title} section="Cận mặt · 6 góc">
          {VIEWS.map((view, index) => (
            <CoachSample key={view} coach={coach} view={view} label={view} portrait
              x={columns[index % 2]} y={251 + Math.floor(index / 2) * 438} scale={2.42} />
          ))}
        </ReviewPage>
      </Series.Sequence>
      <Series.Sequence name="Biểu cảm" durationInFrames={PAGE_FRAMES}>
        <ReviewPage title={title} section="Biểu cảm">
          {EXPRESSIONS.map((emotion, index) => (
            <CoachSample key={emotion} coach={coach} emotion={emotion} label={emotion} portrait
              x={columns[index % 2]} y={251 + Math.floor(index / 2) * 438} scale={2.42} />
          ))}
        </ReviewPage>
      </Series.Sequence>
      <Series.Sequence name="Tư thế" durationInFrames={PAGE_FRAMES}>
        <ReviewPage title={title} section="Tư thế">
          {POSES.map((gesture, index) => (
            <CoachSample key={gesture} coach={coach} gesture={gesture} label={gesture}
              x={index === POSES.length - 1 ? (columns[0] + columns[1]) / 2 : columns[index % 2]}
              y={660 + Math.floor(index / 2) * 438} scale={0.84} />
          ))}
        </ReviewPage>
      </Series.Sequence>
    </Series>
  );
};

export const XabiAlonsoShowcase: React.FC = () => <CoachTurnaround coach={xabi} />;
export const AndoniIraolaShowcase: React.FC = () => <CoachTurnaround coach={andoni} />;

const ComparisonPage: React.FC<{
  section: string;
  neutralOutfit?: boolean;
  portrait?: boolean;
  view?: CharacterView;
}> = ({ section, neutralOutfit, portrait, view }) => (
  <ReviewPage title="So sánh huấn luyện viên" section={section}>
    {[xabi, andoni].map((coach, index) => (
      <CoachSample key={coach.definition.id} coach={coach} label={coach.definition.displayName}
        x={columns[index]} y={portrait ? 470 : 1310} scale={portrait ? 3.05 : 1.66}
        neutralOutfit={neutralOutfit} portrait={portrait} view={view} />
    ))}
  </ReviewPage>
);

export const CoachComparison: React.FC = () => (
  <Series>
    <Series.Sequence name="Trang phục huấn luyện" durationInFrames={PAGE_FRAMES}>
      <ComparisonPage section="Trang phục huấn luyện" />
    </Series.Sequence>
    <Series.Sequence name="Trang phục trung tính" durationInFrames={PAGE_FRAMES}>
      <ComparisonPage section="Trang phục trung tính" neutralOutfit />
    </Series.Sequence>
    <Series.Sequence name="Cận mặt chính diện" durationInFrames={PAGE_FRAMES}>
      <ComparisonPage section="Cận mặt chính diện" neutralOutfit portrait />
    </Series.Sequence>
    <Series.Sequence name="Cận mặt góc 3/4" durationInFrames={PAGE_FRAMES}>
      <ComparisonPage section="Cận mặt góc 3/4" neutralOutfit portrait view="three_quarter_left" />
    </Series.Sequence>
  </Series>
);
