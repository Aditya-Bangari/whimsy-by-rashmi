import { flushSync } from "react-dom";

type WithViewTransition = Document & {
  startViewTransition?: (cb: () => void) => unknown;
};

/**
 * Run a state update inside a view transition so the browser tweens the
 * before/after layout for us. Falls back to a plain update where the API is
 * missing or the user has asked for reduced motion — in both cases the change
 * simply applies instantly, exactly as it did before.
 */
export function withViewTransition(update: () => void): void {
  const doc = typeof document === "undefined" ? undefined : (document as WithViewTransition);

  if (
    !doc?.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }

  // flushSync is required: the callback must have applied the DOM change by the
  // time it returns, and React state updates are otherwise deferred.
  doc.startViewTransition(() => flushSync(update));
}

/** Sanitise an arbitrary key into a valid CSS custom-ident. */
export function transitionName(prefix: string, key: string): string {
  return `${prefix}-${key.replace(/[^a-zA-Z0-9-]/g, "-")}`;
}
