export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <section className="card">
        <div className="flex items-center gap-3">
          <span
            className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600"
            aria-hidden="true"
          />
          <p className="font-medium text-slate-700">Loading your dashboard…</p>
        </div>
        <div className="mt-5 animate-pulse space-y-3" aria-hidden="true">
          <div className="h-7 w-2/3 rounded-lg bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-4/5 rounded bg-slate-100" />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="animate-pulse rounded-xl bg-slate-100 p-4">
              <div className="mx-auto h-7 w-10 rounded bg-slate-200" />
              <div className="mx-auto mt-2 h-3 w-14 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </section>

      <section className="card" aria-hidden="true">
        <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 flex gap-2">
          <div className="h-10 flex-1 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-10 w-16 animate-pulse rounded-lg bg-slate-200" />
        </div>
        <div className="mt-4 space-y-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
      </section>

      <section className="card" aria-hidden="true">
        <div className="h-5 w-20 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 flex gap-2">
          <div className="h-10 flex-1 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-10 w-16 animate-pulse rounded-lg bg-slate-200" />
        </div>
      </section>
    </div>
  );
}
