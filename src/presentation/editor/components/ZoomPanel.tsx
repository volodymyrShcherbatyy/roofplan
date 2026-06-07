type ZoomPanelProps = {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
};

export function ZoomPanel({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: ZoomPanelProps) {
  return (
    <div className="mb-6 grid gap-2">
      <h3 className="font-semibold">Zoom</h3>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onZoomOut}
          className="rounded border px-3 py-1"
        >
          -
        </button>

        <button
          type="button"
          onClick={onResetZoom}
          className="rounded border px-3 py-1"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          type="button"
          onClick={onZoomIn}
          className="rounded border px-3 py-1"
        >
          +
        </button>
      </div>

      <p className="text-xs text-gray-500">
        Zoom changes only visual size. Scale remains 1 grid cell = 1 m.
      </p>
    </div>
  );
}