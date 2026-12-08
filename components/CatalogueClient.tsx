"use client";

import { useMemo, useRef, useState } from "react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function CatalogueClient({
  products,
  categories,
  onQuickAdd,
}: {
  products: Product[];
  categories: Category[];
  onQuickAdd?: (product: Product) => void;
}) {
  const [active, setActive] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const toggleSearch = () => {
    const next = !searchOpen;
    setSearchOpen(next);
    if (next) {
      // The input no longer mounts on open, so autoFocus can't do this for us.
      // Wait a frame for `inert` to come off before focusing.
      requestAnimationFrame(() => searchRef.current?.focus());
    } else {
      // Closing hides the input but not its effect — leaving the query in
      // place would filter the catalogue by a term nobody can see.
      setQuery("");
    }
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (active === "all" || p.category.slug === active) &&
        (q === "" || p.name.toLowerCase().includes(q)),
    );
  }, [products, active, query]);

  const tabs = [{ name: "All", slug: "all" }, ...categories];

  return (
    <section>
      <div className="flex items-center justify-center gap-6 px-4 pt-5">
        {tabs.map((t) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => setActive(t.slug)}
            className={`pb-1.5 text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors ${
              active === t.slug
                ? "border-b border-bronze text-charcoal"
                : "text-sand hover:text-charcoal"
            }`}
          >
            {t.name}
          </button>
        ))}
        <button
          type="button"
          aria-label="Search"
          onClick={toggleSearch}
          className="pb-1.5 text-sand transition-colors hover:text-charcoal"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m21 21-4.34-4.34" />
            <circle cx="11" cy="11" r="8" />
          </svg>
        </button>
      </div>

      {/* Stays mounted and animates its own height, so the grid below glides
          down instead of teleporting. `inert` keeps the collapsed input out of
          the tab order and the a11y tree. */}
      <div
        inert={!searchOpen}
        className={`grid px-5 transition-[grid-template-rows] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          searchOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <input
            ref={searchRef}
            type="search"
            role="searchbox"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pieces…"
            tabIndex={searchOpen ? undefined : -1}
            className="mt-4 w-full border-b border-hairline bg-transparent pb-2 font-display text-lg italic outline-none placeholder:text-sand"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="px-5 py-16 text-center font-display text-lg italic text-sand">
          Nothing sparkly matches that — try another word? ✦
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 px-5 pb-28 pt-6 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((product, i) => (
            <ProductCard
              key={product._id}
              product={product}
              index={i}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </section>
  );
}
