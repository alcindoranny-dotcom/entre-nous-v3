import Stripe from "npm:stripe@18";
import { createClient } from "npm:@supabase/supabase-js@2";

const expectedAmount = (productKey: string, durationDays: number): number | null => {
  if (productKey === "on_se_lance" && durationDays === 30) return 399;
  if (productKey === "on_se_lance" && durationDays === 365) return 3990;
  if (productKey === "premium_full" && durationDays === 30) return 699;
  if (productKey === "premium_full" && durationDays === 365) return 6990;
  return null;
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (!stripeKey || !webhookSecret || !serviceRoleKey || !supabaseUrl) throw new Error("Secrets Stripe/Supabase manquants.");

    const stripe = new Stripe(stripeKey);
    const signature = req.headers.get("stripe-signature");
    if (!signature) return new Response("Missing stripe-signature", { status: 400 });
    const event = await stripe.webhooks.constructEventAsync(await req.text(), signature, webhookSecret);

    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid") return new Response("Payment not completed", { status: 200 });

      const userId = session.metadata?.user_id || session.client_reference_id;
      const productKey = session.metadata?.product_key || "";
      const durationDays = Number(session.metadata?.duration_days || 30);
      const amount = expectedAmount(productKey, durationDays);
      const currency = (session.currency || "").toLowerCase();
      if (!userId || !amount) return new Response("Invalid purchase metadata", { status: 400 });
      if (session.amount_total !== amount || currency !== "eur") return new Response("Payment amount or currency mismatch", { status: 400 });

      const admin = createClient(supabaseUrl, serviceRoleKey);
      const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null;
      const { data, error } = await admin.rpc("activate_entitlement_purchase", {
        p_user_id: userId,
        p_product_key: productKey,
        p_duration_days: durationDays,
        p_amount_cents: amount,
        p_currency: currency,
        p_checkout_session_id: session.id,
        p_payment_intent_id: paymentIntentId,
        p_paid_at: new Date(event.created * 1000).toISOString(),
      });
      if (error) throw error;
      console.log("Entitlement activation:", data);
    }
    return new Response("ok", { status: 200 });
  } catch (error) {
    console.error("stripe-webhook-v2:", error);
    return new Response(error instanceof Error ? error.message : "Webhook error", { status: 400 });
  }
});