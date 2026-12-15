export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.YOTI_API_KEY;
  const sdkId = process.env.YOTI_SDK_ID;
  const appUrl = process.env.APP_URL;
  if (!apiKey || !sdkId || !appUrl) {
    return res.status(503).json({ error: "Yoti n'est pas encore configuré. Ajoute YOTI_API_KEY, YOTI_SDK_ID et APP_URL dans les variables d'environnement Vercel." });
  }
  try {
    const callbackUrl = new URL("/", appUrl).toString() + "?adult=yoti";
    const payload = {
      type: "OVER",
      ttl: 900,
      age_estimation: { allowed: true, threshold: 18, level: "PASSIVE" },
      doc_scan: { allowed: true, threshold: 18, authenticity: "AUTO", level: "PASSIVE", preset_issuing_country: "FRA" },
      digital_id: { allowed: false },
      credit_card: { allowed: false },
      mobile: { allowed: false },
      reference_id: "en_" + crypto.randomUUID(),
      callback: { auto: true, url: callbackUrl },
      cancel_url: callbackUrl,
      synchronous_checks: true
    };
    const upstream = await fetch("https://age.yoti.com/api/v1/sessions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Yoti-SDK-Id": sdkId,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !data.id) {
      console.error("Yoti create session failed", upstream.status);
      return res.status(502).json({ error: "Yoti n'a pas pu créer la session de vérification." });
    }
    return res.status(200).json({
      sessionId: data.id,
      sessionUrl: "https://age.yoti.com?sessionId=" + encodeURIComponent(data.id) + "&sdkId=" + encodeURIComponent(sdkId),
      expiresAt: data.expires_at
    });
  } catch (error) {
    console.error("Yoti session error", error);
    return res.status(500).json({ error: "Erreur lors de la création de la session Yoti." });
  }
}