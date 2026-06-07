"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculateDistance,
  calculateProjectedArea,
  generatePlaneEdges,
  hasSelfIntersection,
} from "@/src/core/geometry";
import {
  FIRST_POINT_HIT_RADIUS,
  SCALE_M_PER_SVG_UNIT,
} from "./constants";
import type {
  ClosedPlane,
  EditorMode,
  EditorPoint,
  ProjectEditorProps,
} from "./types";
import { isNearPoint, svgUnitsToMeters } from "./utils";
import { ZoomPanel } from "./components/ZoomPanel";
import { AreaSummaryPanel } from "./components/AreaSummaryPanel";
import { EstimatePanel } from "./components/EstimatePanel";
import { SlopePanel } from "./components/SlopePanel";
import { EditorActionsPanel } from "./components/EditorActionsPanel";
import { EditorStatusPanel } from "./components/EditorStatusPanel";
import { SavedPlanesSelector } from "./components/SavedPlanesSelector";
import { EditorCanvas } from "./components/EditorCanvas";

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

  const selectedSavedPlaneEdgesForLabels =
    !closedPlane && selectedSavedPlane
      ? selectedSavedPlane.edges
          .map((edge) => {
            const startPoint = selectedSavedPlane.points[edge.startPointOrder];
            const endPoint = selectedSavedPlane.points[edge.endPointOrder];

            if (!startPoint || !endPoint) {
              return null;
            }

            return {
              label: edge.label,
              startPoint,
              endPoint,
              lengthM: edge.lengthM,
              order: edge.order,
            };
          })
          .filter((edge): edge is NonNullable<typeof edge> => edge !== null)
      : [];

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

        <EditorActionsPanel
          isDrawingPlane={isDrawingPlane}
          selectedSavedPlane={selectedSavedPlane}
          isDeletingPlane={isDeletingPlane}
          onAddPlane={handleAddPlane}
          onCancelDrawing={handleCancelDrawing}
          onDeleteSelectedPlane={handleDeleteSelectedPlane}
        />

        <SavedPlanesSelector
          savedPlanes={savedPlanes}
          selectedSavedPlaneId={selectedSavedPlaneId}
          onSelectSavedPlane={handleSelectSavedPlane}
        />

        <AreaSummaryPanel
          selectedSavedPlane={selectedSavedPlane}
          totalProjectedAreaM2={totalProjectedAreaM2}
          totalRealAreaM2={totalRealAreaM2}
        />

        <SlopePanel
          selectedSavedPlane={selectedSavedPlane}
          slopeInputValue={slopeInputValue}
          isUpdatingSlope={isUpdatingSlope}
          onSlopeInputChange={setSlopeInputValue}
          onUpdateSlope={handleUpdateSlope}
        />

        <EstimatePanel
          hasSavedPlanes={savedPlanes.length > 0}
          isCalculatingEstimate={isCalculatingEstimate}
          onCalculateEstimate={handleCalculateEstimate}
        />

        <ZoomPanel
          zoom={zoom}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetZoom={handleResetZoom}
        />

        <EditorStatusPanel
          editorMode={editorMode}
          pointsCount={points.length}
          visibleEdgesCount={visibleEdges.length}
          currentLineLength={currentLineLength}
          closedPlane={closedPlane}
        />
      </aside>

      <EditorCanvas
        zoom={zoom}
        closedPlane={closedPlane}
        selectedSavedPlane={selectedSavedPlane}
        points={points}
        cursorPoint={cursorPoint}
        isDrawingPlane={isDrawingPlane}
        currentLineLength={currentLineLength}
        selectedSavedPlaneEdgesForLabels={selectedSavedPlaneEdgesForLabels}
        visibleEdges={visibleEdges}
        isSavingPlane={isSavingPlane}
        errorMessage={errorMessage}
        successMessage={successMessage}
        onSvgClick={handleSvgClick}
        onSvgMouseMove={handleSvgMouseMove}
      />
    </section>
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