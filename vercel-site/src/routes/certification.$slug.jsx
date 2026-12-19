import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHead } from "@/components/site/PageHead";
import { Btn } from "@/components/site/Btn";
import { CourseCard } from "@/components/site/CourseCard";
import { Price, PriceNote } from "@/components/site/Price";
import { useShop } from "@/lib/shop";
import { COURSES, courseBySlug } from "@/lib/catalog";

export const Route = createFileRoute("/certification/$slug")({
  head: () => ({
    meta: [{ title: "Offshore course | OffshoreRecruit" }],
  }),
  component: CourseDetail,
});

const SECTIONS = [
  ["overview", "Course overview"],
  ["who", "Who should attend"],
  ["aims", "Aim and objectives"],
  ["prereq", "Prerequisites"],
  ["outline", "Course outline"],
  ["certification", "Certification"],
  ["competency", "Assessment"],
  ["included", "What is included"],
  ["demands", "Physical demands"],
];

function CourseDetail() {
  const { slug } = Route.useParams();
  const course = courseBySlug(slug);
  const { cart } = useShop();

  if (!course) {
    return (
      <div className="page py-24 text-center">
        <h1 className="display text-4xl text-foreground">Course not found</h1>
        <Btn to="/certification" className="mt-8">
          All courses
        </Btn>
      </div>
    );
  }

  const related = COURSES.filter(
    (item) => item.slug !== course.slug && item.category === course.category
  ).slice(0, 3);

  const add = () => {
    cart.addCourse(course.slug, 1);
    cart.open();
    toast.success("Added to cart");
  };

  return (
    <>
      <PageHead label={`${course.category}${course.sku ? ` · Course ${course.sku}` : ""}`} title={course.name}>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {course.approval && <span>Approved by {course.approval}</span>}
          {course.when && (
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-accent" />
              {course.when}
            </span>
          )}
          {course.locations && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              {course.locations}
            </span>
          )}
          {course.classSize && (
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-accent" />
              Class size {course.classSize}
            </span>
          )}
        </div>
      </PageHead>

      <section className="page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <Link
            to="/certification"
            className="label inline-flex items-center gap-2 text-[9px] text-muted-foreground transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" />
            All courses
          </Link>

          {course.note && (
            <p className="mt-8 border-l-2 border-accent bg-card px-4 py-3 text-sm text-muted-foreground">
              {course.note}
            </p>
          )}

          <div className="mt-8 space-y-9 border-t border-border pt-8">
            {SECTIONS.filter(([key]) => course[key]).map(([key, title]) => (
              <div key={key}>
                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                <div
                  className="rich mt-3 text-sm"
                  dangerouslySetInnerHTML={{ __html: course[key] }}
                />
              </div>
            ))}
            {course.schedule && (
              <div>
                <h2 className="text-lg font-semibold text-foreground">Schedule</h2>
                <div className="rich mt-3 text-sm" dangerouslySetInnerHTML={{ __html: course.schedule }} />
              </div>
            )}
          </div>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-border bg-card p-6">
            <p className="label text-[9px] text-muted-foreground">Course price</p>
            <p className="mt-2 font-display text-4xl text-foreground">
              <Price thb={course.priceTHB} />
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Enrolment and exam handled by us. Course dates are confirmed by the provider before
              payment.
            </p>
            <button
              onClick={add}
              className="mt-5 w-full border border-accent bg-accent px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#041014] transition-colors hover:border-white hover:bg-white"
            >
              Add to cart
            </button>
            <Btn to="/contact" variant="outline" className="mt-3 w-full">
              Ask about dates
            </Btn>
          </div>

          <div className="border border-border bg-card p-6">
            <h2 className="label text-[10px] text-accent">Course details</h2>
            <dl className="mt-4 space-y-3 text-xs">
              {[
                ["Programme", course.category],
                ["Course code", course.sku],
                ["Delivery", course.when],
                ["Location", course.locations],
                ["Class size", course.classSize],
                ["Approval", course.approval],
              ]
                .filter(([, value]) => value)
                .map(([term, value]) => (
                  <div key={term} className="grid grid-cols-[90px_1fr] gap-3">
                    <dt className="label text-[8px] text-muted-foreground">{term}</dt>
                    <dd className="leading-relaxed text-foreground">{value}</dd>
                  </div>
                ))}
            </dl>
          </div>

          <PriceNote />
        </aside>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border bg-card/40">
          <div className="page py-14">
            <h2 className="display text-2xl text-foreground">Related courses</h2>
            <div className="mt-6 grid gap-px bg-border md:grid-cols-3">
              {related.map((item) => (
                <CourseCard key={item.id} course={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}