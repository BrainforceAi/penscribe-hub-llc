const REGIONS = [
  "North America",
  "Europe",
  "Middle East",
  "Brazil",
  "Latin America & Caribbean",
  "Asia-Pacific",
  "Caspian & Eurasia",
  "South Africa",
];

export function RegionTabs({ value, onChange }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-border pt-5">
      <span className="label mr-1 text-[9px] text-muted-foreground">Region</span>
      {[undefined, ...REGIONS].map((region) => {
        const active = value === region || (!value && !region);
        return (
          <button
            key={region || "all"}
            onClick={() => onChange(region)}
            className={`label shrink-0 border px-3 py-2 text-[9px] transition-colors ${
              active
                ? "border-accent bg-accent text-[#041014]"
                : "border-border text-muted-foreground hover:border-accent hover:text-accent"
            }`}
          >
            {region || "All"}
          </button>
        );
      })}
    </div>
  );
}
