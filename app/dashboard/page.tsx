import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addTask, toggleTask, updateProfile } from "../actions";
import SubmitButton from "@/components/SubmitButton";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: profile, error: profileError },
    { data: tasks, error: tasksError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const total = tasks?.length ?? 0;
  const done = tasks?.filter((t) => t.done).length ?? 0;

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-2xl font-bold">
          Welcome{profile?.full_name ? `, ${profile.full_name}` : ""} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as {user.email}. This dashboard is protected — only you
          can see your profile and tasks (Supabase Row Level Security).
        </p>
        {params.message && (
          <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">{params.message}</p>
        )}
        {params.error && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>
        )}
        {(profileError || tasksError) && !params.error && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            Could not load your data: {(profileError ?? tasksError)?.message}
          </p>
        )}
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-100 p-4">
            <div className="text-2xl font-bold">{total}</div>
            <div className="text-xs text-slate-500">Tasks</div>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <div className="text-2xl font-bold">{done}</div>
            <div className="text-xs text-slate-500">Done</div>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <div className="text-2xl font-bold">{total ? Math.round((done / total) * 100) : 0}%</div>
            <div className="text-xs text-slate-500">Progress</div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="font-bold">Your tasks</h2>
        <form action={addTask} className="mt-3 flex gap-2">
          <input name="title" required placeholder="Add a task…" className="input" />
          <SubmitButton className="btn shrink-0" pendingText="Adding…">Add</SubmitButton>
        </form>
        <ul className="mt-4 divide-y">
          {(tasks ?? []).map((task) => (
            <li key={task.id} className="flex items-center justify-between py-2">
              <span className={task.done ? "text-slate-400 line-through" : ""}>{task.title}</span>
              <form action={toggleTask}>
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="done" value={String(task.done)} />
                <SubmitButton
                  className="btn-ghost text-sm"
                  pendingText={task.done ? "Undoing…" : "Saving…"}
                >
                  {task.done ? "Undo" : "Done"}
                </SubmitButton>
              </form>
            </li>
          ))}
          {total === 0 && <li className="py-3 text-sm text-slate-500">No tasks yet — add your first one above.</li>}
        </ul>
      </section>

      <section className="card">
        <h2 className="font-bold">Profile</h2>
        <form action={updateProfile} className="mt-3 flex gap-2">
          <input
            name="full_name"
            defaultValue={profile?.full_name ?? ""}
            placeholder="Full name"
            className="input"
          />
          <SubmitButton className="btn shrink-0" pendingText="Saving…">Save</SubmitButton>
        </form>
        <p className="mt-2 text-xs text-slate-500">
          User ID: {user.id} · Plan: Free (test)
        </p>
      </section>
    </div>
  );
}
