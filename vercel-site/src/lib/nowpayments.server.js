import { secrets } from "base44:runtime";

/**
 * Live or test mode for NOWPayments.
 *
 * Live (default): NOWPAYMENTS_API_KEY and NOWPAYMENTS_IPN_SECRET, real money.
 * Test: set the secret NOWPAYMENTS_SANDBOX to "true" and add NOWPAYMENTS_SANDBOX_API_KEY and
 *       NOWPAYMENTS_SANDBOX_IPN_SECRET from a free account at sandbox.nowpayments.io. Nothing real is paid.
 *
 * Switch NOWPAYMENTS_SANDBOX off (delete it or set it to anything else) before real customers pay: in test mode a
 * test payment marks the order as paid.
 */
const read = (name) => String(secrets.get(name) || "").trim();

export function nowpaymentsMode() {
  const sandbox = read("NOWPAYMENTS_SANDBOX").toLowerCase() === "true";
  return sandbox
    ? { sandbox: true, apiBase: "https://api-sandbox.nowpayments.io/v1", apiKey: read("NOWPAYMENTS_SANDBOX_API_KEY"), ipnSecret: read("NOWPAYMENTS_SANDBOX_IPN_SECRET") }
    : { sandbox: false, apiBase: "https://api.nowpayments.io/v1", apiKey: read("NOWPAYMENTS_API_KEY"), ipnSecret: read("NOWPAYMENTS_IPN_SECRET") };
}
