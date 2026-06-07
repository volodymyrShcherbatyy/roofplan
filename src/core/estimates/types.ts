export type BasicEstimateInput = {
  materialName: string;
  unit: string;
  totalRealAreaM2: number;
  priceValue: number | null;
};

export type BasicEstimateItem = {
  sourceType: "MAIN_MATERIAL";
  sourceId: string | null;
  name: string;
  unit: string;
  quantity: number;
  priceValue: number | null;
  totalValue: number | null;
};