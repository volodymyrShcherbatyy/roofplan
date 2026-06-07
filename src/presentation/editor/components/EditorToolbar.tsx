import Link from "next/link";
import type { SavedPlane } from "../types";

type EditorToolbarProps = {
  projectName: string;
  materialName: string;

  isDrawingPlane: boolean;
  selectedSavedPlane: SavedPlane | null;
  savedPlanes: SavedPlane[];
  selectedSavedPlaneId: string;

  slopeInputValue: string;
  isUpdatingSlope: boolean;

  zoom: number;
  isDeletingPlane: boolean;
  isCalculatingEstimate: boolean;

  onAddPlane: () => void;
  onCancelDrawing: () => void;
  onDeleteSelectedPlane: () => void;
  onSelectSavedPlane: (planeId: string) => void;
  onSlopeInputChange: (value: string) => void;
  onUpdateSlope: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onCalculateEstimate: () => void;
};

const squareButtonClass =
  "flex h-10 w-10 items-center justify-center bg-black text-white disabled:cursor-not-allowed disabled:opacity-40";

const fieldClass =
  "flex h-10 items-center border px-2 text-sm disabled:cursor-not-allowed disabled:opacity-50";

export function EditorToolbar({
  projectName,
  materialName,
  isDrawingPlane,
  selectedSavedPlane,
  savedPlanes,
  selectedSavedPlaneId,
  slopeInputValue,
  isUpdatingSlope,
  zoom,
  isDeletingPlane,
  isCalculatingEstimate,
  onAddPlane,
  onCancelDrawing,
  onDeleteSelectedPlane,
  onSelectSavedPlane,
  onSlopeInputChange,
  onUpdateSlope,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onCalculateEstimate,
}: EditorToolbarProps) {
  return (
    <header className="flex min-h-24 items-center gap-4 border-b bg-white px-4 py-3">
      <div className="min-w-48">
        <h2 className="text-sm font-semibold">{projectName}</h2>
        <p className="text-xs text-gray-500">Material: {materialName}</p>

        <div className="border-b bg-white px-4 py-2">
          <Link href="/dashboard/projects" className="text-sm">
            Back to projects
          </Link>
        </div>

      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          title="Add plane"
          aria-label="Add plane"
          onClick={onAddPlane}
          className={squareButtonClass}
        >
          ＋
        </button>

        <button
          type="button"
          title="Cancel drawing"
          aria-label="Cancel drawing"
          onClick={onCancelDrawing}
          disabled={!isDrawingPlane}
          className={squareButtonClass}
        >
          ×
        </button>

        <button
          type="button"
          title="Delete selected plane"
          aria-label="Delete selected plane"
          onClick={onDeleteSelectedPlane}
          disabled={!selectedSavedPlane || isDeletingPlane}
          className={squareButtonClass}
        >
          🗑
        </button>
      </div>

      <label className="grid min-w-44 gap-1 text-xs">
        <span className="font-medium">Saved planes</span>

        <select
          value={selectedSavedPlaneId}
          onChange={(event) => onSelectSavedPlane(event.target.value)}
          className="h-10 border px-2 text-sm"
        >
          <option value="">Select plane</option>

          {savedPlanes.map((plane) => (
            <option key={plane.id} value={plane.id}>
              Plane {plane.index} — {plane.realAreaM2.toFixed(3)} m²
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium">Slope</span>

          <input
            type="text"
            inputMode="decimal"
            value={slopeInputValue}
            onChange={(event) => onSlopeInputChange(event.target.value)}
            disabled={!selectedSavedPlane || isUpdatingSlope}
            className={`${fieldClass} w-20`}
            placeholder="0"
          />
        </div>

        <button
          type="button"
          onClick={onUpdateSlope}
          disabled={!selectedSavedPlane || isUpdatingSlope}
          className="h-10 bg-black px-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isUpdatingSlope ? "..." : "Update"}
        </button>
      </div>

      <div className="grid gap-1 text-xs">
        <button
          type="button"
          onClick={onResetZoom}
          className={`${fieldClass} justify-center`}
          title="Reset zoom"
        >
          {Math.round(zoom * 100)}%
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            title="Zoom out"
            aria-label="Zoom out"
            onClick={onZoomOut}
            className={squareButtonClass}
          >
            −
          </button>

          <button
            type="button"
            title="Zoom in"
            aria-label="Zoom in"
            onClick={onZoomIn}
            className={squareButtonClass}
          >
            ＋
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onCalculateEstimate}
        disabled={isCalculatingEstimate || savedPlanes.length === 0}
        className="h-14 bg-black px-4 text-sm leading-tight text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="block">
          {isCalculatingEstimate ? "Calculating" : "Calculate"}
        </span>
        <span className="block">estimate</span>
      </button>

      

    </header>
  );
}