import type { EditorPoint } from "../types";

type DrawingPointsProps = {
  points: EditorPoint[];
};

export function DrawingPoints({ points }: DrawingPointsProps) {
  return (
    <>
      {points.map((point, index) => (
        <g key={`${point.x}-${point.y}-${index}`}>
          <circle cx={point.x} cy={point.y} r={6} fill="black" />

          <text
            x={point.x + 8}
            y={point.y - 8}
            fontSize={12}
            fill="black"
          >
            {index + 1}
          </text>
        </g>
      ))}
    </>
  );
}