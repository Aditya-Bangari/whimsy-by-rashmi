export type ScarcityLabel =
  | { kind: "sold" }
  | { kind: "last-one" }
  | { kind: "n-left"; n: number }
  | { kind: "none" };

export function scarcityFor(quantity: number): ScarcityLabel {
  if (quantity <= 0) return { kind: "sold" };
  if (quantity === 1) return { kind: "last-one" };
  if (quantity <= 3) return { kind: "n-left", n: quantity };
  return { kind: "none" };
}
