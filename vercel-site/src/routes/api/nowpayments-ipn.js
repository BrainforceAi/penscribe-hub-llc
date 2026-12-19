import { createFileRoute } from "@tanstack/react-router";
import { nowpaymentsMode } from "@/lib/nowpayments.server";

/**
 * NOWPayments calls this when a payment changes state. The call is only trusted if its x-nowpayments-sig header matches
 * an HMAC-SHA512 of the body (keys sorted) made with the IPN secret (the test one in test mode). An order is marked
 * paid only after the payment is confirmed AND the amount matches the order, never because someone opened the success
 * page.
 */
const PAID = ["confirmed", "sending", "finished"];

const sortKeys = (value) =>
  Array.isArray(value)
    ? value.map(sortKeys)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
      : value;

async function hmacSha512(key, message) {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

const sameText = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const Route = createFileRoute("/api/nowpayments-ipn")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const mode = nowpaymentsMode();
        if (!mode.ipnSecret) return Response.json({ ok: false }, { status: 503 });
        let body;
        try {
          body = JSON.parse(await request.text());
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        const sent = String(request.headers.get("x-nowpayments-sig") || "").toLowerCase();
        const expected = await hmacSha512(mode.ipnSecret, JSON.stringify(sortKeys(body)));
        if (!sent || !sameText(sent, expected)) return Response.json({ ok: false }, { status: 401 });

        const orders = context.getBase44().asServiceRole.entities.Order;
        const page = await orders.filter({ reference: String(body.order_id || "") }, { limit: 1 });
        const order = (page?.items || page || [])[0];
        if (!order) return Response.json({ ok: false }, { status: 404 });

        const status = String(body.payment_status || "");
        const patch = { payment_status: status, payment_id: String(body.payment_id || order.payment_id || "") };
        const amountMatches = Math.abs(Number(body.price_amount) - Number(order.total_usd)) < 0.01;
        if (PAID.includes(status) && amountMatches) patch.status = "paid";
        if (order.status === "paid") delete patch.payment_status;
        await orders.update(order.id, patch);
        return Response.json({ ok: true });
      },
    },
  },
});
