// Persists partial onboarding leads to DB + sends incremental Telegram messages.
// Each section (personal, address, compliance, reference, docs) is sent at most once per applicationId.
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
const TELEGRAM_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID");

const fmtEUR = (n: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(n || 0);

const accountLabel = (t?: string) =>
  t === "joint" ? "Gemeinschaftskonto" : t === "business" ? "Unternehmenskonto" : "Privatkonto";

async function tgSendMessage(text: string) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: "HTML" }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("TG sendMessage failed", res.status, data);
  }
}

function fmtBirth(date?: string): string {
  if (!date) return "—";
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return date;
  const [, y, mo, d] = m;
  return `Tag: ${d} / Monat: ${mo} / Jahr: ${y}`;
}

function header(appId: string, subtitle: string, isFirst: boolean): string[] {
  if (isFirst) {
    return [
      `📝 <b>TEILDATEN EINGEGANGEN</b>`,
      `<b>ID:</b> <code>${appId}</code>`,
      `<i>${subtitle}</i>`,
      `────────────────────────`,
      ``,
    ];
  }
  return [`<i>${subtitle}</i>`, ``];
}

function metaFooter(ip: string, country: string, origin: string, isFirst: boolean): string[] {
  if (!isFirst) return [];
  return [``, `🌐 IP: ${ip} (${country})`];
}

function buildPersonalMessage(body: any, ip: string, country: string, origin: string, isFirst: boolean): string | null {
  const p = body.personal;
  if (!p?.firstName) return null;
  const appId = body.applicationId ?? "—";
  const lines = header(appId, "Schritt 1 — Persönliche Daten", isFirst);
  lines.push(`<b>Kontotyp:</b> ${accountLabel(body.accountType)}`);

  if (body.product || body.amount) {
    const prodLabel = body.product === "festgeld" ? `Festgeld ${body.term ?? "—"} Monate` : "Tagesgeld";
    lines.push(``, `📋 <b>Anlage</b>`);
    lines.push(`Produkt: ${prodLabel}`);
    if (body.amount) lines.push(`Anlagebetrag: ${fmtEUR(body.amount)}`);
    if (body.rate != null) lines.push(`Zinssatz: ${(body.rate * 100).toFixed(2).replace(".", ",")} %`);
    if (body.interest != null) lines.push(`Zinsertrag: ${fmtEUR(body.interest)}`);
    if (body.total != null) lines.push(`Gesamtbetrag: ${fmtEUR(body.total)}`);
  }

  lines.push(``, `👤 <b>Antragsteller</b>`);
  lines.push(`Anrede: ${p.salutation ?? "—"}`);
  lines.push(`Name: ${p.firstName ?? ""} ${p.lastName ?? ""}`);
  lines.push(`Geboren: ${fmtBirth(p.birthDate)} in ${p.birthPlace ?? "—"}`);
  lines.push(`Staatsang.: ${p.nationality ?? "—"}`);
  lines.push(`E-Mail: ${p.email ?? "—"}`);
  lines.push(`Telefon: ${p.phone ?? "—"}`);

  const p2 = body.personal2;
  if (body.accountType === "joint" && p2?.firstName) {
    lines.push(``, `👤 <b>2. Kontoinhaber</b>`);
    lines.push(`Name: ${p2.firstName ?? ""} ${p2.lastName ?? ""}`);
    lines.push(`E-Mail: ${p2.email ?? "—"}`);
    lines.push(`Telefon: ${p2.phone ?? "—"}`);
  }

  const co = body.company;
  if (body.accountType === "business" && co?.companyName) {
    lines.push(``, `🏢 <b>Unternehmen</b>`);
    lines.push(`Firma: ${co.companyName}`);
    lines.push(`E-Mail: ${co.companyEmail ?? "—"} | Tel.: ${co.companyPhone ?? "—"}`);
  }

  lines.push(...metaFooter(ip, country, origin, isFirst));
  return lines.join("\n");
}

function buildAddressMessage(body: any, ip: string, country: string, origin: string, isFirst: boolean): string | null {
  const a = body.address;
  if (!a?.street) return null;
  const appId = body.applicationId ?? "—";
  const lines = header(appId, "Schritt 2 — Adresse", isFirst);

  lines.push(`🏠 <b>Adresse</b>`);
  lines.push(`${a.street ?? ""} ${a.houseNumber ?? ""}`);
  lines.push(`${a.zip ?? ""} ${a.city ?? ""}, ${a.country ?? ""}`);

  const a2 = body.address2;
  if (body.accountType === "joint" && a2?.street && !body.address2SameAsPerson1) {
    lines.push(``, `🏠 <b>Adresse 2. Kontoinhaber</b>`);
    lines.push(`${a2.street ?? ""} ${a2.houseNumber ?? ""}`);
    lines.push(`${a2.zip ?? ""} ${a2.city ?? ""}, ${a2.country ?? ""}`);
  }

  const ca = body.companyAddress;
  if (body.accountType === "business" && ca?.street) {
    lines.push(``, `🏢 <b>Firmenadresse</b>`);
    lines.push(`${ca.street ?? ""} ${ca.houseNumber ?? ""}`);
    lines.push(`${ca.zip ?? ""} ${ca.city ?? ""}, ${ca.country ?? ""}`);
  }

  lines.push(...metaFooter(ip, country, origin, isFirst));
  return lines.join("\n");
}

