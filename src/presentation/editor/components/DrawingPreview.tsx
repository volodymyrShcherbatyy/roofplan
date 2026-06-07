import type { EditorPoint } from "../types";

type DrawingPreviewProps = {
  points: EditorPoint[];
  cursorPoint: EditorPoint | null;
  isDrawingPlane: boolean;
  currentLineLength: number | null;
};

export function DrawingPreview({
  points,
  cursorPoint,
  isDrawingPlane,
  currentLineLength,
}: DrawingPreviewProps) {
  const lastPoint = points.at(-1);

  return (
    <>
      {points.length >= 2 ? (
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill="none"
          stroke="black"
          strokeWidth={2}
        />
      ) : null}

      {isDrawingPlane && lastPoint && cursorPoint ? (
        <line
          x1={lastPoint.x}
          y1={lastPoint.y}
          x2={cursorPoint.x}
          y2={cursorPoint.y}
          stroke="black"
          strokeDasharray="6 6"
          strokeWidth={2}
        />
      ) : null}

      {isDrawingPlane && cursorPoint && currentLineLength !== null ? (
        <text
          x={cursorPoint.x + 10}
          y={cursorPoint.y - 10}
          fontSize={14}
          fill="black"
        >
          {currentLineLength.toFixed(3)} m
        </text>
      ) : null}
    </>
  );
}