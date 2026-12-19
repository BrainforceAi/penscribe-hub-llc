import { ChevronDown, Globe } from "lucide-react";
import { COUNTRIES } from "@/lib/catalog";
import { useShop } from "@/lib/shop";

export function CurrencyPicker({ className = "" }) {
  const { country, setCountry, currency } = useShop();
  return (
    <label className={`group relative flex shrink-0 items-center gap-2 ${className}`}>
      <Globe className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-accent" />
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-foreground">
        {currency}
      </span>
      <ChevronDown className="h-3 w-3 text-muted-foreground" />
      <span className="sr-only">Country and currency</span>
      <select
        value={country}
        onChange={(event) => setCountry(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {COUNTRIES.map((entry) => (
          <option key={entry.code} value={entry.code}>
            {entry.cur} · {entry.name}
          </option>
        ))}
      </select>
    </label>
  );
}