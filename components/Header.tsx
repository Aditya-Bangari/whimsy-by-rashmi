"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";
import { ShoppingBasketIcon } from "./icons";

export function Header() {
  const { count } = useCart();
  return (
    <header className="relative py-7 text-center">
      <span className="inline-block text-[11px] text-bronze motion-safe:animate-twinkle">
        ✦
      </span>
      <h1 className="wordmark-shine font-wordmark text-[26px] tracking-[0.34em] [margin-right:-0.34em]">
        WHIMSY
      </h1>
      <p className="-mt-1 font-display text-[15px] italic text-bronze">
        by Rashmi
      </p>
      <Link
        href="/bag"
        aria-label={`Bag, ${count} items`}
        className="absolute right-5 top-1/2 inline-flex -translate-y-1/2"
      >
        <ShoppingBasketIcon size={21} />
        {count > 0 && (
          <span
            key={count}
            className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-bronze px-1 text-[9px] font-semibold text-ivory motion-safe:animate-scale-in"
          >
            {count}
          </span>
        )}
      </Link>
    </header>
  );
}
