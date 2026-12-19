import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set(["https://entrenous972.fr", "https://www.entrenous972.fr"]);
const corsHeaders = (origin: string) => ({
  "Access-Control-Allow-Origin": allowedOrigins.has(origin) ? origin : "https://entrenous972.fr",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
});
const json = (body: unknown, status = 200, origin = "") =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(origin), "Content-Type": "application/json" } });

const ON_SE_LANCE = new Set([
  "Complicité", "Amitié", "Amour", "Bande",
  "Je te connais… tu aurais répondu ça !", "Nos liens de fraternité"
]);
const PREMIUM = new Set([
  "Homme & Femme", "Piment", "Couple", "Sexfriend", "Libertin",
  "10 ans ou plus", "Parent & Enfant", "Quel est ton profil ?", "Défis absurdes", "Notre histoire", "Bilan de complicité"
]);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (origin && !allowedOrigins.has(origin)) return json({ error: "origin_not_allowed" }, 403, origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "not_authenticated" }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient = createClient(url, anon, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return json({ error: "not_authenticated" }, 401, origin);

  let body: { experience?: string; gameId?: string } = {};
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400, origin); }
  const experience = String(body.experience || "").trim();
  if (!experience || experience.length > 120) return json({ error: "invalid_experience" }, 400, origin);
  if (!ON_SE_LANCE.has(experience) && !PREMIUM.has(experience)) return json({ error: "experience_not_paid" }, 400, origin);

  const { data: entitlements, error: entError } = await admin.from("entitlements")
    .select("product_key,active,expires_at").eq("user_id", userData.user.id);
  if (entError) return json({ error: "entitlement_check_failed" }, 500, origin);
  const now = Date.now();
  const valid = (entitlements || []).filter((x: any) => x.active && (!x.expires_at || new Date(x.expires_at).getTime() > now));
  const hasPremium = valid.some((x: any) => x.product_key === "premium_full");
  const hasOnSeLance = hasPremium || valid.some((x: any) => x.product_key === "on_se_lance");
  let entitled = PREMIUM.has(experience) ? hasPremium : hasOnSeLance;

  if (!entitled && body.gameId) {
    const { data: participant } = await admin.from("participants").select("id")
      .eq("game_id", body.gameId).eq("user_id", userData.user.id).maybeSingle();
    if (participant) {
      const { data: game } = await admin.from("games")
        .select("id,experience,status,retention_expires_at")
        .eq("id", body.gameId).eq("experience", experience).maybeSingle();
      entitled = !!game && game.status === "active" &&
        (!game.retention_expires_at || new Date(game.retention_expires_at).getTime() > now);
    }
  }
  if (!entitled) return json({ error: "entitlement_required" }, 403, origin);

  const { data: row, error: contentError } = await admin.from("experience_content_private")
    .select("content").eq("experience", experience).maybeSingle();
  if (contentError) return json({ error: "content_unavailable" }, 500, origin);
  if (!row?.content || !Array.isArray(row.content)) return json({ error: "content_not_found" }, 404, origin);
  return json({ experience, questions: row.content }, 200, origin);
});