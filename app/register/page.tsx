import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/src/infrastructure/auth/options";
import { registerUser } from "./actions";

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="mb-6 text-3xl font-bold">Register</h1>

      <form action={registerUser} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span>Name</span>
          <input
            name="name"
            type="text"
            className="rounded border px-3 py-2"
            placeholder="Your name"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span>Email</span>
          <input
            name="email"
            type="email"
            required
            className="rounded border px-3 py-2"
            placeholder="you@example.com"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="rounded border px-3 py-2"
            placeholder="Minimum 8 characters"
          />
        </label>

        <button
          type="submit"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Create account
        </button>
      </form>
    </main>
  );
}