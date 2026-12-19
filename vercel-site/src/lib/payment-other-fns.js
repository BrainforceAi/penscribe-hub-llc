import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { formatUsd } from "@/lib/pricing";

const escapeHtml = (value) =>
  String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/**
 * For customers who do not want to pay with crypto: they ask for other payment options, the order is flagged, and the
 * order details go to the APPLICATION_INBOX email so you can reply with the options available for their country.
 */
export const requestOtherPayment = createServerFn({ method: "POST" })
  .validator(
    z.object({
      order_id: z.string().trim().min(1).max(60),
      email: z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).max(200),
      note: z.string().trim().max(500).optional().default(""),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const page = await base44.entities.Order.filter({ reference: data.order_id }, { limit: 1 });
    const order = (page?.items || page || [])[0];
    if (!order || String(order.email || "").toLowerCase() !== data.email.toLowerCase()) {
      return { ok: false, error: "We could not match that order. Please check your details." };
    }
    if (order.status === "paid") return { ok: false, error: "This order is already paid." };

    await base44.entities.Order.update(order.id, {
      payment_method: "other",
      payment_status: "requested",
      notes: [order.notes, data.note ? `Payment request: ${data.note}` : "Payment request: customer asked for other payment options"].filter(Boolean).join("\n").slice(0, 2000),
    });

    const inbox = String(secrets.get("APPLICATION_INBOX") || "").trim();
    if (inbox) {
      try {
        await base44.integrations.Core.SendEmail({
          to: inbox,
          subject: `Other payment method requested: ${order.reference} ${formatUsd(order.total_usd)}`,
          html: `<h2>Customer wants another way to pay</h2><table cellpadding="6"><tr><td><strong>Order</strong></td><td>${escapeHtml(order.reference)}</td></tr><tr><td><strong>Amount</strong></td><td>${escapeHtml(formatUsd(order.total_usd))}</td></tr><tr><td><strong>Name</strong></td><td>${escapeHtml(order.customer_name)}</td></tr><tr><td><strong>Email</strong></td><td>${escapeHtml(order.email)}</td></tr><tr><td><strong>Phone</strong></td><td>${escapeHtml(order.phone)}</td></tr><tr><td><strong>Country</strong></td><td>${escapeHtml(order.country)}</td></tr><tr><td><strong>Their note</strong></td><td>${escapeHtml(data.note) || "none"}</td></tr></table><pre>${escapeHtml(order.items)}</pre>`,
          text: `Order ${order.reference}, ${formatUsd(order.total_usd)}, ${order.customer_name}, ${order.email}, ${order.phone}, ${order.country}. Note: ${data.note || "none"}`,
          category: "transactional",
        });
      } catch {
        /* the request is saved on the order either way */
      }
    }
    return { ok: true };
  });
