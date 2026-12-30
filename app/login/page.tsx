import Link from "next/link";
import { signIn } from "../actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;
  return (
    <section className="card mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Log in</h1>
      {params.error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      {params.message && <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">{params.message}</p>}
      <form action={signIn} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
        </div>
        <TurnstileWidget />
        <SubmitButton className="btn w-full" pendingText="Logging in…">Log in</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        No account? <Link href="/signup" className="text-indigo-600 hover:underline">Sign up</Link>
      </p>
    </section>
  );
}
