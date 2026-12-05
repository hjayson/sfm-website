// NetWORKs Cafe Vault sign-ups -> GoHighLevel.
// The Vault page (/vault/) posts { first_name, email, page, utm_* } here.
// Set VAULT_GHL_WEBHOOK_URL in Netlify to the Inbound Webhook URL of the GHL workflow
// "NetWORKs Cafe Vault: Sign-up" (create or update the contact, tag "NetWORKs Cafe Vault").
// Until it is set, this returns 503 and the page carries on; the sign-up is still saved
// as the Netlify form "networks-cafe-vault".
const https = require("https");

const GHL_WEBHOOK_URL = process.env.VAULT_GHL_WEBHOOK_URL || "";
const ALLOWED_ORIGINS = new Set(
  (process.env.SFM_RELAY_ALLOWED_ORIGINS || "https://salesfunnelmarketing.us,https://www.salesfunnelmarketing.us")
    .split(",").map((o) => o.trim()).filter(Boolean)
);

exports.handler = async (event) => {
  const headers = event.headers || {};
  const origin = headers.origin || headers.Origin || "";
  if (event.httpMethod === "OPTIONS") return reply(origin, 204, "");
  if (event.httpMethod !== "POST") return json(origin, 405, { ok: false, error: "POST only" });
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json(origin, 403, { ok: false, error: "Origin is not allowed" });
  if (!GHL_WEBHOOK_URL) return json(origin, 503, { ok: false, error: "Vault delivery is not configured" });

  let input;
  try { input = typeof event.body === "string" ? JSON.parse(event.body || "{}") : (event.body || {}); }
  catch { return json(origin, 400, { ok: false, error: "Bad JSON" }); }

  const payload = {
    first_name: clean(input.first_name).slice(0, 80),
    email: clean(input.email).toLowerCase().slice(0, 200),
    tag: "NetWORKs Cafe Vault",
    lead_source: "NetWORKs Cafe Vault",
    page: clean(input.page || "/vault/").slice(0, 200),
    utm_source: clean(input.utm_source).slice(0, 120),
    utm_medium: clean(input.utm_medium).slice(0, 120),
    utm_campaign: clean(input.utm_campaign).slice(0, 120),
    utm_content: clean(input.utm_content).slice(0, 120),
    utm_term: clean(input.utm_term).slice(0, 120),
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) return json(origin, 422, { ok: false, error: "Email is invalid" });

  try {
    const status = await postJson(GHL_WEBHOOK_URL, payload);
    return json(origin, 200, { ok: true, ghl_status: status });
  } catch (error) {
    console.error("Vault relay failed:", error.message);
    return json(origin, 502, { ok: false, error: "GHL relay failed" });
  }
};

function postJson(targetUrl, payload) {
  return new Promise((resolve, reject) => {
    const url = new URL(targetUrl);
    const body = JSON.stringify(payload);
    const req = https.request(
      { hostname: url.hostname, path: url.pathname + url.search, method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } },
      (res) => {
        res.resume();
        res.on("end", () => (res.statusCode >= 200 && res.statusCode < 300 ? resolve(res.statusCode) : reject(new Error("GHL status " + res.statusCode))));
      }
    );
    req.on("error", reject);
    req.setTimeout(10000, () => req.destroy(new Error("GHL webhook timed out")));
    req.write(body);
    req.end();
  });
}

function reply(origin, statusCode, body) {
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://www.salesfunnelmarketing.us",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    },
    body,
  };
}
function json(origin, statusCode, body) {
  const r = reply(origin, statusCode, JSON.stringify(body));
  r.headers["Content-Type"] = "application/json";
  return r;
}
function clean(v) { return String(v || "").trim(); }
