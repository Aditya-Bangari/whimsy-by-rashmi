import { describe, expect, it } from "vitest";
import {
  cartCount,
  cartReducer,
  cartSubtotal,
  freeShippingGap,
} from "./reducer";
import { EMPTY_CART } from "./types";

const ring = {
  productId: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  price: 300,
  size: "7",
};
const band = {
  productId: "p2",
  name: "Baguette Band",
  slug: "baguette-band",
  price: 349,
};

describe("cartReducer", () => {
  it("adds a new line", () => {
    const s = cartReducer(EMPTY_CART, { type: "ADD_ITEM", item: ring });
    expect(s.items).toHaveLength(1);
    expect(s.items[0].qty).toBe(1);
  });

  it("merges same product+size, keeps different sizes separate", () => {
    let s = cartReducer(EMPTY_CART, { type: "ADD_ITEM", item: ring });
    s = cartReducer(s, { type: "ADD_ITEM", item: ring, qty: 2 });
    s = cartReducer(s, { type: "ADD_ITEM", item: { ...ring, size: "8" } });
    expect(s.items).toHaveLength(2);
    expect(s.items[0].qty).toBe(3);
  });

  it("SET_QTY updates and removes at zero", () => {
    let s = cartReducer(EMPTY_CART, { type: "ADD_ITEM", item: ring });
    s = cartReducer(s, { type: "SET_QTY", productId: "p1", size: "7", qty: 5 });
    expect(s.items[0].qty).toBe(5);
    s = cartReducer(s, { type: "SET_QTY", productId: "p1", size: "7", qty: 0 });
    expect(s.items).toHaveLength(0);
  });

  it("REMOVE_ITEM and CLEAR", () => {
    let s = cartReducer(EMPTY_CART, { type: "ADD_ITEM", item: ring });
    s = cartReducer(s, { type: "ADD_ITEM", item: band });
    s = cartReducer(s, { type: "REMOVE_ITEM", productId: "p1", size: "7" });
    expect(s.items.map((i) => i.productId)).toEqual(["p2"]);
    expect(cartReducer(s, { type: "CLEAR" })).toEqual(EMPTY_CART);
  });

  it("HYDRATE replaces state wholesale", () => {
    const current = cartReducer(EMPTY_CART, { type: "ADD_ITEM", item: ring });
    const hydratedState = { items: [{ ...band, qty: 4 }] };
    const s = cartReducer(current, { type: "HYDRATE", state: hydratedState });
    expect(s).toEqual(hydratedState);
    expect(s).not.toEqual(current);
  });
});

describe("selectors", () => {
  const s = {
    items: [
      { ...ring, qty: 1 },
      { ...band, qty: 2 },
    ],
  };
  it("count and subtotal", () => {
    expect(cartCount(s)).toBe(3);
    expect(cartSubtotal(s)).toBe(300 + 2 * 349);
  });
  it("freeShippingGap clamps at 0 and is null without threshold", () => {
    expect(freeShippingGap(s, 499)).toBe(0);
    expect(freeShippingGap({ items: [{ ...ring, qty: 1 }] }, 499)).toBe(199);
    expect(freeShippingGap(s, undefined)).toBeNull();
  });
});
