import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Coins, CreditCard, Landmark, Minus, Plus, Trash2 } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { Field, Input, Select, Textarea, FormError, SuccessPanel } from "@/components/site/form";
import { Btn } from "@/components/site/Btn";
import { PriceNote } from "@/components/site/Price";
import { CardPanel } from "@/components/checkout/CardPanel";
import { CryptoGuide } from "@/components/checkout/CryptoGuide";
import { useShop } from "@/lib/shop";
import { COUNTRIES } from "@/lib/catalog";
import { dialCode } from "@/lib/dial-codes";
import { MIN_ORDER_USD, formatUsd, orderTotalUsd } from "@/lib/pricing";
import { createOrder, getPaymentConfig } from "@/lib/payment-fns";
import { requestOtherPayment } from "@/lib/payment-other-fns";

// The card-to-Bitcoin option is switched off for now. Set this to true to bring it back; nothing else needs to change.
const CARD_PAYMENTS_ENABLED = false;

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | OffshoreRecruit" },
      {
        name: "description",
        content: "Review your courses and document services and pay with crypto, or ask for another way to pay. Minimum order $50 USD.",
      },
    ],
  }),
  component: CheckoutPage,
});

const dialFor = (countryName) => dialCode(COUNTRIES.find((country) => country.name === countryName)?.code);

const METHODS = [
  ["crypto", "Pay with Crypto", Coins],
  ...(CARD_PAYMENTS_ENABLED ? [["card", "Debit / Credit Card", CreditCard]] : []),
  ["other", "Another way to pay", Landmark],
];