const OCC_LABEL: Record<string, string> = {
  employee: "Angestellte/r", civilServant: "Beamte/r", selfEmployed: "Selbstständig",
  freelancer: "Freiberufler/in", executive: "Geschäftsführer", worker: "Arbeiter/in",
  trainee: "Auszubildende/r", student: "Student/in", retired: "Rentner/in",
  homemaker: "Hausfrau/-mann", jobSeeker: "Arbeitssuchend", other: "Sonstiges",
};
const IND_LABEL: Record<string, string> = {
  it: "IT", finance: "Finanzen", health: "Gesundheit", education: "Bildung",
  trade: "Handel", industry: "Industrie", construction: "Bau", transport: "Transport",
  hospitality: "Gastronomie / Hotel", publicService: "Öffentl. Dienst", media: "Medien",
  consulting: "Beratung", agriculture: "Landwirtschaft", other: "Sonstiges",
};
const INCOME_LABEL: Record<string, string> = {
  lt30k: "< 30.000 €", "30to60k": "30.000 – 60.000 €", "60to100k": "60.000 – 100.000 €",
  "100to250k": "100.000 – 250.000 €", gt250k: "> 250.000 €",
};

function buildComplianceMessage(body: any, ip: string, country: string, origin: string, isFirst: boolean): string | null {
  const c = body.compliance;
  if (!c || Object.keys(c).length === 0) return null;
  const appId = body.applicationId ?? "—";
  const lines = header(appId, "Schritt 3 — Beruf & Einkommen", isFirst);

  lines.push(`💼 <b>Beruf & Einkommen</b>`);
  const occ = c.occupation === "other" ? (c.occupationOther || "Sonstiges") : (OCC_LABEL[c.occupation] ?? c.occupation ?? "—");
  const ind = c.industry === "other" ? (c.industryOther || "Sonstiges") : (IND_LABEL[c.industry] ?? c.industry ?? "—");
  lines.push(`Beruf: ${occ}`);
  lines.push(`Branche: ${ind}`);
  if (c.incomeRange) lines.push(`Bruttojahreseinkommen: ${INCOME_LABEL[c.incomeRange] ?? c.incomeRange}`);

  lines.push(...metaFooter(ip, country, origin, isFirst));
  return lines.join("\n");
}

function buildReferenceMessage(body: any, ip: string, country: string, origin: string, isFirst: boolean): string | null {
  const ref = body.referenceAccount;
  if (!ref?.iban) return null;
  const appId = body.applicationId ?? "—";
  const lines = header(appId, "Schritt 4 — Referenzkonto", isFirst);
  const fmtIban = String(ref.iban).replace(/(.{4})/g, "$1 ").trim();
  lines.push(`💳 <b>Referenzkonto</b>`);
  lines.push(`IBAN: <code>${fmtIban}</code>`);
  lines.push(`Inhaber: ${ref.holder ?? "—"}`);
  lines.push(`Bank: ${ref.bankName ?? ref.country ?? "—"}${ref.bic ? ` · BIC ${ref.bic}` : ""}`);
  lines.push(...metaFooter(ip, country, origin, isFirst));
  return lines.join("\n");
}

function buildDocsMessage(body: any, ip: string, country: string, origin: string, isFirst: boolean): string | null {
  const hasDocs = !!(body.identShots || body.identFiles || body.addressProofFile || body.fundsProofFile || body.companyDocs);
  if (!hasDocs) return null;
  const appId = body.applicationId ?? "—";
  const lines = header(appId, "Schritt 5 — Dokumente hochgeladen", isFirst);
  lines.push(`📎 <b>Dokumente</b>`);
  if (body.identMethod) lines.push(`Ident-Methode: ${body.identMethod}`);
  if (body.identDocType) lines.push(`Ausweistyp: ${body.identDocType}`);
  if (body.identShots) lines.push(`Ident-Aufnahmen: vorhanden`);
  if (body.identFiles) lines.push(`Ident-Dateien: vorhanden`);
  if (body.addressProofType) lines.push(`Adressnachweis: ${body.addressProofType}`);
  if (body.addressProofFile) lines.push(`Adressnachweis-Datei: vorhanden`);
  if (body.fundsProofFile) lines.push(`Mittelherkunft: vorhanden`);
  if (body.companyDocs) lines.push(`Firmendokumente: vorhanden`);
  lines.push(...metaFooter(ip, country, origin, isFirst));
  return lines.join("\n");
}

