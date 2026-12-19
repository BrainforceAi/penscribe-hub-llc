import { createFileRoute } from "@tanstack/react-router";
import { MIN_ORDER_USD } from "@/lib/pricing";
import { nowpaymentsMode } from "@/lib/nowpayments.server";

/**
 * POST { amount, serviceName, customerEmail, orderId } -> { invoice_url }
 * Creates a NOWPayments invoice. The amount sent in the request must be at least the minimum AND match the order
 * saved on the server, and the invoice is always made for the server's amount, so the price cannot be lowered from
 * the browser. Uses NOWPayments' test service when test mode is on (see nowpayments.server.js).
 */
const json = (body, status = 200) => Response.json(body, { status });

// The site may be reached through our own domain (a proxy in front of this app passes the visitor's host on). Only these
// hosts are accepted for the return and callback addresses, so nobody can point them at another site.
const OWN_HOSTS = ["offshorerecruit.org", "www.offshorerecruit.org"];

function siteOrigin(request) {
  const own = new URL(request.url).origin;
  const forwarded = String(request.headers.get("x-forwarded-host") || "").split(",")[0].trim().toLowerCase();
  return OWN_HOSTS.includes(forwarded) ? `https://${forwarded}` : own;
}

export const Route = createFileRoute("/api/create-crypto-payment")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Send JSON." }, 400);
        }
        const amount = Number(body?.amount);
        const orderId = String(body?.orderId || "").trim();
        const email = String(body?.customerEmail || "").trim().toLowerCase();
        const serviceName = String(body?.serviceName || "").trim().slice(0, 200);
        if (!Number.isFinite(amount) || amount < MIN_ORDER_USD) return json({ error: `The minimum order is $${MIN_ORDER_USD} USD.` }, 400);

        const mode = nowpaymentsMode();
        if (!mode.apiKey) return json({ error: "Crypto payments are not switched on yet." }, 503);

        const orders = context.getBase44().asServiceRole.entities.Order;
        const page = await orders.filter({ reference: orderId }, { limit: 1 });
        const order = (page?.items || page || [])[0];
        if (!order || String(order.email || "").toLowerCase() !== email) return json({ error: "We could not find that order." }, 404);
        if (order.status === "paid") return json({ error: "This order is already paid." }, 409);
        const total = Number(order.total_usd);
        if (!(total >= MIN_ORDER_USD)) return json({ error: `The minimum order is $${MIN_ORDER_USD} USD.` }, 400);
        if (Math.abs(total - amount) > 0.01) return json({ error: "The amount does not match the order." }, 400);

        const origin = siteOrigin(request);
        const response = await fetch(`${mode.apiBase}/invoice`, {
          method: "POST",
          headers: { "x-api-key": mode.apiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            price_amount: total,
            price_currency: "usd",
            order_id: order.reference,
            order_description: serviceName || String(order.items || "").slice(0, 200),
            ipn_callback_url: `${origin}/api/nowpayments-ipn`,
            success_url: `${origin}/payment-success?order=${encodeURIComponent(order.reference)}`,
            cancel_url: `${origin}/checkout`,
          }),
          signal: AbortSignal.timeout(25000),
        }).catch(() => null);
        const payload = response ? await response.json().catch(() => ({})) : {};
        let invoiceUrl = "";
        try {
          const parsed = new URL(String(payload?.invoice_url || ""));
          if (parsed.protocol === "https:" && /(^|\.)nowpayments\.io$/.test(parsed.hostname)) invoiceUrl = parsed.toString();
        } catch {
          /* not a usable link */
        }
        if (!response?.ok || !invoiceUrl) {
          console.error("NOWPayments invoice failed", mode.sandbox ? "(test mode)" : "", response?.status, JSON.stringify(payload).slice(0, 300));
          return json({ error: "We could not start the crypto payment. Please try again, or pay by card." }, 502);
        }
        await orders.update(order.id, {
          payment_method: mode.sandbox ? "crypto_test" : "crypto",
          payment_id: String(payload.id || ""),
          payment_status: "waiting",
          status: "invoiced",
        });
        return json({ invoice_url: invoiceUrl });
      },
    },
  },
});
