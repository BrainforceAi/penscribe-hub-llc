import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { Btn } from "@/components/site/Btn";
import { CurrencyPicker } from "@/components/site/CurrencyPicker";
import { useShop } from "@/lib/shop";

const NAV = [
  { to: "/jobs", label: "Jobs" },
  { to: "/document-services", label: "Documents" },
  { to: "/cv-services", label: "CV services" },
  { to: "/certification", label: "Courses" },
  { to: "/locations", label: "Locations" },
  { to: "/resources", label: "Guides" },
  { to: "/about", label: "About" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { cart } = useShop();
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="border-b border-border bg-background">
        <div className="page flex items-center justify-between gap-4 py-2">
          <p className="label flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="h-1.5 w-1.5 bg-accent" />
            We never charge applicants a fee for a job
          </p>
          <Link
            to="/scam-warning"
            className="label hidden text-[10px] text-muted-foreground transition-colors hover:text-accent sm:inline"
          >
            Read our scam warning
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="page flex h-[74px] items-center justify-between gap-6">
          <Link to="/" aria-label="OffshoreRecruit home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex">
            {NAV.map((item) => {
              const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`label px-3 py-2 text-[10px] transition-colors ${
                    active ? "text-accent" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <CurrencyPicker className="hidden lg:flex" />
            <button
              onClick={cart.open}
              className="group relative flex items-center gap-2 border border-border px-3 py-2 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
              aria-label={`Cart, ${cart.count} items`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="font-mono text-[11px] tracking-[0.12em]">{cart.count}</span>
            </button>
            <Btn to="/jobs" className="hidden px-5 py-3 md:inline-flex">
              Browse jobs
            </Btn>
            <button
              onClick={() => setOpen(true)}
              className="border border-border p-2 text-foreground transition-colors hover:border-accent hover:text-accent xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background">
          <div className="page flex h-[74px] shrink-0 items-center justify-between border-b border-border">
            <Logo />
            <button
              onClick={() => setOpen(false)}
              className="border border-border p-2 text-foreground transition-colors hover:border-accent hover:text-accent"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="page flex flex-1 flex-col justify-center gap-1 overflow-y-auto py-8">
            {NAV.map((item, index) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-baseline justify-between border-b border-border py-3"
              >
                <span className="flex items-baseline gap-4">
                  <span className="label text-[10px] text-accent">0{index + 1}</span>
                  <span className="display text-[clamp(1.8rem,8vw,2.6rem)] text-foreground transition-colors group-hover:text-accent">
                    {item.label}
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-accent" />
              </Link>
            ))}
            <div className="mt-8 flex flex-col gap-4">
              <CurrencyPicker />
              <Btn to="/contact" variant="outline" className="w-full">
                Contact us
              </Btn>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}