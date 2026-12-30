'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile";

async function passesTurnstile(formData: FormData): Promise<boolean> {
  const token = String(formData.get("cf-turnstile-response") || "");
  const headerList = await headers();
  const remoteIp =
    headerList.get("cf-connecting-ip") ||
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null;
  return verifyTurnstileToken(token, remoteIp);
}

export async function signUp(formData: FormData) {
  if (!(await passesTurnstile(formData))) {
    redirect(
      "/signup?error=" +
        encodeURIComponent("Bot check failed. Please try again.")
    );
  }
  const supabase = await createClient();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("full_name") || "");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);

  let profileWarning = "";
  if (data.user) {
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert({ id: data.user.id, email, full_name: fullName });
    if (profileError) {
      // Non-fatal: auth account exists and DB trigger may create profile.
      console.warn("[signup] Profile upsert failed:", profileError.message);
      profileWarning =
        " Account created, but profile details could not be saved yet — please update your profile after logging in.";
    }
  }
  revalidatePath("/", "layout");
  redirect(
    data.session
      ? "/dashboard" +
          (profileWarning
            ? "?error=" + encodeURIComponent(profileWarning.trim())
            : "")
      : "/login?message=" +
          encodeURIComponent(
            "Check your email to confirm your account, then log in." +
              profileWarning
          )
  );
}

export async function signIn(formData: FormData) {
  if (!(await passesTurnstile(formData))) {
    redirect(
      "/login?error=" +
        encodeURIComponent("Bot check failed. Please try again.")
    );
  }
  const supabase = await createClient();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function addTask(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const title = String(formData.get("title") || "").trim();
  if (!title)
    redirect("/dashboard?error=" + encodeURIComponent("Enter a task title first."));
  const { error } = await supabase
    .from("tasks")
    .insert({ user_id: user.id, title });
  if (error)
    redirect(
      "/dashboard?error=" +
        encodeURIComponent(`Could not add task: ${error.message}`)
    );
  revalidatePath("/dashboard");
  redirect("/dashboard?message=" + encodeURIComponent("Task added."));
}

export async function toggleTask(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const id = String(formData.get("id") || "");
  const done = formData.get("done") === "true";
  const { error } = await supabase
    .from("tasks")
    .update({ done: !done })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error)
    redirect(
      "/dashboard?error=" +
        encodeURIComponent(`Could not update task: ${error.message}`)
    );
  revalidatePath("/dashboard");
  redirect(
    "/dashboard?message=" +
      encodeURIComponent(done ? "Task reopened." : "Task done.")
  );
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const fullName = String(formData.get("full_name") || "").trim();
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email, full_name: fullName });
  if (error)
    redirect(
      "/dashboard?error=" +
        encodeURIComponent(`Could not save profile: ${error.message}`)
    );
  revalidatePath("/dashboard");
  redirect("/dashboard?message=" + encodeURIComponent("Profile saved."));
}
