import Link from "next/link";
import { signUp } from "../actions";
import TurnstileWidget from "@/components/TurnstileWidget";
import SubmitButton from "@/components/SubmitButton";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <section className="card mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1 text-sm text-slate-600">Free test account. Use a throwaway password for testing.</p>
      {params.error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      <form action={signUp} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="full_name">Full name</label>
          <input id="full_name" name="full_name" type="text" className="input" autoComplete="name" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" />
        </div>
        <TurnstileWidget />
        <SubmitButton className="btn w-full" pendingText="Creating account…">Sign up</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Already registered? <Link href="/login" className="text-indigo-600 hover:underline">Log in</Link>
      </p>
    </section>
  );
}
