import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartBar } from "@/components/CartBar";
import { CatalogueWithQuickAdd } from "@/components/CatalogueWithQuickAdd";
import { Header } from "@/components/Header";
import type { Category, Product, SiteSettings } from "@/lib/types";
import { sanityFetch } from "@/sanity/lib/client";
import {
  CATEGORIES_QUERY,
  PRODUCTS_QUERY,
  SETTINGS_QUERY,
} from "@/sanity/lib/queries";

export default async function Home() {
  const [products, categories, settings] = await Promise.all([
    sanityFetch<Product[]>(PRODUCTS_QUERY),
    sanityFetch<Category[]>(CATEGORIES_QUERY),
    sanityFetch<SiteSettings | null>(SETTINGS_QUERY),
  ]);

  return (
    <main>
      <AnnouncementBar text={settings?.announcement} />
      <Header />
      <p className="mx-auto max-w-xs px-6 text-center font-display text-[19px] italic leading-relaxed text-charcoal/80">
        Little sparks of everyday luxury — new pieces every week.
      </p>
      <div className="mx-auto mt-4 h-px w-7 bg-sand" />
      <CatalogueWithQuickAdd products={products} categories={categories} />
      <CartBar />
    </main>
  );
}
