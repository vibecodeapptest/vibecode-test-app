"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

type SubmitButtonProps = {
  children: ReactNode;
  pendingText?: string;
  className?: string;
};

/**
 * Submit button for server-action forms.
 *
 * `loading.tsx` only covers route navigation, not the pending phase of a
 * server-action POST, so without this the page can look blank/unresponsive
 * after Save/Add/Done/Undo while the action runs. useFormStatus keeps the
 * current page visible and gives immediate feedback: spinner + pending
 * label, button disabled to prevent double submits.
 *
 * Must be rendered inside the <form> it submits (useFormStatus reads the
 * nearest parent form).
 */
export default function SubmitButton({
  children,
  pendingText = "Working…",
  className = "btn",
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      aria-busy={pending}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
    >
      {pending ? (
        <>
          <svg
            className="mr-2 h-4 w-4 shrink-0 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-90"
              fill="currentColor"
              d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
            />
          </svg>
          <span aria-live="polite">{pendingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
