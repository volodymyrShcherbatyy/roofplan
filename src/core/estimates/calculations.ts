import type { BasicEstimateInput, BasicEstimateItem } from "./types";

export function generateBasicMainMaterialEstimateItem(
  input: BasicEstimateInput
): BasicEstimateItem {
  if (!input.materialName.trim()) {
    throw new Error("Material name is required.");
  }

  if (!input.unit.trim()) {
    throw new Error("Unit is required.");
  }

  if (!Number.isFinite(input.totalRealAreaM2) || input.totalRealAreaM2 < 0) {
    throw new Error("Total real area must be a non-negative number.");
  }

  if (
    input.priceValue !== null &&
    (!Number.isFinite(input.priceValue) || input.priceValue < 0)
  ) {
    throw new Error("Price must be a non-negative number or null.");
  }

  const quantity = input.totalRealAreaM2;
  const totalValue =
    input.priceValue === null ? null : quantity * input.priceValue;

  return {
    sourceType: "MAIN_MATERIAL",
    sourceId: null,
    name: input.materialName.trim(),
    unit: input.unit.trim(),
    quantity,
    priceValue: input.priceValue,
    totalValue,
  };
}