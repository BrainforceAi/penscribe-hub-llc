import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Price } from "@/components/site/Price";

export function CourseCard({ course }) {
  return (
    <Link
      to="/certification/$slug"
      params={{ slug: course.slug }}
      className="group flex flex-col justify-between gap-6 border border-border bg-card p-5 transition-colors hover:border-accent/60"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="label text-[9px] text-accent">{course.category}</span>
          {course.approval && (
            <span className="label border border-border px-2 py-0.5 text-[8px] text-muted-foreground">
              {course.approval} approved
            </span>
          )}
        </div>
        <h3 className="mt-3 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
          {course.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {course.summary}
        </p>
      </div>
      <div className="flex items-end justify-between gap-4 border-t border-border pt-4">
        <div>
          <span className="label block text-[8px] text-muted-foreground">Price</span>
          <Price thb={course.priceTHB} className="font-mono text-sm text-foreground" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-accent" />
      </div>
    </Link>
  );
}