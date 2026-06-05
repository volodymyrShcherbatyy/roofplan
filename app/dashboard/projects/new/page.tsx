import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";
import { createProject } from "./actions";

export default async function NewProjectPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const materials = await prisma.userMaterial.findMany({
    where: {
      ownerId: session.user.id,
    },
    orderBy: {
      name: "asc",
    },
  });

  if (materials.length === 0) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
        <header>
          <h1 className="text-3xl font-bold">Create project</h1>
          <p className="text-gray-600">
            You need to create a roof material before creating a project.
          </p>
        </header>

        <section className="rounded border p-6">
          <h2 className="mb-2 text-xl font-semibold">No materials yet</h2>
          <p className="mb-4 text-gray-600">
            A project requires a main roof material.
          </p>

          <Link
            href="/dashboard/materials/new"
            className="inline-flex rounded bg-black px-4 py-2 text-white"
          >
            Create material
          </Link>
        </section>

        <Link href="/dashboard/projects" className="text-sm text-gray-600 underline">
          Back to projects
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-10">
      <header>
        <h1 className="text-3xl font-bold">Create project</h1>
        <p className="text-gray-600">
          Create a new roof calculation project.
        </p>
      </header>

      <form action={createProject} className="flex flex-col gap-6 rounded border p-6">
        <section className="grid gap-4">
          <h2 className="text-xl font-semibold">Project information</h2>

          <label className="flex flex-col gap-1">
            <span>Project name</span>
            <input
              name="name"
              type="text"
              required
              className="rounded border px-3 py-2"
              placeholder="House roof project"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Description optional</span>
            <textarea
              name="description"
              className="min-h-24 rounded border px-3 py-2"
              placeholder="Optional project notes"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Address optional</span>
            <input
              name="address"
              type="text"
              className="rounded border px-3 py-2"
              placeholder="Project address"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Price unit label optional</span>
            <input
              name="priceUnitLabel"
              type="text"
              className="rounded border px-3 py-2"
              placeholder="€, $, UAH, units..."
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>Main roof material</span>
            <select
              name="sourceUserMaterialId"
              required
              className="rounded border px-3 py-2"
              defaultValue=""
            >
              <option value="" disabled>
                Select material
              </option>

              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name} — {material.type}
                </option>
              ))}
            </select>
          </label>
        </section>

        <div className="flex items-center gap-3">
          <button type="submit" className="rounded bg-black px-4 py-2 text-white">
            Create project
          </button>

          <Link href="/dashboard/projects" className="text-sm text-gray-600 underline">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}