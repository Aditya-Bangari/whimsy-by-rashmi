import { formatINR } from "@/lib/format";

export function PriceBlock({
  price,
  compareAtPrice,
  large = false,
}: {
  price: number;
  compareAtPrice?: number;
  large?: boolean;
}) {
  const pct =
    compareAtPrice && compareAtPrice > price
      ? Math.round((1 - price / compareAtPrice) * 100)
      : null;

  return (
    <div className="flex items-baseline gap-2">
      {pct !== null && (
        <s className={`font-light text-sand ${large ? "text-sm" : "text-[11px]"}`}>
          {formatINR(compareAtPrice!)}
        </s>
      )}
      <span className={`font-medium ${large ? "text-lg" : "text-[13px]"}`}>
        {formatINR(price)}
      </span>
      {pct !== null && (
        <span className="text-[9px] font-semibold tracking-[0.14em] text-bronze">
          −{pct}%
        </span>
      )}
    </div>
  );
}
