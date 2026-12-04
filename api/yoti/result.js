import { createHmac } from "node:crypto";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.YOTI_API_KEY, sdkId = process.env.YOTI_SDK_ID;
  const secret = process.env.YOTI_ACCESS_SECRET;
  const sessionId = String(req.query.sessionId || "");
  if (!apiKey || !sdkId || !secret) return res.status(503).json({ error: "Yoti n'est pas entièrement configuré." });
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) return res.status(400).json({ error: "Identifiant de session invalide." });
  try {
    const upstream = await fetch("https://age.yoti.com/api/v1/sessions/" + sessionId + "/result", {
      headers: { "Authorization": "Bearer " + apiKey, "Yoti-SDK-Id": sdkId, "Content-Type": "application/json" }
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(502).json({ error: "Impossible de récupérer le résultat Yoti." });
    const verified = data.type === "OVER" && data.status === "COMPLETE";
    if (verified) {
      const payload = Buffer.from(JSON.stringify({ v: 1, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 })).toString("base64url");
      const signature = createHmac("sha256", secret).update(payload).digest("base64url");
      res.setHeader("Set-Cookie", "en_adult_access=" + payload + "." + signature + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000");
    }
    return res.status(200).json({ status: data.status || "UNKNOWN", verified });
  } catch (error) {
    console.error("Yoti result error", error);
    return res.status(500).json({ error: "Erreur lors de la récupération du résultat Yoti." });
  }
}