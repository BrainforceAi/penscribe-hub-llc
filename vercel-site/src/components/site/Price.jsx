import { useShop } from "@/lib/shop";

export function Price({ usd, thb, className = "" }) {
  const { fromUSD, fromTHB, money } = useShop();
  const price = usd !== undefined && usd !== null ? fromUSD(usd) : fromTHB(thb);
  return <span className={className}>{money(price.amount, price.currency)}</span>;
}

export function PriceNote({ className = "" }) {
  const { currency, rateNote } = useShop();
  return (
    <p className={`text-[11px] leading-relaxed text-muted-foreground ${className}`}>
      Prices shown in {currency}, converted from the provider's base price at the rate of {rateNote}.
      The final amount is confirmed on your invoice.
    </p>
  );
}