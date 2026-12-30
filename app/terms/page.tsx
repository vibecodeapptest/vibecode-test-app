import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — VibeCode Test App",
};

export default function TermsPage() {
  return (
    <article className="card mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Placeholder terms.</strong> This page is a Termageddon-style
        placeholder for a test project. Replace it with properly generated
        terms (e.g. via Termageddon) and legal advice before charging users.
      </p>
      <p className="mt-4 text-sm text-slate-500">Last updated: placeholder date.</p>

      <h2 className="mt-8 text-xl font-semibold">The service</h2>
      <p className="mt-2 text-slate-600">
        VibeCode Test App is a test/demo service provided “as is”, without
        warranties. Features may change or be removed, and test data may be
        deleted.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Accounts</h2>
      <p className="mt-2 text-slate-600">
        You are responsible for your account credentials and for activity
        under your account. Do not use the service unlawfully or attempt to
        access other users’ data.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Payments</h2>
      <p className="mt-2 text-slate-600">
        No payments are taken in this test build. Any future paid plans will
        be described, with billing terms, before purchase.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Liability</h2>
      <p className="mt-2 text-slate-600">
        To the extent permitted by law, liability for this free test service
        is limited. Replace with jurisdiction-specific wording before launch.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Contact</h2>
      <p className="mt-2 text-slate-600">
        Contact placeholder: add a real support email before launch.
      </p>
    </article>
  );
}
