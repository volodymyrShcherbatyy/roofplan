export type GeometryPoint = {
  x: number;
  y: number;
};

export type GeometryEdge = {
  label: string;
  startPoint: GeometryPoint;
  endPoint: GeometryPoint;
  lengthM: number;
  order: number;
};

export type SlopeValidationResult =
  | {
      valid: true;
      angle: number;
    }
  | {
      valid: false;
      error: string;
    };