# VibeCode Test App

Small test SaaS app built exactly following the video
**“How I Build Web Apps and SaaS With AI”** stack:

- **Next.js (App Router) + Tailwind CSS** — the app
- **Supabase** — Auth (sign-up/login) + Postgres database with Row Level Security
- **GitHub** — code / version control
- **Vercel** — hosting, auto-deploy on every GitHub push
- Later layers from the video (not needed for this test): Cloudflare
  domain/DNS + Turnstile, Astro marketing site, Postmark email,
  Termageddon policies, Stripe subscriptions, Backblaze B2 backups

Features: sign-up/registration, login/logout, protected dashboard,
per-user profile + tasks (only the owner can see them, enforced by RLS).

## 1. Create the Supabase project

1. Go to https://supabase.com/dashboard and sign in.
2. **New project** → choose your organisation, name it `vibecode-test-app`,
   set a strong database password (save it in your password manager —
   never commit it), pick the region closest to you, Free plan.
3. When it finishes provisioning, open **SQL Editor → New query**, paste
   the whole contents of [`supabase/schema.sql`](supabase/schema.sql), and
   click **Run**. This creates `profiles` + `tasks` tables, enables RLS,
   adds own-row-only policies, and auto-creates a profile on sign-up.
4. Go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     (the anon key is safe in the browser because RLS protects the data;
     never expose the `service_role` key)
5. Go to **Authentication → URL Configuration** and set:
   - Site URL: your Vercel URL (add `http://localhost:3000` while testing)
   - Redirect URLs: `http://localhost:3000/auth/callback` and
     `https://YOUR-APP.vercel.app/auth/callback`

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # then paste your Supabase URL + anon key
npm run dev                  # http://localhost:3000
```

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "VibeCode test app: Next.js + Supabase auth/dashboard"
git branch -M main
git remote add origin https://github.com/vibecodeapptest/vibecode-test-app.git
git push -u origin main
```

(Create the empty `vibecode-test-app` repository on GitHub first, or upload
the project zip via GitHub’s web upload.)

## 4. Deploy on Vercel (auto-deploy)

1. Go to https://vercel.com/new and **Import** the GitHub repository.
2. Framework preset: **Next.js** (auto-detected). Root directory: `./`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**. Every future push to `main` auto-deploys.
5. Copy the production URL back into Supabase
   **Authentication → URL Configuration** (Site URL + `/auth/callback`).

## 5. Test it

1. Open the Vercel URL → **Sign up** with a test email + password.
2. Confirm the email if Supabase asks, then **Log in**.
3. You should land on `/dashboard`; add/tick tasks, edit your profile.
4. Log out, sign up as a second user — you must NOT see the first
   user’s tasks. That proves RLS isolation works.
5. Visiting `/dashboard` while logged out redirects to `/login`.

## Notes

- Never commit `.env.local`, database passwords, or the Supabase
  `service_role` key. `.gitignore` already excludes env files.
- Email confirmation can be toggled in Supabase
  **Authentication → Providers → Email** for faster testing.
