import { cn } from "@/lib/utils";

export const inputClass =
  "w-full border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent disabled:opacity-50";

export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={cn("block", className)}>
      <span className="label mb-2 block text-[9px] text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] leading-relaxed text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Input({ className = "", ...props }) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className = "", ...props }) {
  return <textarea className={cn(inputClass, "min-h-[120px] resize-y", className)} {...props} />;
}

export function Select({ className = "", children, ...props }) {
  return (
    <select className={cn(inputClass, "cursor-pointer appearance-none", className)} {...props}>
      {children}
    </select>
  );
}

export function SuccessPanel({ title, children }) {
  return (
    <div className="border border-accent/40 bg-accent/5 p-6">
      <p className="label text-accent">{title}</p>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
      {children}
    </p>
  );
}