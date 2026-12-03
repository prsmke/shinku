// OPTIONAL: online payments through PayMongo's hosted checkout page.
// This runs on Supabase, not in the browser, because it needs your PayMongo SECRET key.
// Card and wallet details are typed on PayMongo's page, never on your site.
// Setup steps are in README.md. Secrets: PAYMONGO_SECRET_KEY and SITE_URL.
import { createClient } from "npm:@supabase/supabase-js@2";

const API = "https://api.paymongo.com/v1";
const TYPES: Record<string, string> = { gcash: "gcash", maya: "paymaya", card: "card" };
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Messages for the customer are sent with status 200 so the website can show them.
const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { ...CORS, "Content-Type": "application/json" } });

async function paymongo(path: string, body?: unknown) {
  const key = Deno.env.get("PAYMONGO_SECRET_KEY");
  if (!key) throw new Error("PayMongo is not configured.");
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${btoa(`${key}:`)}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`PayMongo answered ${res.status}.`);
  return res.json();
}

/** The payment id when the checkout has a successful payment for the full amount. */
async function paidPayment(sessionId: string, pesos: number): Promise<string | null> {
  const json = await paymongo(`/checkout_sessions/${encodeURIComponent(sessionId)}`);
  const payments: { id: string; attributes?: { status?: string; amount?: number } }[] = json?.data?.attributes?.payments ?? [];
  const hit = payments.find((p) => p.attributes?.status === "paid" && p.attributes.amount === pesos * 100);
  return hit ? hit.id : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    // Who is asking, and is it their order?
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth } = await db.auth.getUser(token);
    if (!auth?.user) return reply({ error: "Log in first." });
    const { action, orderId, site } = await req.json();
    const { data: order } = await db.from("orders").select("*").eq("id", Number(orderId)).eq("user_id", auth.user.id).maybeSingle();
    if (!order) return reply({ error: "Order not found." });
    if (order.payment_status === "paid") return reply({ paid: true });
    if (order.pay_mode !== "paymongo") return reply({ error: "This order is not paid through PayMongo." });

    // An earlier checkout may already have been paid.
    if (order.checkout_id) {
      const paymentId = await paidPayment(order.checkout_id, order.amount);
      if (paymentId) {
        const { error } = await db.rpc("mark_paid", { p_order: order.id, p_ref: paymentId, p_note: "Payment confirmed by PayMongo." });
        if (error) throw error;
        return reply({ paid: true });
      }
    }
    if (action !== "checkout") return reply({ paid: false });
    if (order.status === "cancelled") return reply({ error: "This order was cancelled." });

    const base = String(Deno.env.get("SITE_URL") || site || "").replace(/\/?$/, "/");
    if (!/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)[:/])/.test(base)) return reply({ error: "The shop's site address is not set." });
    const line = (name: string, pesos: number) => ({ name, amount: pesos * 100, currency: "PHP", quantity: 1 });
    const json = await paymongo("/checkout_sessions", {
      data: {
        attributes: {
          line_items: [line("Shinku NFC card", order.item_price), ...(order.shipping_fee ? [line(`Shipping to ${order.province}`, order.shipping_fee)] : [])],
          payment_method_types: [TYPES[order.payment_method]],
          reference_number: `SHINKU-${order.id}`,
          description: `Shinku order ${order.id}`,
          success_url: `${base}#/orders/${order.id}?paid=check`,
          cancel_url: `${base}#/orders/${order.id}`,
        },
      },
    });
    const url = String(json?.data?.attributes?.checkout_url ?? "");
    if (!json?.data?.id || !url.startsWith("https://")) throw new Error("PayMongo did not return a checkout page.");
    const { error } = await db.from("orders").update({ checkout_id: String(json.data.id) }).eq("id", order.id);
    if (error) throw error;
    return reply({ url });
  } catch (e) {
    console.error(e);
    return reply({ error: "We could not reach the payment service. Please try again." });
  }
});
