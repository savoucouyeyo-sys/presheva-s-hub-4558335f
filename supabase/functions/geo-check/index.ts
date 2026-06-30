// Returns whether the visitor's country is allowed.
// Admin IP always allowed. Country resolved from IP via ipapi.co.
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const ALLOWED_COUNTRIES = new Set([
  "DE", "AT", "CH", "FR", "NL", "TH", "ES", "IT",
]);
const ADMIN_IPS = new Set(["185.231.33.54"]);

// Tiny in-memory cache so we don't hit ipapi for every request.
const cache = new Map<string, { country: string; ts: number }>();
const TTL_MS = 60 * 60 * 1000;

async function lookupCountryCode(ip: string): Promise<string> {
  const cached = cache.get(ip);
  if (cached && Date.now() - cached.ts < TTL_MS) return cached.country;
  try {
    const res = await fetch(`https://ipapi.co/${ip}/country/`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return "";
    const c = (await res.text()).trim().toUpperCase();
    const code = /^[A-Z]{2}$/.test(c) ? c : "";
    if (code) cache.set(ip, { country: code, ts: Date.now() });
    return code;
  } catch {
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim()
    || req.headers.get("cf-connecting-ip") || "";

  // Admin bypass
  if (ADMIN_IPS.has(ip)) {
    return new Response(JSON.stringify({ allowed: true, country: "ADMIN", ip }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const country = await lookupCountryCode(ip);
  // If lookup fails, fail open (allow) to avoid blocking real users on transient errors.
  const allowed = !country || ALLOWED_COUNTRIES.has(country);

  return new Response(JSON.stringify({ allowed, country: country || "UNKNOWN", ip }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
