"use client";

import { useEffect, useState } from "react";

const SEEN_KEY = "whimsy-intro-seen";

/**
 * One-time brand intro: the wordmark appears centre-stage, then glides up
 * into the navbar position as the veil lifts. Plays once per session,
 * skipped entirely under prefers-reduced-motion.
 */
export function IntroSplash() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || sessionStorage.getItem(SEEN_KEY)) return;
    sessionStorage.setItem(SEEN_KEY, "1");
    setShow(true);
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] animate-intro-veil bg-ivory"
    >
      <div className="flex h-full flex-col items-center justify-center">
        <div className="animate-intro-rise text-center">
          <span className="mb-1 inline-block animate-intro-spark text-[15px] text-bronze">
            ✦
          </span>
          <p className="wordmark-shine font-wordmark text-[34px] tracking-[0.34em] [margin-right:-0.34em] text-charcoal">
            WHIMSY
          </p>
          <p className="-mt-1 font-display text-[17px] italic text-bronze">
            by Rashmi
          </p>
        </div>
      </div>
    </div>
  );
}
