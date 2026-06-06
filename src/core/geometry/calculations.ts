import type {
  GeometryEdge,
  GeometryPoint,
  SlopeValidationResult,
} from "./types";

const EPSILON = 1e-9;

export function calculateDistance(
  pointA: GeometryPoint,
  pointB: GeometryPoint
): number {
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;

  return Math.sqrt(dx * dx + dy * dy);
}

export function calculatePolygonArea(points: GeometryPoint[]): number {
  if (points.length < 3) {
    return 0;
  }

  const doubleArea = points.reduce((sum, point, index) => {
    const nextPoint = points[(index + 1) % points.length];

    return sum + point.x * nextPoint.y - nextPoint.x * point.y;
  }, 0);

  return Math.abs(doubleArea) / 2;
}

export function calculateProjectedArea(
  points: GeometryPoint[],
  scaleMPerUnit = 1
): number {
  if (scaleMPerUnit <= 0) {
    throw new Error("Scale must be greater than 0.");
  }

  const areaInCanvasUnits = calculatePolygonArea(points);

  return areaInCanvasUnits * scaleMPerUnit * scaleMPerUnit;
}

export function validateSlopeAngle(angle: number): SlopeValidationResult {
  if (!Number.isFinite(angle)) {
    return {
      valid: false,
      error: "Slope angle must be a valid number.",
    };
  }

  if (angle < 0) {
    return {
      valid: false,
      error: "Slope angle cannot be less than 0°.",
    };
  }

  if (angle > 85) {
    return {
      valid: false,
      error: "Slope angle cannot be greater than 85°.",
    };
  }

  return {
    valid: true,
    angle,
  };
}

export function calculateRealArea(
  projectedAreaM2: number,
  slopeAngleDegrees: number
): number {
  const validation = validateSlopeAngle(slopeAngleDegrees);

  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (projectedAreaM2 < 0) {
    throw new Error("Projected area cannot be negative.");
  }

  const radians = (slopeAngleDegrees * Math.PI) / 180;
  const cosine = Math.cos(radians);

  if (Math.abs(cosine) < EPSILON) {
    throw new Error("Slope angle is too close to 90°.");
  }

  return projectedAreaM2 / cosine;
}

export function generateEdgeLabels(count: number): string[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Edge count must be a non-negative integer.");
  }

  const labels: string[] = [];

  for (let index = 0; index < count; index += 1) {
    labels.push(generateEdgeLabel(index));
  }

  return labels;
}

function generateEdgeLabel(index: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  if (index < alphabet.length) {
    return alphabet[index];
  }

  const firstLetter = alphabet[index % alphabet.length];
  const secondLetter = alphabet[Math.floor(index / alphabet.length) - 1];

  return `${firstLetter}${secondLetter}`;
}

export function generatePlaneEdges(points: GeometryPoint[]): GeometryEdge[] {
  if (points.length < 3) {
    return [];
  }

  const labels = generateEdgeLabels(points.length);

  return points.map((point, index) => {
    const nextPoint = points[(index + 1) % points.length];

    return {
      label: labels[index],
      startPoint: point,
      endPoint: nextPoint,
      lengthM: calculateDistance(point, nextPoint),
      order: index,
    };
  });
}

export function hasSelfIntersection(points: GeometryPoint[]): boolean {
  if (points.length < 4) {
    return false;
  }

  const edges = points.map((point, index) => ({
    start: point,
    end: points[(index + 1) % points.length],
    index,
  }));

  for (let i = 0; i < edges.length; i += 1) {
    for (let j = i + 1; j < edges.length; j += 1) {
      const edgeA = edges[i];
      const edgeB = edges[j];

      if (areAdjacentEdges(edgeA.index, edgeB.index, edges.length)) {
        continue;
      }

      if (segmentsIntersect(edgeA.start, edgeA.end, edgeB.start, edgeB.end)) {
        return true;
      }
    }
  }

  return false;
}

function areAdjacentEdges(indexA: number, indexB: number, edgeCount: number) {
  return (
    Math.abs(indexA - indexB) === 1 ||
    (indexA === 0 && indexB === edgeCount - 1)
  );
}

function segmentsIntersect(
  pointA: GeometryPoint,
  pointB: GeometryPoint,
  pointC: GeometryPoint,
  pointD: GeometryPoint
): boolean {
  const orientation1 = getOrientation(pointA, pointB, pointC);
  const orientation2 = getOrientation(pointA, pointB, pointD);
  const orientation3 = getOrientation(pointC, pointD, pointA);
  const orientation4 = getOrientation(pointC, pointD, pointB);

  if (
    orientation1 !== orientation2 &&
    orientation3 !== orientation4
  ) {
    return true;
  }

  if (orientation1 === 0 && isPointOnSegment(pointA, pointC, pointB)) {
    return true;
  }

  if (orientation2 === 0 && isPointOnSegment(pointA, pointD, pointB)) {
    return true;
  }

  if (orientation3 === 0 && isPointOnSegment(pointC, pointA, pointD)) {
    return true;
  }

  if (orientation4 === 0 && isPointOnSegment(pointC, pointB, pointD)) {
    return true;
  }

  return false;
}

function getOrientation(
  pointA: GeometryPoint,
  pointB: GeometryPoint,
  pointC: GeometryPoint
): 0 | 1 | 2 {
  const value =
    (pointB.y - pointA.y) * (pointC.x - pointB.x) -
    (pointB.x - pointA.x) * (pointC.y - pointB.y);

  if (Math.abs(value) < EPSILON) {
    return 0;
  }

  return value > 0 ? 1 : 2;
}

function isPointOnSegment(
  segmentStart: GeometryPoint,
  point: GeometryPoint,
  segmentEnd: GeometryPoint
): boolean {
  return (
    point.x <= Math.max(segmentStart.x, segmentEnd.x) + EPSILON &&
    point.x >= Math.min(segmentStart.x, segmentEnd.x) - EPSILON &&
    point.y <= Math.max(segmentStart.y, segmentEnd.y) + EPSILON &&
    point.y >= Math.min(segmentStart.y, segmentEnd.y) - EPSILON
  );
}