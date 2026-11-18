/**
 * Sends a Razorpay-style webhook, signed like Razorpay does, to the
 * razorpay-webhook function. For local testing without a real payment.
 *
 *   node scripts/simulate-razorpay-webhook.js <order_id> [paid|failed|refunded] [amount_paise]
 *
 * Env: WEBHOOK_URL (default http://127.0.0.1:54321/functions/v1/razorpay-webhook)
 *      RAZORPAY_WEBHOOK_SECRET (must match the function's secret)
 * Guide: docs/subscriptions.md
 */
const crypto = require("crypto");

const [orderId, status = "paid", amount = "19900"] = process.argv.slice(2);
const url = process.env.WEBHOOK_URL ?? "http://127.0.0.1:54321/functions/v1/razorpay-webhook";
const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
if (!orderId || !secret) {
  console.error("Usage: RAZORPAY_WEBHOOK_SECRET=... node scripts/simulate-razorpay-webhook.js <order_id> [paid|failed|refunded] [amount_paise]");
  process.exit(1);
}

const EVENTS = { paid: "payment.captured", failed: "payment.failed", refunded: "refund.processed" };
const paymentId = `pay_sim_${orderId.slice(-8)}`;
const body = JSON.stringify({
  event: EVENTS[status],
  payload: {
    payment: { entity: { id: paymentId, order_id: orderId, amount: Number(amount), currency: "INR", status } },
    ...(status === "refunded" ? { refund: { entity: { id: `rfnd_sim`, payment_id: paymentId } } } : {}),
  },
});
const signature = crypto.createHmac("sha256", secret).update(body).digest("hex");

fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Razorpay-Signature": signature }, body })
  .then(async (res) => console.log(res.status, await res.text()))
  .catch((err) => console.error("Request failed:", err.message));
