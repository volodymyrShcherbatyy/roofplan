import type { ClosedPlane, EditorMode } from "../types";

type EditorStatusPanelProps = {
  editorMode: EditorMode;
  pointsCount: number;
  visibleEdgesCount: number;
  currentLineLength: number | null;
  closedPlane: ClosedPlane | null;
};

export function EditorStatusPanel({
  editorMode,
  pointsCount,
  visibleEdgesCount,
  currentLineLength,
  closedPlane,
}: EditorStatusPanelProps) {
  return (
    <div className="grid gap-2 rounded border p-3 text-sm">
      <p>
        Mode: <span className="font-medium">{editorMode}</span>
      </p>

      <p>Points: {pointsCount}</p>

      <p>
        {closedPlane ? "Final edges" : "Preview edges"}: {visibleEdgesCount}
      </p>

      <p>
        Current line:{" "}
        {currentLineLength === null
          ? "—"
          : `${currentLineLength.toFixed(3)} m`}
      </p>

      {closedPlane ? (
        <p>Projected area: {closedPlane.projectedAreaM2.toFixed(3)} m²</p>
      ) : null}
    </div>
  );
}