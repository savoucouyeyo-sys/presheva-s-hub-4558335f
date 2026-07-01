import type { ProductId, Term } from "./rates";
import type { CurrencyCode } from "./countries";

export function calcInterest(amount: number, ratePct: number, product: ProductId, term: Term) {
  const months = product === "tagesgeld" ? 12 : term;
  const interest = (amount * ratePct * months) / (100 * 12);
  const total = amount + interest;
  return { interest, total, months };
}

/** Formatiert Geldbetrag mit Land-spezifischer Locale + Währung. */
export function fmtMoney(value: number, currency: CurrencyCode = "EUR", locale = "de-DE"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Backwards-compat: EUR in de-DE. */
export function fmtEUR(value: number): string {
  return fmtMoney(value, "EUR", "de-DE");
}

export function fmtPct(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + " %";
}
