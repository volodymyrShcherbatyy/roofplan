type EstimatePanelProps = {
  hasSavedPlanes: boolean;
  isCalculatingEstimate: boolean;
  onCalculateEstimate: () => void;
};

export function EstimatePanel({
  hasSavedPlanes,
  isCalculatingEstimate,
  onCalculateEstimate,
}: EstimatePanelProps) {
  return (
    <div className="mb-6 grid gap-2 rounded border p-3 text-sm">
      <h3 className="font-semibold">Estimate</h3>

      <button
        type="button"
        onClick={onCalculateEstimate}
        disabled={isCalculatingEstimate || !hasSavedPlanes}
        className="rounded bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isCalculatingEstimate ? "Calculating..." : "Calculate estimate"}
      </button>

      <p className="text-xs text-gray-500">
        Creates one basic row for the main roof material using total real area.
      </p>
    </div>
  );
}