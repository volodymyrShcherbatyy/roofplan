"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculateDistance,
  calculateProjectedArea,
  generatePlaneEdges,
  hasSelfIntersection,
} from "@/src/core/geometry";

type EditorPoint = {
  x: number;
  y: number;
};

type EditorMode = "Idle" | "DrawingPlane" | "PlaneClosed";

type ClosedPlane = {
  points: EditorPoint[];
  projectedAreaM2: number;
};

type SavedPlanePoint = {
  x: number;
  y: number;
  order: number;
};

type SavedPlaneEdge = {
  label: string;
  lengthM: number;
  order: number;
  startPointOrder: number;
  endPointOrder: number;
};

type SavedPlane = {
  id: string;
  stableId: string;
  index: number;
  projectedAreaM2: number;
  realAreaM2: number;
  slopeAngle: number;
  points: SavedPlanePoint[];
  edges: SavedPlaneEdge[];
};

type ProjectEditorProps = {
  projectId: string;
  projectName: string;
  materialName: string;
  savedPlanes: SavedPlane[];
  onSavePlane: (input: {
    projectId: string;
    points: EditorPoint[];
    edges: {
      label: string;
      startPointOrder: number;
      endPointOrder: number;
      lengthM: number;
      order: number;
    }[];
    projectedAreaM2: number;
  }) => Promise<void>;
    onDeletePlane: (input: {
    projectId: string;
    planeId: string;
  }) => Promise<void>;
  onUpdatePlaneSlope: (input: {
    projectId: string;
    planeId: string;
    slopeAngle: number;
  }) => Promise<void>;
  onCalculateEstimate: (input: {
    projectId: string;
  }) => Promise<void>;
};

const GRID_SIZE = 40;
const SVG_WIDTH = 1200;
const SVG_HEIGHT = 700;
const METERS_PER_GRID_CELL = 1;

const FIRST_POINT_HIT_RADIUS = 12;
const SCALE_M_PER_SVG_UNIT = METERS_PER_GRID_CELL / GRID_SIZE;

function svgUnitsToMeters(value: number) {
  return (value / GRID_SIZE) * METERS_PER_GRID_CELL;
}

