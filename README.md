# VibeCode Test App

Small test SaaS app built exactly following the video
**“How I Build Web Apps and SaaS With AI”** stack:

- **Next.js (App Router) + Tailwind CSS** — the app
- **Supabase** — Auth (sign-up/login) + Postgres database with Row Level Security
- **GitHub** — code / version control
- **Vercel** — hosting, auto-deploy on every GitHub push
- **Cloudflare Turnstile** — bot protection on the sign-up and login
  forms (widget in the browser, token verified server-side)
- **Astro marketing site** — separate static site in
  `../vibecode-marketing-site/`, deployed on Cloudflare Workers static assets,
  linking to this app's `/signup` and `/login`
- **Privacy Policy + Terms pages** — `/privacy` and `/terms` in this
  app (and on the marketing site), Termageddon-style placeholders
  linked from the footer
- Later layers from the video (not needed for this test): Cloudflare
  domain/DNS, Postmark email, Stripe subscriptions,
  Backblaze B2 backups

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

## 2. Set up Cloudflare Turnstile (bot protection)

1. Go to https://dash.cloudflare.com, sign in (free account is fine),
   and open **Turnstile** in the sidebar.
2. **Add widget** → name it `vibecode-test-app`, widget mode
   **Managed** (recommended).
3. Under **Domains**, add every hostname the forms run on:
   `localhost` for local dev and your Vercel domain
   (e.g. `vibecode-test-app.vercel.app`). Add your custom domain here
   later if you connect one via Cloudflare DNS.
4. Create the widget and copy the two keys:
   - **Site Key** → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
     (public, safe in the browser)
   - **Secret Key** → `TURNSTILE_SECRET_KEY`
     (server-only; never commit it or expose it in client code)
5. How it works in this app: the widget
   (`components/TurnstileWidget.tsx`) renders on `/signup` and
   `/login` and adds a hidden `cf-turnstile-response` token to the
   form; the server actions in `app/actions.ts` verify that token with
   Cloudflare (`lib/turnstile.ts`) before calling Supabase Auth.
6. If the keys are **not set**, the widget is hidden and verification
   is skipped with a console warning in non-production only; in
   production verification fails closed. Always set both keys in production.

## 3. Run locally

```bash
npm install
cp .env.example .env.local   # then paste your Supabase + Turnstile keys
npm run dev                  # http://localhost:3000
```

## 4. Push to GitHub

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

## 5. Deploy on Vercel (auto-deploy)

1. Go to https://vercel.com/new and **Import** the GitHub repository.
2. Framework preset: **Next.js** (auto-detected). Root directory: `./`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - `TURNSTILE_SECRET_KEY`
     (add these in **Project Settings → Environment Variables** if the
     project already exists, then redeploy so they take effect; make
     sure your Vercel domain is listed in the Turnstile widget’s
     Domains in Cloudflare)
4. Click **Deploy**. Every future push to `main` auto-deploys.
5. Copy the production URL back into Supabase
   **Authentication → URL Configuration** (Site URL + `/auth/callback`).

## 6. Test it

1. Open the Vercel URL → **Sign up** with a test email + password.
   The Turnstile widget should appear on the sign-up and login forms
   once the Turnstile keys are set in Vercel.
2. Confirm the email if Supabase asks, then **Log in**.
3. You should land on `/dashboard`; add/tick tasks, edit your profile.
4. Log out, sign up as a second user — you must NOT see the first
   user’s tasks. That proves RLS isolation works.
5. Visiting `/dashboard` while logged out redirects to `/login`.

## 7. Marketing site + legal pages (non-financial layers)

- **Astro marketing site:** see `../vibecode-marketing-site/README.md`
  for local run and Cloudflare Workers static assets deployment (build command
  `npm run build`, deploy command `npx wrangler deploy`, assets in `dist`). It is deployed
  separately from this app, exactly as the video recommends, and its
  CTAs link to `https://vibecode-test-app.vercel.app/signup` and
  `/login`. Pricing there is a placeholder only — no Stripe, no
  payment/checkout links, no financial information collected.
- **Legal pages:** `/privacy` and `/terms` exist in both this app
  and the marketing site, linked from the footer. They are
  Termageddon-style **placeholders**: replace them with properly
  generated policies (e.g. via Termageddon), a real support email,
  and legal advice before charging users or collecting real
  personal data.

## Notes

- Never commit `.env.local`, database passwords, the Supabase
  `service_role` key, or the Turnstile `TURNSTILE_SECRET_KEY`.
  `.gitignore` already excludes env files.
- Turnstile tokens are single-use and short-lived; the server verifies
  each token once in the sign-up/login server actions. If keys are
  unset, verification is skipped with a console warning (local/test
  only — set both keys in Vercel for production).
- Email confirmation can be toggled in Supabase
  **Authentication → Providers → Email** for faster testing.
