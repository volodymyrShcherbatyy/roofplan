/*
  Warnings:

  - A unique constraint covering the columns `[mainMaterialSnapshotId]` on the table `Project` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "ProjectMaterialSnapshot" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "sourceUserMaterialId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "nameSnapshot" TEXT NOT NULL,
    "type" "MaterialType" NOT NULL,
    "calculationType" "MaterialCalculationType" NOT NULL,
    "parametersSnapshot" JSONB NOT NULL,
    "priceValueSnapshot" DECIMAL(65,30),
    "unitSnapshot" TEXT NOT NULL,
    "allowSheetLengthEditingSnapshot" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectMaterialSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectMaterialSnapshot_projectId_idx" ON "ProjectMaterialSnapshot"("projectId");

-- CreateIndex
CREATE INDEX "ProjectMaterialSnapshot_sourceUserMaterialId_idx" ON "ProjectMaterialSnapshot"("sourceUserMaterialId");

-- CreateIndex
CREATE INDEX "ProjectMaterialSnapshot_templateId_idx" ON "ProjectMaterialSnapshot"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_mainMaterialSnapshotId_key" ON "Project"("mainMaterialSnapshotId");

-- CreateIndex
CREATE INDEX "Project_sourceUserMaterialId_idx" ON "Project"("sourceUserMaterialId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_mainMaterialSnapshotId_fkey" FOREIGN KEY ("mainMaterialSnapshotId") REFERENCES "ProjectMaterialSnapshot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMaterialSnapshot" ADD CONSTRAINT "ProjectMaterialSnapshot_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
