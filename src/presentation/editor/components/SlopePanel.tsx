import type { SavedPlane } from "../types";

type SlopePanelProps = {
  selectedSavedPlane: SavedPlane | null;
  slopeInputValue: string;
  isUpdatingSlope: boolean;
  onSlopeInputChange: (value: string) => void;
  onUpdateSlope: () => void;
};

export function SlopePanel({
  selectedSavedPlane,
  slopeInputValue,
  isUpdatingSlope,
  onSlopeInputChange,
  onUpdateSlope,
}: SlopePanelProps) {
  return (
    <div className="mb-6 grid gap-2 rounded border p-3 text-sm">
      <h3 className="font-semibold">Slope</h3>

      <label className="grid gap-1">
        <span className="text-gray-600">Active plane slope angle, °</span>
        <input
          type="number"
          min={0}
          max={85}
          step={0.1}
          value={slopeInputValue}
          onChange={(event) => onSlopeInputChange(event.target.value)}
          disabled={!selectedSavedPlane || isUpdatingSlope}
          className="rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="0"
        />
      </label>

      <button
        type="button"
        onClick={onUpdateSlope}
        disabled={!selectedSavedPlane || isUpdatingSlope}
        className="rounded border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isUpdatingSlope ? "Updating..." : "Update slope"}
      </button>

      <p className="text-xs text-gray-500">
        Allowed range: 0°–85°. 90° is not allowed.
      </p>
    </div>
  );
}