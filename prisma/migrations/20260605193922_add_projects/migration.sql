-- CreateEnum
CREATE TYPE "CalculationStatus" AS ENUM ('DRAFT', 'READY_TO_CALCULATE', 'CALCULATED', 'OUTDATED', 'ERROR');

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "address" TEXT,
    "priceUnitLabel" TEXT,
    "sourceUserMaterialId" TEXT,
    "mainMaterialSnapshotId" TEXT,
    "calculationStatus" "CalculationStatus" NOT NULL DEFAULT 'DRAFT',
    "lastCalculatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Project_ownerId_idx" ON "Project"("ownerId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
