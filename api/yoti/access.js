import { createHmac, timingSafeEqual } from "node:crypto";
export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ verified: false });
  const secret = process.env.YOTI_ACCESS_SECRET;
  const raw = req.headers.cookie || "";
  const token = raw.split(";").map(x => x.trim()).find(x => x.startsWith("en_adult_access="))?.slice("en_adult_access=".length);
  if (!secret || !token) return res.status(200).json({ verified: false });
  const parts = token.split(".");
  if (parts.length !== 2) return res.status(200).json({ verified: false });
  const [payload, signature] = parts;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return res.status(200).json({ verified: false });
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return res.status(200).json({ verified: data.v === 1 && Number(data.exp) > Date.now() });
  } catch (_) {
    return res.status(200).json({ verified: false });
  }
}