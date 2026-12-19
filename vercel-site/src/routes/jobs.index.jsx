import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { JobCard } from "@/components/site/JobCard";
import { AlertForm } from "@/components/jobs/AlertForm";
import { SectionHead } from "@/components/site/SectionHead";
import { CATEGORIES, REGIONS } from "@/lib/catalog";
import { listJobs } from "@/lib/server-fns";
import { BoardRefresh } from "@/components/jobs/BoardRefresh";
import { RegionTabs } from "@/components/jobs/RegionTabs";

export const Route = createFileRoute("/jobs/")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q : undefined,
    cat: typeof search.cat === "string" ? search.cat : undefined,
    loc: typeof search.loc === "string" ? search.loc : undefined,
    reg: typeof search.reg === "string" ? search.reg : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Offshore jobs | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Search live offshore oil, gas and marine vacancies by category and location, then apply once and let our team submit for you.",
      },
    ],
  }),
  loader: () => listJobs(),
  component: JobsPage,
});

function JobsPage() {
  const { jobs } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [term, setTerm] = useState(search.q || "");
  const [visible, setVisible] = useState(12);

  useEffect(() => {
    setTerm(search.q || "");
  }, [search.q]);

  useEffect(() => {
    if (window.location.hash === "#alert") {
      document.getElementById("alert")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const filtered = useMemo(() => {
    const query = (search.q || "").trim().toLowerCase();
    return jobs.filter((job) => {
      if (search.cat && job.category !== search.cat) return false;
      if (search.reg && job.region !== search.reg) return false;
      if (search.loc && job.countrySlug !== search.loc) return false;
      if (
        query &&
        !`${job.title} ${job.company} ${job.country} ${job.description}`.toLowerCase().includes(query)
      )
        return false;
      return true;
    }).sort((a, b) => String(b.listedAt).localeCompare(String(a.listedAt)));
  }, [jobs, search.q, search.cat, search.reg, search.loc]);

  const update = (patch) => {
    setVisible(12);
    navigate({ to: "/jobs", search: { ...search, ...patch } });
  };

  const submit = (event) => {
    event.preventDefault();
    update({ q: term.trim() || undefined });
  };

  const countries = REGIONS.flatMap((region) => region.countries);
  const activeCategory = CATEGORIES.find((category) => category.id === search.cat);

  return (
    <>
      <BoardRefresh />
      <PageHead
        label="Vacancies"
        title="Find your next offshore role"
        lead="Apply once with one form and we submit your application directly to the employer."
        image="/media/0490f7476f958e20bb2a3619e2a2daaa_generated_image.png"
        imageAlt="Offshore deck crew handling drilling pipe"
      >
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span className="label border border-accent/40 px-3 py-1.5 text-[9px] text-accent">
            {filtered.length} {filtered.length === 1 ? "vacancy" : "vacancies"}
          </span>
          {activeCategory && (
            <span className="label text-[9px] text-muted-foreground">{activeCategory.name}</span>
          )}
        </div>
      </PageHead>

      <section className="page py-12 md:py-16">
        <form onSubmit={submit} className="grid gap-px border border-border bg-border md:grid-cols-[1.7fr_1fr_1fr_auto]">
          <label className="flex items-center gap-3 bg-card px-4 py-4">
            <Search className="h-4 w-4 shrink-0 text-accent" />
            <span className="sr-only">Keyword</span>
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Job title, company or keyword"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Category</span>
            <select
              value={search.cat || ""}
              onChange={(event) => update({ cat: event.target.value || undefined })}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="" className="bg-card">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id} className="bg-card">
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Location</span>
            <select
              value={search.loc || ""}
              onChange={(event) => update({ loc: event.target.value || undefined })}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="" className="bg-card">All locations</option>
              {countries.map((country) => (
                <option key={country.slug} value={country.slug} className="bg-card">
                  {country.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="bg-accent px-8 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#041014] transition-colors hover:bg-white"
          >
            Search
          </button>
        </form>

        <RegionTabs value={search.reg} onChange={(reg) => update({ reg })} />

        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => update({ cat: undefined })}
            className={`label shrink-0 border px-3 py-2 text-[9px] transition-colors ${
              !search.cat
                ? "border-accent bg-accent text-[#041014]"
                : "border-border text-muted-foreground hover:border-accent hover:text-accent"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => update({ cat: category.id })}
              className={`label shrink-0 border px-3 py-2 text-[9px] transition-colors ${
                search.cat === category.id
                  ? "border-accent bg-accent text-[#041014]"
                  : "border-border text-muted-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-px bg-border md:grid-cols-2">
          {filtered.slice(0, visible).map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="border border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No vacancies match that search yet. Try another category or location, or create an
              alert below and we will email you when one is listed.
            </p>
            <button
              onClick={() =>
                update({ q: undefined, cat: undefined, reg: undefined, loc: undefined })
              }
              className="label mt-5 border border-accent px-4 py-2.5 text-[9px] text-accent transition-colors hover:bg-accent hover:text-[#041014]"
            >
              Clear filters
            </button>
          </div>
        )}

        {filtered.length > visible && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setVisible((value) => value + 12)}
              className="border border-border px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              Load more vacancies
            </button>
          </div>
        )}

      </section>

      <section id="alert" className="scroll-mt-24 border-t border-border bg-card/40">
        <div className="page grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <SectionHead
              index="08"
              label="Job alerts"
              title="Be first to hear"
              lead="Tell us the role and region you want. We email you when a matching vacancy is listed, and never share your address."
            />
            <ul className="mt-8 space-y-3">
              {[
                "Only roles that match your category and location",
                "No agency fees, ever",
                "Unsubscribe in one click",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-2 h-1 w-1 shrink-0 bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              Looking for something else?{" "}
              <Link to="/contact" className="text-accent underline underline-offset-4">
                Send our team a message
              </Link>
              .
            </p>
          </div>
          <div className="border border-border bg-background p-6">
            <AlertForm />
          </div>
        </div>
      </section>
    </>
  );
}
