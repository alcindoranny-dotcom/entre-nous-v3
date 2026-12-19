import Stripe from "npm:stripe@18";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const catalog: Record<string, Record<number, { name: string; description: string; amount: number }>> = {
  on_se_lance: {
    30: { name: "ENTRE NOUS · ON SE LANCE · 30 jours", description: "Accès ON SE LANCE pendant 30 jours · achat unique", amount: 399 },
    365: { name: "ENTRE NOUS · ON SE LANCE · 12 mois", description: "Accès ON SE LANCE pendant 12 mois · achat unique", amount: 3990 },
  },
  premium_full: {
    30: { name: "ENTRE NOUS · PREMIUM · 30 jours", description: "Accès PREMIUM pendant 30 jours · achat unique", amount: 699 },
    365: { name: "ENTRE NOUS · PREMIUM · 12 mois", description: "Accès PREMIUM pendant 12 mois · achat unique", amount: 6990 },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!stripeKey || !supabaseUrl || !anonKey) throw new Error("Configuration Stripe/Supabase incomplète.");

    const authHeader = req.headers.get("Authorization") || "";
    const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user || user.is_anonymous) {
      return new Response(JSON.stringify({ error: "Connecte-toi à ton compte avant de choisir un forfait." }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const productKey = String(body.productKey || "");
    const durationDays = Number(body.durationDays || 30);
    const product = catalog[productKey]?.[durationDays];
    if (!product) {
      return new Response(JSON.stringify({ error: "Forfait inconnu. Choisis une offre de 30 jours ou de 12 mois." }), {
        status: 400, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(stripeKey);
    const requestedOrigin = req.headers.get("origin") || "";
    const allowedOrigins = new Set(["https://entrenous972.fr", "https://www.entrenous972.fr"]);
    const configuredAppUrl = Deno.env.get("APP_URL") || "https://entrenous972.fr";
    const origin = allowedOrigins.has(requestedOrigin) ? requestedOrigin : configuredAppUrl;
    const successUrl = `${origin}${origin.includes("?") ? "&" : "?"}payment=success&product=${encodeURIComponent(productKey)}&duration=${durationDays}`;
    const cancelUrl = `${origin}${origin.includes("?") ? "&" : "?"}payment=cancel`;
    const metadata = { user_id: user.id, product_key: productKey, duration_days: String(durationDays), amount_cents: String(product.amount) };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email || undefined,
      client_reference_id: user.id,
      line_items: [{
        price_data: {
          currency: "eur",
          unit_amount: product.amount,
          product_data: { name: product.name, description: product.description, metadata },
        },
        quantity: 1,
      }],
      metadata,
      payment_intent_data: { metadata },
      success_url: successUrl,
      cancel_url: cancelUrl,
      locale: "fr",
    });

    return new Response(JSON.stringify({ url: session.url }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("stripe-checkout-v2:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Erreur Stripe." }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});