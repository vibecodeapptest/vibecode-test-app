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

  if (data.user) {
    await supabase
      .from("profiles")
      .upsert({ id: data.user.id, email, full_name: fullName });
  }
  revalidatePath("/", "layout");
  redirect(
    data.session
      ? "/dashboard"
      : "/login?message=" +
          encodeURIComponent("Check your email to confirm your account, then log in.")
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
  if (!title) redirect("/dashboard");
  await supabase.from("tasks").insert({ user_id: user.id, title });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function toggleTask(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") || "");
  const done = formData.get("done") === "true";
  await supabase.from("tasks").update({ done: !done }).eq("id", id);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const fullName = String(formData.get("full_name") || "");
  await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email, full_name: fullName });
  revalidatePath("/dashboard");
  redirect("/dashboard?message=" + encodeURIComponent("Profile saved."));
}
