import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { Btn } from "@/components/site/Btn";
import { RESOURCES, resourceBySlug } from "@/lib/catalog";

export const Route = createFileRoute("/resources/$slug")({
  head: () => ({
    meta: [{ title: "Offshore career guide | OffshoreRecruit" }],
  }),
  component: GuidePage,
});

function GuidePage() {
  const { slug } = Route.useParams();
  const guide = resourceBySlug(slug);

  if (!guide) {
    return (
      <div className="page py-24 text-center">
        <h1 className="display text-4xl text-foreground">Guide not found</h1>
        <Btn to="/resources" className="mt-8">
          All guides
        </Btn>
      </div>
    );
  }

  const related = RESOURCES.filter((item) => item.slug !== guide.slug).slice(0, 2);

  return (
    <>
      <PageHead label={`${guide.tag} · ${guide.read}`} title={guide.title} lead={guide.summary} />

      <section className="page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <Link
            to="/resources"
            className="label inline-flex items-center gap-2 text-[9px] text-muted-foreground transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" />
            All guides
          </Link>
          <p className="mt-8 border-t border-border pt-8 text-base leading-relaxed text-foreground/90">
            {guide.intro}
          </p>

          <div className="mt-10 space-y-10">
            {guide.sections?.map((section) => (
              <div key={section.h}>
                <h2 className="text-xl font-semibold text-foreground">{section.h}</h2>
                {section.p?.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 30)}
                    className="mt-3 text-sm leading-relaxed text-muted-foreground"
                    dangerouslySetInnerHTML={{ __html: paragraph }}
                  />
                ))}
                {section.list && (
                  <ul className="mt-4 space-y-3">
                    {section.list.map((item) => (
                      <li
                        key={item.slice(0, 30)}
                        className="relative pl-5 text-sm leading-relaxed text-muted-foreground before:absolute before:left-0 before:top-[0.65em] before:h-px before:w-2.5 before:bg-accent"
                        dangerouslySetInnerHTML={{ __html: item }}
                      />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 border border-border bg-card p-6">
            <h2 className="label text-[10px] text-accent">Next step</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {guide.cta?.text || "Check which documents your target role needs and close the gaps."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Btn to="/document-services">Check my documents</Btn>
              <Btn to="/jobs" variant="outline">
                Browse jobs
              </Btn>
            </div>
          </div>
        </article>

        <aside className="space-y-6">
          <div className="border border-border bg-card p-6">
            <h2 className="label text-[10px] text-accent">More guides</h2>
            <ul className="mt-4 divide-y divide-border">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/resources/$slug"
                    params={{ slug: item.slug }}
                    className="group block py-4"
                  >
                    <span className="label text-[8px] text-muted-foreground">{item.tag}</span>
                    <p className="mt-1 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-accent">
                      {item.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-border bg-card p-6">
            <h2 className="label text-[10px] text-accent">A warning worth reading</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Fake offshore recruiters are common. We never charge candidates for a job, a visa or a
              flight.
            </p>
            <Link
              to="/scam-warning"
              className="label mt-4 inline-block text-[9px] text-accent underline underline-offset-4"
            >
              Read the scam warning
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}