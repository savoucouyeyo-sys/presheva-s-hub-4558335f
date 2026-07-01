// Zinsmatrix: Betragsstufen × Produkt/Laufzeit (% p. a.), pro Land.
import { COUNTRIES, type CountryCode } from "./countries";

export type ProductId = "tagesgeld" | "festgeld";
export type Term = 6 | 12 | 24;

export interface RateRow {
  minAmount: number;
  tagesgeld: number;
  festgeld6: number;
  festgeld12: number;
  festgeld24: number;
}

// Basis-Tabelle (Frankreich). Andere Länder = FR + rateDelta pro Land.
export const DEFAULT_RATE_TABLE: RateRow[] = [
  { minAmount: 30000, tagesgeld: 3.19, festgeld6: 3.15, festgeld12: 3.40, festgeld24: 3.55 },
  { minAmount: 50000, tagesgeld: 3.39, festgeld6: 3.35, festgeld12: 3.60, festgeld24: 3.75 },
  { minAmount: 75000, tagesgeld: 3.59, festgeld6: 3.45, festgeld12: 3.70, festgeld24: 3.85 },
  { minAmount: 100000, tagesgeld: 3.79, festgeld6: 3.55, festgeld12: 3.80, festgeld24: 3.95 },
];

export const DEFAULT_MIN_AMOUNT = 30000;
export const DEFAULT_MAX_AMOUNT = 100000;

// Backwards-compat
export const RATE_TABLE = DEFAULT_RATE_TABLE;
export const MIN_AMOUNT = DEFAULT_MIN_AMOUNT;
export const MAX_AMOUNT = DEFAULT_MAX_AMOUNT;

/** Skaliert die FR-Tabelle auf die Betragsstufen des Landes + wendet Delta an. */
export function buildRateTableForCountry(country: CountryCode): RateRow[] {
  const cfg = COUNTRIES[country];
  const delta = cfg.rateDelta;
  return cfg.amountTiers.map((tier, i) => {
    const base = DEFAULT_RATE_TABLE[i] ?? DEFAULT_RATE_TABLE[DEFAULT_RATE_TABLE.length - 1];
    const round = (v: number) => Math.round((v + delta) * 100) / 100;
    return {
      minAmount: tier,
      tagesgeld: round(base.tagesgeld),
      festgeld6: round(base.festgeld6),
      festgeld12: round(base.festgeld12),
      festgeld24: round(base.festgeld24),
    };
  });
}

export function getRateFrom(
  table: RateRow[],
  product: ProductId,
  amount: number,
  term: Term = 12,
): number {
  const row = [...table].reverse().find((r) => amount >= r.minAmount) ?? table[0];
  if (product === "tagesgeld") return row.tagesgeld;
  if (term === 6) return row.festgeld6;
  if (term === 24) return row.festgeld24;
  return row.festgeld12;
}

export function getRate(product: ProductId, amount: number, term: Term = 12): number {
  return getRateFrom(DEFAULT_RATE_TABLE, product, amount, term);
}

/** Bester (höchster) Zinssatz eines Landes für Highlight-Anzeige. */
export function bestRateForCountry(country: CountryCode): number {
  const t = buildRateTableForCountry(country);
  return Math.max(...t.flatMap((r) => [r.tagesgeld, r.festgeld6, r.festgeld12, r.festgeld24]));
}

/** Beste Tagesgeld- und Festgeld-Zinsen pro Land für Karten-Anzeige. */
export function ratesSummaryForCountry(country: CountryCode): { tagesgeld: number; festgeld: number } {
  const t = buildRateTableForCountry(country);
  return {
    tagesgeld: Math.max(...t.map((r) => r.tagesgeld)),
    festgeld: Math.max(...t.flatMap((r) => [r.festgeld6, r.festgeld12, r.festgeld24])),
  };
}

export const PRODUCTS = [
  { id: "festgeld" as const, name: "Festgeldkonto", description: "Feste Laufzeit, garantierter Zinssatz", icon: "🔒" },
  { id: "tagesgeld" as const, name: "Tagesgeldkonto", description: "Täglich verfügbar, 6 Monate Zinsgarantie", icon: "💧" },
];
