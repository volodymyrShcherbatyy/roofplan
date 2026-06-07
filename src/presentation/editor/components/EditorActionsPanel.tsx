import type { SavedPlane } from "../types";

type EditorActionsPanelProps = {
  isDrawingPlane: boolean;
  selectedSavedPlane: SavedPlane | null;
  isDeletingPlane: boolean;
  onAddPlane: () => void;
  onCancelDrawing: () => void;
  onDeleteSelectedPlane: () => void;
};

export function EditorActionsPanel({
  isDrawingPlane,
  selectedSavedPlane,
  isDeletingPlane,
  onAddPlane,
  onCancelDrawing,
  onDeleteSelectedPlane,
}: EditorActionsPanelProps) {
  return (
    <div className="mb-6 grid gap-2">
      <button
        type="button"
        onClick={onAddPlane}
        className="rounded bg-black px-4 py-2 text-white"
      >
        Add plane
      </button>

      <button
        type="button"
        onClick={onCancelDrawing}
        disabled={!isDrawingPlane}
        className="rounded border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel drawing
      </button>

      <button
        type="button"
        onClick={onDeleteSelectedPlane}
        disabled={!selectedSavedPlane || isDeletingPlane}
        className="rounded border border-red-300 px-4 py-2 text-center text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeletingPlane ? "Deleting..." : "Delete selected plane"}
      </button>
    </div>
  );
}