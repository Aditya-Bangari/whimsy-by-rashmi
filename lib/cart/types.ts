export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  size?: string;
  qty: number;
  imageUrl?: string;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | { type: "ADD_ITEM"; item: Omit<CartItem, "qty">; qty?: number }
  | { type: "SET_QTY"; productId: string; size?: string; qty: number }
  | { type: "REMOVE_ITEM"; productId: string; size?: string }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; state: CartState };

export const EMPTY_CART: CartState = { items: [] };

export const lineKey = (i: Pick<CartItem, "productId" | "size">): string =>
  `${i.productId}::${i.size ?? "free"}`;
