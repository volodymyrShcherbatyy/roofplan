import { GRID_SIZE, SVG_HEIGHT, SVG_WIDTH } from "../constants";

export function ScaleGrid() {
  const verticalLines = [];

  for (let x = 0; x <= SVG_WIDTH; x += GRID_SIZE) {
    verticalLines.push(
      <line
        key={`vertical-${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={SVG_HEIGHT}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  const horizontalLines = [];

  for (let y = 0; y <= SVG_HEIGHT; y += GRID_SIZE) {
    horizontalLines.push(
      <line
        key={`horizontal-${y}`}
        x1={0}
        y1={y}
        x2={SVG_WIDTH}
        y2={y}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  return (
    <g>
      {verticalLines}
      {horizontalLines}
    </g>
  );
}