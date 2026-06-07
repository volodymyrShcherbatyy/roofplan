import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { ProjectEditor } from "@/src/presentation/editor/ProjectEditor";
import {
  calculateEstimate,
  deletePlane,
  savePlane,
  updatePlaneSlope,
} from "./actions";
import type { Prisma } from "@prisma/client";

type ProjectEditorPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

type ProjectEditorProject = Prisma.ProjectGetPayload<{
  include: {
    mainMaterialSnapshot: true;
    roofPlanes: {
      include: {
        points: true;
        edges: {
          include: {
            startPoint: true;
            endPoint: true;
          };
        };
      };
    };    
  };
}>;

export default async function ProjectEditorPage({
  params,
}: ProjectEditorPageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { projectId } = await params;

  const project: ProjectEditorProject | null = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: session.user.id,
    },
    include: {
      mainMaterialSnapshot: true,

      roofPlanes: {
        orderBy: {
          index: "asc",
        },
        include: {
          points: {
            orderBy: {
              order: "asc",
            },
          },
          
          edges: {
            orderBy: {
              order: "asc",
            },
            include: {
              startPoint: true,
              endPoint: true,
            },
          },
        },
      },      
    },
  });

  if (!project) {
    notFound();
  }

  const savedPlanes = project.roofPlanes.map((plane) => {
    const orderedPoints = plane.points.map((point) => ({
      x: point.x.toNumber(),
      y: point.y.toNumber(),
      order: point.order,
    }));

    return {
      id: plane.id,
      stableId: plane.stableId,
      index: plane.index,
      projectedAreaM2: plane.projectedAreaM2.toNumber(),
      realAreaM2: plane.realAreaM2.toNumber(),
      slopeAngle: plane.slopeAngle.toNumber(),
      points: orderedPoints,
      edges: plane.edges.map((edge) => ({
        label: edge.label,
        lengthM: edge.lengthM.toNumber(),
        order: edge.order,
        startPointOrder: edge.startPoint.order,
        endPointOrder: edge.endPoint.order,
      })),
    };
  });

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
        savedPlanes={savedPlanes}
        onSavePlane={savePlane}
        onDeletePlane={deletePlane}
        onUpdatePlaneSlope={updatePlaneSlope}
        onCalculateEstimate={calculateEstimate}
      />
    </main>
  );
}