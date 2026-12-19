import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  HardHat,
  Package,
  Ruler,
  Settings,
  ShieldCheck,
  Ship,
  Sprout,
  UtensilsCrossed,
  Waves,
  Wrench,
} from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";

const ICONS = {
  drilling: HardHat,
  subsea: Waves,
  marine: Ship,
  engineering: Ruler,
  hse: ShieldCheck,
  operations: Settings,
  maintenance: Wrench,
  logistics: Package,
  catering: UtensilsCrossed,
  entry: Sprout,
};

export function CategoryGrid({ counts = {} }) {
  return (
    <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
      {CATEGORIES.map((category) => {
        const Icon = ICONS[category.id] || Waves;
        const count = counts[category.id] || 0;
        return (
          <Link
            key={category.id}
            to="/jobs"
            search={{ cat: category.id }}
            className="group flex flex-col justify-between gap-6 bg-background p-5 transition-colors hover:bg-card"
          >
            <div className="flex items-start justify-between">
              <Icon className="h-6 w-6 text-accent" strokeWidth={1.4} />
              <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                {category.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{category.blurb}</p>
              <p className="label mt-4 text-[9px] text-muted-foreground">
                {count} {count === 1 ? "role" : "roles"}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}