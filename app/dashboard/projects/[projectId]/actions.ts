"use server";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

export async function deleteProject(formData: FormData): Promise<void> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const projectId = String(formData.get("projectId") ?? "").trim();

  if (!projectId) {
    throw new Error("Project ID is required.");
  }

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: session.user.id,
    },
  });

  if (!project) {
    throw new Error("Project not found.");
  }

  await prisma.project.delete({
    where: {
      id: project.id,
    },
  });

  redirect("/dashboard/projects");
}