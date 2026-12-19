import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { catName, formatDate } from "@/lib/catalog";

export function JobCard({ job }) {
  return (
    <Link
      to="/jobs/$jobId"
      params={{ jobId: job.id }}
      className="group flex flex-col justify-between gap-4 border border-border bg-card p-5 transition-colors hover:border-accent/60 md:flex-row md:items-center md:p-6"
    >
      <div className="min-w-0">
        <div className="label text-[9px] text-accent">{catName(job.category)}</div>
        <h3 className="mt-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent md:text-lg">
          {job.title}
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>{job.company}</span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {job.country}
          </span>
          {job.rotation && <span>{job.rotation}</span>}
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-5 md:justify-end">
        <span className="label text-[9px] text-muted-foreground">
          Listed {formatDate(job.listedAt)}
        </span>
        <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-accent" />
      </div>
    </Link>
  );
}