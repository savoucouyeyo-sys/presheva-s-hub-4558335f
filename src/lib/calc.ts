import type { ProductId, Term } from "./rates";

export function calcInterest(amount: number, ratePct: number, product: ProductId, term: Term) {
  // Tagesgeld: 12 Monate als Referenz
  const months = product === "tagesgeld" ? 12 : term;
  const interest = (amount * ratePct * months) / (100 * 12);
  const total = amount + interest;
  return { interest, total, months };
}

export function fmtEUR(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

export function fmtPct(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + " %";
}
