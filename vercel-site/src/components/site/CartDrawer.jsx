import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useShop } from "@/lib/shop";
import { Btn } from "@/components/site/Btn";

export function CartDrawer() {
  const { cart, lines, total, money, currency } = useShop();

  useEffect(() => {
    if (!cart.cartOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") cart.close();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cart.cartOpen]);

  if (!cart.cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={cart.close} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-4 w-4 text-accent" />
            <h2 className="label text-foreground">Your cart ({cart.count})</h2>
          </div>
          <button
            onClick={cart.close}
            className="p-1 text-muted-foreground transition-colors hover:text-accent"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="text-sm text-muted-foreground">Your cart is empty.</p>
              <Btn to="/certification" variant="outline" onClick={cart.close}>
                Browse courses
              </Btn>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {lines.map((line) => (
                <li key={line.key} className="py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="label text-[9px] text-muted-foreground">{line.meta}</p>
                      <p className="mt-1.5 text-sm font-medium leading-snug text-foreground">
                        {line.name}
                      </p>
                      <p className="mt-1 font-mono text-xs text-accent">
                        {money(line.unit, line.currency)}
                      </p>
                    </div>
                    <button
                      onClick={() => cart.remove(line.key)}
                      className="p-1 text-muted-foreground transition-colors hover:text-destructive"
                      aria-label={`Remove ${line.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {line.key.startsWith("course:") && (
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() => cart.setQty(line.key, line.qty - 1)}
                        className="border border-border p-1 text-muted-foreground hover:border-accent hover:text-accent"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs">{line.qty}</span>
                      <button
                        onClick={() => cart.setQty(line.key, line.qty + 1)}
                        className="border border-border p-1 text-muted-foreground hover:border-accent hover:text-accent"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-border px-6 py-6">
            <div className="flex items-baseline justify-between">
              <span className="label text-muted-foreground">Subtotal</span>
              <span className="font-mono text-lg text-foreground">{money(total, currency)}</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Prices are converted for guidance. The final amount is confirmed on your invoice.
            </p>
            <Link
              to="/checkout"
              onClick={cart.close}
              className="mt-5 flex w-full items-center justify-center border border-accent bg-accent px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#041014] transition-colors hover:border-white hover:bg-white"
            >
              Continue to checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}