import type { MouseEvent } from "react";
import { SVG_HEIGHT, SVG_WIDTH } from "../constants";
import type { ClosedPlane, EditorPoint, SavedPlane } from "../types";
import { DrawingPoints } from "./DrawingPoints";
import { DrawingPreview } from "./DrawingPreview";
import { EdgeLabels } from "./EdgeLabels";
import { EditorMessagesOverlay } from "./EditorMessagesOverlay";
import { PlanePolygon } from "./PlanePolygon";
import { ScaleGrid } from "./ScaleGrid";

type EditorEdgeLabel = {
  label: string;
  startPoint: EditorPoint;
  endPoint: EditorPoint;
  lengthM: number;
  order: number;
};

type EditorCanvasProps = {
  zoom: number;
  closedPlane: ClosedPlane | null;
  selectedSavedPlane: SavedPlane | null;
  points: EditorPoint[];
  cursorPoint: EditorPoint | null;
  isDrawingPlane: boolean;
  currentLineLength: number | null;
  selectedSavedPlaneEdgesForLabels: EditorEdgeLabel[];
  visibleEdges: EditorEdgeLabel[];
  isSavingPlane: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  onSvgClick: (event: MouseEvent<SVGSVGElement>) => void;
  onSvgMouseMove: (event: MouseEvent<SVGSVGElement>) => void;
};

export function EditorCanvas({
  zoom,
  closedPlane,
  selectedSavedPlane,
  points,
  cursorPoint,
  isDrawingPlane,
  currentLineLength,
  selectedSavedPlaneEdgesForLabels,
  visibleEdges,
  isSavingPlane,
  errorMessage,
  successMessage,
  onSvgClick,
  onSvgMouseMove,
}: EditorCanvasProps) {
  return (
    <div className="relative min-w-0 flex-1 overflow-auto bg-gray-100 p-6">
      <EditorMessagesOverlay
        isSavingPlane={isSavingPlane}
        errorMessage={errorMessage}
        successMessage={successMessage}
      />

      <div
        className="origin-top-left rounded border bg-white"
        style={{
          width: SVG_WIDTH * zoom,
          height: SVG_HEIGHT * zoom,
        }}
      >
        <svg
          width={SVG_WIDTH}
          height={SVG_HEIGHT}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          onClick={onSvgClick}
          onMouseMove={onSvgMouseMove}
          className="block"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          <ScaleGrid />

          {closedPlane ? <PlanePolygon points={closedPlane.points} /> : null}

          {!closedPlane && selectedSavedPlane ? (
            <PlanePolygon points={selectedSavedPlane.points} />
          ) : null}

          <DrawingPreview
            points={points}
            cursorPoint={cursorPoint}
            isDrawingPlane={isDrawingPlane}
            currentLineLength={currentLineLength}
          />

          <EdgeLabels
            edges={selectedSavedPlaneEdgesForLabels}
            keyPrefix={selectedSavedPlane?.id ?? "saved-plane"}
          />

          <EdgeLabels edges={visibleEdges} keyPrefix="visible-edge" />

          <DrawingPoints points={points} />
        </svg>
      </div>
    </div>
  );
}