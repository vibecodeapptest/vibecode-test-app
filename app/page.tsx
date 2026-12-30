import Link from "next/link";

export default function Home() {
  return (
    <section className="card mx-auto max-w-2xl text-center">
      <h1 className="text-3xl font-bold">Build SaaS the video way</h1>
      <p className="mt-3 text-slate-600">
        Next.js + Tailwind CSS frontend, Supabase Auth and database,
        GitHub for code, Vercel for auto-deploy. Sign up, log in, and see
        your own protected dashboard with data only you can access (RLS).
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/signup" className="btn">Create free account</Link>
        <Link href="/login" className="btn-ghost">Log in</Link>
      </div>
      <ul className="mx-auto mt-8 grid max-w-lg gap-2 text-left text-sm text-slate-600">
        <li>✅ Registration + email confirmation (Supabase Auth)</li>
        <li>✅ Protected dashboard route (middleware + server check)</li>
        <li>✅ Per-user profile and tasks (Row Level Security)</li>
        <li>✅ Ready for Vercel auto-deploy from GitHub</li>
      </ul>
    </section>
  );
}
