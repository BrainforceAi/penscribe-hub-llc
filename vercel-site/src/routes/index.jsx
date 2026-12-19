import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServiceCards } from "@/components/home/ServiceCards";
import { LocationStrip } from "@/components/home/LocationStrip";
import { PartnerMarquee } from "@/components/home/PartnerMarquee";
import { GuidePreview } from "@/components/home/GuidePreview";
import { Image } from "@/components/ui/image";
import { SectionHead } from "@/components/site/SectionHead";
import { JobCard } from "@/components/site/JobCard";
import { Btn } from "@/components/site/Btn";
import { listJobs } from "@/lib/server-fns";

export const Route = createFileRoute("/")({
  loader: () => listJobs(),
  head: () => ({
    meta: [
      { title: "OffshoreRecruit | Offshore jobs and recruitment" },
      {
        name: "description",
        content:
          "Offshore oil, gas and marine jobs in 26 locations worldwide. Apply once and our team submits your application for you.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { jobs, counts } = Route.useLoaderData();
  const latest = jobs.slice(0, 6);

  return (
    <>
      <Hero jobCount={jobs.length} />

      <section className="page py-20 md:py-24">
        <SectionHead
          index="01"
          label="Vacancies"
          title="Browse jobs by category"
          lead="From the drilling floor to the galley. Find the role that matches your experience and the certificates you already hold."
          action={
            <Btn to="/jobs" variant="outline">
              All vacancies
            </Btn>
          }
        />
        <CategoryGrid counts={counts} />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="page py-20 md:py-24">
          <SectionHead
            index="02"
            label="Latest openings"
            title="Fresh vacancies"
            lead="The newest offshore roles, from entry level to senior."
            action={
              <Btn to="/jobs" variant="outline">
                View all jobs
              </Btn>
            }
          />
          <div className="mt-10 grid gap-px bg-border md:grid-cols-2">
            {latest.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      <section className="page py-20 md:py-24">
        <SectionHead
          index="03"
          label="How it works"
          title="Apply in four steps"
          lead="No agency fees, no account to create. One application and our team takes it from there."
        />
        <HowItWorks />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="page py-20 md:py-24">
          <SectionHead
            index="04"
            label="Candidate services"
            title="More than a job board"
            lead="The documents, certificates and presentation that offshore employers expect, handled by people who work in the industry."
          />
          <ServiceCards />
        </div>
      </section>

      <section className="page py-20 md:py-24">
        <SectionHead
          index="05"
          label="Where we recruit"
          title="Offshore locations worldwide"
          lead="Basin by basin, we know the rotations, visas and medicals each region asks for."
          action={
            <Btn to="/locations" variant="outline">
              All locations
            </Btn>
          }
        />
        <LocationStrip />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="page py-20 md:py-24">
          <SectionHead
            index="06"
            label="Trusted by"
            title="Partner operators"
            lead="We work with offshore oil, gas and marine companies to fill vacancies quickly and fairly."
            action={
              <Btn to="/partners" variant="outline">
                Meet our partners
              </Btn>
            }
          />
          <PartnerMarquee />
        </div>
      </section>

      <section className="page py-20 md:py-24">
        <SectionHead
          index="07"
          label="Guides"
          title="Prepare before you apply"
          lead="Straight answers on certificates, rotations, salaries and the scams to avoid."
          action={
            <Btn to="/resources" variant="outline">
              All guides
            </Btn>
          }
        />
        <GuidePreview />
      </section>

      <section className="relative overflow-hidden border-t border-border bg-[#0A1015]">
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/media/11abc412bfbb9eafdad6f4fe2c260056_generated_image.png"
            alt=""
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1015] via-[#0A1015]/85 to-[#0A1015]/35" />
        </div>
        <div className="page relative flex flex-col gap-8 py-16 md:flex-row md:items-end md:justify-between md:py-20">
          <div>
            <div className="label flex items-center gap-3 text-accent">
              <span className="h-1.5 w-1.5 bg-accent" />
              Job alerts
            </div>
            <h2 className="display mt-5 max-w-2xl text-[clamp(2.2rem,5vw,4rem)] text-foreground">
              Ready to work offshore?
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Create a job alert and be first to know when a role matching your trade is listed.
            </p>
          </div>
          <Link
            to="/jobs"
            hash="alert"
            className="group inline-flex items-center gap-3 border border-accent bg-accent px-7 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#041014] transition-colors hover:border-white hover:bg-white"
          >
            Create a job alert
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
