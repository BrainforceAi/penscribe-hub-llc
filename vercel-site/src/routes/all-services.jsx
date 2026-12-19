import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHead } from "@/components/site/PageHead";
import { SectionHead } from "@/components/site/SectionHead";
import { Price, PriceNote } from "@/components/site/Price";
import { CurrencyPicker } from "@/components/site/CurrencyPicker";
import { Btn } from "@/components/site/Btn";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useShop } from "@/lib/shop";
import { DOC_CATALOG, DOC_COUNT, DOC_PACKAGES, DOC_TERMS } from "@/lib/catalog";

export const Route = createFileRoute("/all-services")({
  head: () => ({
    meta: [
      { title: "All document services and prices | OffshoreRecruit" },
      {
        name: "description",
        content:
          "The full OffshoreRecruit document price list: 18 categories, 349 services and four documentation packages, priced in your currency.",
      },
    ],
  }),
  component: AllServicesPage,
});

function AllServicesPage() {
  const { cart } = useShop();
  const [selected, setSelected] = useState([]);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const add = (ids) => {
    if (!ids.length) return;
    ids.forEach((id) => cart.addDoc(id));
    cart.open();
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    toast.success(`${ids.length} ${ids.length === 1 ? "service" : "services"} added to cart`);
  };

  const addPackage = (id) => {
    cart.addDoc(id);
    cart.open();
    toast.success("Package added to cart");
  };

  return (
    <>
      <PageHead
        label="Document services"
        title="The full price list"
        lead="Every service we offer, with a fixed price. Tick what you need and add it to your cart, or start with the guided plan if you are not sure what you are missing."
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div>
            <div className="font-display text-3xl text-foreground">{DOC_CATALOG.length}</div>
            <div className="label mt-1 text-[9px] text-muted-foreground">Categories</div>
          </div>
          <div>
            <div className="font-display text-3xl text-foreground">{DOC_COUNT}</div>
            <div className="label mt-1 text-[9px] text-muted-foreground">Services</div>
          </div>
          <div className="flex items-center gap-3 border border-border px-4 py-3">
            <CurrencyPicker />
          </div>
          <Btn to="/document-services" variant="outline">
            Start the guided plan
          </Btn>
        </div>
      </PageHead>

      <section className="page py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label text-[9px] text-muted-foreground">
            {selected.length} selected
          </p>
          {selected.length > 0 && (
            <button
              onClick={() => add(selected)}
              className="label border border-accent bg-accent px-4 py-2.5 text-[9px] text-[#041014] transition-colors hover:bg-white"
            >
              Add {selected.length} selected to cart
            </button>
          )}
        </div>

        <Accordion type="multiple" className="mt-6 border-t border-border">
          {DOC_CATALOG.map((category) => {
            const chosen = category.items.filter((item) => selected.includes(item.id));
            return (
              <AccordionItem key={category.id} value={category.id} className="border-b border-border">
                <AccordionTrigger className="hover:no-underline">
                  <span className="flex flex-1 items-center justify-between gap-4 pr-4 text-left">
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-accent">
                        {String(category.n).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium text-foreground">{category.name}</span>
                    </span>
                    <span className="label shrink-0 text-[8px] text-muted-foreground">
                      {chosen.length} of {category.items.length} selected
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  {category.note && (
                    <p className="mb-3 text-xs text-muted-foreground">{category.note}</p>
                  )}
                  <div className="divide-y divide-border border-y border-border">
                    {category.items.map((item) => {
                      const active = selected.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggle(item.id)}
                          className={`flex w-full items-center justify-between gap-4 px-2 py-3 text-left transition-colors ${
                            active ? "bg-accent/5" : "hover:bg-card"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                                active ? "border-accent bg-accent text-[#041014]" : "border-border"
                              }`}
                            >
                              {active ? <Check className="h-3 w-3" /> : <Plus className="h-2.5 w-2.5 text-muted-foreground" />}
                            </span>
                            <span className={`text-xs ${active ? "text-foreground" : "text-muted-foreground"}`}>
                              {item.name}
                            </span>
                          </span>
                          <Price usd={item.usd} className="shrink-0 font-mono text-xs text-foreground" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="label text-[8px] text-muted-foreground">
                      {chosen.length} of {category.items.length} selected
                    </span>
                    <button
                      onClick={() => add(chosen.map((item) => item.id))}
                      disabled={chosen.length === 0}
                      className="label border border-accent px-3 py-2 text-[9px] text-accent transition-colors hover:bg-accent hover:text-[#041014] disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground"
                    >
                      Add {chosen.length} selected to cart
                    </button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        <PriceNote className="mt-6 max-w-2xl" />
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="page py-16 md:py-20">
          <SectionHead
            index="02"
            label="Packages"
            title="Documentation packages"
            lead="Bundled preparation for the documents most offshore roles ask for."
          />
          <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-2 xl:grid-cols-4">
            {DOC_PACKAGES.map((pack) => (
              <div key={pack.id} className="flex flex-col justify-between gap-6 bg-background p-6">
                <div>
                  <h3 className="text-base font-semibold leading-snug text-foreground">{pack.name}</h3>
                  <p className="mt-3 font-display text-3xl text-foreground">
                    <Price usd={pack.usd} />
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-border pt-4">
                    {pack.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => addPackage(pack.id)}
                  className="w-full border border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  Add package
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page py-16 md:py-20">
        <SectionHead index="03" label="Terms" title="How our document services work" />
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {DOC_TERMS.map((term) => (
            <li key={term} className="flex items-start gap-3 text-xs leading-relaxed text-muted-foreground">
              <span className="mt-2 h-1 w-1 shrink-0 bg-accent" />
              {term}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}