import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { deleteProject } from "./actions";

type ProjectDetailsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function ProjectDetailsPage({
  params,
}: ProjectDetailsPageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { projectId } = await params;

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: session.user.id,
    },
    include: {
      mainMaterialSnapshot: true,
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-10">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-gray-600">Project details page placeholder.</p>
        </div>

        <Link
          href={`/dashboard/projects/${project.id}/editor`}
          className="rounded bg-black px-4 py-2 text-white"
        >
          Open editor
        </Link>
      </header>

      <section className="rounded border p-4">
        <h2 className="mb-2 text-xl font-semibold">Project information</h2>

        <dl className="grid gap-2">
          <div>
            <dt className="font-medium">Project ID</dt>
            <dd className="text-gray-700">{project.id}</dd>
          </div>

          <div>
            <dt className="font-medium">Description</dt>
            <dd className="text-gray-700">{project.description ?? "—"}</dd>
          </div>

          <div>
            <dt className="font-medium">Address</dt>
            <dd className="text-gray-700">{project.address ?? "—"}</dd>
          </div>

          <div>
            <dt className="font-medium">Price unit label</dt>
            <dd className="text-gray-700">{project.priceUnitLabel ?? "—"}</dd>
          </div>

          <div>
            <dt className="font-medium">Source material ID</dt>
            <dd className="text-gray-700">
              {project.sourceUserMaterialId ?? "—"}
            </dd>
          </div>

          <div>
            <dt className="font-medium">Main material snapshot ID</dt>
            <dd className="text-gray-700">
              {project.mainMaterialSnapshotId ?? "—"}
            </dd>
          </div>

          <div>
            <dt className="font-medium">Material snapshot name</dt>
            <dd className="text-gray-700">
              {project.mainMaterialSnapshot?.nameSnapshot ?? "—"}
            </dd>
          </div>

          <div>
            <dt className="font-medium">Material snapshot unit</dt>
            <dd className="text-gray-700">
              {project.mainMaterialSnapshot?.unitSnapshot ?? "—"}
            </dd>
          </div>

          <div>
            <dt className="font-medium">Material snapshot price</dt>
            <dd className="text-gray-700">
              {project.mainMaterialSnapshot?.priceValueSnapshot === null ||
              project.mainMaterialSnapshot?.priceValueSnapshot === undefined
                ? "—"
                : project.mainMaterialSnapshot.priceValueSnapshot.toString()}
            </dd>
          </div>

          <div>
            <dt className="font-medium">Calculation status</dt>
            <dd className="text-gray-700">{project.calculationStatus}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded border border-red-200 p-4">
        <h2 className="mb-2 text-xl font-semibold text-red-700">
          Danger zone
        </h2>

        <p className="mb-4 text-gray-600">
          Delete this project permanently. This action cannot be undone.
        </p>

        <form action={deleteProject}>
          <input type="hidden" name="projectId" value={project.id} />

          <button
            type="submit"
            className="rounded bg-red-700 px-4 py-2 text-white"
          >
            Delete project
          </button>
        </form>
      </section>

      <Link href="/dashboard/projects" className="text-sm text-gray-600 underline">
        Back to projects
      </Link>
    </main>
  );
}