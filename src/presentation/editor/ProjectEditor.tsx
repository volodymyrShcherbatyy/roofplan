"use client";

import { useMemo, useState } from "react";
import {
  calculateDistance,
  generatePlaneEdges,
} from "@/src/core/geometry";

type EditorPoint = {
  x: number;
  y: number;
};

type ProjectEditorProps = {
  projectId: string;
  projectName: string;
  materialName: string;
};

const GRID_SIZE = 40;
const SVG_WIDTH = 1200;
const SVG_HEIGHT = 700;
const METERS_PER_GRID_CELL = 1;

function svgUnitsToMeters(value: number) {
  return (value / GRID_SIZE) * METERS_PER_GRID_CELL;
}

export function ProjectEditor({
  projectId,
  projectName,
  materialName,
}: ProjectEditorProps) {
  const [isDrawingPlane, setIsDrawingPlane] = useState(false);
  const [points, setPoints] = useState<EditorPoint[]>([]);
  const [cursorPoint, setCursorPoint] = useState<EditorPoint | null>(null);
  const [zoom, setZoom] = useState(1);

  const currentLineLength = useMemo(() => {
    const lastPoint = points.at(-1);

    if (!lastPoint || !cursorPoint) {
      return null;
    }

    return svgUnitsToMeters(calculateDistance(lastPoint, cursorPoint));
  }, [cursorPoint, points]);

  const edges = useMemo(() => {
    return generatePlaneEdges(points).map((edge) => ({
      ...edge,
      lengthM: svgUnitsToMeters(edge.lengthM),
    }));
  }, [points]);

  function handleAddPlane() {
    setIsDrawingPlane(true);
    setPoints([]);
    setCursorPoint(null);
  }

  function handleCancelDrawing() {
    setIsDrawingPlane(false);
    setPoints([]);
    setCursorPoint(null);
  }

  function handleSvgClick(event: React.MouseEvent<SVGSVGElement>) {
    if (!isDrawingPlane) {
      return;
    }

    const svgPoint = getSvgPoint(event);

    setPoints((currentPoints) => [...currentPoints, svgPoint]);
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
              {isDrawingPlane ? "DrawingPlane" : "Idle"}
            </span>
          </p>

          <p>Points: {points.length}</p>

          <p>Edges preview: {edges.length}</p>

          <p>
            Current line:{" "}
            {currentLineLength === null
              ? "—"
              : `${currentLineLength.toFixed(3)} m`}
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 overflow-auto bg-gray-100 p-6">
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

            {edges.map((edge) => {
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