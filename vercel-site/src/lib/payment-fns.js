import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { MIN_ORDER_USD, priceLines, formatUsd } from "@/lib/pricing";

/**
 * Secrets (set them in the app's secrets screen, never in code):
 *   NOWPAYMENTS_API_KEY, NOWPAYMENTS_IPN_SECRET         crypto invoices and payment confirmations
 *   NEXT_PUBLIC_EXODUS_BTC_ADDRESS                       the Bitcoin address that receives card payments
 *   PAYBIS_PARTNER_ID                                    your Paybis partner id (Paybis issues it when you sign up)
 * APPLICATION_INBOX (already used for applications) receives the "I have paid" emails.
 */

const BTC_ADDRESS = /^(bc1[a-z0-9]{25,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/;
const secret = (name) => String(secrets.get(name) || "").trim();
const btcAddress = () => {
  const address = secret("NEXT_PUBLIC_EXODUS_BTC_ADDRESS");
  return BTC_ADDRESS.test(address) ? address : "";
};

export const getPaymentConfig = createServerFn({ method: "GET" }).handler(async () => {
  const address = btcAddress();
  const partner = secret("PAYBIS_PARTNER_ID");
  return {
    crypto: Boolean(secret("NOWPAYMENTS_API_KEY")),
    cardReady: Boolean(address && partner),
    btcAddress: address,
    paybisPartnerId: partner,
    minOrderUsd: MIN_ORDER_USD,
  };
});

const Item = z.object({
  kind: z.enum(["course", "doc", "cv"]),
  slug: z.string().max(120).optional(),
  id: z.string().max(80).optional(),
  qty: z.number().int().min(1).max(20).optional(),
});

const OrderInput = z.object({
  customer_name: z.string().trim().min(1).max(120),
  email: z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).max(200),
  phone: z.string().trim().min(1).max(60),
  country: z.string().trim().min(1).max(120),
  target_role: z.string().trim().max(160).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
  items: z.array(Item).min(1).max(40),
});

const newReference = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  const tail = Array.from(bytes, (b) => b.toString(36).toUpperCase().padStart(2, "0")).join("");
  return `OL-${Date.now().toString(36).toUpperCase()}${tail}`;
};

/** Saves the order with the amount recomputed from the price list, and refuses anything under the minimum. */
export const createOrder = createServerFn({ method: "POST" })
  .validator(OrderInput)
  .handler(async ({ data, context }) => {
    const lines = priceLines(data.items);
    if (!lines.length) return { ok: false, error: "Your cart is empty." };
    const totalUsd = Math.round(lines.reduce((sum, line) => sum + line.unitUsd * line.qty, 0) * 100) / 100;
    if (totalUsd < MIN_ORDER_USD) {
      return { ok: false, error: `The minimum order is ${formatUsd(MIN_ORDER_USD)} USD. Add ${formatUsd(Math.round((MIN_ORDER_USD - totalUsd) * 100) / 100)} more to continue.` };
    }
    const kinds = [...new Set(data.items.map((item) => item.kind))];
    const kind = kinds.length > 1 ? "mixed" : kinds[0] === "course" ? "courses" : kinds[0] === "cv" ? "cv" : "documents";
    const reference = newReference();
    const { items, ...customer } = data;
    await context.getBase44().asServiceRole.entities.Order.create({
      ...customer,
      kind,
      reference,
      items: lines.map((line) => `${line.qty} × ${line.name} (${line.meta}) — ${formatUsd(line.unitUsd * line.qty)}`).join("\n"),
      total: totalUsd,
      currency: "USD",
      total_usd: totalUsd,
      payment_status: "unpaid",
      status: "new",
    });
    return { ok: true, reference, totalUsd };
  });

/** Only says whether an order is paid. The reference alone never reveals personal details. */
export const getOrderStatus = createServerFn({ method: "GET" })
  .validator(z.object({ reference: z.string().trim().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const page = await context.getBase44().asServiceRole.entities.Order.filter({ reference: data.reference }, { limit: 1 });
    const order = (page?.items || page || [])[0];
    if (!order) return { found: false };
    return { found: true, status: order.status, paymentStatus: order.payment_status || "" };
  });

const escapeHtml = (value) =>
  String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** "I have paid": the customer sends their email and order id so the Bitcoin deposit can be checked by hand. */
export const submitPaymentClaim = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).max(200),
      order_id: z.string().trim().min(1).max(60),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const page = await base44.entities.Order.filter({ reference: data.order_id }, { limit: 1 });
    const order = (page?.items || page || [])[0];
    if (!order || String(order.email || "").toLowerCase() !== data.email.toLowerCase()) {
      return { ok: false, error: "We could not match that email and order ID. Check both and try again." };
    }
    const existing = await base44.entities.PaymentClaim.filter({ order_id: order.reference, status: "pending" }, { limit: 1 });
    if ((existing?.items || existing || []).length) return { ok: true, repeat: true };

    await base44.entities.PaymentClaim.create({ order_id: order.reference, email: data.email, amount_usd: order.total_usd, status: "pending" });
    if (order.status !== "paid") await base44.entities.Order.update(order.id, { payment_method: "card_btc", payment_status: "claimed" });

    const inbox = secret("APPLICATION_INBOX");
    if (inbox) {
      try {
        await base44.integrations.Core.SendEmail({
          to: inbox,
          subject: `Card payment claimed: ${order.reference} ${formatUsd(order.total_usd)}`,
          html: `<h2>Customer says they paid</h2><p>Check the Bitcoin deposit in your wallet, then mark the order paid.</p><table cellpadding="6"><tr><td><strong>Order</strong></td><td>${escapeHtml(order.reference)}</td></tr><tr><td><strong>Amount</strong></td><td>${escapeHtml(formatUsd(order.total_usd))}</td></tr><tr><td><strong>Email</strong></td><td>${escapeHtml(data.email)}</td></tr><tr><td><strong>Name</strong></td><td>${escapeHtml(order.customer_name)}</td></tr></table><pre>${escapeHtml(order.items)}</pre>`,
          text: `Order ${order.reference}, ${formatUsd(order.total_usd)}, ${data.email}. Check the Bitcoin deposit, then mark the order paid.`,
          category: "transactional",
        });
      } catch {
        /* the claim is saved either way */
      }
    }
    return { ok: true };
  });
