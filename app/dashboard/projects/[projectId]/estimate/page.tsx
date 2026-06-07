import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

type EstimatePageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function EstimatePage({ params }: EstimatePageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { projectId } = await params;

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: session.user.id,
    },
    include: {
      mainMaterialSnapshot: true,
      estimates: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        include: {
          items: {
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const estimate = project.estimates[0] ?? null;

  const totalValue =
    estimate?.items.reduce((sum, item) => {
      return sum + (item.totalValue?.toNumber() ?? 0);
    }, 0) ?? null;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Estimate</h1>
          <p className="text-gray-600">Project: {project.name}</p>
          <p className="text-gray-600">
            Main material: {project.mainMaterialSnapshot?.nameSnapshot ?? "—"}
          </p>
        </div>

        <Link
          href={`/dashboard/projects/${project.id}/editor`}
          className="rounded bg-black px-4 py-2 text-white"
        >
          Back to editor
        </Link>
      </header>

      {!estimate || estimate.items.length === 0 ? (
        <section className="rounded border p-6">
          <h2 className="mb-2 text-xl font-semibold">No estimate yet</h2>
          <p className="mb-4 text-gray-600">
            Go back to the editor and click Calculate estimate.
          </p>

          <Link
            href={`/dashboard/projects/${project.id}/editor`}
            className="inline-flex rounded bg-black px-4 py-2 text-white"
          >
            Open editor
          </Link>
        </section>
      ) : (
        <section className="overflow-hidden rounded border">
          <table className="w-full border-collapse text-left">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>

            <tbody>
              {estimate.items.map((item) => (
                <tr key={item.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3">{item.unit}</td>
                  <td className="px-4 py-3">
                    {item.quantity.toNumber().toFixed(3)}
                  </td>
                  <td className="px-4 py-3">
                    {item.priceValue === null
                      ? "—"
                      : item.priceValue.toNumber().toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    {item.totalValue === null
                      ? "—"
                      : item.totalValue.toNumber().toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t bg-gray-50 px-4 py-3 text-right font-semibold">
            Estimate total: {totalValue === null ? "—" : totalValue.toFixed(2)}
          </div>
        </section>
      )}
    </main>
  );
}