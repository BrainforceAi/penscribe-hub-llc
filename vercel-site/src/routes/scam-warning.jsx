import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/site/PageHead";
import { Btn } from "@/components/site/Btn";

export const Route = createFileRoute("/scam-warning")({
  head: () => ({
    meta: [
      { title: "Scam warning | OffshoreRecruit" },
      {
        name: "description",
        content:
          "How to spot a fake offshore job offer and protect yourself from recruitment fraud.",
      },
    ],
  }),
  component: ScamPage,
});

const WARNINGS = [
  ["We never charge for a job", "Not for a job, an interview, a visa or a flight. Ever."],
  ["Check the sender", "Be cautious of offers from free email accounts or unknown WhatsApp numbers."],
  ["Question instant offers", "Unrealistic salaries and offers with no interview are warning signs."],
  ["Never pay a person", "No legitimate employer asks a candidate to pay 'medical', 'processing' or 'ticket' fees to an individual."],
  ["Protect your bank details", "Never send card numbers, passwords or bank details when you apply. Payroll details are collected only after an offer, by the employer's own HR or payroll team."],
  ["Use this site only", "Our optional paid services (CV writing, documents, courses) are listed here and nowhere else."],
];

function ScamPage() {
  return (
    <>
      <PageHead
        label="Trust and safety"
        title="Scam warning"
        lead="Fake offshore recruiters are common. These are the rules that protect you, and what to do if something feels wrong."
      />

      <section className="page max-w-3xl py-16 md:py-20">
        <div className="border-t border-border">
          {WARNINGS.map(([title, body], index) => (
            <div key={title} className="grid gap-2 border-b border-border py-6 md:grid-cols-[60px_1fr] md:gap-6">
              <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 border border-accent/40 bg-accent/5 p-6">
          <h2 className="label text-[10px] text-accent">Seen something suspicious?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            If someone is using our name to ask you for money, send us the message, the number and
            any screenshots. We report impersonation to the platforms involved.
          </p>
          <Btn to="/contact" className="mt-5">
            Report a scam
          </Btn>
        </div>
      </section>
    </>
  );
}