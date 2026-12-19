import { PageHead } from "@/components/site/PageHead";

export function LegalPage({ label, title, lead, updated, sections }) {
  return (
    <>
      <PageHead label={label} title={title} lead={lead} />
      <section className="page max-w-3xl py-16 md:py-20">
        <p className="label text-[9px] text-muted-foreground">Last updated {updated}</p>
        <div className="mt-10 space-y-10">
          {sections.map((section, index) => (
            <div key={section.h}>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-semibold text-foreground">{section.h}</h2>
              </div>
              <div className="mt-3 space-y-3 pl-0 md:pl-8">
                {(section.p || []).map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="text-sm leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="space-y-2">
                    {section.list.map((item) => (
                      <li
                        key={item}
                        className="relative pl-4 text-sm leading-relaxed text-muted-foreground before:absolute before:left-0 before:top-[0.65em] before:h-px before:w-2 before:bg-accent"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}