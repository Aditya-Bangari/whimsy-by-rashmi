import Link from "next/link";
import { BagClient } from "@/components/BagClient";
import type { SiteSettings } from "@/lib/types";
import { sanityFetch } from "@/sanity/lib/client";
import { SETTINGS_QUERY, STOCK_QUERY } from "@/sanity/lib/queries";

export default async function BagPage() {
  const [settings, stockRows] = await Promise.all([
    sanityFetch<SiteSettings | null>(SETTINGS_QUERY),
    sanityFetch<{ _id: string; quantity: number }[]>(STOCK_QUERY, {}, { revalidate: 60 }),
  ]);
  const stock = Object.fromEntries(
    stockRows.map((r) => [r._id, r.quantity]),
  );

  return (
    <main className="mx-auto max-w-lg">
      <nav className="px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-sand">
        <Link href="/">← Keep browsing</Link>
      </nav>
      <h1 className="px-5 pb-4 font-display text-2xl">Your bag</h1>
      <BagClient
        settings={settings ?? { brandName: "Whimsy", whatsappNumber: "" }}
        stock={stock}
      />
    </main>
  );
}
