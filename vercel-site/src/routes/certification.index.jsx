import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { CourseCard } from "@/components/site/CourseCard";
import { CurrencyPicker } from "@/components/site/CurrencyPicker";
import { PriceNote } from "@/components/site/Price";
import { COURSES, COURSE_CATEGORIES, COURSE_BASE } from "@/lib/catalog";

export const Route = createFileRoute("/certification/")({
  head: () => ({
    meta: [
      { title: "Offshore courses and certification | OffshoreRecruit" },
      {
        name: "description",
        content:
          "85 OPITO, TPTI and STCW offshore courses with prices in your currency. Book through OffshoreRecruit and we handle the enrolment.",
      },
    ],
  }),
  component: CertificationPage,
});

const PAGE = 24;

function CertificationPage() {
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("name");
  const [visible, setVisible] = useState(PAGE);

  const list = useMemo(() => {
    const query = term.trim().toLowerCase();
    const filtered = COURSES.filter((course) => {
      if (category && course.category !== category) return false;
      if (
        query &&
        !`${course.name} ${course.sku} ${course.aka} ${course.summary}`.toLowerCase().includes(query)
      )
        return false;
      return true;
    });
    return filtered.sort((a, b) => {
      if (sort === "lo") return a.priceTHB - b.priceTHB;
      if (sort === "hi") return b.priceTHB - a.priceTHB;
      return a.name.localeCompare(b.name);
    });
  }, [term, category, sort]);

  return (
    <>
      <PageHead
        label="Certification"
        title="Courses employers ask for"
        lead="85 OPITO, TPTI and STCW courses, with dates, locations and prices in your own currency. Book through us and we handle the enrolment paperwork."
        image="/media/fb0a81f554797fb2d79ebaa8aa08cff4_generated_image.png"
        imageAlt="Offshore worker on a helideck before crew change"
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div>
            <div className="font-display text-3xl text-foreground">85</div>
            <div className="label mt-1 text-[9px] text-muted-foreground">Courses</div>
          </div>
          <div>
            <div className="font-display text-3xl text-foreground">{COURSE_CATEGORIES.length}</div>
            <div className="label mt-1 text-[9px] text-muted-foreground">Programmes</div>
          </div>
          <div className="flex items-center gap-3 border border-border px-4 py-3">
            <CurrencyPicker />
          </div>
        </div>
      </PageHead>

      <section className="page py-12 md:py-16">
        <div className="grid gap-px border border-border bg-border md:grid-cols-[1.6fr_1fr_1fr]">
          <label className="flex items-center gap-3 bg-card px-4 py-4">
            <Search className="h-4 w-4 shrink-0 text-accent" />
            <span className="sr-only">Search courses</span>
            <input
              value={term}
              onChange={(event) => {
                setTerm(event.target.value);
                setVisible(PAGE);
              }}
              placeholder="Search by name, code or topic"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Programme</span>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setVisible(PAGE);
              }}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="" className="bg-card">All programmes</option>
              {COURSE_CATEGORIES.map((item) => (
                <option key={item} value={item} className="bg-card">
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="name" className="bg-card">Name A–Z</option>
              <option value="lo" className="bg-card">Price: low to high</option>
              <option value="hi" className="bg-card">Price: high to low</option>
            </select>
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="label text-[9px] text-muted-foreground">
            {list.length} {list.length === 1 ? "course" : "courses"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Base prices in {COURSE_BASE}, converted for you
          </p>
        </div>

        <div className="mt-8 grid gap-px bg-border md:grid-cols-2 xl:grid-cols-3">
          {list.slice(0, visible).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        {list.length === 0 && (
          <div className="border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No courses match that search. Try a different term or programme.
          </div>
        )}

        {list.length > visible && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setVisible((value) => value + PAGE)}
              className="border border-border px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              Show more courses
            </button>
          </div>
        )}

        <PriceNote className="mt-8 max-w-2xl" />
      </section>
    </>
  );
}