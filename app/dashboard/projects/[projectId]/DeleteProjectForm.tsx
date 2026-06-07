"use client";

import { deleteProject } from "./actions";

type DeleteProjectFormProps = {
  projectId: string;
  projectName: string;
};

export function DeleteProjectForm({
  projectId,
  projectName,
}: DeleteProjectFormProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(
      `Delete project "${projectName}"? This action cannot be undone.`
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form action={deleteProject} onSubmit={handleSubmit}>
      <input type="hidden" name="projectId" value={projectId} />

      <button
        type="submit"
        className="rounded bg-red-700 px-4 py-2 text-white"
      >
        Delete project
      </button>
    </form>
  );
}