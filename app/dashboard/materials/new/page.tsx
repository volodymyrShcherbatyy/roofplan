import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { createMaterial } from "./actions";

export default async function NewMaterialPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const templates = await prisma.materialTemplate.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const metalTileTemplate = templates.find(
    (template) => template.type === "METAL_TILE"
  );

  if (!metalTileTemplate) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
        <h1 className="text-3xl font-bold">Create material</h1>

        <section className="rounded border p-6">
          <h2 className="mb-2 text-xl font-semibold">No material templates</h2>
          <p className="text-gray-600">
            Run the seed command first to create the Metal tile template.
          </p>
        </section>

        <Link href="/dashboard/materials" className="text-sm text-gray-600 underline">
          Back to materials
        </Link>
      </main>
    );
  }

  const defaultParameters =
    metalTileTemplate.defaultParameters as Record<string, number>;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
      <header>
        <h1 className="text-3xl font-bold">Create material</h1>
        <p className="text-gray-600">
          Create a roof material based on the Metal tile template.
        </p>
      </header>

      <form action={createMaterial} className="flex flex-col gap-6 rounded border p-6">
        <input type="hidden" name="templateId" value={metalTileTemplate.id} />

        <section className="grid gap-4">
          <h2 className="text-xl font-semibold">Basic information</h2>

          <label className="flex flex-col gap-1">
            <span>Name</span>
            <input
              name="name"
              type="text"
              required
              className="rounded border px-3 py-2"
              placeholder="My metal tile"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Template</span>
            <input
              type="text"
              disabled
              className="rounded border bg-gray-100 px-3 py-2"
              value={metalTileTemplate.name}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Unit</span>
            <input
              name="unit"
              type="text"
              required
              className="rounded border px-3 py-2"
              defaultValue="m²"
              placeholder="m²"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Price optional</span>
            <input
              name="priceValue"
              type="number"
              min="0"
              step="0.01"
              className="rounded border px-3 py-2"
              placeholder="Empty"
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              name="allowSheetLengthEditing"
              type="checkbox"
              defaultChecked={metalTileTemplate.allowSheetLengthEditing}
            />
            <span>Allow sheet length editing</span>
          </label>
        </section>

        <section className="grid gap-4">
          <h2 className="text-xl font-semibold">Metal tile parameters</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span>Full width, m</span>
              <input
                name="fullWidthM"
                type="number"
                required
                min="0.01"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.fullWidthM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Useful width, m</span>
              <input
                name="usefulWidthM"
                type="number"
                required
                min="0.01"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.usefulWidthM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Min length, m</span>
              <input
                name="minLengthM"
                type="number"
                required
                min="0.01"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.minLengthM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Max length, m</span>
              <input
                name="maxLengthM"
                type="number"
                required
                min="0.01"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.maxLengthM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Length overlap, m</span>
              <input
                name="lengthOverlapM"
                type="number"
                required
                min="0"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.lengthOverlapM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Width overlap, m</span>
              <input
                name="widthOverlapM"
                type="number"
                required
                min="0"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.widthOverlapM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Eave overhang, m</span>
              <input
                name="eaveOverhangM"
                type="number"
                required
                min="0"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.eaveOverhangM}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span>Tile length, m</span>
              <input
                name="tileLengthM"
                type="number"
                required
                min="0.01"
                step="0.01"
                className="rounded border px-3 py-2"
                defaultValue={defaultParameters.tileLengthM}
              />
            </label>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button type="submit" className="rounded bg-black px-4 py-2 text-white">
            Save material
          </button>

          <Link href="/dashboard/materials" className="text-sm text-gray-600 underline">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}