export function ProjectEditor({
  projectId,
  projectName,
  materialName,
  savedPlanes,
  onSavePlane,
  onDeletePlane,
  onUpdatePlaneSlope,
  onCalculateEstimate,
}: ProjectEditorProps) {
  const [editorMode, setEditorMode] = useState<EditorMode>("Idle");
  const [points, setPoints] = useState<EditorPoint[]>([]);
  const [closedPlane, setClosedPlane] = useState<ClosedPlane | null>(null);
  const [cursorPoint, setCursorPoint] = useState<EditorPoint | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSavingPlane, setIsSavingPlane] = useState(false);
  const [isDeletingPlane, setIsDeletingPlane] = useState(false);
  const [isUpdatingSlope, setIsUpdatingSlope] = useState(false);
  const [isCalculatingEstimate, setIsCalculatingEstimate] = useState(false);
  const [slopeInputValue, setSlopeInputValue] = useState("");
  const [selectedSavedPlaneId, setSelectedSavedPlaneId] = useState(
    savedPlanes[0]?.id ?? ""
  );
  const [zoom, setZoom] = useState(1);

  const isDrawingPlane = editorMode === "DrawingPlane";

  const selectedSavedPlane = useMemo(() => {
    return savedPlanes.find((plane) => plane.id === selectedSavedPlaneId) ?? null;
  }, [savedPlanes, selectedSavedPlaneId]);

  const totalProjectedAreaM2 = useMemo(() => {
    return savedPlanes.reduce(
      (sum, plane) => sum + plane.projectedAreaM2,
      0
    );
  }, [savedPlanes]);

  const totalRealAreaM2 = useMemo(() => {
    return savedPlanes.reduce(
      (sum, plane) => sum + plane.realAreaM2,
      0
    );
  }, [savedPlanes]);

    const currentLineLength = useMemo(() => {
    const lastPoint = points.at(-1);

    if (!lastPoint || !cursorPoint) {
      return null;
    }

    return svgUnitsToMeters(calculateDistance(lastPoint, cursorPoint));
  }, [cursorPoint, points]);

  const previewEdges = useMemo(() => {
    if (points.length < 2) {
      return [];
    }

    return points.slice(0, -1).map((point, index) => {
      const nextPoint = points[index + 1];

      return {
        label: String.fromCharCode(97 + index),
        startPoint: point,
        endPoint: nextPoint,
        lengthM: svgUnitsToMeters(calculateDistance(point, nextPoint)),
        order: index,
      };
    });
  }, [points]);

  const finalEdges = useMemo(() => {
    if (!closedPlane) {
      return [];
    }

    return generatePlaneEdges(closedPlane.points).map((edge) => ({
      ...edge,
      lengthM: svgUnitsToMeters(edge.lengthM),
    }));
  }, [closedPlane]);

  const visibleEdges = closedPlane ? finalEdges : previewEdges;

  useEffect(() => {
    if (!errorMessage && !successMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setErrorMessage(null);
      setSuccessMessage(null);
    }, 7000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [errorMessage, successMessage]);

  function handleAddPlane() {
    setEditorMode("DrawingPlane");
    setPoints([]);
    setClosedPlane(null);
    setSelectedSavedPlaneId("");
    setSlopeInputValue("");
    setCursorPoint(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  function handleCancelDrawing() {
    setEditorMode("Idle");
    setPoints([]);
    setClosedPlane(null);
    setSlopeInputValue(selectedSavedPlane ? String(selectedSavedPlane.slopeAngle) : "");
    setCursorPoint(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  function handleSelectSavedPlane(planeId: string) {
    const plane = savedPlanes.find((savedPlane) => savedPlane.id === planeId);

    setSelectedSavedPlaneId(planeId);
    setSlopeInputValue(plane ? String(plane.slopeAngle) : "");
    setEditorMode("Idle");
    setPoints([]);
    setClosedPlane(null);
    setCursorPoint(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  function handleSvgClick(event: React.MouseEvent<SVGSVGElement>) {
    if (!isDrawingPlane) {
      return;
    }

    const svgPoint = getSvgPoint(event);
    const firstPoint = points[0];

    if (firstPoint && isNearPoint(svgPoint, firstPoint, FIRST_POINT_HIT_RADIUS)) {
      if (points.length < 3) {
        setErrorMessage(
          "Plane cannot be closed yet. Add at least 3 points first."
        );
        return;
      }

      void closePlane(points);
      return;
    }

    setPoints((currentPoints) => [...currentPoints, svgPoint]);
    setErrorMessage(null);
  }

  async function closePlane(planePoints: EditorPoint[]) {
    if (hasSelfIntersection(planePoints)) {
      setErrorMessage("Self-intersecting polygon is not allowed.");
      return;
    }

    const projectedAreaM2 = calculateProjectedArea(
      planePoints,
      SCALE_M_PER_SVG_UNIT
    );

    const finalPlaneEdges = generatePlaneEdges(planePoints).map((edge) => ({
      ...edge,
      lengthM: svgUnitsToMeters(edge.lengthM),
    }));

    if (finalPlaneEdges.length !== planePoints.length) {
      setErrorMessage("Final edges are not ready.");
      return;
    }

    setClosedPlane({
      points: planePoints,
      projectedAreaM2,
    });

    setEditorMode("PlaneClosed");
    setCursorPoint(null);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSavingPlane(true);

    try {
      await onSavePlane({
        projectId,
        points: planePoints,
        edges: finalPlaneEdges.map((edge) => ({
          label: edge.label,
          startPointOrder: edge.order,
          endPointOrder: (edge.order + 1) % planePoints.length,
          lengthM: edge.lengthM,
          order: edge.order,
        })),
        projectedAreaM2,
      });

      setSuccessMessage("Plane saved.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save plane."
      );
    } finally {
      setIsSavingPlane(false);
    }
  }
  

  async function handleDeleteSelectedPlane() {
    if (!selectedSavedPlane) {
      setErrorMessage("Select a saved plane before deleting.");
      return;
    }

    const confirmed = window.confirm(
      `Delete Plane ${selectedSavedPlane.index}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setIsDeletingPlane(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await onDeletePlane({
        projectId,
        planeId: selectedSavedPlane.id,
      });

      setSelectedSavedPlaneId("");
      setSuccessMessage("Plane deleted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete plane."
      );
    } finally {
      setIsDeletingPlane(false);
    }
  }

  async function handleUpdateSlope() {
    if (!selectedSavedPlane) {
      setErrorMessage("Select a saved plane before updating slope.");
      return;
    }

    const normalizedValue = slopeInputValue.trim().replace(",", ".");
    const slopeAngle = Number(normalizedValue);

    if (!Number.isFinite(slopeAngle)) {
      setErrorMessage("Slope angle must be a valid number.");
      return;
    }

    setIsUpdatingSlope(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await onUpdatePlaneSlope({
        projectId,
        planeId: selectedSavedPlane.id,
        slopeAngle,
      });

      setSuccessMessage("Slope updated.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update slope."
      );
    } finally {
      setIsUpdatingSlope(false);
    }
  }

  async function handleCalculateEstimate() {
    setIsCalculatingEstimate(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await onCalculateEstimate({
        projectId,
      });

      setSuccessMessage("Estimate calculated.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to calculate estimate."
      );
    } finally {
      setIsCalculatingEstimate(false);
    }
  }

  function handleSvgMouseMove(event: React.MouseEvent<SVGSVGElement>) {
    if (!isDrawingPlane) {
      return;
    }

    setCursorPoint(getSvgPoint(event));
  }

  function handleZoomIn() {
    setZoom((currentZoom) => Math.min(currentZoom + 0.25, 2));
  }

  function handleZoomOut() {
    setZoom((currentZoom) => Math.max(currentZoom - 0.25, 0.5));
  }

  function handleResetZoom() {
    setZoom(1);
  }

  return (
    <section className="flex min-h-0 flex-1">
      <aside className="w-72 border-r p-4">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Editor tools</h2>
          <p className="text-sm text-gray-600">
            Project: {projectName}
          </p>
          <p className="text-sm text-gray-600">
            Material: {materialName}
          </p>
          <p className="text-xs text-gray-500">
            Project ID: {projectId}
          </p>
        </div>

        <div className="mb-6 grid gap-2">
          <button
            type="button"
            onClick={handleAddPlane}
            className="rounded bg-black px-4 py-2 text-white"
          >
            Add plane
          </button>

          <button
            type="button"
            onClick={handleCancelDrawing}
            disabled={!isDrawingPlane}
            className="rounded border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel drawing
          </button>

          <button
            type="button"
            onClick={handleDeleteSelectedPlane}
            disabled={!selectedSavedPlane || isDeletingPlane}
            className="rounded border border-red-300 px-4 py-2 text-center text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeletingPlane ? "Deleting..." : "Delete selected plane"}
          </button>
        </div>

        <div className="mb-6 grid gap-2">
          <h3 className="font-semibold">Saved planes</h3>

          {savedPlanes.length === 0 ? (
            <p className="text-sm text-gray-500">No saved planes yet.</p>
          ) : (
            <label className="grid gap-1 text-sm">
              <span className="text-gray-600">Active saved plane</span>

              <select
                value={selectedSavedPlaneId}
                onChange={(event) => handleSelectSavedPlane(event.target.value)}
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
              onChange={(event) => setSlopeInputValue(event.target.value)}
              disabled={!selectedSavedPlane || isUpdatingSlope}
              className="rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="0"
            />
          </label>

          <button
            type="button"
            onClick={handleUpdateSlope}
            disabled={!selectedSavedPlane || isUpdatingSlope}
            className="rounded border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdatingSlope ? "Updating..." : "Update slope"}
          </button>

          <p className="text-xs text-gray-500">
            Allowed range: 0°–85°. 90° is not allowed.
          </p>
        </div>

        <div className="mb-6 grid gap-2 rounded border p-3 text-sm">
          <h3 className="font-semibold">Estimate</h3>

          <button
            type="button"
            onClick={handleCalculateEstimate}
            disabled={isCalculatingEstimate || savedPlanes.length === 0}
            className="rounded bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCalculatingEstimate ? "Calculating..." : "Calculate estimate"}
          </button>

          <p className="text-xs text-gray-500">
            Creates one basic row for the main roof material using total real area.
          </p>
        </div>

        <div className="mb-6 grid gap-2">
          <h3 className="font-semibold">Zoom</h3>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleZoomOut}
              className="rounded border px-3 py-1"
            >
              -
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              className="rounded border px-3 py-1"
            >
              {Math.round(zoom * 100)}%
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              className="rounded border px-3 py-1"
            >
              +
            </button>
          </div>

          <p className="text-xs text-gray-500">
            Zoom changes only visual size. Scale remains 1 grid cell = 1 m.
          </p>
        </div>

        <div className="grid gap-2 rounded border p-3 text-sm">
          <p>
            Mode:{" "}
            <span className="font-medium">
              {editorMode}
            </span>
          </p>

          <p>Points: {points.length}</p>

          <p>
            {closedPlane ? "Final edges" : "Preview edges"}: {visibleEdges.length}
          </p>

          <p>
            Current line:{" "}
            {currentLineLength === null
              ? "—"
              : `${currentLineLength.toFixed(3)} m`}
          </p>

          {closedPlane ? (
            <p>
              Projected area: {closedPlane.projectedAreaM2.toFixed(3)} m²
            </p>
          ) : null}

          
        </div>
      </aside>

      <div className="relative min-w-0 flex-1 overflow-auto bg-gray-100 p-6">
        {isSavingPlane || errorMessage || successMessage ? (
          <div className="pointer-events-none absolute left-9 top-9 z-20 grid max-w-sm gap-2">
            {isSavingPlane ? (
              <p className="rounded border bg-white px-3 py-2 text-sm text-gray-700 shadow">
                Saving plane...
              </p>
            ) : null}

            {errorMessage ? (
              <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 shadow">
                {errorMessage}
              </p>
            ) : null}

            {successMessage ? (
              <p className="rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700 shadow">
                {successMessage}
              </p>
            ) : null}
          </div>
        ) : null}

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
            onClick={handleSvgClick}
            onMouseMove={handleSvgMouseMove}
            className="block"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
            }}
          >
            <ScaleGrid />

            {closedPlane ? (
              <polygon
                points={closedPlane.points
                  .map((point) => `${point.x},${point.y}`)
                  .join(" ")}
                fill="rgba(0, 0, 0, 0.08)"
                stroke="black"
                strokeWidth={2}
              />
            ) : null}

            {!closedPlane && selectedSavedPlane ? (
              <polygon
                points={selectedSavedPlane.points
                  .map((point) => `${point.x},${point.y}`)
                  .join(" ")}
                fill="rgba(0, 0, 0, 0.08)"
                stroke="black"
                strokeWidth={2}
              />
            ) : null}

            {points.length >= 2 ? (
              <polyline
                points={points.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke="black"
                strokeWidth={2}
              />
            ) : null}

            {isDrawingPlane && points.length > 0 && cursorPoint ? (
              <line
                x1={points.at(-1)?.x}
                y1={points.at(-1)?.y}
                x2={cursorPoint.x}
                y2={cursorPoint.y}
                stroke="black"
                strokeDasharray="6 6"
                strokeWidth={2}
              />
            ) : null}

            {isDrawingPlane && points.length > 0 && cursorPoint && currentLineLength !== null ? (
              <text
                x={cursorPoint.x + 10}
                y={cursorPoint.y - 10}
                fontSize={14}
                fill="black"
              >
                {currentLineLength.toFixed(3)} m
              </text>
            ) : null}

            {!closedPlane && selectedSavedPlane
              ? selectedSavedPlane.edges.map((edge) => {
                  const startPoint = selectedSavedPlane.points[edge.startPointOrder];
                  const endPoint = selectedSavedPlane.points[edge.endPointOrder];

                  if (!startPoint || !endPoint) {
                    return null;
                  }

                  const midX = (startPoint.x + endPoint.x) / 2;
                  const midY = (startPoint.y + endPoint.y) / 2;

                  return (
                    <g key={`${selectedSavedPlane.id}-${edge.label}-${edge.order}`}>
                      <text
                        x={midX}
                        y={midY - 8}
                        fontSize={13}
                        fill="black"
                        textAnchor="middle"
                      >
                        {edge.label}: {edge.lengthM.toFixed(3)} m
                      </text>
                    </g>
                  );
                })
              : null}

            {visibleEdges.map((edge) => {
              const midX = (edge.startPoint.x + edge.endPoint.x) / 2;
              const midY = (edge.startPoint.y + edge.endPoint.y) / 2;

              return (
                <g key={`${edge.label}-${edge.order}`}>
                  <text
                    x={midX}
                    y={midY - 8}
                    fontSize={13}
                    fill="black"
                    textAnchor="middle"
                  >
                    {edge.label}: {edge.lengthM.toFixed(3)} m
                  </text>
                </g>
              );
            })}

            {points.map((point, index) => (
              <g key={`${point.x}-${point.y}-${index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={6}
                  fill="black"
                />

                <text
                  x={point.x + 8}
                  y={point.y - 8}
                  fontSize={12}
                  fill="black"
                >
                  {index + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}

function ScaleGrid() {
  const verticalLines = [];

  for (let x = 0; x <= SVG_WIDTH; x += GRID_SIZE) {
    verticalLines.push(
      <line
        key={`vertical-${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={SVG_HEIGHT}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  const horizontalLines = [];

  for (let y = 0; y <= SVG_HEIGHT; y += GRID_SIZE) {
    horizontalLines.push(
      <line
        key={`horizontal-${y}`}
        x1={0}
        y1={y}
        x2={SVG_WIDTH}
        y2={y}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  return (
    <g>
      {verticalLines}
      {horizontalLines}
    </g>
  );
}

function getSvgPoint(event: React.MouseEvent<SVGSVGElement>): EditorPoint {
  const svg = event.currentTarget;
  const screenPoint = svg.createSVGPoint();

  screenPoint.x = event.clientX;
  screenPoint.y = event.clientY;

  const screenMatrix = svg.getScreenCTM();

  if (!screenMatrix) {
    return {
      x: 0,
      y: 0,
    };
  }

  const svgPoint = screenPoint.matrixTransform(screenMatrix.inverse());

  return {
    x: svgPoint.x,
    y: svgPoint.y,
  };
}

function isNearPoint(
  point: EditorPoint,
  targetPoint: EditorPoint,
  radius: number
) {
  return calculateDistance(point, targetPoint) <= radius;
}