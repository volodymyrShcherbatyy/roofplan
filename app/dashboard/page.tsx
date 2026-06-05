import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { LogoutButton } from "./LogoutButton";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Welcome to RoofPlan.</p>
        </div>

        <LogoutButton />
      </header>

      <section className="rounded border p-4">
        <h2 className="mb-2 text-xl font-semibold">Current user</h2>

        <dl className="grid gap-2">
          <div>
            <dt className="font-medium">User ID</dt>
            <dd className="text-gray-700">{session.user.id}</dd>
          </div>

          <div>
            <dt className="font-medium">Name</dt>
            <dd className="text-gray-700">{session.user.name ?? "—"}</dd>
          </div>

          <div>
            <dt className="font-medium">Email</dt>
            <dd className="text-gray-700">{session.user.email ?? "—"}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded border p-4">
        <h2 className="mb-2 text-xl font-semibold">Projects</h2>
        <p className="mb-4 text-gray-600">
          Manage your roof calculation projects.
        </p>

        <Link
          href="/dashboard/projects"
          className="inline-flex rounded bg-black px-4 py-2 text-white"
        >
          Open projects
        </Link>
      </section>

      <section className="rounded border p-4">
        <h2 className="mb-2 text-xl font-semibold">Materials</h2>
        <p className="mb-4 text-gray-600">
          Manage your roof material library.
        </p>

        <Link
          href="/dashboard/materials"
          className="inline-flex rounded bg-black px-4 py-2 text-white"
        >
          Open materials
        </Link>
      </section>
    </main>
  );
}