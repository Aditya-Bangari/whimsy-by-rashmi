"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { urlFor } from "@/sanity/lib/image";
import { PriceBlock } from "./PriceBlock";
import { ScarcityChip } from "./ScarcityChip";

export function ProductCard({
  product,
  onQuickAdd,
  index = 0,
}: {
  product: Product;
  onQuickAdd?: (product: Product) => void;
  index?: number;
}) {
  const sold = product.quantity === 0;
  const photoUrl = urlFor(product.photos[0])
    .width(600)
    .height(750)
    .fit("crop")
    .url();

  return (
    <div
      className="group relative transition-transform duration-500 ease-out motion-safe:animate-fade-up motion-safe:hover:-translate-y-1"
      style={{ animationDelay: `${Math.min(index, 12) * 70}ms` }}
    >
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative overflow-hidden rounded-[3px] bg-parchment">
          <ScarcityChip quantity={product.quantity} />
          <Image
            src={photoUrl}
            alt={product.name}
            width={600}
            height={750}
            className={`h-auto w-full object-cover transition-transform duration-[1200ms] ease-out motion-safe:group-hover:scale-[1.045] ${sold ? "opacity-80 grayscale" : ""}`}
          />
          {sold && (
            <div className="absolute inset-0 flex items-center justify-center bg-ivory/55">
              <span className="border border-charcoal bg-ivory/85 px-3 pb-1 pt-1.5 font-wordmark text-[11px] tracking-[0.3em]">
                SOLD
              </span>
            </div>
          )}
        </div>
        <h3 className="mt-2.5 font-display text-[15px] leading-snug">
          {product.name}
        </h3>
        <PriceBlock
          price={product.price}
          compareAtPrice={product.compareAtPrice}
        />
      </Link>
      {!sold && onQuickAdd && (
        <button
          type="button"
          aria-label={`Add ${product.name} to bag`}
          onClick={() => onQuickAdd(product)}
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-charcoal text-ivory shadow-md transition-transform motion-safe:active:scale-90"
        >
          +
        </button>
      )}
    </div>
  );
}
