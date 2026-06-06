import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { ProjectEditor } from "@/src/presentation/editor/ProjectEditor";

type ProjectEditorPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function ProjectEditorPage({
  params,
}: ProjectEditorPageProps) {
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
    <main className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="text-sm text-gray-600">
            Project editor MVP — SVG drawing foundation.
          </p>
        </div>

        <Link
          href={`/dashboard/projects/${project.id}`}
          className="text-sm text-gray-600 underline"
        >
          Back to project
        </Link>
      </header>

      <ProjectEditor
        projectId={project.id}
        projectName={project.name}
        materialName={project.mainMaterialSnapshot?.nameSnapshot ?? "—"}
      />
    </main>
  );
}