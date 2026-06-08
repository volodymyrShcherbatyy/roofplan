"use server";

import { randomUUID } from "crypto";
import { Decimal } from "@prisma/client/runtime/library";
import { calculateRealArea, validateSlopeAngle } from "@/src/core/geometry";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { generateBasicMainMaterialEstimateItem } from "@/src/core/estimates";

type SavePlanePointInput = {
  x: number;
  y: number;
};

type SavePlaneEdgeInput = {
  label: string;
  startPointOrder: number;
  endPointOrder: number;
  lengthM: number;
  order: number;
};

type SavePlaneInput = {
  projectId: string;
  points: SavePlanePointInput[];
  edges: SavePlaneEdgeInput[];
  projectedAreaM2: number;
};

export async function savePlane(input: SavePlaneInput) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      ownerId: session.user.id,
    },
  });

  if (!project) {
    throw new Error("Project not found.");
  }

  if (input.points.length < 3) {
    throw new Error("Plane must have at least 3 points.");
  }

  if (input.edges.length !== input.points.length) {
    throw new Error("Plane edges count must match points count.");
  }

  if (!Number.isFinite(input.projectedAreaM2) || input.projectedAreaM2 <= 0) {
    throw new Error("Projected area must be greater than 0.");
  }

  const savedPlane = await prisma.$transaction(async (tx) => {
    const lastPlane = await tx.roofPlane.findFirst({
      where: {
        projectId: project.id,
      },
      orderBy: {
        index: "desc",
      },
    });

    const nextIndex = (lastPlane?.index ?? 0) + 1;

    const roofPlane = await tx.roofPlane.create({
      data: {
        projectId: project.id,
        stableId: randomUUID(),
        index: nextIndex,
        slopeAngle: new Decimal(0),
        projectedAreaM2: new Decimal(input.projectedAreaM2),
        realAreaM2: new Decimal(input.projectedAreaM2),
      },
    });

    const createdPoints = await Promise.all(
      input.points.map((point, index) =>
        tx.planePoint.create({
          data: {
            planeId: roofPlane.id,
            x: new Decimal(point.x),
            y: new Decimal(point.y),
            order: index,
          },
        })
      )
    );

    await Promise.all(
      input.edges.map((edge) => {
        const startPoint = createdPoints[edge.startPointOrder];
        const endPoint = createdPoints[edge.endPointOrder];

        if (!startPoint || !endPoint) {
          throw new Error("Invalid edge point order.");
        }

        return tx.planeEdge.create({
          data: {
            planeId: roofPlane.id,
            label: edge.label,
            startPointId: startPoint.id,
            endPointId: endPoint.id,
            lengthM: new Decimal(edge.lengthM),
            order: edge.order,
          },
        });
      })
    );
    return roofPlane;
  });

  revalidatePath(`/dashboard/projects/${project.id}/editor`);
  
  return {
    planeId: savedPlane.id,
  };
}

export async function deletePlane(input: {
  projectId: string;
  planeId: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      ownerId: session.user.id,
    },
  });

  if (!project) {
    throw new Error("Project not found.");
  }

  const plane = await prisma.roofPlane.findFirst({
    where: {
      id: input.planeId,
      projectId: project.id,
    },
  });

  if (!plane) {
    throw new Error("Plane not found.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.roofPlane.delete({
      where: {
        id: plane.id,
      },
    });

    const remainingPlanes = await tx.roofPlane.findMany({
      where: {
        projectId: project.id,
      },
      orderBy: {
        index: "asc",
      },
    });

    for (const [newIndex, remainingPlane] of remainingPlanes.entries()) {
      await tx.roofPlane.update({
        where: {
          id: remainingPlane.id,
        },
        data: {
          index: newIndex + 1,
        },
      });
    }
  });

  revalidatePath(`/dashboard/projects/${project.id}/editor`);
}

export async function updatePlaneSlope(input: {
  projectId: string;
  planeId: string;
  slopeAngle: number;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const validation = validateSlopeAngle(input.slopeAngle);

  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      ownerId: session.user.id,
    },
  });

  if (!project) {
    throw new Error("Project not found.");
  }

  const plane = await prisma.roofPlane.findFirst({
    where: {
      id: input.planeId,
      projectId: project.id,
    },
  });

  if (!plane) {
    throw new Error("Plane not found.");
  }

  const projectedAreaM2 = plane.projectedAreaM2.toNumber();
  const realAreaM2 = calculateRealArea(projectedAreaM2, validation.angle);

  await prisma.roofPlane.update({
    where: {
      id: plane.id,
    },
    data: {
      slopeAngle: new Decimal(validation.angle),
      realAreaM2: new Decimal(realAreaM2),
    },
  });

  revalidatePath(`/dashboard/projects/${project.id}/editor`);
}

export async function calculateEstimate(input: {
  projectId: string;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      ownerId: session.user.id,
    },
    include: {
      mainMaterialSnapshot: true,
      roofPlanes: true,
    },
  });

  if (!project) {
    throw new Error("Project not found.");
  }

  if (!project.mainMaterialSnapshot) {
    throw new Error("Project material snapshot not found.");
  }

  const totalRealAreaM2 = project.roofPlanes.reduce(
    (sum, plane) => sum + plane.realAreaM2.toNumber(),
    0
  );

  const estimateItem = generateBasicMainMaterialEstimateItem({
    materialName: project.mainMaterialSnapshot.nameSnapshot,
    unit: project.mainMaterialSnapshot.unitSnapshot,
    totalRealAreaM2,
    priceValue: project.mainMaterialSnapshot.priceValueSnapshot?.toNumber() ?? null,
  });

  await prisma.$transaction(async (tx) => {
    await tx.estimate.deleteMany({
      where: {
        projectId: project.id,
      },
    });

    await tx.estimate.create({
      data: {
        projectId: project.id,
        items: {
          create: {
            sourceType: estimateItem.sourceType,
            sourceId: estimateItem.sourceId,
            name: estimateItem.name,
            unit: estimateItem.unit,
            quantity: new Decimal(estimateItem.quantity),
            priceValue:
              estimateItem.priceValue === null
                ? null
                : new Decimal(estimateItem.priceValue),
            totalValue:
              estimateItem.totalValue === null
                ? null
                : new Decimal(estimateItem.totalValue),
          },
        },
      },
    });
  });

  revalidatePath(`/dashboard/projects/${project.id}/editor`);
  revalidatePath(`/dashboard/projects/${project.id}/estimate`);

  redirect(`/dashboard/projects/${project.id}/estimate`);
}