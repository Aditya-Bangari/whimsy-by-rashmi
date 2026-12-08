"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart/CartContext";
import { freeShippingGap } from "@/lib/cart/reducer";
import { lineKey } from "@/lib/cart/types";
import { formatINR } from "@/lib/format";
import { siteUrl } from "@/lib/site-url";
import type { SiteSettings } from "@/lib/types";
import { transitionName, withViewTransition } from "@/lib/view-transition";
import { buildOrderMessage, buildWaLink } from "@/lib/whatsapp";

const REDIRECT_KEY = "whimsy-wa-redirected";

export function BagClient({
  settings,
  stock,
}: {
  settings: SiteSettings;
  stock: Record<string, number>;
}) {
  const { state, dispatch } = useCart();
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    try {
      setRedirected(window.sessionStorage.getItem(REDIRECT_KEY) === "1");
    } catch {
      // ignore
    }
  }, []);

  const orderable = state.items.filter((i) => (stock[i.productId] ?? 0) !== 0);
  const gap = freeShippingGap(
    { items: orderable },
    settings.freeShippingThreshold,
  );

  const baseUrl = siteUrl;
  const checkoutHref =
    orderable.length > 0 && settings.whatsappNumber
      ? buildWaLink(
          settings.whatsappNumber,
          buildOrderMessage(orderable, { baseUrl }),
        )
      : undefined;

  const markRedirected = () => {
    try {
      window.sessionStorage.setItem(REDIRECT_KEY, "1");
    } catch {
      // ignore
    }
    setRedirected(true);
  };

  if (state.items.length === 0) {
    return (
      <p className="px-6 py-20 text-center font-display text-lg italic text-sand">
        Your bag is empty ✦{" "}
        <Link href="/" className="underline underline-offset-4">
          go find something sparkly
        </Link>
      </p>
    );
  }

  return (
    <div className="px-5 pb-16">
      {redirected && (
        <div className="mb-5 rounded-[2px] border border-hairline bg-parchment p-4 text-[12.5px] leading-relaxed">
          Sent your order? I&apos;ll reply soon ✦
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "CLEAR" });
              try {
                window.sessionStorage.removeItem(REDIRECT_KEY);
              } catch {
                // ignore
              }
            }}
            className="ml-2 font-semibold underline underline-offset-4"
          >
            Start a fresh bag
          </button>
        </div>
      )}

      <ul className="divide-y divide-hairline border-y border-hairline">
        {state.items.map((item) => {
          const sold = (stock[item.productId] ?? 0) === 0;
          const key = lineKey(item);
          return (
            <li
              key={key}
              // Named so the browser can animate this row collapsing away
              // instead of the list snapping shut around it.
              style={{ viewTransitionName: transitionName("bag-line", key) }}
              className="flex items-center gap-4 py-4"
            >
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt=""
                  className={`h-16 w-16 rounded-[2px] object-cover ${sold ? "grayscale" : ""}`}
                />
              )}
              <div className="flex-1">
                <p className="font-display text-[15px]">{item.name}</p>
                <p className="text-[10.5px] text-sand">
                  {item.size ? `Size ${item.size}` : "Free size"}
                </p>
                {sold ? (
                  <p className="mt-1 text-[10.5px] font-semibold text-bronze">
                    Sold while you browsed — so sorry! ✦
                  </p>
                ) : (
                  <p className="mt-0.5 text-[13px] font-medium">
                    {item.qty > 1
                      ? `${formatINR(item.price)} × ${item.qty}`
                      : formatINR(item.price)}
                  </p>
                )}
              </div>
              {sold ? (
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() =>
                    withViewTransition(() =>
                      dispatch({
                        type: "REMOVE_ITEM",
                        productId: item.productId,
                        size: item.size,
                      }),
                    )
                  }
                  className="text-[10px] uppercase tracking-widest text-sand underline"
                >
                  Remove
                </button>
              ) : (
                <div className="flex items-center gap-3 rounded-[2px] border border-hairline px-2 py-1">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name} quantity`}
                    onClick={() => {
                      const step = () =>
                        dispatch({
                          type: "SET_QTY",
                          productId: item.productId,
                          size: item.size,
                          qty: item.qty - 1,
                        });
                      // Only the last decrement removes the row; a plain
                      // 2 → 1 shouldn't pay for a transition.
                      if (item.qty - 1 <= 0) withViewTransition(step);
                      else step();
                    }}
                    className="transition-transform duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-90"
                  >
                    −
                  </button>
                  <span className="min-w-4 text-center text-[13px]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name} quantity`}
                    onClick={() =>
                      dispatch({
                        type: "SET_QTY",
                        productId: item.productId,
                        size: item.size,
                        qty: item.qty + 1,
                      })
                    }
                    className="transition-transform duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-90"
                  >
                    +
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {gap !== null && gap > 0 && (
        <p className="mt-4 text-center text-[11.5px] text-bronze">
          You&apos;re {formatINR(gap)} away from free shipping ✦
        </p>
      )}
      {gap === 0 && orderable.length > 0 && (
        // Mounting is the trigger: this plays once, when the threshold is
        // crossed, and stays put while the bag is edited afterwards.
        <p className="mt-4 text-center text-[11.5px] text-bronze motion-safe:animate-scale-in">
          Free shipping unlocked ✦
        </p>
      )}

      <div className="mt-5 flex items-baseline justify-between">
        <span className="text-[10px] uppercase tracking-[0.2em] text-charcoal/60">
          Subtotal
        </span>
        <span className="text-lg font-medium">
          {formatINR(
            orderable.reduce((n, i) => n + i.price * i.qty, 0),
          )}
        </span>
      </div>

      {checkoutHref && (
        <a
          href={checkoutHref}
          onClick={markRedirected}
          className="mt-4 block rounded-[2px] bg-charcoal py-4 text-center text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ivory transition-transform duration-[140ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.97]"
        >
          Order on WhatsApp <span className="text-sand">→</span>
        </a>
      )}
      <p className="mt-3 text-center text-[10px] font-light text-sand">
        No payment here — you&apos;ll confirm everything in chat with me!
      </p>
    </div>
  );
}
