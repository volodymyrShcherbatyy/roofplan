import type { EditorPoint } from "./types";
import { GRID_SIZE, METERS_PER_GRID_CELL } from "./constants";

export function svgUnitsToMeters(value: number) {
  return (value / GRID_SIZE) * METERS_PER_GRID_CELL;
}

export function isNearPoint(
  pointA: EditorPoint,
  pointB: EditorPoint,
  radius: number
) {
  const dx = pointA.x - pointB.x;
  const dy = pointA.y - pointB.y;

  return Math.sqrt(dx * dx + dy * dy) <= radius;
}