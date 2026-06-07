import type { SavedPlane } from "../types";

type AreaSummaryPanelProps = {
  selectedSavedPlane: SavedPlane | null;
  totalProjectedAreaM2: number;
  totalRealAreaM2: number;
};

export function AreaSummaryPanel({
  selectedSavedPlane,
  totalProjectedAreaM2,
  totalRealAreaM2,
}: AreaSummaryPanelProps) {
  return (
    <div className="mb-6 grid gap-2 rounded border p-3 text-sm">
      <h3 className="font-semibold">Area summary</h3>

      <p>
        Active projected area:{" "}
        {selectedSavedPlane
          ? `${selectedSavedPlane.projectedAreaM2.toFixed(3)} m²`
          : "—"}
      </p>

      <p>
        Active real area:{" "}
        {selectedSavedPlane
          ? `${selectedSavedPlane.realAreaM2.toFixed(3)} m²`
          : "—"}
      </p>

      <p>Total projected area: {totalProjectedAreaM2.toFixed(3)} m²</p>
      <p>Total real area: {totalRealAreaM2.toFixed(3)} m²</p>

      <p className="text-xs text-gray-500">
        Real area currently equals projected area until slope angle editing is added.
      </p>
    </div>
  );
}