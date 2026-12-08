"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";

/** Keep in step with --animate-sheet-out in globals.css. */
const EXIT_MS = 240;

export function SizeSheet({
  product,
  onSelect,
  onClose,
}: {
  product: Product;
  onSelect: (size: string) => void;
  onClose: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  /**
   * Play the exit, then hand back to the parent — which is what actually
   * unmounts us. Without the delay the sheet slides up on entry and simply
   * blinks out of existence on the way back.
   */
  const dismiss = useCallback(
    (commit: () => void) => {
      if (closing) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        commit();
        return;
      }
      setClosing(true);
      timer.current = setTimeout(commit, EXIT_MS);
    },
    [closing],
  );

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close"
        onClick={() => dismiss(onClose)}
        className={`absolute inset-0 bg-charcoal/40 ${
          closing ? "motion-safe:animate-fade-out" : "motion-safe:animate-fade-in"
        }`}
      />
      <div
        className={`absolute bottom-0 left-0 right-0 rounded-t-xl bg-ivory p-6 pb-8 shadow-2xl ${
          closing ? "motion-safe:animate-sheet-out" : "motion-safe:animate-sheet-in"
        }`}
      >
        <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-charcoal/50">
          Select size
        </p>
        <p className="mb-4 mt-1 font-display text-lg">{product.name}</p>
        <div className="flex flex-wrap gap-2.5">
          {product.sizes!.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => dismiss(() => onSelect(s))}
              className="h-11 min-w-11 rounded-[2px] border border-hairline px-3 text-[13px] transition-all duration-200 hover:border-charcoal motion-safe:active:scale-90"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