function CheckoutPage() {
  const { cart, lines, total, money, currency } = useShop();
  const saveOrder = useServerFn(createOrder);
  const loadConfig = useServerFn(getPaymentConfig);
  const askOther = useServerFn(requestOtherPayment);

  const [form, setForm] = useState({ customer_name: "", email: "", phone: "", country: "", target_role: "", notes: "" });
  const [order, setOrder] = useState(null); // { reference, totalUsd } once the order is saved
  const [method, setMethod] = useState("crypto");
  const [config, setConfig] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [otherNote, setOtherNote] = useState("");
  const [otherSent, setOtherSent] = useState(false);

  useEffect(() => {
    loadConfig().then(setConfig).catch(() => setConfig({ crypto: false, cardReady: false, btcAddress: "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = cart.items.map((item) => ({ kind: item.kind, slug: item.slug, id: item.id, qty: item.qty || 1 }));
  const totalUsd = orderTotalUsd(items);
  const belowMinimum = totalUsd < MIN_ORDER_USD;
  const shortBy = Math.round((MIN_ORDER_USD - totalUsd) * 100) / 100;

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const chooseCountry = (event) => {
    const country = event.target.value;
    setForm((prev) => {
      const before = dialFor(prev.country);
      const after = dialFor(country);
      const untouched = !prev.phone.trim() || (before && prev.phone.trim() === `+${before}`);
      return { ...prev, country, phone: untouched ? (after ? `+${after} ` : "") : prev.phone };
    });
  };

  const continueToPayment = async (event) => {
    event.preventDefault();
    setError("");
    if (belowMinimum) {
      setError(`The minimum order is ${formatUsd(MIN_ORDER_USD)} USD. Add ${formatUsd(shortBy)} more to continue.`);
      return;
    }
    setBusy("order");
    try {
      const result = await saveOrder({ data: { ...form, items } });
      if (!result?.ok) {
        setError(result?.error || "We could not save your order. Please try again.");
        return;
      }
      setOrder({ reference: result.reference, totalUsd: result.totalUsd });
      setOtherSent(false);
    } catch {
      setError("We could not save your order. Please check every field and try again.");
    } finally {
      setBusy("");
    }
  };

  const payWithCrypto = async () => {
    setError("");
    setBusy("crypto");
    try {
      const response = await fetch("/api/create-crypto-payment", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          amount: order.totalUsd,
          serviceName: lines.map((line) => line.name).join(", ").slice(0, 200),
          customerEmail: form.email,
          orderId: order.reference,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.invoice_url) throw new Error(data.error || "We could not start the crypto payment.");
      window.location.href = data.invoice_url;
    } catch (failure) {
      setError(failure.message || "We could not start the crypto payment.");
      setBusy("");
    }
  };

  const sendOtherRequest = async (event) => {
    event.preventDefault();
    setError("");
    setBusy("other");
    try {
      const result = await askOther({ data: { order_id: order.reference, email: form.email, note: otherNote } });
      if (!result?.ok) {
        setError(result?.error || "We could not send your request. Please try again.");
        return;
      }
      setOtherSent(true);
    } catch {
      setError("We could not send your request. Please try again.");
    } finally {
      setBusy("");
    }
  };

  if (lines.length === 0) {
    return (
      <section className="page max-w-2xl py-24 text-center md:py-32">
        <h1 className="display text-4xl text-foreground">Your cart is empty</h1>
        <p className="mt-4 text-sm text-muted-foreground">Add a course, a document service or a CV package to get started.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Btn to="/certification">Browse courses</Btn>
          <Btn to="/document-services" variant="outline">
            Check my documents
          </Btn>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHead
        label="Checkout"
        title="Review and pay"
        lead="Pay with crypto, or ask for another way to pay. Prices are in US dollars, and the minimum order is $50 USD."
      />

      <section className="page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border border-border">
            {lines.map((line) => (
              <div key={line.key} className="flex items-start justify-between gap-4 border-b border-border p-4 last:border-0">
                <div>
                  <p className="text-xs text-muted-foreground">{line.meta}</p>
                  <p className="mt-1 text-sm font-medium leading-snug text-foreground">{line.name}</p>
                  <p className="mt-1 text-xs font-semibold text-accent">{money(line.unit, line.currency)}</p>
                </div>
                {!order && (
                  <div className="flex items-center gap-3">
                    {line.key.startsWith("course:") && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => cart.setQty(line.key, line.qty - 1)} className="rounded border border-border p-1 text-muted-foreground hover:border-accent hover:text-accent" aria-label="Decrease quantity">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-semibold">{line.qty}</span>
                        <button onClick={() => cart.setQty(line.key, line.qty + 1)} className="rounded border border-border p-1 text-muted-foreground hover:border-accent hover:text-accent" aria-label="Increase quantity">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    <button onClick={() => cart.remove(line.key)} className="p-1 text-muted-foreground transition-colors hover:text-destructive" aria-label={`Remove ${line.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-border bg-card px-4 py-4">
            {currency !== "USD" && (
              <div className="flex items-baseline justify-between text-sm text-muted-foreground">
                <span>Shown in your currency</span>
                <span>{money(total, currency)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-foreground">Total to pay (USD)</span>
              <span className="text-xl font-bold text-foreground">{formatUsd(totalUsd)}</span>
            </div>
          </div>
          {belowMinimum && (
            <p className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              The minimum order is {formatUsd(MIN_ORDER_USD)} USD. Add {formatUsd(shortBy)} more to continue.
            </p>
          )}
          <PriceNote className="mt-4" />
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Payment is for the services in your order only. We never charge for a job.{" "}
            <Link to="/refunds" className="text-accent underline underline-offset-4">Refund policy</Link> ·{" "}
            <Link to="/contact" className="text-accent underline underline-offset-4">Ask our team</Link>
          </p>

          <div className="mt-10">
            <h2 className="text-lg font-semibold text-foreground">New to crypto? How to pay, step by step</h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">A short guide for people who have never paid with crypto.</p>
            <CryptoGuide />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm md:p-8 lg:self-start">
          {!order ? (
            <>
              <h2 className="text-xl font-semibold text-foreground">Your details</h2>
              <form onSubmit={continueToPayment} className="mt-6 space-y-4">
                <Field label="Full name *">
                  <Input required value={form.customer_name} onChange={update("customer_name")} autoComplete="name" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Country *">
                    <Select required value={form.country} onChange={chooseCountry}>
                      <option value="">Select country</option>
                      {COUNTRIES.map((country) => (
                        <option key={country.code} value={country.name}>
                          {country.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Phone / WhatsApp *">
                    <Input type="tel" required value={form.phone} onChange={update("phone")} placeholder={dialFor(form.country) ? `+${dialFor(form.country)} ...` : "Include your country code"} />
                  </Field>
                </div>
                <Field label="Email *">
                  <Input type="email" required value={form.email} onChange={update("email")} autoComplete="email" />
                </Field>
                <Field label="Target role">
                  <Input value={form.target_role} onChange={update("target_role")} placeholder="e.g. Driller" />
                </Field>
                <Field label="Notes" hint="Dates, locations, or anything we should know.">
                  <Textarea value={form.notes} onChange={update("notes")} rows={3} />
                </Field>
                <FormError>{error}</FormError>
                <Btn type="submit" disabled={busy === "order" || belowMinimum} className="w-full">
                  {busy === "order" ? "Saving order" : "Continue to payment"}
                </Btn>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Choose how to pay</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Order ID <strong className="font-mono text-foreground">{order.reference}</strong> · {formatUsd(order.totalUsd)}
                  </p>
                </div>
                <button onClick={() => { setOrder(null); setError(""); }} className="text-xs font-semibold text-accent underline underline-offset-4">
                  Edit details
                </button>
              </div>

              <div className={`mt-6 grid gap-3 ${METHODS.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {METHODS.map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setMethod(id); setError(""); }}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-colors ${method === id ? "border-accent bg-accent/10 text-accent" : "border-border text-foreground hover:border-accent"}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {method === "crypto" && (
                  <div className="space-y-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      You will be taken to a secure NOWPayments page where you choose a coin and send the payment. You are not limited to Bitcoin: the page lists other popular coins too, such as USDT, ETH and LTC. We are told automatically when your payment is confirmed.
                    </p>
                    <div className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                      <p className="font-semibold text-foreground">Paying from your phone?</p>
                      <p className="mt-1">
                        You do not need to scan the QR code. On the payment page, copy the wallet address and the exact amount shown, then paste them into your wallet or exchange app and send the payment. Send the full amount shown, in the coin you picked.
                      </p>
                    </div>
                    {config && !config.crypto ? (
                      <p className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-muted-foreground">Crypto payment is not switched on yet. Please ask for another way to pay.</p>
                    ) : (
                      <Btn type="button" onClick={payWithCrypto} disabled={busy === "crypto" || !config} className="w-full">
                        {busy === "crypto" ? "Opening payment page" : `Pay ${formatUsd(order.totalUsd)} with Crypto`}
                      </Btn>
                    )}
                    <FormError>{error}</FormError>
                  </div>
                )}

                {CARD_PAYMENTS_ENABLED && method === "card" && (
                  <CardPanel reference={order.reference} email={form.email} amountUsd={order.totalUsd} config={config} />
                )}

                {method === "other" && (
                  <div className="space-y-4">
                    {otherSent ? (
                      <SuccessPanel title="Request received">
                        <p>
                          Thank you. We will email you at {form.email} with the payment options available for your country, quoting order{" "}
                          <strong className="font-mono text-foreground">{order.reference}</strong>. Nothing has been charged.
                        </p>
                      </SuccessPanel>
                    ) : (
                      <form onSubmit={sendOtherRequest} className="space-y-4">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          Do not have crypto, or prefer not to use it? Tell us how you would like to pay, for example a bank transfer or mobile money, and where you are. We will email you the options we can offer. Nothing is charged until you agree.
                        </p>
                        <Field label="How would you like to pay? (optional)">
                          <Textarea value={otherNote} onChange={(event) => setOtherNote(event.target.value)} rows={3} maxLength={500} placeholder="Tell us how you would like to pay" />
                        </Field>
                        <FormError>{error}</FormError>
                        <Btn type="submit" variant="dark" disabled={busy === "other"} className="w-full">
                          {busy === "other" ? "Sending" : "Send me the payment options"}
                        </Btn>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
