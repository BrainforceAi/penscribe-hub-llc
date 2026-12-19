import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of use | OffshoreRecruit" },
      { name: "description", content: "The terms that apply when you use the OffshoreRecruit website and services." },
    ],
  }),
  component: () => (
    <LegalPage
      label="Legal"
      title="Terms of use"
      lead="The rules that apply to this website, our vacancies and our paid candidate services."
      updated="November 2026"
      sections={[
        {
          h: "Using this site",
          p: [
            "You may browse vacancies, submit applications and order services for your own career. You agree to give accurate information: qualifications, certificates and employment history must be genuine and verifiable.",
            "We may remove a vacancy, decline an application or cancel an order where information is false, a document is altered, or the request would break an employer's or a country's rules.",
          ],
        },
        {
          h: "No guarantee of a job",
          p: [
            "Applying through this site is free and does not create an employment relationship. We submit applications on your behalf, but hiring decisions belong to the employer. No service guarantees a job, an interview, a visa, medical clearance or mobilisation.",
          ],
        },
        {
          h: "Vacancy information",
          p: [
            "Vacancy details come from employers and partners. We review listings before publishing them, but salaries, rotations and closing dates can change. Always confirm the terms with the employer before you accept an offer.",
          ],
        },
        {
          h: "Paid services",
          p: [
            "CV writing, document preparation and course booking are optional paid services, separate from applying for a job. Prices are shown on the relevant page and confirmed on your invoice.",
            "Official government fees, medicals, training tuition and certification fees are charged by the issuing institution and are not included unless an itemised quotation says so.",
          ],
        },
        {
          h: "Liability",
          p: [
            "We take care to keep information accurate and services professional, but we are not liable for decisions made by employers, governments, medical examiners or training providers. Nothing in these terms limits liability that cannot be limited by law.",
          ],
        },
      ]}
    />
  ),
});