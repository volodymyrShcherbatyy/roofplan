"use server";

import type { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

function normalizeOptionalText(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim().replace(/\s+/g, " ");

  return text.length > 0 ? text : null;
}

function toInputJson(value: Prisma.JsonValue): Prisma.InputJsonValue {
  if (value === null) {
    throw new Error("Material parameters cannot be null.");
  }

  return value as Prisma.InputJsonValue;
}

export async function createProject(formData: FormData): Promise<void> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const description = normalizeOptionalText(formData.get("description"));
  const address = normalizeOptionalText(formData.get("address"));
  const priceUnitLabel = normalizeOptionalText(formData.get("priceUnitLabel"));
  const sourceUserMaterialId = String(
    formData.get("sourceUserMaterialId") ?? ""
  ).trim();

  if (!name) {
    throw new Error("Project name is required.");
  }

  if (!sourceUserMaterialId) {
    throw new Error("Main roof material is required.");
  }

  const material = await prisma.userMaterial.findFirst({
    where: {
      id: sourceUserMaterialId,
      ownerId: session.user.id,
    },
    include: {
      template: true,
    },
  });

  if (!material) {
    throw new Error("Selected material was not found.");
  }

  const project = await prisma.$transaction(async (tx) => {
    const createdProject = await tx.project.create({
      data: {
        ownerId: session.user.id,
        name,
        description,
        address,
        priceUnitLabel,
        sourceUserMaterialId: material.id,
      },
    });

    const snapshot = await tx.projectMaterialSnapshot.create({
      data: {
        projectId: createdProject.id,
        sourceUserMaterialId: material.id,
        templateId: material.templateId,
        nameSnapshot: material.name,
        type: material.type,
        calculationType: material.template.calculationType,
        parametersSnapshot: toInputJson(material.parameters),
        priceValueSnapshot: material.priceValue,
        unitSnapshot: material.unit,
        allowSheetLengthEditingSnapshot: material.allowSheetLengthEditing,
      },
    });

    return tx.project.update({
      where: {
        id: createdProject.id,
      },
      data: {
        mainMaterialSnapshotId: snapshot.id,
      },
    });
  });

  redirect(`/dashboard/projects/${project.id}`);
}