import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Search } from "lucide-react";
import { useShop } from "@/lib/shop";
import {
  DOC_CORE,
  DOC_MAP,
  DOC_PACKAGES,
  DOC_ROLES,
  JOB_TITLES,
  PKG_COVERS,
  PKG_FOR_ROLE,
  ROLE_INFO,
  docById,
  docByName,
  matchJob,
  roleItems,
} from "@/lib/catalog";
import { Btn } from "@/components/site/Btn";
import { Price } from "@/components/site/Price";

const ROLE_ORDER = ["driller", "marine", "subsea", "technician", "lifting", "hse", "engineer", "support", "general"];
const roleList = ROLE_ORDER.map((id) => DOC_ROLES.find((role) => role.id === id)).filter(Boolean);

export function DocumentWizard({ initialJob = "", initialRole = "" }) {
  const { cart } = useShop();
  const [step, setStep] = useState(initialRole ? 2 : 1);
  const [roleId, setRoleId] = useState(initialRole || "general");
  const [jobText, setJobText] = useState(initialJob);
  const [how, setHow] = useState(initialRole ? "group" : "none");
  const [have, setHave] = useState([]);
  const [more, setMore] = useState(false);
  const [choices, setChoices] = useState({});
  const [hint, setHint] = useState("");
  const [showSuggest, setShowSuggest] = useState(false);

  const role = DOC_ROLES.find((item) => item.id === roleId);
  const items = useMemo(() => roleItems(roleId), [roleId]);
  const coreNames = DOC_CORE[roleId] || [];
  const core = items.filter((item) => coreNames.includes(item.title));
  const extras = items.filter((item) => !coreNames.includes(item.title));
  const shown = more ? items : core;

  const suggestions = useMemo(() => {
    const term = jobText.trim().toLowerCase();
    if (term.length < 2) return [];
    return JOB_TITLES.filter(([title]) => title.toLowerCase().includes(term))
      .slice(0, 8)
      .map(([title, role]) => ({ title, role }));
  }, [jobText]);

  const startTyped = () => {
    const match = matchJob(jobText);
    if (!match) {
      setHint("Type at least two letters of your job title, or choose a group below.");
      return;
    }
    setRoleId(match.role);
    setHow(match.how);
    setHint("");
    setStep(2);
  };

  const startGroup = (id) => {
    setRoleId(id);
    setHow("group");
    setStep(2);
  };

  const toggleHave = (title) =>
    setHave((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]));

  // Only the documents the customer does NOT already have go into the plan.
  const plan = useMemo(() => {
    return shown
      .filter((item) => !have.includes(item.title))
      .map((item) => {
        const services = (DOC_MAP[item.title] || [])
          .map((name) => docByName(name))
          .filter(Boolean)
          .filter((service, index, list) => list.findIndex((entry) => entry.id === service.id) === index);
        const chosen = choices[item.title] ?? services[0]?.name ?? "";
        return { ...item, services, chosen };
      });
  }, [shown, have, choices]);

  const planDocs = plan.map((row) => (row.chosen ? docByName(row.chosen) : null)).filter(Boolean);
  // One service can cover several missing documents, so count each service once.
  const planTotal = [...new Map(planDocs.map((doc) => [doc.id, doc])).values()].reduce((sum, doc) => sum + doc.usd, 0);

  // Every documentation package is offered, priced for this customer. A package service is removed when every checklist
  // document it answers is one the customer already has, and the price falls in proportion.
  const recommendedName = PKG_FOR_ROLE[roleId] || PKG_FOR_ROLE._default;
  const packages = useMemo(() => {
    const rows = DOC_PACKAGES.map((pack) => {
      const covers = PKG_COVERS[pack.name] || [];
      const droppedIdx = covers
        .map((name, index) => {
          const answers = shown.filter((item) => (DOC_MAP[item.title] || []).includes(name));
          return answers.length > 0 && answers.every((item) => have.includes(item.title)) ? index : -1;
        })
        .filter((index) => index >= 0);
      const mask = droppedIdx.reduce((value, index) => value | (1 << index), 0);
      const quote = mask ? docById(`${pack.id}~${mask.toString(36)}`) : docById(pack.id);
      return { pack, covers, quote, gone: Boolean(mask && !quote), recommended: pack.name === recommendedName };
    });
    return rows.sort((a, b) => Number(b.recommended) - Number(a.recommended));
  }, [shown, have, recommendedName]);

  const addPlan = () => {
    const docs = [...new Map(planDocs.map((doc) => [doc.id, doc])).values()];
    if (!docs.length) {
      toast.error("Choose at least one service to add.");
      return;
    }
    docs.forEach((doc) => cart.addDoc(doc.id));
    cart.open();
    toast.success(`${docs.length} ${docs.length === 1 ? "service" : "services"} added to cart`);
  };

  const addPack = (quote) => {
    if (!quote) return;
    cart.addDoc(quote.id);
    cart.open();
    toast.success("Package added to cart");
  };

  return (
    <div>
      <ol className="grid gap-px border border-border bg-border sm:grid-cols-3">
        {["Your job", "Your documents", "Your plan"].map((label, index) => {
          const number = index + 1;
          const state = number === step ? "now" : number < step ? "done" : "next";
          return (
            <li
              key={label}
              className={`flex items-center gap-3 bg-background px-4 py-3 ${
                state === "now" ? "border-b-2 border-accent" : ""
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center border font-mono text-[10px] ${
                  state === "done"
                    ? "border-accent bg-accent text-[#041014]"
                    : state === "now"
                      ? "border-accent text-accent"
                      : "border-border text-muted-foreground"
                }`}
              >
                {state === "done" ? <Check className="h-3 w-3" /> : number}
              </span>
              <span className={`label text-[9px] ${state === "next" ? "text-muted-foreground" : "text-foreground"}`}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="mt-10">
          <h2 className="display text-[clamp(1.8rem,4vw,2.6rem)] text-foreground">What is your job?</h2>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Type your job title. Any job works, even if it is not on our vacancy list.
          </p>

          <div className="relative mt-6 max-w-xl">
            <label className="flex items-center gap-3 border border-border bg-card px-4 py-3.5 focus-within:border-accent">
              <Search className="h-4 w-4 text-accent" />
              <input
                value={jobText}
                onChange={(event) => {
                  setJobText(event.target.value);
                  setShowSuggest(true);
                  setHint("");
                }}
                onFocus={() => setShowSuggest(true)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    startTyped();
                  }
                }}
                placeholder="e.g. Process Engineer, ROV Pilot, Camp Boss"
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            {showSuggest && suggestions.length > 0 && (
              <ul className="absolute left-0 right-0 top-full z-20 mt-px border border-border bg-card">
                {suggestions.map((item) => (
                  <li key={item.title}>
                    <button
                      onClick={() => {
                        setJobText(item.title);
                        setShowSuggest(false);
                        setRoleId(item.role);
                        setHow("exact");
                        setStep(2);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-secondary"
                    >
                      {item.title}
                      <span className="label text-[8px] text-muted-foreground">
                        {ROLE_INFO[item.role]?.eg?.split(",")[0] || item.role}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {hint && <p className="mt-2 text-xs text-destructive-foreground">{hint}</p>}
          <Btn onClick={startTyped} className="mt-4">
            Continue <ArrowRight className="h-3.5 w-3.5" />
          </Btn>

          <div className="my-10 flex items-center gap-4">
            <span className="h-px flex-1 bg-border" />
            <span className="label text-[9px] text-muted-foreground">or choose the closest group</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {roleList.map((item) => (
              <button
                key={item.id}
                onClick={() => startGroup(item.id)}
                className="group bg-background p-5 text-left transition-colors hover:bg-card"
              >
                <span className="font-mono text-xs text-accent">{ROLE_INFO[item.id]?.icon}</span>
                <h3 className="mt-3 text-sm font-semibold text-foreground transition-colors group-hover:text-accent">
                  {item.id === "general" ? "Other / not sure" : item.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {ROLE_INFO[item.id]?.eg}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-10">
          <button
            onClick={() => setStep(1)}
            className="label inline-flex items-center gap-2 text-[9px] text-muted-foreground transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" />
            Change job
          </button>
          <div className="mt-4 border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            Documents for{" "}
            <strong className="text-foreground">
              {jobText || (roleId === "general" ? "general offshore roles" : role?.name)}
            </strong>
            {jobText && how !== "group" && roleId !== "general" && <> · matched to {role?.name}</>}
          </div>
          {how === "none" && (
            <p className="mt-3 border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              We do not have a specific list for “{jobText}” yet, so these are the documents almost
              every offshore job needs. Your plan still works.
            </p>
          )}

          <h2 className="display mt-8 text-[clamp(1.8rem,4vw,2.6rem)] text-foreground">
            Which of these do you already have?
          </h2>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Tap each one you have. You only pay for the ones you do not tap.
          </p>

          <div className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2">
            {shown.map((item) => {
              const ticked = have.includes(item.title);
              const must = item.priority === "E" || item.priority === "R";
              return (
                <button
                  key={item.title}
                  onClick={() => toggleHave(item.title)}
                  className={`flex items-start gap-3 p-4 text-left transition-colors ${
                    ticked ? "bg-accent/5" : "bg-background hover:bg-card"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                      ticked ? "border-accent bg-accent text-[#041014]" : "border-border"
                    }`}
                  >
                    {ticked && <Check className="h-3 w-3" />}
                  </span>
                  <span>
                    <span className={`block text-sm ${ticked ? "text-foreground" : "text-muted-foreground"}`}>
                      {item.title}
                    </span>
                    <span className={`label mt-1 block text-[8px] ${must ? "text-accent" : "text-muted-foreground/60"}`}>
                      {must ? "Must have" : "Nice to have"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {!more && extras.length > 0 && (
            <button
              onClick={() => setMore(true)}
              className="mt-4 border border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-accent hover:text-accent"
            >
              Show {extras.length} more optional documents
            </button>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="label text-[9px] text-muted-foreground">
              {have.filter((title) => shown.some((item) => item.title === title)).length} of {shown.length} ticked
            </p>
            <Btn onClick={() => setStep(3)}>
              See my plan <ArrowRight className="h-3.5 w-3.5" />
            </Btn>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="mt-10">
          <button
            onClick={() => setStep(2)}
            className="label inline-flex items-center gap-2 text-[9px] text-muted-foreground transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to documents
          </button>

          <h2 className="display mt-4 text-[clamp(1.8rem,4vw,2.6rem)] text-foreground">Your plan</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            {plan.length === 0
              ? "You already hold every document on this list. Keep an eye on expiry dates."
              : `${plan.length} ${plan.length === 1 ? "document is" : "documents are"} still missing. You only pay for these. We recommend one service for each, and you can swap in another option.`}
          </p>

          {plan.length > 0 && (
            <div className="mt-8 border border-border">
              {plan.map((row) => (
                <div key={row.title} className="grid gap-3 border-b border-border p-4 last:border-0 md:grid-cols-[1.1fr_1fr] md:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-foreground">{row.title}</span>
                      {(row.priority === "E" || row.priority === "R") && (
                        <span className="label text-[8px] text-accent">Must have</span>
                      )}
                    </div>
                    <p className="label mt-1 text-[8px] text-muted-foreground">{row.category}</p>
                  </div>
                  {row.services.length > 0 ? (
                    <select
                      value={row.chosen}
                      onChange={(event) =>
                        setChoices((prev) => ({ ...prev, [row.title]: event.target.value }))
                      }
                      className="w-full cursor-pointer border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
                    >
                      {row.services.map((service) => (
                        <option key={service.id} value={service.name}>
                          {service.name} · ${service.usd}
                        </option>
                      ))}
                      <option value="">I will arrange this myself</option>
                    </select>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      You arrange this one directly. Ask us if you need help.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {plan.length > 0 && (
            <div className="mt-4 flex items-baseline justify-between rounded-xl border border-border bg-card px-4 py-4">
              <span className="text-sm font-semibold text-foreground">Total for the documents you are missing</span>
              <span className="text-xl font-bold text-foreground">
                <Price usd={planTotal} />
              </span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Btn onClick={addPlan} disabled={plan.length === 0}>
              Add my plan to cart
            </Btn>
            <Btn to="/all-services" variant="outline">
              Browse all services
            </Btn>
          </div>

          <div className="mt-12">
            <h3 className="text-xl font-semibold text-foreground">Or choose a documentation package</h3>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Pick any package you like. Each one is priced for you: services for documents you already have are taken out and
              the price drops with them.{planTotal > 0 && (<> Your missing documents one by one cost <strong className="text-foreground"><Price usd={planTotal} /></strong>.</>)}
            </p>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {packages.map(({ pack, covers, quote, gone, recommended }) => {
                const kept = quote?.kept || covers;
                return (
                  <div key={pack.id} className={`flex flex-col rounded-xl border bg-card p-6 shadow-sm ${recommended ? "border-accent" : "border-border"}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        {recommended && <p className="label text-[9px] text-accent">Recommended for your job</p>}
                        <h4 className="mt-1 text-base font-semibold leading-snug text-foreground">{pack.name}</h4>
                      </div>
                      {!gone && quote && (
                        <div className="shrink-0 text-right">
                          {quote.droppedNames && (
                            <p className="text-xs text-muted-foreground line-through">
                              <Price usd={pack.usd} />
                            </p>
                          )}
                          <p className="text-2xl font-bold text-foreground">
                            <Price usd={quote.usd} />
                          </p>
                        </div>
                      )}
                    </div>

                    {gone || !quote ? (
                      <p className="mt-4 rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">
                        You already hold everything this package covers, so there is nothing to buy.
                      </p>
                    ) : (
                      <>
                        <ul className="mt-4 grid gap-2">
                          {kept.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <Check className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                              {item}
                            </li>
                          ))}
                        </ul>
                        {quote.droppedNames && (
                          <p className="mt-3 text-xs text-muted-foreground">
                            Not included, because you have it: {quote.droppedNames.join(", ")}.
                          </p>
                        )}
                        <div className="mt-5">
                          <Btn type="button" variant={recommended ? "primary" : "outline"} onClick={() => addPack(quote)} className="w-full">
                            Add this package
                          </Btn>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Prices are for our preparation and coordination work. Official government fees, medicals,
            training and certification fees are extra and are always quoted separately.
          </p>
        </div>
      )}
    </div>
  );
}
