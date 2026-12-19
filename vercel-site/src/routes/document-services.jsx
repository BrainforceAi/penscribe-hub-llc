import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/site/PageHead";
import { DocumentWizard } from "@/components/documents/DocumentWizard";
import { DOC_COUNT } from "@/lib/catalog";

export const Route = createFileRoute("/document-services")({
  validateSearch: (search) => ({
    job: typeof search.job === "string" ? search.job : undefined,
    role: typeof search.role === "string" ? search.role : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Document services | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Pick your offshore job, tick the documents you already have, and get a plan with the services that close each gap.",
      },
    ],
  }),
  component: DocumentServicesPage,
});

function DocumentServicesPage() {
  const search = Route.useSearch();
  return (
    <>
      <PageHead
        label="Document services"
        title="Get your documents ready"
        lead={`Three steps: your job, the documents you already hold, and a plan that closes the gaps. ${DOC_COUNT} services, fixed prices, no guesswork.`}
        image="/media/adad4436a4b13cbed535c3ce948c147e_generated_image.png"
        imageAlt="Subsea ROV control room on an offshore vessel"
      />
      <section className="page max-w-5xl py-12 md:py-16">
        <DocumentWizard initialJob={search.job || ""} initialRole={search.role || ""} />
      </section>
    </>
  );
}