type EditorMessagesOverlayProps = {
  isSavingPlane: boolean;
  errorMessage: string | null;
  successMessage: string | null;
};

export function EditorMessagesOverlay({
  isSavingPlane,
  errorMessage,
  successMessage,
}: EditorMessagesOverlayProps) {
  if (!isSavingPlane && !errorMessage && !successMessage) {
    return null;
  }

  return (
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
  );
}