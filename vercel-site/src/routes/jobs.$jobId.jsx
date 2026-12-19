import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { ApplyForm } from "@/components/jobs/ApplyForm";
import { Btn } from "@/components/site/Btn";
import { catName, formatDate } from "@/lib/catalog";
import { getJob } from "@/lib/server-fns";

export const Route = createFileRoute("/jobs/$jobId")({
  loader: async ({ params }) => {
    const job = await getJob({ data: { id: params.jobId } });
    if (!job) throw notFound();
    return job;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title || "Offshore vacancy"} | OffshoreRecruit` },
      {
        name: "description",
        content: `${loaderData?.title || "Offshore vacancy"} with ${
          loaderData?.company || "an offshore operator"
        } in ${
          loaderData?.country || "offshore"
        }. Apply on this page with one short form and our team submits your application for you.`,
      },
    ],
  }),
  component: JobDetail,
});

/**
 * Turns the advert text into headings, bullet lists and paragraphs. Adverts arrive as plain text or light
 * markdown (# headings, **bold**, - bullets), so both are understood; nothing is added to what the advert says.
 */
function parseAdvert(text) {
  const inline = (line) =>
    line
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/(\*\*|__|`)/g, "")
      .replace(/^[#>\s]+/, (m) => (m.includes("#") ? m : ""))
      .trim();
  const blocks = [];
  let paragraph = [];
  let list = null;
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    if (list) blocks.push({ type: "ul", items: list });
    paragraph = [];
    list = null;
  };
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    const heading = /^#{1,6}\s+(.+)$/.exec(line) || /^\*\*([^*]{2,60})\*\*:?$/.exec(line) || /^([A-Z][A-Za-z0-9 &/,'()-]{2,60}):$/.exec(line);
    if (heading) { flush(); blocks.push({ type: "h", text: inline(heading[1]).replace(/^#+\s*/, "") }); continue; }
    const bullet = /^([-*•·]|\d+[.)])\s+(.+)$/.exec(line);
    if (bullet) {
      if (paragraph.length) { blocks.push({ type: "p", text: paragraph.join(" ") }); paragraph = []; }
      list = list || [];
      list.push(inline(bullet[2]));
      continue;
    }
    if (list) { blocks.push({ type: "ul", items: list }); list = null; }
    paragraph.push(inline(line));
  }
  flush();
  return blocks;
}

function Fact({ label, children }) {
  if (!children) return null;
  return (
    <div className="flex flex-col gap-0.5 border-b border-border py-3 last:border-0 sm:flex-row sm:items-baseline sm:gap-6">
      <dt className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

function JobDetail() {
  const job = Route.useLoaderData();
  const blocks = parseAdvert(job.description);
  const brief = String(job.description || "").length < 700;

  return (
    <>
      <PageHead label={`${catName(job.category)} · ${job.region}`} title={job.title}>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{job.company}</span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {job.location || job.country}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-accent" />
            Listed {formatDate(job.listedAt)}
          </span>
          {job.expiresAt && <span>Closes {formatDate(job.expiresAt)}</span>}
        </div>
      </PageHead>

      <section className="page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            All vacancies
          </Link>

          <dl className="mt-8 rounded-xl border border-border bg-card px-5 py-1 shadow-sm">
            <Fact label="Job title">{job.title}</Fact>
            <Fact label="Employer">{job.company}</Fact>
            <Fact label="Location">{[job.location, job.country].filter((v, i, a) => v && a.indexOf(v) === i && !(i === 1 && a[0]?.includes(v))).join(", ")}</Fact>
            <Fact label="Region">{job.region}</Fact>
            <Fact label="Job category">{catName(job.category)}</Fact>
            <Fact label="Rotation">{job.rotation}</Fact>
            <Fact label="Listed">{formatDate(job.listedAt)}</Fact>
            <Fact label="Closing date">{job.expiresAt ? formatDate(job.expiresAt) : ""}</Fact>
          </dl>

          <div className="mt-10 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Job description</h2>
            {blocks.length === 0 && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                No written description was available for this role.
              </p>
            )}
            {blocks.map((block, index) => {
              if (block.type === "h") {
                return (
                  <h3 key={index} className="pt-3 text-base font-semibold text-foreground">
                    {block.text}
                  </h3>
                );
              }
              if (block.type === "ul") {
                return (
                  <ul key={index} className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-accent">
                    {block.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return (
                <p key={index} className="text-sm leading-relaxed text-muted-foreground">
                  {block.text}
                </p>
              );
            })}
            {brief && (
              <p className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                Only an excerpt of this advert was available from its source. Apply and our team will confirm
                the full requirements, rotation and pay before your file goes forward.
              </p>
            )}
          </div>

          <div className="mt-10 rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-semibold text-foreground">Before you apply</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Offshore employers usually ask for a valid basic safety certificate (BOSIET or FOET),
              a current offshore medical and a CV in offshore format. If any of these are missing,
              our document team can tell you exactly what to arrange.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Btn to="/document-services" variant="outline">
                Check my documents
              </Btn>
              <Btn to="/certification" variant="quiet">
                Browse courses
              </Btn>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-base font-semibold text-foreground">Apply for this role</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              One short form, right here on this page. Our team reviews your file and submits it to
              the employer.
            </p>
            <div className="mt-6">
              <ApplyForm job={job} />
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
