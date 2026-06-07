import type { EditorPoint } from "../types";

type EdgeLabel = {
  label: string;
  startPoint: EditorPoint;
  endPoint: EditorPoint;
  lengthM: number;
  order: number;
};

type EdgeLabelsProps = {
  edges: EdgeLabel[];
  keyPrefix?: string;
};

export function EdgeLabels({ edges, keyPrefix = "edge" }: EdgeLabelsProps) {
  return (
    <>
      {edges.map((edge) => {
        const midX = (edge.startPoint.x + edge.endPoint.x) / 2;
        const midY = (edge.startPoint.y + edge.endPoint.y) / 2;

        return (
          <g key={`${keyPrefix}-${edge.label}-${edge.order}`}>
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
    </>
  );
}