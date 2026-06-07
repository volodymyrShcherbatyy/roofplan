import type { EditorPoint } from "../types";

type PlanePolygonProps = {
  points: EditorPoint[];
};

export function PlanePolygon({ points }: PlanePolygonProps) {
  return (
    <polygon
      points={points.map((point) => `${point.x},${point.y}`).join(" ")}
      fill="rgba(0, 0, 0, 0.08)"
      stroke="black"
      strokeWidth={2}
    />
  );
}