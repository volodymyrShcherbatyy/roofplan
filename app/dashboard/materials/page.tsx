import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

export default async function MaterialsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const materials = await prisma.userMaterial.findMany({
    where: {
      ownerId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      template: true,
    },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Materials</h1>
          <p className="text-gray-600">
            Manage your roof material library.
          </p>
        </div>

        <Link
          href="/dashboard/materials/new"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Create material
        </Link>
      </header>

      {materials.length === 0 ? (
        <section className="rounded border p-6">
          <h2 className="mb-2 text-xl font-semibold">No materials yet</h2>
          <p className="mb-4 text-gray-600">
            Create your first roof material to use it in projects.
          </p>

          <Link
            href="/dashboard/materials/new"
            className="inline-flex rounded bg-black px-4 py-2 text-white"
          >
            Create material
          </Link>
        </section>
      ) : (
        <section className="overflow-hidden rounded border">
          <table className="w-full border-collapse text-left">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Length editing</th>
              </tr>
            </thead>

            <tbody>
              {materials.map((material) => (
                <tr key={material.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">{material.name}</td>
                  <td className="px-4 py-3">{material.type}</td>
                  <td className="px-4 py-3">{material.template.name}</td>
                  <td className="px-4 py-3">{material.unit}</td>
                  <td className="px-4 py-3">
                    {material.priceValue === null
                      ? "—"
                      : material.priceValue.toString()}
                  </td>
                  <td className="px-4 py-3">
                    {material.allowSheetLengthEditing ? "Yes" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <Link href="/dashboard" className="text-sm text-gray-600 underline">
        Back to dashboard
      </Link>
    </main>
  );
}