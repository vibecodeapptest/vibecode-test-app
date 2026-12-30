"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: { sitekey: string; theme?: "auto" | "light" | "dark" }
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

/**
 * Cloudflare Turnstile widget for sign-up/login forms.
 *
 * Uses NEXT_PUBLIC_TURNSTILE_SITE_KEY (safe to expose in the browser).
 * When the site key is not set, renders nothing so local/test flows keep
 * working; the server action likewise skips verification with a warning
 * when TURNSTILE_SECRET_KEY is unset. Set both keys in production.
 *
 * On success Turnstile injects a hidden `cf-turnstile-response` field
 * into the surrounding form, which the server action verifies.
 */
export default function TurnstileWidget() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    const tryRender = () => {
      if (cancelled || !containerRef.current || widgetIdRef.current) return;
      if (window.turnstile) {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: "auto",
        });
      }
    };

    tryRender();
    // The api.js script may finish loading after mount; poll briefly.
    const interval = window.setInterval(() => {
      tryRender();
      if (widgetIdRef.current) window.clearInterval(interval);
    }, 200);
    const timeout = window.setTimeout(
      () => window.clearInterval(interval),
      10000
    );

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Widget already gone (e.g. navigation) — nothing to clean up.
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  if (!siteKey) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
      />
      <div ref={containerRef} />
    </>
  );
}
