import { createFileRoute } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { PageHead } from "@/components/site/PageHead";
import { SectionHead } from "@/components/site/SectionHead";
import { Btn } from "@/components/site/Btn";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About OffshoreRecruit | Offshore recruitment" },
      {
        name: "description",
        content:
          "A recruitment agency built for the offshore industry: no candidate fees, fair recruitment and data protection.",
      },
    ],
  }),
  component: AboutPage,
});

const PRINCIPLES = [
  ["No placement fees", "Candidates never pay for a job, an interview, a visa or a flight."],
  ["Fair recruitment", "Roles are open to qualified people regardless of nationality or background."],
  ["Data protection", "CVs, passports and certificates are stored privately and used only for your application."],
  ["Open roles only", "Vacancies that have closed are taken off the site."],
];

function AboutPage() {
  return (
    <>
      <PageHead
        label="About us"
        title="A recruitment agency built for offshore"
        lead="We connect skilled offshore professionals with reputable operators, honestly and efficiently, and we help candidates arrive with the paperwork already in order."
        image="/media/11abc412bfbb9eafdad6f4fe2c260056_generated_image.png"
        imageAlt="Offshore supply vessel in heavy seas"
      />

      <section className="page grid gap-12 py-16 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionHead index="01" label="Mission" title="Why we exist" />
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              Offshore hiring is a paperwork business as much as a people business. A qualified
              driller can lose a mobilisation date over an expired medical or a certificate that is
              not recognised in the destination country.
            </p>
            <p>
              We built OffshoreRecruit to close that gap: one place to find real vacancies, understand
              exactly which documents a role needs, and get the training and presentation that
              employers expect. Our team reviews every application and submits it on the
              candidate's behalf.
            </p>
            <p>
              We never charge applicants for a job. Optional paid services, such as CV writing,
              document preparation and course booking, are clearly priced and always separate from
              applying.
            </p>
          </div>

          <div className="mt-10 border-t border-border">
            {PRINCIPLES.map(([title, body]) => (
              <div key={title} className="grid gap-2 border-b border-border py-5 md:grid-cols-[220px_1fr] md:gap-6">
                <h3 className="text-sm font-semibold text-foreground">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="relative aspect-[4/5] overflow-hidden border border-border">
            <Image
              src="/media/c2217f1bd95daed29b18c4700c94fe66_generated_85f01877.png"
              alt="Offshore worker on a helideck at dawn"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070A0C] via-transparent to-transparent" />
            <p className="label absolute bottom-4 left-4 text-[9px] text-white/70">
              26 locations · 6 regions
            </p>
          </div>
          <div className="grid grid-cols-2 gap-px border border-border bg-border">
            {[
              ["26", "Locations served"],
              ["85", "Courses bookable"],
              ["349", "Document services"],
              ["0", "Fees to candidates"],
            ].map(([value, label]) => (
              <div key={label} className="bg-background p-5">
                <div className="font-display text-3xl text-foreground">{value}</div>
                <div className="label mt-1 text-[9px] text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card/40">
        <div className="page flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="display text-3xl text-foreground">Work with us</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Whether you are looking for a role or looking to hire, start with a conversation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn to="/jobs">Browse jobs</Btn>
            <Btn to="/contact" variant="outline">
              Contact us
            </Btn>
          </div>
        </div>
      </section>
    </>
  );
}