async function lookupCountry(ip: string): Promise<string> {
  if (!ip || ip === "-" || ip === "anon") return "-";
  try {
    const res = await fetch(`https://ipapi.co/${ip}/country_name/`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return "-";
    const c = (await res.text()).trim();
    return c && !c.startsWith("<") ? c : "-";
  } catch { return "-"; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const { applicationId, trackingId, personal, address, accountType, product, term, amount } = body ?? {};
    if (!applicationId) throw new Error("applicationId required");

    const origin = req.headers.get("origin") ?? req.headers.get("referer") ?? "-";
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim()
      || req.headers.get("cf-connecting-ip") || "-";
    const country = await lookupCountry(ip);

    const sb = createClient(SUPABASE_URL, SERVICE_ROLE);
    const update: Record<string, unknown> = {
      application_id: applicationId,
      origin, ip, ip_country: country,
      status: "incomplete",
    };
    if (trackingId) update.tracking_id = trackingId;
    if (personal) {
      Object.assign(update, {
        salutation: personal.salutation, first_name: personal.firstName, last_name: personal.lastName,
        birth_date: personal.birthDate, birth_place: personal.birthPlace, nationality: personal.nationality,
        email: personal.email, phone: personal.phone,
      });
    }
    if (address) {
      Object.assign(update, {
        street: address.street, house_number: address.houseNumber,
        zip: address.zip, city: address.city, country: address.country,
      });
    }
    if (accountType) update.account_type = accountType;
    if (product) update.product = product;
    if (typeof term === "number") update.term = term;
    if (typeof amount === "number") update.amount = amount;

    const detailsSnapshot: Record<string, unknown> = {};
    for (const k of [
      "personal", "personal2", "address", "address2", "address2SameAsPerson1",
      "company", "companyAddress", "ubos", "companyDocs",
      "identMethod", "identDocType", "identShots", "identFiles",
      "addressProofType", "addressProofFile", "fundsProofFile",
      "ident2", "referenceAccount", "compliance", "consents",
      "rate", "interest", "total",
    ]) {
      if (body?.[k] !== undefined) detailsSnapshot[k] = body[k];
    }

    let existing: any = null;
    if (trackingId) {
      const { data } = await sb.from("leads")
        .select("id, status, details").eq("tracking_id", trackingId).maybeSingle();
      existing = data;
    }
    if (!existing) {
      const { data } = await sb.from("leads")
        .select("id, status, details").eq("application_id", applicationId).maybeSingle();
      existing = data;
    }

    const prevDetails = (existing?.details as Record<string, unknown>) ?? {};
    const tgSent = ((prevDetails as any).__tg_sent as Record<string, boolean>) ?? {};

    const anySent = Object.values(tgSent).some(Boolean);
    const toSend: Array<{ key: string; text: string | null }> = [];
    let firstUsed = anySent;
    const nextFirst = () => {
      const isFirst = !firstUsed;
      firstUsed = true;
      return isFirst;
    };
    if (!tgSent.personal && personal?.firstName) {
      toSend.push({ key: "personal", text: buildPersonalMessage(body, ip, country, origin, nextFirst()) });
    }
    if (!tgSent.address && body.address?.street) {
      toSend.push({ key: "address", text: buildAddressMessage(body, ip, country, origin, nextFirst()) });
    }
    if (!tgSent.compliance && body.compliance && Object.keys(body.compliance).length > 0) {
      toSend.push({ key: "compliance", text: buildComplianceMessage(body, ip, country, origin, nextFirst()) });
    }
    if (!tgSent.reference && body.referenceAccount?.iban) {
      toSend.push({ key: "reference", text: buildReferenceMessage(body, ip, country, origin, nextFirst()) });
    }
    const hasDocs = !!(body.identShots || body.identFiles || body.addressProofFile || body.fundsProofFile || body.companyDocs);
    if (!tgSent.docs && hasDocs) {
      toSend.push({ key: "docs", text: buildDocsMessage(body, ip, country, origin, nextFirst()) });
    }

    const newTgSent = { ...tgSent };
    for (const s of toSend) if (s.text) newTgSent[s.key] = true;

    if (Object.keys(detailsSnapshot).length > 0 || toSend.length > 0) {
      update.details = { ...prevDetails, ...detailsSnapshot, investment: { product, term, amount }, __tg_sent: newTgSent };
    }

    if (existing) {
      if (existing.status === "complete") delete update.status;
      if (trackingId) {
        await sb.from("leads").update(update).eq("tracking_id", trackingId);
      } else {
        await sb.from("leads").update(update).eq("application_id", applicationId);
      }
    } else {
      await sb.from("leads").upsert(update, { onConflict: "application_id" });
    }

    for (const s of toSend) {
      if (s.text) tgSendMessage(s.text).catch((e) => console.error("TG send failed", s.key, e));
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("submit-partial error", e);
    return new Response(JSON.stringify({ ok: false, error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
