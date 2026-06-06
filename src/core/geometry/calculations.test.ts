import { describe, expect, it } from "vitest";
import {
  calculateDistance,
  calculatePolygonArea,
  calculateProjectedArea,
  calculateRealArea,
  generateEdgeLabels,
  generatePlaneEdges,
  hasSelfIntersection,
  validateSlopeAngle,
} from "./calculations";

describe("geometry calculations", () => {
  it("calculates distance between two points", () => {
    expect(
      calculateDistance(
        { x: 0, y: 0 },
        { x: 3, y: 4 }
      )
    ).toBe(5);
  });

  it("calculates rectangle polygon area", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ];

    expect(calculatePolygonArea(points)).toBe(12);
  });

  it("calculates triangle polygon area", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 0, y: 3 },
    ];

    expect(calculatePolygonArea(points)).toBe(6);
  });

  it("calculates polygon area with more than 4 points", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 5, y: 2 },
      { x: 3, y: 4 },
      { x: 0, y: 3 },
    ];

    expect(calculatePolygonArea(points)).toBe(15.5);
  });

  it("returns 0 area for fewer than 3 points", () => {
    expect(calculatePolygonArea([])).toBe(0);
    expect(calculatePolygonArea([{ x: 0, y: 0 }])).toBe(0);
    expect(
      calculatePolygonArea([
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ])
    ).toBe(0);
  });

  it("calculates projected area with scale", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 0, y: 2 },
    ];

    expect(calculateProjectedArea(points, 2)).toBe(16);
  });

  it("throws when scale is not greater than 0", () => {
    expect(() =>
      calculateProjectedArea(
        [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
        ],
        0
      )
    ).toThrow("Scale must be greater than 0.");
  });

  it("validates slope angle 0 degrees", () => {
    expect(validateSlopeAngle(0)).toEqual({
      valid: true,
      angle: 0,
    });
  });

  it("validates slope angle 85 degrees", () => {
    expect(validateSlopeAngle(85)).toEqual({
      valid: true,
      angle: 85,
    });
  });

  it("blocks slope angle 90 degrees", () => {
    expect(validateSlopeAngle(90)).toEqual({
      valid: false,
      error: "Slope angle cannot be greater than 85°.",
    });
  });

  it("blocks negative slope angle", () => {
    expect(validateSlopeAngle(-1)).toEqual({
      valid: false,
      error: "Slope angle cannot be less than 0°.",
    });
  });

  it("calculates real area for 0 degrees", () => {
    expect(calculateRealArea(10, 0)).toBe(10);
  });

  it("calculates real area for 30 degrees", () => {
    expect(calculateRealArea(10, 30)).toBeCloseTo(11.547, 3);
  });

  it("calculates real area for 85 degrees", () => {
    expect(calculateRealArea(10, 85)).toBeCloseTo(114.737, 3);
  });

  it("throws real area error for invalid slope angle", () => {
    expect(() => calculateRealArea(10, 90)).toThrow(
      "Slope angle cannot be greater than 85°."
    );
  });

  it("throws real area error for negative projected area", () => {
    expect(() => calculateRealArea(-1, 30)).toThrow(
      "Projected area cannot be negative."
    );
  });

  it("generates edge labels", () => {
    expect(generateEdgeLabels(4)).toEqual(["a", "b", "c", "d"]);
  });

  it("continues edge labels after z", () => {
    const labels = generateEdgeLabels(28);

    expect(labels[0]).toBe("a");
    expect(labels[25]).toBe("z");
    expect(labels[26]).toBe("aa");
    expect(labels[27]).toBe("ba");
  });

  it("generates plane edges", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 3, y: 0 },
      { x: 3, y: 4 },
    ];

    const edges = generatePlaneEdges(points);

    expect(edges).toHaveLength(3);
    expect(edges[0]).toMatchObject({
      label: "a",
      startPoint: { x: 0, y: 0 },
      endPoint: { x: 3, y: 0 },
      lengthM: 3,
      order: 0,
    });
    expect(edges[1].lengthM).toBe(4);
    expect(edges[2].lengthM).toBe(5);
  });

  it("detects self-intersection", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
      { x: 4, y: 0 },
    ];

    expect(hasSelfIntersection(points)).toBe(true);
  });

  it("does not detect self-intersection for normal rectangle", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ];

    expect(hasSelfIntersection(points)).toBe(false);
  });
});