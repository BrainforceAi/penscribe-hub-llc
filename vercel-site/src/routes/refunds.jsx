import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/refunds")({
  head: () => ({
    meta: [
      { title: "Refund policy | OffshoreRecruit" },
      { name: "description", content: "When and how refunds apply to CV, document and course orders." },
    ],
  }),
  component: () => (
    <LegalPage
      label="Legal"
      title="Refund policy"
      lead="Clear rules for cancelling a CV, document or course order."
      updated="November 2026"
      sections={[
        {
          h: "Before work starts",
          p: [
            "You can cancel an order for a full refund any time before we begin work on it. Contact us in writing and we will confirm the cancellation by email.",
          ],
        },
        {
          h: "After a draft is delivered",
          p: [
            "Once a CV, cover letter or document set has been delivered, the work has been performed. Refunds after delivery are considered case by case, for example where the delivered work does not match the agreed brief and we cannot correct it within your revision rounds.",
          ],
        },
        {
          h: "Courses and third-party fees",
          p: [
            "Course tuition, examination fees, medicals and official government charges are set by the provider or authority. Their cancellation and refund rules apply, and we will tell you what they are before you pay.",
          ],
        },
        {
          h: "How to request a refund",
          p: [
            "Send us your order reference, the service ordered and the reason for the request. We reply within five working days with a decision and, where a refund is approved, the amount and the method.",
            "Approved refunds are returned to the original payment method. Bank and payment-provider processing times apply.",
          ],
        },
      ]}
    />
  ),
});