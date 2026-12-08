import {
  type CartAction,
  type CartState,
  lineKey,
} from "./types";

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const qty = action.qty ?? 1;
      const key = lineKey(action.item);
      const existing = state.items.find((i) => lineKey(i) === key);
      return {
        items: existing
          ? state.items.map((i) =>
              lineKey(i) === key ? { ...i, qty: i.qty + qty } : i,
            )
          : [...state.items, { ...action.item, qty }],
      };
    }
    case "SET_QTY": {
      const key = lineKey(action);
      if (action.qty <= 0) {
        return { items: state.items.filter((i) => lineKey(i) !== key) };
      }
      return {
        items: state.items.map((i) =>
          lineKey(i) === key ? { ...i, qty: action.qty } : i,
        ),
      };
    }
    case "REMOVE_ITEM": {
      const key = lineKey(action);
      return { items: state.items.filter((i) => lineKey(i) !== key) };
    }
    case "CLEAR":
      return { items: [] };
    case "HYDRATE":
      return action.state;
  }
}

export const cartCount = (s: CartState): number =>
  s.items.reduce((n, i) => n + i.qty, 0);

export const cartSubtotal = (s: CartState): number =>
  s.items.reduce((n, i) => n + i.qty * i.price, 0);

export const freeShippingGap = (
  s: CartState,
  threshold?: number,
): number | null =>
  threshold == null ? null : Math.max(0, threshold - cartSubtotal(s));
