import { render, screen, within } from "@testing-library/react";
import { act, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "./CartContext";
import { loadCart, saveCart, _resetForTesting } from "./storage";

const ring = {
  productId: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  price: 300,
  size: "7",
};

function CountDisplay() {
  const { count } = useCart();
  return <span>count:{count}</span>;
}

function AddOnMountButton() {
  const { dispatch } = useCart();
  return (
    <button onClick={() => dispatch({ type: "ADD_ITEM", item: ring })}>
      add
    </button>
  );
}

// @testing-library/react sets this for its own `render`, but the raw
// `hydrateRoot` call below needs it too so `act` doesn't warn.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  _resetForTesting();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CartProvider hydration", () => {
  it("matches server HTML (count 0) on first paint, then shows the stored count after mount with no hydration warning", async () => {
    saveCart({ items: [{ ...ring, qty: 3 }] });

    const app = (
      <CartProvider>
        <CountDisplay />
      </CartProvider>
    );

    // Simulate SSR: the lazy-storage-read bug would make server HTML depend
    // on `typeof window`, which is always defined here — asserting count:0
    // pins down that the reducer's initial state is always EMPTY_CART.
    const html = renderToString(app);
    expect(html.replace(/<!--.*?-->/g, "")).toContain("count:0");

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    act(() => {
      hydrateRoot(container, app);
    });

    // A real hydration mismatch logs a console.error from React; asserting
    // none occurred is what actually proves the defect is fixed.
    expect(consoleError).not.toHaveBeenCalled();

    expect(
      await within(container).findByText("count:3"),
    ).toBeInTheDocument();

    document.body.removeChild(container);
  });

  it("persists dispatched actions after hydration", async () => {
    render(
      <CartProvider>
        <CountDisplay />
        <AddOnMountButton />
      </CartProvider>,
    );

    // Wait for hydration to complete before dispatching.
    await screen.findByText("count:0");

    screen.getByRole("button", { name: "add" }).click();

    await screen.findByText("count:1");
    expect(loadCart().items).toHaveLength(1);
    expect(loadCart().items[0].productId).toBe("p1");
  });

  it("never writes an empty cart to storage merely by mounting (StrictMode)", async () => {
    saveCart({ items: [{ ...ring, qty: 2 }] });

    // Spy AFTER seeding so the seed write itself isn't captured.
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    // StrictMode double-runs mount effects: with a broken guard the first
    // cycle's persist effect writes EMPTY_CART, and the second cycle's
    // hydrate then loads the clobbered value — genuine data loss.
    render(
      <StrictMode>
        <CartProvider>
          <CountDisplay />
        </CartProvider>
      </StrictMode>,
    );

    await screen.findByText("count:2");

    // The persist-effect guard must prevent ANY write of an empty-items
    // payload during mount, not just leave the right resting value.
    const cartWrites = setItem.mock.calls.filter(
      ([key]) => key === "whimsy-cart-v1",
    );
    for (const [, value] of cartWrites) {
      expect(JSON.parse(value).items).not.toHaveLength(0);
    }

    expect(loadCart().items).toHaveLength(1);
    expect(loadCart().items[0].qty).toBe(2);
  });
});
