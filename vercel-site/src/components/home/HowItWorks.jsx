const STEPS = [
  {
    title: "Find a job",
    body: "Search live vacancies by category and location, across six offshore regions.",
  },
  {
    title: "Fill one short form",
    body: "Your details, certificates and CV. One application covers every role you want.",
  },
  {
    title: "We submit for you",
    body: "Our team reviews your file and submits it to the employer on your behalf.",
  },
  {
    title: "Track progress",
    body: "Status updates from received to shortlisted, interview and placed.",
  },
];

export function HowItWorks() {
  return (
    <div className="mt-10 border-t border-border">
      {STEPS.map((step, index) => (
        <div
          key={step.title}
          className="group grid gap-4 border-b border-border py-7 transition-colors hover:bg-card md:grid-cols-[80px_1fr_1.4fr] md:items-baseline md:gap-8 md:px-2"
        >
          <span className="font-mono text-xs tracking-[0.18em] text-accent">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{step.body}</p>
        </div>
      ))}
    </div>
  );
}