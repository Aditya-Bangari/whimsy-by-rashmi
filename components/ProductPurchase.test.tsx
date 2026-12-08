import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartProvider } from "@/lib/cart/CartContext";
import type { Product } from "@/lib/types";
import { ProductPurchase } from "./ProductPurchase";

vi.mock("@/sanity/lib/image", () => ({
  urlFor: () => ({
    width: () => ({
      height: () => ({ fit: () => ({ url: () => "https://cdn.test/x.jpg" }) }),
    }),
  }),
}));

const sized: Product = {
  _id: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  photos: [{ asset: { _ref: "image-x" } }],
  category: { name: "Rings", slug: "rings" },
  price: 300,
  compareAtPrice: 499,
  sizes: ["6", "7", "8"],
  quantity: 2,
};

const wrap = (ui: React.ReactElement) => render(<CartProvider>{ui}</CartProvider>);

describe("ProductPurchase", () => {
  it("disables both CTAs until a size is chosen (when sizes exist)", async () => {
    wrap(<ProductPurchase product={sized} whatsappNumber="919971534065" />);
    expect(screen.getByRole("button", { name: /add to bag/i })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "7" }));
    expect(screen.getByRole("button", { name: /add to bag/i })).toBeEnabled();
  });

  it("free-size product needs no size selection", () => {
    wrap(
      <ProductPurchase
        product={{ ...sized, sizes: undefined }}
        whatsappNumber="919971534065"
      />,
    );
    expect(screen.getByRole("button", { name: /add to bag/i })).toBeEnabled();
  });

  it("order-now link carries a wa.me href with the item", async () => {
    wrap(<ProductPurchase product={sized} whatsappNumber="919971534065" />);
    await userEvent.click(screen.getByRole("button", { name: "7" }));
    const link = screen.getByRole("link", { name: /order now/i });
    expect(link.getAttribute("href")).toContain("wa.me/919971534065");
    expect(decodeURIComponent(link.getAttribute("href")!)).toContain(
      "Crystal Trio Ring (size 7)",
    );
  });

  it("sold product shows no CTAs, shows sold message", () => {
    wrap(
      <ProductPurchase
        product={{ ...sized, quantity: 0 }}
        whatsappNumber="919971534065"
      />,
    );
    expect(screen.queryByRole("button", { name: /add to bag/i })).toBeNull();
    expect(screen.getByText(/this piece has found its person/i)).toBeInTheDocument();
  });
});
