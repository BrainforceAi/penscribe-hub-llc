import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { REGIONS } from "@/lib/catalog";

export function LocationStrip() {
  return (
    <div className="mt-10 border-t border-border">
      {REGIONS.map((region) => (
        <Link
          key={region.name}
          to="/locations"
          className="group grid gap-3 border-b border-border py-6 transition-colors hover:bg-card md:grid-cols-[220px_1fr_60px] md:items-baseline md:px-2"
        >
          <div className="flex items-baseline gap-3">
            <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-accent">
              {region.name}
            </h3>
            <span className="font-mono text-[10px] text-muted-foreground">
              {String(region.countries.length).padStart(2, "0")}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {region.countries.map((country) => country.name).join(" · ")}
          </p>
          <ArrowUpRight className="hidden h-4 w-4 justify-self-end text-muted-foreground transition-colors group-hover:text-accent md:block" />
        </Link>
      ))}
    </div>
  );
}