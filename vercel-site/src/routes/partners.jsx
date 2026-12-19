import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { SectionHead } from "@/components/site/SectionHead";
import { Btn } from "@/components/site/Btn";
import { PartnerMarquee } from "@/components/home/PartnerMarquee";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "Partner operators | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Offshore oil, gas and marine companies we recruit for, and why operators choose our pre-screened candidates.",
      },
    ],
  }),
  component: PartnersPage,
});

const REASONS = [
  {
    icon: CheckCircle2,
    title: "Pre-screened candidates",
    body: "Certificates, medicals and experience are checked before a profile reaches your desk.",
  },
  {
    icon: Zap,
    title: "Faster mobilisation",
    body: "A ready talent pool across 26 locations, with the paperwork already in hand.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance first",
    body: "Fair-recruitment practice, sanctions screening and data protection at every step.",
  },
];

function PartnersPage() {
  return (
    <>
      <PageHead
        label="Our partners"
        title="Operator partnerships"
        lead="We work with offshore oil, gas and marine companies to fill vacancies quickly and fairly, and we never charge candidates for a placement."
        image="/media/94f46ad96cdab8c0ed9adda94e598ef2_generated_image.png"
        imageAlt="Offshore drilling platform at golden hour"
      />

      <section className="page py-16 md:py-20">
        <SectionHead index="01" label="Operators" title="The operators we recruit for" />
        <PartnerMarquee />
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          We place candidates with operators and drilling contractors across the North Sea, West
          Africa, the Middle East, Asia Pacific, the Gulf of Mexico and South America.
        </p>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="page py-16 md:py-20">
          <SectionHead
            index="02"
            label="Why us"
            title="Why partners choose us"
            lead="A shortlist that is already checked, and a team that understands mobilisation deadlines."
          />
          <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
            {REASONS.map((reason) => (
              <div key={reason.title} className="bg-background p-7">
                <reason.icon className="h-6 w-6 text-accent" strokeWidth={1.4} />
                <h3 className="mt-5 text-lg font-semibold text-foreground">{reason.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{reason.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center md:py-20">
        <div>
          <h2 className="display text-3xl text-foreground md:text-4xl">Become a partner</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Tell us the roles you struggle to fill and the rotation. We will come back with
            pre-screened profiles and a mobilisation timeline.
          </p>
        </div>
        <Btn to="/contact">Talk to our team</Btn>
      </section>
    </>
  );
}