import type { SavedPlane } from "../types";

type SavedPlanesSelectorProps = {
  savedPlanes: SavedPlane[];
  selectedSavedPlaneId: string;
  onSelectSavedPlane: (planeId: string) => void;
};

export function SavedPlanesSelector({
  savedPlanes,
  selectedSavedPlaneId,
  onSelectSavedPlane,
}: SavedPlanesSelectorProps) {
  return (
    <div className="mb-6 grid gap-2">
      <h3 className="font-semibold">Saved planes</h3>

      {savedPlanes.length === 0 ? (
        <p className="text-sm text-gray-500">No saved planes yet.</p>
      ) : (
        <label className="grid gap-1 text-sm">
          <span className="text-gray-600">Active saved plane</span>

          <select
            value={selectedSavedPlaneId}
            onChange={(event) => onSelectSavedPlane(event.target.value)}
            className="rounded border px-3 py-2"
          >
            <option value="">Select plane</option>

            {savedPlanes.map((plane) => (
              <option key={plane.id} value={plane.id}>
                Plane {plane.index} — {plane.realAreaM2.toFixed(3)} m²
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}