export function SectionHead({ index, label, title, lead, action, className = "" }) {
  return (
    <div
      className={`flex flex-col gap-6 border-t border-border pt-6 md:flex-row md:items-end md:justify-between ${className}`}
    >
      <div className="max-w-2xl">
        <div className="label flex items-center gap-3">
          <span className="text-accent">{index}</span>
          <span className="h-px w-8 bg-accent/60" />
          <span className="text-muted-foreground">{label}</span>
        </div>
        <h2 className="display mt-5 text-[clamp(2rem,4.4vw,3.5rem)] text-foreground">{title}</h2>
        {lead && (
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{lead}</p>
        )}
      </div>
      {action}
    </div>
  );
}