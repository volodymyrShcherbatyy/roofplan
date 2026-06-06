export type {
  GeometryEdge,
  GeometryPoint,
  SlopeValidationResult,
} from "./types";

export {
  calculateDistance,
  calculatePolygonArea,
  calculateProjectedArea,
  calculateRealArea,
  generateEdgeLabels,
  generatePlaneEdges,
  hasSelfIntersection,
  validateSlopeAngle,
} from "./calculations";