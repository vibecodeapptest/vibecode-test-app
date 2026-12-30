/**
 * Server-side Cloudflare Turnstile verification.
 *
 * Follows the video stack: Turnstile protects sign-up/login forms, the
 * widget runs in the browser with NEXT_PUBLIC_TURNSTILE_SITE_KEY, and the
 * token it produces (`cf-turnstile-response`) is verified here on the
 * server with TURNSTILE_SECRET_KEY. The secret key must never be exposed
 * to the browser or committed to git.
 *
 * Graceful local/test behaviour: when TURNSTILE_SECRET_KEY is not set,
 * verification is skipped with a clear console warning so the app still
 * works before Cloudflare keys are configured. In production, set both
 * keys (see README) so bot protection is actually enforced.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string | null
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    console.warn(
      "[turnstile] TURNSTILE_SECRET_KEY is not set — skipping Turnstile " +
        "verification. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY and " +
        "TURNSTILE_SECRET_KEY to enable bot protection (see README)."
    );
    return true;
  }

  if (!token) {
    console.warn("[turnstile] Missing cf-turnstile-response token.");
    return false;
  }

  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", token);
  if (remoteIp) body.set("remoteip", remoteIp);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      }
    );
    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (!data.success) {
      console.warn(
        "[turnstile] Verification failed:",
        data["error-codes"] ?? "unknown error"
      );
    }
    return data.success === true;
  } catch (err) {
    console.error("[turnstile] Verification request error:", err);
    return false;
  }
}
