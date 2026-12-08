"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";
import { formatINR } from "@/lib/format";
import { ShoppingBasketIcon } from "./icons";

export function CartBar() {
  const { count, subtotal } = useCart();
  if (count === 0) return null;
  return (
    <Link
      href="/bag"
      className="fixed bottom-4 left-5 right-5 z-40 mx-auto flex max-w-md items-center justify-between rounded-[2px] bg-charcoal px-5 py-3.5 text-[11px] font-medium text-ivory shadow-2xl motion-safe:animate-slide-up"
    >
      <span className="flex items-center gap-2">
        <ShoppingBasketIcon size={15} className="text-sand" />
        {count} piece{count > 1 ? "s" : ""} · {formatINR(subtotal)}
      </span>
      <span className="text-[10px] uppercase tracking-[0.14em] text-sand">
        Order on WhatsApp →
      </span>
    </Link>
  );
}
