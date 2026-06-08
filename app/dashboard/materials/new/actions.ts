"use server";

import { MaterialType } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

function normalizeMaterialName(name: string) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function parseOptionalDecimal(value: FormDataEntryValue | null) {
  const rawValue = String(value ?? "").trim();

  if (!rawValue) {
    return null;
  }

  const normalizedValue = rawValue.replace(",", ".");

  try {
    const decimalValue = new Decimal(normalizedValue);

    if (decimalValue.isNegative()) {
      throw new Error("Price must be a non-negative number or empty.");
    }

    return decimalValue;
  } catch {
    throw new Error("Price must be a non-negative number or empty.");
  }
}

function parsePositiveNumber(value: FormDataEntryValue | null, fieldName: string) {
  const rawValue = String(value ?? "").trim().replace(",", ".");
  const parsedValue = Number(rawValue);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    throw new Error(`${fieldName} must be greater than 0.`);
  }

  return parsedValue;
}

export async function createMaterial(formData: FormData): Promise<void> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const unit = String(formData.get("unit") ?? "").trim();
  const templateId = String(formData.get("templateId") ?? "");
  const allowSheetLengthEditing =
    String(formData.get("allowSheetLengthEditing") ?? "") === "on";

  if (!name) {
    throw new Error("Material name is required.");
  }

  if (!unit) {
    throw new Error("Unit is required.");
  }

  if (!templateId) {
    throw new Error("Material template is required.");
  }

  const normalizedName = normalizeMaterialName(name);

  const existingMaterial = await prisma.userMaterial.findUnique({
    where: {
      ownerId_normalizedName: {
        ownerId: session.user.id,
        normalizedName,
      },
    },
  });

  if (existingMaterial) {
    throw new Error("Material with this name already exists.");
  }

  const template = await prisma.materialTemplate.findUnique({
    where: {
      id: templateId,
    },
  });

  if (!template) {
    throw new Error("Material template not found.");
  }

  const priceValue = parseOptionalDecimal(formData.get("priceValue"));

  const parameters = {
    fullWidthM: parsePositiveNumber(formData.get("fullWidthM"), "Full width"),
    usefulWidthM: parsePositiveNumber(
      formData.get("usefulWidthM"),
      "Useful width"
    ),
    minLengthM: parsePositiveNumber(formData.get("minLengthM"), "Min length"),
    maxLengthM: parsePositiveNumber(formData.get("maxLengthM"), "Max length"),
    lengthOverlapM: parsePositiveNumber(
      formData.get("lengthOverlapM"),
      "Length overlap"
    ),
    widthOverlapM: parsePositiveNumber(
      formData.get("widthOverlapM"),
      "Width overlap"
    ),
    eaveOverhangM: parsePositiveNumber(
      formData.get("eaveOverhangM"),
      "Eave overhang"
    ),
    tileLengthM: parsePositiveNumber(formData.get("tileLengthM"), "Tile length"),
  };

  await prisma.userMaterial.create({
    data: {
      ownerId: session.user.id,
      templateId: template.id,
      name,
      normalizedName,
      type: MaterialType.METAL_TILE,
      parameters,
      priceValue,
      unit,
      allowSheetLengthEditing,
    },
  });

  redirect("/dashboard/materials");
}