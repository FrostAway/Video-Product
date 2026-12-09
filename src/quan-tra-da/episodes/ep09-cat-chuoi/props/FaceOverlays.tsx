import React from 'react';

/*
 * Episode-level face overlays. Drawn in the kit's `customSlots.ears`, whose origin is headCenter, rotated
 * with the head and layered above hair/features but below raised hands. The eye positions mirror the kit's
 * front / three-quarter face layout (FaceFeatures.tsx), in head-radius units.
 */

export interface FaceGeometry {
  /** Head radius in rig units. */
  r: number;
  /** -0.5 (three_quarter_left), 0 (front), +0.5 (three_quarter_right). */
  turnX: number;
}

const eyes = ({ r, turnX }: FaceGeometry) => {
  const turned = Math.abs(turnX) > 0.15;
  const shift = Math.sin((turnX * Math.PI) / 2) * r * 0.42;
  const spacing = r * 0.39 * (turned ? 0.82 : 1);
  const eye = (side: -1 | 1) => {
    const far = turned && Math.sign(turnX) === side;
    return {
      x: shift + side * spacing * (far ? 0.9 : 1),
      rx: r * (turned ? (far ? 0.143 : 0.168) : 0.183),
    };
  };
  return { shift, y: r * 0.015, ry: r * 0.174, list: [eye(-1), eye(1)] };
};

/** S24: pale wash over the face + three vertical "dread" lines on the forehead. */
export const PaleOverlay: React.FC<FaceGeometry> = (geo) => {
  const { shift } = eyes(geo);
  const { r } = geo;
  return (
    <g data-overlay="pale">
      <ellipse cx={shift * 0.6} cy={r * 0.12} rx={r * 0.84} ry={r * 0.8} fill="#A8D5BA" opacity={0.35} />
      {[-0.16, 0, 0.16].map((dx, i) => (
        <path
          key={dx}
          d={`M ${shift + dx * r} ${-r * 0.58} L ${shift + dx * r} ${-r * (i === 1 ? 0.35 : 0.39)}`}
          stroke="#5A7A8A"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

/** Scene 2: two curved bags under the eyes. */
export const EyeBags: React.FC<FaceGeometry> = (geo) => {
  const { y, ry, list } = eyes(geo);
  return (
    <g data-overlay="eye-bags" fill="none" stroke="#6B5A7A" strokeWidth={4} strokeLinecap="round" opacity={0.4}>
      {list.map((e, i) => (
        <path key={i} d={`M ${e.x - e.rx} ${y + ry * 1.18} Q ${e.x} ${y + ry * 1.95} ${e.x + e.rx} ${y + ry * 1.18}`} />
      ))}
    </g>
  );
};

/** S29 / S32 / S33: one big tear pooled on each lower lid; it wobbles and never falls. */
export const PooledTears: React.FC<FaceGeometry & { timeSec: number }> = ({ timeSec, ...geo }) => {
  const { y, ry, list } = eyes(geo);
  return (
    <g data-overlay="tears">
      {list.map((e, i) => {
        const w = Math.sin(timeSec * 9 + i * 2);
        const cy = y + ry * 0.95;
        return (
          <g key={i} transform={`translate(${e.x} ${cy}) scale(${1 + w * 0.07} ${1 - w * 0.07})`}>
            <path
              d={`M ${-e.rx * 0.9} 0 Q 0 ${-ry * 0.2} ${e.rx * 0.9} 0 Q ${e.rx * 0.9} ${ry * 0.75} 0 ${ry * 0.75}
                  Q ${-e.rx * 0.9} ${ry * 0.75} ${-e.rx * 0.9} 0 Z`}
              fill="#BFE6FF"
              stroke="#7FB8DA"
              strokeWidth={1.8}
            />
            <ellipse cx={-e.rx * 0.38} cy={ry * 0.24} rx={e.rx * 0.2} ry={ry * 0.15} fill="#FFFFFF" />
            {/* Reddened lower-lid rim */}
            <path d={`M ${-e.rx} ${ry * 0.02} Q 0 ${ry * 1.02} ${e.rx} ${ry * 0.02}`} fill="none" stroke="#E07A6E" strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};
