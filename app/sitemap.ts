import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { sanityFetch } from "@/sanity/lib/client";
import { PRODUCT_SLUGS_QUERY } from "@/sanity/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl;
  const slugs = await sanityFetch<{ slug: string }[]>(PRODUCT_SLUGS_QUERY);
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...slugs.map(({ slug }) => ({
      url: `${base}/product/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
