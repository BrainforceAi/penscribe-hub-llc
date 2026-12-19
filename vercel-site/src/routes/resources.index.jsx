import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { RESOURCES } from "@/lib/catalog";

export const Route = createFileRoute("/resources/")({
  head: () => ({
    meta: [
      { title: "Offshore career guides | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Practical guides to starting and building an offshore career: certificates, rotations, salaries, applications and scam avoidance.",
      },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  return (
    <>
      <PageHead
        label="Guides"
        title="Prepare before you apply"
        lead="Straight answers on certificates, rotations, pay and the scams to avoid, written for people who want to work offshore."
        image="/media/adad4436a4b13cbed535c3ce948c147e_generated_image.png"
        imageAlt="Engineer at a subsea control console"
      />

      <section className="page py-16 md:py-20">
        <div className="grid gap-px border border-border bg-border md:grid-cols-2">
          {RESOURCES.map((guide, index) => (
            <Link
              key={guide.slug}
              to="/resources/$slug"
              params={{ slug: guide.slug }}
              className="group flex flex-col justify-between gap-10 bg-background p-7 transition-colors hover:bg-card"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="label text-[9px] text-accent">
                    {String(index + 1).padStart(2, "0")} · {guide.tag}
                  </span>
                  <span className="label text-[9px] text-muted-foreground">{guide.read}</span>
                </div>
                <h2 className="mt-5 text-xl font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                  {guide.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{guide.summary}</p>
              </div>
              <span className="label flex items-center gap-2 text-[10px] text-foreground">
                Read guide
                <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}