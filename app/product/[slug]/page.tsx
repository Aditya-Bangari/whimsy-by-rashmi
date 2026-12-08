import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoGallery } from "@/components/PhotoGallery";
import { ProductPurchase } from "@/components/ProductPurchase";
import type { Product, SiteSettings } from "@/lib/types";
import { sanityFetch } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
  PRODUCT_BY_SLUG_QUERY,
  PRODUCT_SLUGS_QUERY,
  SETTINGS_QUERY,
} from "@/sanity/lib/queries";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<{ slug: string }[]>(PRODUCT_SLUGS_QUERY);
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await sanityFetch<Product | null>(PRODUCT_BY_SLUG_QUERY, {
    slug,
  });
  if (!product) return {};
  return {
    title: `${product.name} — Whimsy by Rashmi`,
    description:
      product.description ??
      `${product.name}, ₹${product.price}. Affordable jewellery by Whimsy by Rashmi.`,
    openGraph: {
      images: [
        urlFor(product.photos[0]).width(1200).height(630).fit("crop").url(),
      ],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    sanityFetch<Product | null>(PRODUCT_BY_SLUG_QUERY, { slug }),
    sanityFetch<SiteSettings | null>(SETTINGS_QUERY),
  ]);
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-lg">
      <nav className="px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-sand">
        <Link href="/">← Whimsy</Link>
      </nav>
      <PhotoGallery photos={product.photos} name={product.name} />
      <div className="pt-5">
        <ProductPurchase
          product={product}
          whatsappNumber={settings?.whatsappNumber ?? ""}
          deliveryNote={settings?.deliveryNote}
        />
      </div>
    </main>
  );
}
