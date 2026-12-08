import type { CartItem } from "./cart/types";
import { formatINR } from "./format";

export const WA_TEXT_LIMIT = 1500;

export function buildOrderMessage(
  items: CartItem[],
  opts: { baseUrl: string },
): string {
  const total = items.reduce((n, i) => n + i.price * i.qty, 0);

  const clampName = (name: string): string => {
    if (name.length > 80) {
      return name.slice(0, 80) + "…";
    }
    return name;
  };

  const clampSize = (size: string): string => {
    if (size.length > 20) {
      return size.slice(0, 20) + "…";
    }
    return size;
  };

  const line = (i: CartItem, idx: number) => {
    const clampedName = clampName(i.name);
    return `${idx + 1}. ${clampedName} (${i.size ? `size ${clampSize(i.size)}` : "free size"}) ×${i.qty} — ${formatINR(i.price * i.qty)}`;
  };

  const assemble = (shown: number, withLinks: boolean = true) => {
    const omitted = items.length - shown;
    return [
      "Hi Rashmi! I'd like to order from Whimsy ✨",
      ...items.slice(0, shown).map(line),
      ...(omitted > 0
        ? [`…plus ${omitted} more item${omitted > 1 ? "s" : ""} (see my bag)`]
        : []),
      `Total: ${formatINR(total)}`,
      ...(withLinks ? items.slice(0, shown).map((i) => `${opts.baseUrl}/product/${i.slug}`) : []),
    ].join("\n");
  };

  let shown = items.length;
  while (shown > 1 && encodeURIComponent(assemble(shown)).length > WA_TEXT_LIMIT) {
    shown -= 1;
  }

  // If still over limit at shown === 1, use fallback without product links
  let result = assemble(shown);
  if (encodeURIComponent(result).length > WA_TEXT_LIMIT) {
    result = assemble(shown, false);
  }

  // Absolute backstop: no matter what upstream field clamps miss (e.g. a
  // pathologically long size string), the returned message can never
  // encode over WA_TEXT_LIMIT. Binary-search the longest prefix (by code
  // point, so we never split a surrogate pair) whose encoded length still
  // fits, since encodeURIComponent's output length is monotonically
  // non-decreasing as the prefix grows.
  if (encodeURIComponent(result).length > WA_TEXT_LIMIT) {
    result = truncateToEncodedLimit(result, WA_TEXT_LIMIT);
  }

  return result;
}

function truncateToEncodedLimit(message: string, limit: number): string {
  const chars = Array.from(message);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = chars.slice(0, mid).join("");
    if (encodeURIComponent(candidate).length <= limit) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return chars.slice(0, lo).join("");
}

export function buildWaLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
