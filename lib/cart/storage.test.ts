import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadCart, saveCart, _resetForTesting } from "./storage";
import { EMPTY_CART } from "./types";

const item = {
  productId: "p1",
  name: "Ring",
  slug: "ring",
  price: 300,
  qty: 1,
};

describe("cart storage", () => {
  beforeEach(() => {
    _resetForTesting();
    window.localStorage.clear();
  });

  it("round-trips through localStorage", () => {
    saveCart({ items: [item] });
    expect(loadCart()).toEqual({ items: [item] });
  });

  it("returns empty cart when nothing stored", () => {
    expect(loadCart()).toEqual(EMPTY_CART);
  });

  it("falls back to memory when localStorage throws (private mode)", () => {
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    saveCart({ items: [item] });
    expect(loadCart()).toEqual({ items: [item] });
    spy.mockRestore();
  });

  it("returns empty cart when stored value is malformed JSON", () => {
    window.localStorage.setItem("whimsy-cart-v1", "{not json!");
    expect(loadCart()).toEqual(EMPTY_CART);
  });

  it("returns empty cart when stored value has the wrong shape", () => {
    window.localStorage.setItem("whimsy-cart-v1", JSON.stringify(null));
    expect(loadCart()).toEqual(EMPTY_CART);

    window.localStorage.setItem(
      "whimsy-cart-v1",
      JSON.stringify({ items: 5 }),
    );
    expect(loadCart()).toEqual(EMPTY_CART);

    window.localStorage.setItem("whimsy-cart-v1", JSON.stringify("oops"));
    expect(loadCart()).toEqual(EMPTY_CART);
  });
});
