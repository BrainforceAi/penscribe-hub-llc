import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/site/Logo";

const COLUMNS = [
  {
    title: "Candidates",
    links: [
      { to: "/jobs", label: "Browse jobs" },
      { to: "/cv-services", label: "CV services" },
      { to: "/document-services", label: "Get documents ready" },
      { to: "/all-services", label: "All document services" },
      { to: "/certification", label: "Courses" },
      { to: "/resources", label: "Career guides" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About us" },
      { to: "/partners", label: "Our partners" },
      { to: "/locations", label: "Locations" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/scam-warning", label: "Scam warning" },
      { to: "/privacy", label: "Privacy policy" },
      { to: "/terms", label: "Terms of use" },
      { to: "/refunds", label: "Refund policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
        <div>
          <Link to="/" aria-label="OffshoreRecruit home">
            <Logo size="lg" />
          </Link>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Recruiting offshore talent for oil, gas and marine operators across six regions, and
            helping candidates arrive prepared.
          </p>
          <div className="mt-6 flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-accent" />
            <span className="label text-[10px] text-muted-foreground">26 locations · 6 regions</span>
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h3 className="label text-[10px] text-accent">{column.title}</h3>
            <ul className="mt-5 space-y-3">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="page flex flex-col gap-3 py-6 text-[11px] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p className="font-mono uppercase tracking-[0.14em]">© OffshoreRecruit. All rights reserved.</p>
          <p className="max-w-xl text-[11px] leading-relaxed">
            OffshoreRecruit never asks applicants for payment to be considered for a job. Paid CV,
            document and training services are listed on this site only.
          </p>
        </div>
      </div>
    </footer>
  );
}