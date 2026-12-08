import { type CartState, EMPTY_CART } from "./types";

const KEY = "whimsy-cart-v1";
let memory: CartState = EMPTY_CART;

export function loadCart(): CartState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CartState> | null;
      // Validate the shape — stored data can be stale, hand-edited, or from
      // an incompatible version. Anything without an items array falls
      // through to the in-memory copy (EMPTY_CART by default).
      if (Array.isArray(parsed?.items)) return parsed as CartState;
    }
  } catch {
    // fall through to memory
  }
  return memory;
}

export function saveCart(state: CartState): void {
  memory = state;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // private mode — memory copy is the session cart
  }
}

// For testing only
export function _resetForTesting(): void {
  memory = EMPTY_CART;
}
