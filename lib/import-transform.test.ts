import { describe, expect, it } from "vitest";
import { rowToSeed, slugify } from "./import-transform";

describe("slugify", () => {
  it("lowercases, hyphenates, strips symbols", () => {
    expect(slugify("Crystal Trio Ring")).toBe("crystal-trio-ring");
    expect(slugify("  Pearl & Gold — Band!  ")).toBe("pearl-gold-band");
  });
});

describe("rowToSeed", () => {
  const row = {
    name: "Crystal Trio Ring",
    price: "300",
    compareAtPrice: "499",
    category: "Rings",
    sizes: "6|7|8",
    quantity: "2",
    photo: "ring-01.jpeg",
  };

  it("builds a complete seed", () => {
    expect(rowToSeed(row)).toEqual({
      _id: "product-crystal-trio-ring",
      _type: "product",
      name: "Crystal Trio Ring",
      slug: { current: "crystal-trio-ring" },
      price: 300,
      compareAtPrice: 499,
      sizes: ["6", "7", "8"],
      quantity: 2,
      categorySlug: "rings",
      photoFilename: "ring-01.jpeg",
    });
  });

  it("empty sizes and compareAtPrice are omitted", () => {
    const seed = rowToSeed({ ...row, sizes: "", compareAtPrice: "" });
    expect(seed.sizes).toBeUndefined();
    expect(seed.compareAtPrice).toBeUndefined();
  });

  it("rejects bad rows with a useful message", () => {
    expect(() => rowToSeed({ ...row, price: "" })).toThrow(/price/i);
    expect(() => rowToSeed({ ...row, quantity: "lots" })).toThrow(/quantity/i);
    expect(() =>
      rowToSeed({ ...row, compareAtPrice: "250" }),
    ).toThrow(/was-price .* higher/i);
  });
});
