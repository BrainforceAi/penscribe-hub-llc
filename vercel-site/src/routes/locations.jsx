import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/site/PageHead";
import { SectionHead } from "@/components/site/SectionHead";
import { REGIONS, ALL_COUNTRIES } from "@/lib/catalog";
import { Btn } from "@/components/site/Btn";

export const Route = createFileRoute("/locations")({
  head: () => ({
    meta: [
      { title: "Offshore locations | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Offshore recruitment across 26 locations in six regions, with the basins, rotations, visas and medicals each one asks for.",
      },
    ],
  }),
  component: LocationsPage,
});

function LocationsPage() {
  return (
    <>
      <PageHead
        label="Where we recruit"
        title="Offshore locations worldwide"
        lead="Basin by basin, we know the rotations, visas and medicals each region asks for. Choose a location to see what employers there expect."
        image="/media/94f46ad96cdab8c0ed9adda94e598ef2_generated_image.png"
        imageAlt="Offshore drilling platform at golden hour"
      >
        <div className="mt-8 flex flex-wrap gap-6">
          {REGIONS.map((region) => (
            <div key={region.name}>
              <div className="font-display text-2xl text-foreground">
                {String(region.countries.length).padStart(2, "0")}
              </div>
              <div className="label mt-1 text-[9px] text-muted-foreground">{region.name}</div>
            </div>
          ))}
        </div>
      </PageHead>

      <section className="page py-16 md:py-20">
        <div className="space-y-16">
          {REGIONS.map((region) => (
            <div key={region.name}>
              <SectionHead index="—" label="Region" title={region.name} />
              <div className="mt-8 grid gap-px border border-border bg-border md:grid-cols-2 xl:grid-cols-3">
                {region.countries.map((country) => (
                  <article key={country.slug} className="bg-background p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-lg font-semibold text-foreground">
                        <span className="mr-2">{country.flag}</span>
                        {country.name}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{country.info}</p>
                    <dl className="mt-5 space-y-3 border-t border-border pt-4 text-xs">
                      {[
                        ["Basins", country.basins],
                        ["Rotation", country.rotation],
                        ["Visa", country.visa],
                        ["Medical", country.medical],
                      ]
                        .filter(([, value]) => value)
                        .map(([term, value]) => (
                          <div key={term} className="grid grid-cols-[70px_1fr] gap-3">
                            <dt className="label text-[8px] text-accent">{term}</dt>
                            <dd className="leading-relaxed text-muted-foreground">{value}</dd>
                          </div>
                        ))}
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border border-border bg-card p-8 md:flex-row md:items-center">
          <div>
            <h2 className="display text-2xl text-foreground md:text-3xl">
              Not sure which location fits you?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {ALL_COUNTRIES.length} locations, each with its own rotation and paperwork. Send us
              your trade and we will tell you where the demand is.
            </p>
          </div>
          <Btn to="/contact">Ask our team</Btn>
        </div>
      </section>
    </>
  );
}