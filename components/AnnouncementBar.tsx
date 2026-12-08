export function AnnouncementBar({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="bg-charcoal py-2 text-center text-[9.5px] uppercase tracking-[0.28em] text-sand">
      {text}
    </p>
  );
}
