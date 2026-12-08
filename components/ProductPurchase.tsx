"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart/CartContext";
import { scarcityFor } from "@/lib/scarcity";
import { siteUrl } from "@/lib/site-url";
import type { Product } from "@/lib/types";
import { buildOrderMessage, buildWaLink } from "@/lib/whatsapp";
import { urlFor } from "@/sanity/lib/image";
import { MessageCircleMoreIcon, SparklesIcon, TruckIcon } from "./icons";
import { PriceBlock } from "./PriceBlock";

export function ProductPurchase({
  product,
  whatsappNumber,
  deliveryNote,
}: {
  product: Product;
  whatsappNumber: string;
  deliveryNote?: string;
}) {
  const { dispatch } = useCart();
  const [size, setSize] = useState<string | undefined>();
  const [added, setAdded] = useState(false);

  const sold = product.quantity === 0;
  const needsSize = (product.sizes?.length ?? 0) > 0;
  const ready = !needsSize || size !== undefined;
  const scarcity = scarcityFor(product.quantity);
  const baseUrl = siteUrl;

  const cartItem = {
    productId: product._id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    size,
    imageUrl: urlFor(product.photos[0]).width(200).height(200).fit("crop").url(),
  };

  const orderNowHref = ready && whatsappNumber
    ? buildWaLink(
        whatsappNumber,
        buildOrderMessage([{ ...cartItem, qty: 1 }], { baseUrl }),
      )
    : undefined;

  const addToBag = () => {
    dispatch({ type: "ADD_ITEM", item: cartItem });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="px-6 pb-10 motion-safe:animate-fade-up">
      <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-bronze">
        {product.category.name}
        {scarcity.kind === "last-one" && " — Last one"}
        {scarcity.kind === "n-left" && ` — Only ${scarcity.n} left`}
      </p>
      <h1 className="mb-2.5 mt-2 font-display text-[26px] leading-tight">
        {product.name}
      </h1>
      <PriceBlock price={product.price} compareAtPrice={product.compareAtPrice} large />
      {product.description && (
        <p className="mt-3 text-[13px] leading-relaxed text-charcoal/70">
          {product.description}
        </p>
      )}

      <div className="my-5 h-px bg-hairline" />

      {sold ? (
        <p className="font-display text-lg italic text-sand">
          This piece has found its person ✦ — message Rashmi for something similar.
        </p>
      ) : (
        <>
          {needsSize && (
            <>
              <p className="mb-2.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-charcoal/50">
                Select size
              </p>
              <div className="flex gap-2.5">
                {product.sizes!.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`h-10 min-w-10 rounded-[2px] border px-2 text-[12px] transition-colors ${
                      size === s
                        ? "border-charcoal bg-charcoal font-semibold text-ivory"
                        : "border-hairline text-charcoal/80 hover:border-sand"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="mt-4 flex divide-x divide-hairline rounded-[2px] border border-hairline text-center text-[9px] leading-relaxed text-charcoal/70">
            <div className="flex flex-1 flex-col items-center gap-1.5 px-1 py-2.5">
              <TruckIcon className="text-bronze" />
              {deliveryNote ?? "Ships in 2–3 days"}
            </div>
            <div className="flex flex-1 flex-col items-center gap-1.5 px-1 py-2.5">
              <MessageCircleMoreIcon className="text-bronze" />
              COD on request
            </div>
            <div className="flex flex-1 flex-col items-center gap-1.5 px-1 py-2.5">
              <SparklesIcon className="text-bronze" />
              Packed by Rashmi
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={addToBag}
              disabled={!ready}
              className="flex-1 rounded-[2px] border border-charcoal py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-[opacity,transform] duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-35 motion-safe:active:scale-[0.97]"
            >
              {/* Both labels share one grid cell, so the button never resizes
                  mid-swap and the two states can crossfade. */}
              <span className="grid [grid-template-areas:'label']">
                <span
                  className={`[grid-area:label] transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    added ? "opacity-0 motion-safe:-translate-y-[3px]" : "opacity-100"
                  }`}
                >
                  Add to bag
                </span>
                <span
                  aria-hidden={!added}
                  className={`[grid-area:label] transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    added ? "opacity-100" : "opacity-0 motion-safe:translate-y-[3px]"
                  }`}
                >
                  Added ✦
                </span>
              </span>
            </button>
            {orderNowHref ? (
              <a
                href={orderNowHref}
                className="flex-[1.35] rounded-[2px] bg-charcoal py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory transition-transform duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.97]"
              >
                Order now <span className="text-sand">· WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex-[1.35] rounded-[2px] bg-charcoal py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory opacity-35"
              >
                Order now <span className="text-sand">· WhatsApp</span>
              </button>
            )}
          </div>
          {needsSize && !ready && (
            <p className="mt-2 text-[10.5px] font-light text-sand">
              Pick a size to continue
            </p>
          )}
        </>
      )}
    </div>
  );
}
