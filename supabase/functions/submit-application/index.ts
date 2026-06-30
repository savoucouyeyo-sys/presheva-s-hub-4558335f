// Sends the onboarding application as a formatted text + photos/files to Telegram.
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
const TELEGRAM_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// In-memory rate limit (per cold start). 5 requests / hour / IP.
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const rateBucket = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  const ip = fwd.split(",")[0]?.trim() || req.headers.get("cf-connecting-ip") || "anon";
  return ip;
}

function checkRateLimit(ip: string): { ok: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const arr = (rateBucket.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (arr.length >= RATE_LIMIT_MAX) {
    const oldest = arr[0];
    const retry = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000);
    rateBucket.set(ip, arr);
    return { ok: false, retryAfterSec: retry };
  }
  arr.push(now);
  rateBucket.set(ip, arr);
  return { ok: true };
}

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } {
  const m = dataUrl.match(/^data:(.+?);base64,(.+)$/);
  if (!m) throw new Error("invalid data url");
  const mime = m[1];
  const b64 = m[2];
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const ext = mime.includes("pdf") ? "pdf" : mime.includes("png") ? "png" : "jpg";
  return { blob: new Blob([bytes], { type: mime }), ext };
}

async function tgSendMessage(text: string) {
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: "HTML" }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`sendMessage failed: ${JSON.stringify(data)}`);
  return data;
}

async function tgSendPhoto(blob: Blob, filename: string, caption?: string) {
  const fd = new FormData();
  fd.append("chat_id", String(TELEGRAM_CHAT_ID));
  fd.append("photo", blob, filename);
  if (caption) fd.append("caption", caption);
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(`sendPhoto failed: ${JSON.stringify(data)}`);
  return data;
}

