import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy | OffshoreRecruit" },
      { name: "description", content: "How OffshoreRecruit collects, uses and protects your personal data." },
    ],
  }),
  component: () => (
    <LegalPage
      label="Legal"
      title="Privacy policy"
      lead="What we collect, why we need it, and how your CV and documents are handled."
      updated="November 2026"
      sections={[
        {
          h: "What we collect",
          p: [
            "When you apply for a vacancy, order a service or create a job alert, we collect the details you enter: your name, email address, phone number, country, role and any message.",
            "If you attach a CV or certificate, the file is stored in private storage and is not publicly accessible. It is used only to review your application or complete the service you ordered.",
          ],
        },
        {
          h: "Why we use it",
          list: [
            "To review your application and submit it to the employer you applied to.",
            "To prepare the CV, document or course booking you ordered.",
            "To send the job alerts you asked for.",
            "To reply to your messages and keep a record of the work we have done for you.",
          ],
        },
        {
          h: "Who we share it with",
          p: [
            "We share your application with the employer or recruitment partner for the specific vacancy you applied to. We do not sell your details, and we do not add you to unrelated mailing lists.",
            "Where a service is delivered by a training provider or a third-party specialist, we share only the information needed to deliver that service.",
          ],
        },
        {
          h: "Cookies and local storage",
          p: [
            "This site uses your browser's local storage to remember your cart and your chosen currency. It does not use advertising cookies or third-party trackers.",
          ],
        },
        {
          h: "Your rights",
          p: [
            "You can ask to see, correct or delete the personal data we hold about you, and you can ask us to stop sending job alerts at any time. Contact us and we will respond within a reasonable period.",
          ],
        },
      ]}
    />
  ),
});