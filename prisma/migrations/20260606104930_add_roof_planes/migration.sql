-- CreateTable
CREATE TABLE "RoofPlane" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "stableId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "slopeAngle" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "projectedAreaM2" DECIMAL(65,30) NOT NULL,
    "realAreaM2" DECIMAL(65,30) NOT NULL,
    "calculationStatus" "CalculationStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoofPlane_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanePoint" (
    "id" TEXT NOT NULL,
    "planeId" TEXT NOT NULL,
    "x" DECIMAL(65,30) NOT NULL,
    "y" DECIMAL(65,30) NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "PlanePoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlaneEdge" (
    "id" TEXT NOT NULL,
    "planeId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "startPointId" TEXT NOT NULL,
    "endPointId" TEXT NOT NULL,
    "lengthM" DECIMAL(65,30) NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "PlaneEdge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoofPlane_projectId_idx" ON "RoofPlane"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "RoofPlane_projectId_stableId_key" ON "RoofPlane"("projectId", "stableId");

-- CreateIndex
CREATE UNIQUE INDEX "RoofPlane_projectId_index_key" ON "RoofPlane"("projectId", "index");

-- CreateIndex
CREATE INDEX "PlanePoint_planeId_idx" ON "PlanePoint"("planeId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanePoint_planeId_order_key" ON "PlanePoint"("planeId", "order");

-- CreateIndex
CREATE INDEX "PlaneEdge_planeId_idx" ON "PlaneEdge"("planeId");

-- CreateIndex
CREATE INDEX "PlaneEdge_startPointId_idx" ON "PlaneEdge"("startPointId");

-- CreateIndex
CREATE INDEX "PlaneEdge_endPointId_idx" ON "PlaneEdge"("endPointId");

-- CreateIndex
CREATE UNIQUE INDEX "PlaneEdge_planeId_order_key" ON "PlaneEdge"("planeId", "order");

-- AddForeignKey
ALTER TABLE "RoofPlane" ADD CONSTRAINT "RoofPlane_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanePoint" ADD CONSTRAINT "PlanePoint_planeId_fkey" FOREIGN KEY ("planeId") REFERENCES "RoofPlane"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaneEdge" ADD CONSTRAINT "PlaneEdge_planeId_fkey" FOREIGN KEY ("planeId") REFERENCES "RoofPlane"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaneEdge" ADD CONSTRAINT "PlaneEdge_startPointId_fkey" FOREIGN KEY ("startPointId") REFERENCES "PlanePoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaneEdge" ADD CONSTRAINT "PlaneEdge_endPointId_fkey" FOREIGN KEY ("endPointId") REFERENCES "PlanePoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;
