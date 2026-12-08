"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { cartCount, cartReducer, cartSubtotal } from "./reducer";
import { loadCart, saveCart } from "./storage";
import { type CartAction, type CartState, EMPTY_CART } from "./types";

interface CartContextValue {
  state: CartState;
  dispatch: (action: CartAction) => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, EMPTY_CART);
  // Render state, not a ref: both mount effects run in the same commit, so a
  // ref set by the hydrate effect would already be true when the persist
  // effect first runs — letting it saveCart(EMPTY_CART) and transiently
  // clobber storage (real data loss under StrictMode's double-run effects).
  // A useState value is closure-safe: every effect from the initial render
  // sees hydrated === false, and persistence starts only on the re-render
  // that also carries the hydrated cart.
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from storage after mount so the first client render matches the
  // server-rendered (empty) HTML and React doesn't flag a hydration mismatch.
  useEffect(() => {
    dispatch({ type: "HYDRATE", state: loadCart() });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveCart(state);
  }, [state, hydrated]);

  return (
    <CartContext.Provider
      value={{
        state,
        dispatch,
        count: cartCount(state),
        subtotal: cartSubtotal(state),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
