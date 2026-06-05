-- CreateEnum
CREATE TYPE "MaterialType" AS ENUM ('METAL_TILE', 'CERAMIC_TILE');

-- CreateEnum
CREATE TYPE "MaterialCalculationType" AS ENUM ('AREA_BASED', 'SHEET_BASED', 'MODULE_BASED');

-- CreateTable
CREATE TABLE "MaterialTemplate" (
    "id" TEXT NOT NULL,
    "type" "MaterialType" NOT NULL,
    "name" TEXT NOT NULL,
    "calculationType" "MaterialCalculationType" NOT NULL,
    "defaultParameters" JSONB NOT NULL,
    "allowSheetLengthEditing" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserMaterial" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "type" "MaterialType" NOT NULL,
    "parameters" JSONB NOT NULL,
    "priceValue" DECIMAL(65,30),
    "unit" TEXT NOT NULL,
    "allowSheetLengthEditing" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MaterialTemplate_type_key" ON "MaterialTemplate"("type");

-- CreateIndex
CREATE INDEX "UserMaterial_ownerId_idx" ON "UserMaterial"("ownerId");

-- CreateIndex
CREATE INDEX "UserMaterial_templateId_idx" ON "UserMaterial"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "UserMaterial_ownerId_normalizedName_key" ON "UserMaterial"("ownerId", "normalizedName");

-- AddForeignKey
ALTER TABLE "UserMaterial" ADD CONSTRAINT "UserMaterial_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMaterial" ADD CONSTRAINT "UserMaterial_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "MaterialTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
