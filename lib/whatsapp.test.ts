import { describe, expect, it } from "vitest";
import { buildOrderMessage, buildWaLink, WA_TEXT_LIMIT } from "./whatsapp";

const base = { baseUrl: "https://whimsy.example" };
const ring = {
  productId: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  price: 300,
  size: "7",
  qty: 1,
};
const band = {
  productId: "p2",
  name: "Baguette Band",
  slug: "baguette-band",
  price: 349,
  qty: 2,
};

describe("buildOrderMessage", () => {
  it("formats a full order with sizes, line totals, grand total, links", () => {
    expect(buildOrderMessage([ring, band], base)).toBe(
      [
        "Hi Rashmi! I'd like to order from Whimsy ✨",
        "1. Crystal Trio Ring (size 7) ×1 — ₹300",
        "2. Baguette Band (free size) ×2 — ₹698",
        "Total: ₹998",
        "https://whimsy.example/product/crystal-trio-ring",
        "https://whimsy.example/product/baguette-band",
      ].join("\n"),
    );
  });

  it("collapses overflow items but total always covers everything", () => {
    const many = Array.from({ length: 60 }, (_, i) => ({
      productId: `p${i}`,
      name: `A Very Long Sparkling Jewellery Piece Number ${i}`,
      slug: `piece-${i}`,
      price: 100,
      qty: 1,
    }));
    const msg = buildOrderMessage(many, base);
    expect(encodeURIComponent(msg).length).toBeLessThanOrEqual(WA_TEXT_LIMIT);
    expect(msg).toMatch(/…plus \d+ more items \(see my bag\)/);
    expect(msg).toContain("Total: ₹6,000");
  });

  it("handles single item with pathologically long name by clamping and using fallback", () => {
    const longName = "x".repeat(2000);
    const item = {
      productId: "p1",
      name: longName,
      slug: "long-item",
      price: 500,
      qty: 1,
    };
    const msg = buildOrderMessage([item], base);
    expect(encodeURIComponent(msg).length).toBeLessThanOrEqual(WA_TEXT_LIMIT);
    expect(msg).toContain("Total: ₹500");
  });

  it("clamps item names to 80 characters with ellipsis", () => {
    const name100 = "x".repeat(100);
    const item = {
      productId: "p1",
      name: name100,
      slug: "item-100",
      price: 200,
      qty: 1,
    };
    const msg = buildOrderMessage([item], base);
    expect(msg).toContain("1. " + "x".repeat(80) + "…");
  });

  it("clamps item size to 20 characters with ellipsis", () => {
    const size30 = "y".repeat(30);
    const item = {
      productId: "p1",
      name: "Simple Ring",
      slug: "simple-ring",
      price: 200,
      size: size30,
      qty: 1,
    };
    const msg = buildOrderMessage([item], base);
    expect(msg).toContain("(size " + "y".repeat(20) + "…)");
  });

  it("shows singular 'item' when exactly one is omitted", () => {
    // Deterministic fixture: 8 items with 80-char names pushes the full
    // message over WA_TEXT_LIMIT, and dropping exactly one item brings it
    // back under the limit (verified by trial: full=1624 encoded chars,
    // one-omitted=1486 encoded chars).
    const items = Array.from({ length: 8 }, (_, i) => ({
      productId: `p${i}`,
      name: "L".repeat(80),
      slug: `item-${i}`,
      price: 300,
      qty: 1,
    }));
    const msg = buildOrderMessage(items, base);
    expect(msg).toContain("…plus 1 more item (see my bag)");
    expect(msg).not.toContain("more items");
    expect(encodeURIComponent(msg).length).toBeLessThanOrEqual(WA_TEXT_LIMIT);
  });

  it("absolutely never exceeds WA_TEXT_LIMIT even with a pathological size string", () => {
    const item = {
      productId: "p1",
      name: "Simple Ring",
      slug: "simple-ring",
      price: 500,
      size: "x".repeat(2000),
      qty: 1,
    };
    const msg = buildOrderMessage([item], base);
    expect(encodeURIComponent(msg).length).toBeLessThanOrEqual(WA_TEXT_LIMIT);
  });

  it("handles empty cart gracefully", () => {
    const msg = buildOrderMessage([], base);
    expect(msg).toContain("Hi Rashmi! I'd like to order from Whimsy ✨");
    expect(msg).toContain("Total: ₹0");
    expect(encodeURIComponent(msg).length).toBeLessThanOrEqual(WA_TEXT_LIMIT);
  });
});

describe("buildWaLink", () => {
  it("builds a wa.me URL with encoded text", () => {
    const link = buildWaLink("919971534065", "Hi Rashmi! ✨");
    expect(link).toBe(
      "https://wa.me/919971534065?text=Hi%20Rashmi!%20%E2%9C%A8",
    );
  });
  it("strips non-digits from the number", () => {
    expect(buildWaLink("+91 99715 34065", "x")).toContain(
      "wa.me/919971534065",
    );
  });
});
