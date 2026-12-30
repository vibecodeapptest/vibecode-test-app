import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — VibeCode Test App",
};

export default function PrivacyPage() {
  return (
    <article className="card mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Placeholder policy.</strong> This page is a Termageddon-style
        placeholder for a test project. Replace it with properly generated
        policies (e.g. via Termageddon) and legal advice before charging
        users or collecting real personal data.
      </p>
      <p className="mt-4 text-sm text-slate-500">Last updated: placeholder date.</p>

      <h2 className="mt-8 text-xl font-semibold">What we collect</h2>
      <p className="mt-2 text-slate-600">
        For this test app: the email address and name you register with, and
        the profile and task data you create in your dashboard.
        Authentication is handled by Supabase; bot checks on the sign-up and
        login forms are handled by Cloudflare Turnstile.
      </p>

      <h2 className="mt-8 text-xl font-semibold">How we use it</h2>
      <p className="mt-2 text-slate-600">
        Only to provide the test service: signing you in, showing your own
        dashboard data, and protecting forms from bots. We do not sell
        personal data.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Payments</h2>
      <p className="mt-2 text-slate-600">
        No payments are taken in this test build and no payment or financial
        information is collected.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Your choices</h2>
      <p className="mt-2 text-slate-600">
        You may request access to or deletion of your test account data via
        the contact placeholder below. Replace this section with your real
        data-rights process before launch.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Contact</h2>
      <p className="mt-2 text-slate-600">
        Contact placeholder: add a real support email before launch.
      </p>
    </article>
  );
}