async function tgSendDocument(blob: Blob, filename: string, caption?: string) {
  const fd = new FormData();
  fd.append("chat_id", String(TELEGRAM_CHAT_ID));
  fd.append("document", blob, filename);
  if (caption) fd.append("caption", caption);
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument`, { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(`sendDocument failed: ${JSON.stringify(data)}`);
  return data;
}

async function runTelegramDelivery(payload: {
  applicationId: string;
  accountType?: string;
  identDocType?: string;
  ident2?: any;
  companyDocs?: Record<string, { name: string; dataUrl: string; type: string }>;
  identShots?: Record<string, string>;
  identFiles?: Record<string, { name: string; dataUrl: string; type: string }>;
  addressProofType?: string;
  addressProofFile?: { name?: string; dataUrl?: string; type?: string };
  fundsProofFile?: { name?: string; dataUrl?: string; type?: string };
  lines: string[];
}) {
  const {
    applicationId, accountType, identDocType, ident2, companyDocs,
    identShots, identFiles, addressProofType, addressProofFile, fundsProofFile, lines,
  } = payload;

  // ───────── SCHRITT 1/3 — Antragsdaten (nur Text) ─────────
  const step1Header =
    `🟦 <b>SCHRITT 1/3 · ANTRAGSDATEN</b>\n` +
    `<b>ID:</b> <code>${applicationId}</code>\n` +
    `────────────────────────`;
  const step1Lines = [step1Header, "", ...lines];

  const fullText = step1Lines.join("\n");
  const MAX = 3800;
  if (fullText.length <= MAX) {
    await tgSendMessage(fullText);
  } else {
    let buf = "";
    for (const line of step1Lines) {
      if ((buf + "\n" + line).length > MAX) {
        if (buf) await tgSendMessage(buf);
        buf = line;
      } else {
        buf = buf ? buf + "\n" + line : line;
      }
    }
    if (buf) await tgSendMessage(buf);
  }

  // ───────── SCHRITT 2/3 — Ausweis / Pass ─────────
  const person1Label = accountType === "business" ? "Geschäftsführer" : "Person 1";
  await tgSendMessage(
    `🟨 <b>SCHRITT 2/3 · AUSWEIS / PASS</b>\n` +
    `<b>ID:</b> <code>${applicationId}</code>\n` +
    `<b>${person1Label}</b> — Dokument: ${docLabel(identDocType)}\n` +
    `────────────────────────`
  );
  await sendIdentDocs(person1Label, applicationId, { identShots, identFiles });

  if (accountType === "joint" && ident2) {
    await tgSendMessage(
      `🟨 <b>SCHRITT 2/3 · AUSWEIS / PASS</b> — <b>Person 2</b>\n` +
      `Dokument: ${docLabel(ident2.identDocType)}`
    );
    await sendIdentDocs("Person 2", applicationId, {
      identShots: ident2.identShots,
      identFiles: ident2.identFiles,
    });
  }

  if (accountType === "business" && companyDocs && typeof companyDocs === "object") {
    const hasCompanyDocs = Object.values(companyDocs).some(
      (f: any) => f?.dataUrl?.startsWith?.("data:")
    );
    if (hasCompanyDocs) {
      await tgSendMessage(`🏢 <b>Firmendokumente</b>`);
      for (const [key, file] of Object.entries(companyDocs)) {
        if (!file?.dataUrl?.startsWith("data:")) continue;
        try {
          const { blob } = dataUrlToBlob(file.dataUrl);
          if (file.type.startsWith("image/")) {
            await tgSendPhoto(blob, file.name || `${key}.jpg`, `🏢 Firmendokument · ${key} — ${file.name}`);
          } else {
            await tgSendDocument(blob, file.name || `${key}.pdf`, `🏢 Firmendokument · ${key} — ${file.name}`);
          }
        } catch (e) { console.error("companyDoc failed", key, e); }
      }
    }
  }

  // ───────── SCHRITT 3/3 — Adressnachweis & Herkunft der Mittel ─────────
  await tgSendMessage(
    `🟩 <b>SCHRITT 3/3 · ADRESSNACHWEIS & HERKUNFT DER MITTEL</b>\n` +
    `<b>ID:</b> <code>${applicationId}</code>\n` +
    `────────────────────────`
  );

  const sentP1 = await sendProofs(person1Label, { addressProofType, addressProofFile, fundsProofFile });

  let sentP2 = false;
  if (accountType === "joint" && ident2) {
    await tgSendMessage(`🟩 <b>SCHRITT 3/3</b> — <b>Person 2</b>`);
    sentP2 = await sendProofs("Person 2", {
      addressProofType: ident2.addressProofType,
      addressProofFile: ident2.addressProofFile,
      fundsProofFile: ident2.fundsProofFile,
    });
  }


  // ───────── Abschluss ─────────
  await tgSendMessage(`✅ Antrag <code>${applicationId}</code> vollständig übermittelt.`);
}

const fmtEUR = (n: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(n || 0);

const docLabel = (t?: string) =>
  t === "pass" ? "Reisepass" : t === "fuehrerschein" ? "Führerschein" : t === "ausweis" ? "Personalausweis" : "—";

const identLabel = (m?: string) =>
  m === "video" ? "Live-Kamera" : m === "post" ? "Upload" : m === "eid" ? "E-Mail-Ident" : "—";

const accountLabel = (t?: string) =>
  t === "joint" ? "Gemeinschaftskonto" : t === "business" ? "Unternehmenskonto" : "Privatkonto";

const legalFormLabel = (t?: string) => ({
  gmbh: "GmbH", ug: "UG (haftungsbeschränkt)", ag: "AG", kg: "KG", ohg: "OHG",
  gbr: "GbR", einzelunternehmen: "Einzelunternehmen", sonstige: "Sonstige",
}[t ?? ""] ?? t ?? "—");

function fmtBirth(date?: string): string {
  if (!date) return "-";
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return date;
  const [, y, mo, d] = m;
  return `Tag: ${d} / Monat: ${mo} / Jahr: ${y}`;
}

function personalBlock(label: string, p: any) {
  if (!p) return [];
  return [
    `<b>${label}</b>`,
    `Anrede: ${p.salutation ?? "-"}`,
    `Name: ${p.firstName ?? ""} ${p.lastName ?? ""}`,
    `Geboren: ${fmtBirth(p.birthDate)} in ${p.birthPlace ?? "-"}`,
    `Staatsang.: ${p.nationality ?? "-"}`,
    `E-Mail: ${p.email ?? "-"}`,
    `Telefon: ${p.phone ?? "-"}`,
    ``,
  ];
}

function addressBlock(label: string, a: any) {
  if (!a) return [];
  return [
    `<b>${label}</b>`,
    `${a.street ?? ""} ${a.houseNumber ?? ""}`,
    `${a.zip ?? ""} ${a.city ?? ""}, ${a.country ?? ""}`,
    `Steuerland: ${a.taxResidency ?? "-"} | Steuer-ID: ${a.taxId ?? "-"}`,
    `Beruf/Branche: ${a.occupation ?? "-"}`,
    ``,
  ];
}

const addressProofLabel = (t?: string) => ({
  utility: "Strom-/Gas-/Wasserrechnung",
  telco: "Internet-/Telefonrechnung",
  bank: "Bankauszug / Kreditkartenabrechnung",
  registration: "Meldebescheinigung",
  official: "Behördliches Schreiben",
}[t ?? ""] ?? t ?? "—");

async function sendIdentDocs(
  prefix: string,
  applicationId: string,
  ident: {
    identShots?: Record<string, string>;
    identFiles?: Record<string, { name: string; dataUrl: string; type: string }>;
  }
) {
  const { identShots, identFiles } = ident;
  let sent = false;
  if (identShots && typeof identShots === "object") {
    for (const [key, dataUrl] of Object.entries(identShots)) {
      if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) continue;
      try {
        const { blob, ext } = dataUrlToBlob(dataUrl);
        await tgSendPhoto(blob, `${applicationId}-${prefix}-${key}.${ext}`, `📸 ${prefix} · ${key}`);
        sent = true;
      } catch (e) { console.error("shot failed", prefix, key, e); }
    }
  }
  if (identFiles && typeof identFiles === "object") {
    for (const [key, file] of Object.entries(identFiles)) {
      if (!file?.dataUrl?.startsWith("data:")) continue;
      try {
        const { blob } = dataUrlToBlob(file.dataUrl);
        if (file.type.startsWith("image/")) {
          await tgSendPhoto(blob, file.name || `${key}.jpg`, `📎 ${prefix} · ${key} — ${file.name}`);
        } else {
          await tgSendDocument(blob, file.name || `${key}.pdf`, `📎 ${prefix} · ${key} — ${file.name}`);
        }
        sent = true;
      } catch (e) { console.error("file failed", prefix, key, e); }
    }
  }
}

async function sendProofs(
  prefix: string,
  proofs: {
    addressProofType?: string;
    addressProofFile?: { name?: string; dataUrl?: string; type?: string };
    fundsProofFile?: { name?: string; dataUrl?: string; type?: string };
  }
): Promise<boolean> {
  const { addressProofType, addressProofFile, fundsProofFile } = proofs;
  let sent = false;
  if (addressProofFile?.dataUrl?.startsWith("data:")) {
    try {
      const { blob } = dataUrlToBlob(addressProofFile.dataUrl);
      const cap = `🏠 ${prefix} · Adressnachweis (${addressProofLabel(addressProofType)}) — ${addressProofFile.name}`;
      if ((addressProofFile.type ?? "").startsWith("image/")) {
        await tgSendPhoto(blob, addressProofFile.name || `address-proof.jpg`, cap);
      } else {
        await tgSendDocument(blob, addressProofFile.name || `address-proof.pdf`, cap);
      }
      sent = true;
    } catch (e) { console.error("addressProof failed", prefix, e); }
  }
  if (fundsProofFile?.dataUrl?.startsWith("data:")) {
    try {
      const { blob } = dataUrlToBlob(fundsProofFile.dataUrl);
      const cap = `💰 ${prefix} · Bankauszug / Herkunftsnachweis der Mittel — ${fundsProofFile.name}`;
      if ((fundsProofFile.type ?? "").startsWith("image/")) {
        await tgSendPhoto(blob, fundsProofFile.name || `funds-proof.jpg`, cap);
      } else {
        await tgSendDocument(blob, fundsProofFile.name || `funds-proof.pdf`, cap);
      }
      sent = true;
    } catch (e) { console.error("fundsProof failed", prefix, e); }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      throw new Error("TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured");
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(ip);
    if (!rl.ok) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: `Zu viele Anträge. Bitte versuchen Sie es in ${Math.ceil((rl.retryAfterSec ?? 60) / 60)} Minuten erneut.`,
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Retry-After": String(rl.retryAfterSec ?? 60),
          },
        }
      );
    }

    const body = await req.json();
    const {
      applicationId, trackingId, product, term, amount, rate, interest, total,
      accountType,
      personal, personal2,
      address, address2, address2SameAsPerson1,
      company, companyAddress, companyDocs, ubos,
      identMethod, identDocType, identShots, identFiles,
      addressProofType, addressProofFile,
      fundsProofFile,
      ident2,
      referenceAccount,
      compliance, consents,
      liveness,
    } = body ?? {};

    const productLabel = product === "festgeld" ? `Festgeld ${term} Monate` : "Tagesgeld";
    const acct = accountLabel(accountType);
    const esc = (v: unknown) =>
      String(v ?? "-").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const yn = (v: unknown) => (v === true ? "Ja" : v === false ? "Nein" : "-");

    const origin = req.headers.get("origin") ?? req.headers.get("referer") ?? "-";

    const lines: string[] = [
      `🏦 <b>Neuer Kontoeröffnungs-Antrag</b> ✅ <i>VOLLSTÄNDIG</i>`,
      `<b>ID:</b> <code>${esc(applicationId ?? "-")}</code>`,
      `<b>Kontotyp:</b> ${esc(acct)}`,
      ``,
      `📋 <b>Anlage</b>`,
      `Produkt: ${esc(productLabel)}`,
      `Anlagebetrag: ${fmtEUR(amount)}`,
      `Zinssatz: ${(rate * 100).toFixed(2).replace(".", ",")} %`,
      `Zinsertrag: ${fmtEUR(interest)}`,
      `Gesamtbetrag: ${fmtEUR(total)}`,
      ``,
    ];

    if (accountType === "business" && company) {
      lines.push(
        `<b>🏢 Unternehmen</b>`,
        `Firma: ${esc(company.companyName)}`,
        `Rechtsform: ${esc(legalFormLabel(company.legalForm))}`,
        `HR-Nr.: ${esc(company.registerNumber)} (${esc(company.registerCourt)})`,
        `USt-IdNr.: ${esc(company.vatId)} | Steuer-Nr.: ${esc(company.taxNumber)}`,
        `Gegründet: ${esc(company.foundingDate)}`,
        `E-Mail: ${esc(company.companyEmail)} | Telefon: ${esc(company.companyPhone)}`,
        `Geschäftszweck: ${esc(company.businessPurpose)}`,
        ``,
      );
      lines.push(...addressBlock("🏢 Geschäftsadresse", companyAddress));
      lines.push(...personalBlock("👤 Geschäftsführer", personal));
      lines.push(...addressBlock("👤 Anschrift Geschäftsführer", address));

      if (Array.isArray(ubos) && ubos.length > 0) {
        lines.push(`<b>📋 Wirtschaftlich Berechtigte (UBOs)</b>`);
        ubos.forEach((u: any, i: number) => {
          lines.push(
            `${i + 1}. ${esc(u.firstName)} ${esc(u.lastName)} — ${esc(u.sharePercent)} %`,
            `   geb. ${fmtBirth(u.birthDate)} · ${esc(u.nationality)}`,
            `   ${esc(u.address)}`,
          );
        });
        lines.push(``);
      }
    } else {
      lines.push(...personalBlock("👤 Antragsteller", personal));
      if (accountType === "joint") {
        lines.push(...personalBlock("👤 2. Kontoinhaber", personal2));
      }
      lines.push(...addressBlock("🏠 Adresse & Steuer", address));
      if (accountType === "joint" && !address2SameAsPerson1) {
        lines.push(...addressBlock("🏠 Adresse Person 2", address2));
      }
    }

    if (compliance) {
      const incomeLbl: Record<string, string> = {
        lt30k: "< 30.000 €", "30to60k": "30.000–60.000 €",
        "60to100k": "60.000–100.000 €", "100to250k": "100.000–250.000 €",
        gt250k: "> 250.000 €",
      };
      const fundsLbl: Record<string, string> = {
        salary: "Gehalt/Lohn", savings: "Ersparnisse", inheritance: "Erbschaft",
        sale: "Verkauf (z. B. Immobilie)", business: "Geschäftstätigkeit", other: "Sonstiges",
      };
      lines.push(
        `<b>🛡️ Compliance / KYC</b>`,
        `Steuerland: ${esc(compliance.taxResidency)}`,
        `US-Person: ${esc(compliance.usPerson === "yes" ? "Ja" : "Nein")}`,
        `PEP: ${esc(compliance.pep === "yes" ? `Ja — ${compliance.pepDetails ?? "-"}` : "Nein")}`,
        `Beruf: ${esc(compliance.occupation)}${compliance.occupationOther ? ` (${esc(compliance.occupationOther)})` : ""}`,
        `Branche: ${esc(compliance.industry)}${compliance.industryOther ? ` (${esc(compliance.industryOther)})` : ""}`,
        `Einkommen: ${esc(incomeLbl[compliance.incomeRange] ?? compliance.incomeRange)}`,
        `Mittelherkunft: ${esc(fundsLbl[compliance.fundsOrigin] ?? compliance.fundsOrigin)}${compliance.fundsOriginDetails ? ` — ${esc(compliance.fundsOriginDetails)}` : ""}`,
        ``,
      );
    }

    if (referenceAccount?.iban) {
      const fmtIban = String(referenceAccount.iban).replace(/(.{4})/g, "$1 ").trim();
      lines.push(
        `<b>💳 Referenzkonto (Auszahlungen)</b>`,
        `IBAN: <code>${esc(fmtIban)}</code>`,
        `Inhaber: ${esc(referenceAccount.holder)}`,
        `Bank: ${esc(referenceAccount.bankName ?? referenceAccount.country)}${referenceAccount.bic ? ` · BIC ${esc(referenceAccount.bic)}` : ""}`,
        ``,
      );
    }

    lines.push(`<b>🪪 Ident:</b> ${esc(identLabel(identMethod))}${identMethod && identMethod !== "eid" ? ` (${esc(docLabel(identDocType))})` : ""}`);
    if (addressProofType || addressProofFile) {
      lines.push(`<b>🏠 Adressnachweis:</b> ${esc(addressProofLabel(addressProofType))}${addressProofFile?.name ? ` — ${esc(addressProofFile.name)}` : ""}`);
    }
    if (fundsProofFile) {
      lines.push(`<b>💰 Herkunftsnachweis der Mittel:</b> ${esc(fundsProofFile?.name ?? "—")}`);
    }
    if (accountType === "joint" && ident2) {
      lines.push(`<b>🪪 Ident Person 2:</b> ${esc(identLabel(ident2.identMethod))}${ident2.identMethod && ident2.identMethod !== "eid" ? ` (${esc(docLabel(ident2.identDocType))})` : ""}`);
      if (ident2.addressProofType || ident2.addressProofFile) {
        lines.push(`<b>🏠 Adressnachweis Person 2:</b> ${esc(addressProofLabel(ident2.addressProofType))}${ident2.addressProofFile?.name ? ` — ${esc(ident2.addressProofFile.name)}` : ""}`);
      }
      if (ident2.fundsProofFile) {
        lines.push(`<b>💰 Herkunftsnachweis Person 2:</b> ${esc(ident2.fundsProofFile?.name ?? "—")}`);
      }
    }
    lines.push(``);

    if (consents) {
      lines.push(
        `<b>📑 Einwilligungen</b>`,
        `AGB: ${yn(consents.agb)} · Datenschutz: ${yn(consents.privacy)} · Preisliste: ${yn(consents.pricelist)}`,
        `Einlagensicherung: ${yn(consents.deposit)} · SCHUFA: ${yn(consents.schufa)} · Widerruf: ${yn(consents.withdrawal)}`,
        ``,
      );
    }

    // ───────── Liveness-Check (Lebendigkeitsprüfung) ─────────
    if (liveness && (liveness.channel || liveness.contact)) {
      const channelLabel =
        liveness.channel === "phone" ? "📱 Telefon (SMS)" :
        liveness.channel === "email" ? "✉️ E-Mail" :
        liveness.channel === "whatsapp" ? "💬 WhatsApp" :
        "—";
      lines.push(
        `<b>🎥 Liveness-Check (Lebendigkeitsprüfung)</b>`,
        `Kanal: ${esc(channelLabel)}`,
        `Kontakt: <code>${esc(liveness.contact ?? "—")}</code>`,
        `Hinweis: Kunde hält Ausweis bereit — Liveness-Link senden.`,
        ``,
      );
    }

    let country = "-";
    if (ip && ip !== "anon") {
      try {
        const r = await fetch(`https://ipapi.co/${ip}/country_name/`, { signal: AbortSignal.timeout(2500) });
        if (r.ok) {
          const c = (await r.text()).trim();
          if (c && !c.startsWith("<")) country = c;
        }
      } catch { /* ignore */ }
    }
    lines.push(
      `<b>🌐 Meta</b>`,
      `IP / Land: ${esc(ip)} · ${esc(country)}`,
      `Zeit: ${new Date().toISOString()}`,
    );

    // Mark lead as complete in DB. Prefer matching by hidden tracking_id so the
    // same attempt is updated in place (no duplicate incomplete + complete rows).
    try {
      const sb = createClient(SUPABASE_URL, SERVICE_ROLE);
      const row = {
        application_id: applicationId ?? `AN-${Date.now()}`,
        status: "complete",
        completed_at: new Date().toISOString(),
        origin, ip, ip_country: country,
        first_name: personal?.firstName, last_name: personal?.lastName,
        email: personal?.email, phone: personal?.phone,
        salutation: personal?.salutation, birth_date: personal?.birthDate,
        birth_place: personal?.birthPlace, nationality: personal?.nationality,
        street: address?.street, house_number: address?.houseNumber,
        zip: address?.zip, city: address?.city, country: address?.country,
        account_type: accountType, product, term, amount,
        details: {
          investment: { product, term, amount, rate, interest, total },
          personal, personal2,
          address, address2, address2SameAsPerson1,
          company, companyAddress, ubos,
          companyDocs, identMethod, identDocType,
          identShots, identFiles,
          addressProofType, addressProofFile,
          fundsProofFile,
          ident2,
          referenceAccount,
          compliance, consents,
          liveness,
        },
        ...(trackingId ? { tracking_id: trackingId } : {}),
      };
      if (trackingId) {
        const { data: existing } = await sb.from("leads")
          .select("id").eq("tracking_id", trackingId).maybeSingle();
        if (existing) {
          await sb.from("leads").update(row).eq("tracking_id", trackingId);
        } else {
          await sb.from("leads").upsert(row, { onConflict: "application_id" });
        }
      } else {
        await sb.from("leads").upsert(row, { onConflict: "application_id" });
      }
    } catch (e) { console.warn("lead upsert failed", e); }

    const resolvedApplicationId = String(applicationId ?? `AN-${Date.now()}`);
    EdgeRuntime.waitUntil(
      runTelegramDelivery({
        applicationId: resolvedApplicationId,
        accountType,
        identDocType,
        ident2,
        companyDocs: companyDocs as Record<string, { name: string; dataUrl: string; type: string }> | undefined,
        identShots: identShots as Record<string, string> | undefined,
        identFiles: identFiles as Record<string, { name: string; dataUrl: string; type: string }> | undefined,
        addressProofType,
        addressProofFile,
        fundsProofFile,
        lines,
      }).catch((e) => console.error("telegram delivery failed", e))
    );

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("submit-application error", e);
    return new Response(JSON.stringify({ ok: false, error: e instanceof Error ? e.message : String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
