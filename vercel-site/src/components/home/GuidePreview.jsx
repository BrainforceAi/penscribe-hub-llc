import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { RESOURCES } from "@/lib/catalog";

export function GuidePreview() {
  return (
    <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
      {RESOURCES.slice(0, 3).map((guide) => (
        <Link
          key={guide.slug}
          to="/resources/$slug"
          params={{ slug: guide.slug }}
          className="group flex flex-col justify-between gap-8 bg-background p-6 transition-colors hover:bg-card"
        >
          <div>
            <div className="label flex items-center justify-between text-[9px] text-muted-foreground">
              <span className="text-accent">{guide.tag}</span>
              <span>{guide.read}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
              {guide.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{guide.summary}</p>
          </div>
          <span className="label flex items-center gap-2 text-[10px] text-foreground">
            Read guide
            <ArrowUpRight className="h-3.5 w-3.5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>
      ))}
    </div>
  );
}