import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, CreditCard, ExternalLink } from "lucide-react";
import { Btn } from "@/components/site/Btn";
import { Field, Input, FormError, SuccessPanel } from "@/components/site/form";
import { submitPaymentClaim } from "@/lib/payment-fns";
import { formatUsd } from "@/lib/pricing";

// Paybis widget: https://docs.payb.is/docs/web-direct-url-standalone-integration
function paybisUrl({ partnerId, address, amount }) {
  const params = new URLSearchParams({
    partnerId,
    transactionFlow: "buyCrypto",
    currencyCodeFrom: "USD",
    currencyCodeTo: "BTC",
    amountFrom: String(amount),
    cryptoAddress: address,
  });
  return `https://widget.paybis.com/?${params.toString()}`;
}

function StepTitle({ n, children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{n}</span>
      <h3 className="text-base font-semibold text-foreground">{children}</h3>
    </div>
  );
}

export function CardPanel({ reference, email: startEmail, amountUsd, config }) {
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState(startEmail || "");
  const [orderId, setOrderId] = useState(reference || "");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const claim = useServerFn(submitPaymentClaim);

  const address = config?.btcAddress || "";
  const ready = Boolean(config?.cardReady && address);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const box = document.createElement("textarea");
      box.value = address;
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      document.body.removeChild(box);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openPaybis = () => {
    window.open(paybisUrl({ partnerId: config.paybisPartnerId, address, amount: amountUsd }), "_blank", "noopener,noreferrer");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("sending");
    try {
      const result = await claim({ data: { email, order_id: orderId } });
      if (!result?.ok) {
        setError(result?.error || "We could not record that. Please try again.");
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("We could not record that. Please try again.");
      setStatus("idle");
    }
  };

  if (!address) {
    return (
      <p className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-muted-foreground">
        Card payment is not switched on yet. Please pay with crypto, or contact us.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <StepTitle n="1">Pay with your card</StepTitle>
        <Btn type="button" onClick={openPaybis} disabled={!ready} className="w-full">
          <CreditCard className="h-4 w-4" />
          Pay {formatUsd(amountUsd)} with Card
          <ExternalLink className="h-3.5 w-3.5" />
        </Btn>
        {!ready && <p className="text-xs text-muted-foreground">The card checkout link is not set up yet. You can still send Bitcoin to the address below.</p>}
        <div className="rounded-lg border border-border bg-card p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Our BTC address</p>
          <p className="mt-1 break-all font-mono text-xs text-foreground">{address}</p>
          <button
            type="button"
            onClick={copyAddress}
            className="mt-3 inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy BTC Address"}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <StepTitle n="2">Complete the payment</StepTitle>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Note: Complete your card payment on the secure checkout page. Bitcoin will be sent straight to our wallet.
        </p>
      </div>

      <div className="space-y-3">
        <StepTitle n="3">Tell us you have paid</StepTitle>
        {status === "sent" ? (
          <SuccessPanel title="Thank you">
            <p>
              We have your confirmation for order <strong className="font-mono text-foreground">{orderId}</strong>. We check the incoming Bitcoin deposit
              and start your service as soon as it arrives. We will email you at {email}.
            </p>
          </SuccessPanel>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email used for the order">
              <Input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </Field>
            <Field label="Order ID">
              <Input required value={orderId} onChange={(event) => setOrderId(event.target.value)} className="font-mono" />
            </Field>
            <FormError>{error}</FormError>
            <Btn type="submit" variant="dark" disabled={status === "sending"} className="w-full">
              {status === "sending" ? "Sending" : "I Have Paid"}
            </Btn>
          </form>
        )}
      </div>
    </div>
  );
}
