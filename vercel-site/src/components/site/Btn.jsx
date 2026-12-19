import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border px-6 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary:
    "border-accent bg-accent text-white shadow-sm hover:border-foreground hover:bg-foreground",
  // Used on top of photos (the home hero).
  ghost:
    "border-white/60 bg-white/10 text-white backdrop-blur hover:border-white hover:bg-white hover:text-foreground",
  outline:
    "border-border bg-card text-foreground hover:border-accent hover:text-accent",
  dark: "border-transparent bg-foreground text-background hover:bg-accent hover:text-white",
  quiet:
    "border-transparent bg-secondary text-foreground hover:border-accent hover:text-accent",
};

export function Btn({ to, href, variant = "primary", className, children, ...props }) {
  const classes = cn(base, variants[variant], className);
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
