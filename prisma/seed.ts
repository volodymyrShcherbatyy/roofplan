import { PrismaClient, MaterialCalculationType, MaterialType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.materialTemplate.upsert({
    where: {
      type: MaterialType.METAL_TILE,
    },
    update: {
      name: "Metal tile",
      calculationType: MaterialCalculationType.SHEET_BASED,
      defaultParameters: {
        fullWidthM: 1.18,
        usefulWidthM: 1.1,
        minLengthM: 0.5,
        maxLengthM: 6,
        lengthOverlapM: 0.15,
        widthOverlapM: 0.08,
        eaveOverhangM: 0.05,
        tileLengthM: 0.35,
      },
      allowSheetLengthEditing: true,
    },
    create: {
      type: MaterialType.METAL_TILE,
      name: "Metal tile",
      calculationType: MaterialCalculationType.SHEET_BASED,
      defaultParameters: {
        fullWidthM: 1.18,
        usefulWidthM: 1.1,
        minLengthM: 0.5,
        maxLengthM: 6,
        lengthOverlapM: 0.15,
        widthOverlapM: 0.08,
        eaveOverhangM: 0.05,
        tileLengthM: 0.35,
      },
      allowSheetLengthEditing: true,
    },
  });

  console.log("Seed completed: Metal tile template is ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });