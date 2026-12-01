import React from 'react';

interface ApartmentDoorLeafProps {
  doorX: number;
  doorY: number;
  doorW: number;
  doorH: number;
  /** Opening angle in degrees: 0 = closed flat, 78 = swung inward toward camera */
  angleDeg: number;
  /** Doorknob lever rotation in degrees */
  handleRotDeg: number;
}

/**
 * Renders the apartment wooden door leaf hinged on its RIGHT edge (`doorX + doorW`),
 * swinging INWARD toward the camera (`0° -> 78°`) with subtle 2.5D perspective flare
 * on the free LEFT (handle) edge.
 */
export const ApartmentDoorLeaf: React.FC<ApartmentDoorLeafProps> = ({
  doorX,
  doorY,
  doorW,
  doorH,
  angleDeg,
  handleRotDeg,
}) => {
  const hingeX = doorX + doorW;
  const rad = (angleDeg * Math.PI) / 180;
  const scaleX = Math.cos(rad);
  const openFactor = Math.sin(rad);

  // Subtle 2.5D perspective flare on the left (handle) edge as it swings closer to the camera
  const flareTop = 16 * openFactor;
  const flareBot = 20 * openFactor;

  const project = (u: number, v: number): [number, number] => {
    const x = hingeX - (1 - u) * doorW * scaleX;
    const yTop = doorY - (1 - u) * flareTop;
    const yBot = doorY + doorH + (1 - u) * flareBot;
    const y = yTop + v * (yBot - yTop);
    return [x, y];
  };

  const toPoints = (uvs: Array<[number, number]>): string =>
    uvs
      .map(([u, v]) => {
        const [px, py] = project(u, v);
        return `${px.toFixed(2)},${py.toFixed(2)}`;
      })
      .join(' ');

  const outerPts = toPoints([
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]);

  const uInL = 42 / 380;
  const uInR = 338 / 380;
  const upperPanelPts = toPoints([
    [uInL, 48 / 760],
    [uInR, 48 / 760],
    [uInR, 308 / 760],
    [uInL, 308 / 760],
  ]);
  const lowerPanelPts = toPoints([
    [uInL, 350 / 760],
    [uInR, 350 / 760],
    [uInR, 690 / 760],
    [uInL, 690 / 760],
  ]);

  // Subtle wood thickness edge on the free left edge when swung open
  const thicknessW = 5 * openFactor;
  const [tlx, tly] = project(0, 0);
  const [blx, bly] = project(0, 1);

  const [knobX, knobY] = project(36 / 380, 390 / 760);
  const knobScaleX = Math.max(0.35, scaleX);

  return (
    <g>
      {thicknessW > 0.4 && (
        <polygon
          points={`${(tlx - thicknessW).toFixed(2)},${(tly + 2).toFixed(2)} ${tlx.toFixed(2)},${tly.toFixed(2)} ${blx.toFixed(2)},${bly.toFixed(2)} ${(blx - thicknessW).toFixed(2)},${(bly - 2).toFixed(2)}`}
          fill="#1D1512"
          stroke="#181415"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      )}
      <polygon
        points={outerPts}
        fill="#2A1F1B"
        stroke="#181415"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <polygon
        points={upperPanelPts}
        fill="#231916"
        stroke="#181415"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <polygon
        points={lowerPanelPts}
        fill="#231916"
        stroke="#181415"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Rotating Brass Doorknob & Lever */}
      <g
        transform={`translate(${knobX.toFixed(2)}, ${knobY.toFixed(2)}) scale(${knobScaleX.toFixed(3)}, 1) rotate(${handleRotDeg.toFixed(2)})`}
      >
        <circle
          cx={0}
          cy={0}
          r={11}
          fill="#D4A359"
          stroke="#181415"
          strokeWidth={3}
        />
        <rect
          x={-2}
          y={-5}
          width={32}
          height={10}
          rx={5}
          fill="#D4A359"
          stroke="#181415"
          strokeWidth={2.5}
        />
      </g>
    </g>
  );
};
