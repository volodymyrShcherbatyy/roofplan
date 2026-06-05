import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { prisma } from "@/src/infrastructure/prisma/client";

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const projects = await prisma.project.findMany({
    where: {
      ownerId: session.user.id,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-gray-600">
            Manage your roof calculation projects.
          </p>
        </div>

        <Link
          href="/dashboard/projects/new"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Create project
        </Link>
      </header>

      {projects.length === 0 ? (
        <section className="rounded border p-6">
          <h2 className="mb-2 text-xl font-semibold">No projects yet</h2>
          <p className="mb-4 text-gray-600">
            Create your first roof project to start drawing roof planes.
          </p>

          <Link
            href="/dashboard/projects/new"
            className="inline-flex rounded bg-black px-4 py-2 text-white"
          >
            Create project
          </Link>
        </section>
      ) : (
        <section className="overflow-hidden rounded border">
          <table className="w-full border-collapse text-left">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">{project.name}</td>
                  <td className="px-4 py-3">{project.address ?? "—"}</td>
                  <td className="px-4 py-3">{project.calculationStatus}</td>
                  <td className="px-4 py-3">
                    {project.updatedAt.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      className="text-sm underline"
                    >
                      Open
                    </Link>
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