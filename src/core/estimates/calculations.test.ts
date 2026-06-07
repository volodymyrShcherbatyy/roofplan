import { describe, expect, it } from "vitest";
import { generateBasicMainMaterialEstimateItem } from "./calculations";

describe("estimate calculations", () => {
  it("generates main material estimate item without price", () => {
    const item = generateBasicMainMaterialEstimateItem({
      materialName: "Metal tile",
      unit: "m²",
      totalRealAreaM2: 12.345,
      priceValue: null,
    });

    expect(item).toEqual({
      sourceType: "MAIN_MATERIAL",
      sourceId: null,
      name: "Metal tile",
      unit: "m²",
      quantity: 12.345,
      priceValue: null,
      totalValue: null,
    });
  });

  it("generates main material estimate item with price", () => {
    const item = generateBasicMainMaterialEstimateItem({
      materialName: "Metal tile",
      unit: "m²",
      totalRealAreaM2: 10,
      priceValue: 5,
    });

    expect(item.quantity).toBe(10);
    expect(item.priceValue).toBe(5);
    expect(item.totalValue).toBe(50);
  });

  it("trims material name and unit", () => {
    const item = generateBasicMainMaterialEstimateItem({
      materialName: "  Metal tile  ",
      unit: "  m²  ",
      totalRealAreaM2: 1,
      priceValue: null,
    });

    expect(item.name).toBe("Metal tile");
    expect(item.unit).toBe("m²");
  });

  it("rejects empty material name", () => {
    expect(() =>
      generateBasicMainMaterialEstimateItem({
        materialName: " ",
        unit: "m²",
        totalRealAreaM2: 1,
        priceValue: null,
      })
    ).toThrow("Material name is required.");
  });

  it("rejects empty unit", () => {
    expect(() =>
      generateBasicMainMaterialEstimateItem({
        materialName: "Metal tile",
        unit: " ",
        totalRealAreaM2: 1,
        priceValue: null,
      })
    ).toThrow("Unit is required.");
  });

  it("rejects negative total real area", () => {
    expect(() =>
      generateBasicMainMaterialEstimateItem({
        materialName: "Metal tile",
        unit: "m²",
        totalRealAreaM2: -1,
        priceValue: null,
      })
    ).toThrow("Total real area must be a non-negative number.");
  });

  it("rejects negative price", () => {
    expect(() =>
      generateBasicMainMaterialEstimateItem({
        materialName: "Metal tile",
        unit: "m²",
        totalRealAreaM2: 1,
        priceValue: -1,
      })
    ).toThrow("Price must be a non-negative number or null.");
  });
});