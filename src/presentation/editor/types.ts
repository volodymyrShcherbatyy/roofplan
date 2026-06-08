export type EditorPoint = {
  x: number;
  y: number;
};

export type EditorMode = "Idle" | "DrawingPlane" | "PlaneClosed";

export type ClosedPlane = {
  points: EditorPoint[];
  projectedAreaM2: number;
};

export type SavedPlanePoint = {
  x: number;
  y: number;
  order: number;
};

export type SavedPlaneEdge = {
  label: string;
  lengthM: number;
  order: number;
  startPointOrder: number;
  endPointOrder: number;
};

export type SavedPlane = {
  id: string;
  stableId: string;
  index: number;
  projectedAreaM2: number;
  realAreaM2: number;
  slopeAngle: number;
  points: SavedPlanePoint[];
  edges: SavedPlaneEdge[];
};

export type ProjectEditorProps = {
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
  }) => Promise<{
    planeId: string;
  }>;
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