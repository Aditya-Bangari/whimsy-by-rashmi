import { scarcityFor } from "@/lib/scarcity";

export function ScarcityChip({ quantity }: { quantity: number }) {
  const s = scarcityFor(quantity);
  if (s.kind === "sold" || s.kind === "none") return null;
  const label = s.kind === "last-one" ? "LAST ONE" : `${s.n} LEFT`;
  return (
    <span className="absolute left-2.5 top-2.5 z-10 rounded-[2px] bg-ivory/90 px-2 py-1 text-[8px] font-semibold tracking-[0.18em] text-bronze backdrop-blur-sm motion-safe:animate-breathe">
      {label}
    </span>
  );
}
