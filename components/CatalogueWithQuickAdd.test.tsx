import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider } from "@/lib/cart/CartContext";
import { loadCart, _resetForTesting } from "@/lib/cart/storage";
import type { Product } from "@/lib/types";
import { CatalogueWithQuickAdd } from "./CatalogueWithQuickAdd";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line jsx-a11y/alt-text
    <img {...props} />
  ),
}));
vi.mock("@/sanity/lib/image", () => ({
  urlFor: () => ({
    width: () => ({
      height: () => ({ fit: () => ({ url: () => "https://cdn.test/x.jpg" }) }),
    }),
  }),
}));

const freeSize: Product = {
  _id: "p2",
  name: "Baguette Band",
  slug: "baguette-band",
  photos: [{ asset: { _ref: "image-x" } }],
  category: { name: "Bands", slug: "bands" },
  price: 349,
  quantity: 5,
};
const sized: Product = {
  ...freeSize,
  _id: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  sizes: ["6", "7"],
};

const setup = () =>
  render(
    <CartProvider>
      <CatalogueWithQuickAdd
        products={[sized, freeSize]}
        categories={[{ name: "Rings", slug: "rings" }]}
      />
    </CartProvider>,
  );

describe("CatalogueWithQuickAdd", () => {
  beforeEach(() => {
    window.localStorage.clear();
    _resetForTesting();
  });

  it("free-size quick-add goes straight to the cart", async () => {
    setup();
    await userEvent.click(
      screen.getByRole("button", { name: /add baguette band/i }),
    );
    expect(loadCart().items).toHaveLength(1);
    expect(loadCart().items[0].productId).toBe("p2");
  });

  it("sized quick-add opens the size sheet, then adds with the chosen size", async () => {
    setup();
    await userEvent.click(
      screen.getByRole("button", { name: /add crystal trio ring/i }),
    );
    expect(loadCart().items).toHaveLength(0);
    expect(screen.getByText(/select size/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "7" }));
    // The sheet plays its exit before committing, so the add lands a beat later.
    await waitFor(() =>
      expect(loadCart().items[0]).toMatchObject({ productId: "p1", size: "7" }),
    );
  });
});
