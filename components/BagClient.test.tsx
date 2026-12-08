import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CartProvider } from "@/lib/cart/CartContext";
import { saveCart, _resetForTesting } from "@/lib/cart/storage";
import type { SiteSettings } from "@/lib/types";
import { BagClient } from "./BagClient";

const settings: SiteSettings = {
  brandName: "Whimsy by Rashmi",
  whatsappNumber: "919971534065",
  freeShippingThreshold: 499,
};

const ring = {
  productId: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  price: 300,
  size: "7",
  qty: 1,
};

const renderBag = (stock: Record<string, number> = { p1: 5 }) =>
  render(
    <CartProvider>
      <BagClient settings={settings} stock={stock} />
    </CartProvider>,
  );

describe("BagClient", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    _resetForTesting();
  });

  it("shows free-shipping nudge with the exact gap", () => {
    saveCart({ items: [ring] });
    renderBag();
    expect(screen.getByText(/₹199 away from free shipping/i)).toBeInTheDocument();
  });

  it("no nudge once threshold met", () => {
    saveCart({ items: [{ ...ring, qty: 2 }] });
    renderBag();
    expect(screen.queryByText(/away from free shipping/i)).toBeNull();
    expect(screen.getByText(/free shipping unlocked/i)).toBeInTheDocument();
  });

  it("checkout link encodes the order for the settings number", () => {
    saveCart({ items: [ring] });
    renderBag();
    const href = screen
      .getByRole("link", { name: /order on whatsapp/i })
      .getAttribute("href")!;
    expect(href).toContain("wa.me/919971534065");
    expect(decodeURIComponent(href)).toContain("Crystal Trio Ring (size 7)");
  });

  it("steppers change quantity; hitting zero removes the line", async () => {
    saveCart({ items: [ring] });
    renderBag();
    await userEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(screen.getByText("₹600")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /decrease/i }));
    await userEvent.click(screen.getByRole("button", { name: /decrease/i }));
    expect(screen.getByText(/your bag is empty/i)).toBeInTheDocument();
  });

  it("flags items sold while browsing and excludes them from checkout", () => {
    saveCart({ items: [ring] });
    renderBag({ p1: 0 });
    expect(screen.getByText(/sold while you browsed/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /order on whatsapp/i }),
    ).toBeNull();
  });

  it("does not render a checkout link when the settings WhatsApp number is empty", () => {
    saveCart({ items: [ring] });
    render(
      <CartProvider>
        <BagClient
          settings={{ ...settings, whatsappNumber: "" }}
          stock={{ p1: 5 }}
        />
      </CartProvider>,
    );
    expect(
      screen.queryByRole("link", { name: /order on whatsapp/i }),
    ).toBeNull();
  });

  it("treats a product missing from the stock map as sold while browsing", () => {
    saveCart({ items: [ring] });
    renderBag({});
    expect(screen.getByText(/sold while you browsed/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /order on whatsapp/i }),
    ).toBeNull();
  });
});
