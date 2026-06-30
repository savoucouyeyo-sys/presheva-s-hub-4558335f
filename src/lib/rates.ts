// Zinsmatrix: Betragsstufen × Produkt/Laufzeit (% p. a.)
export type ProductId = "tagesgeld" | "festgeld";
export type Term = 6 | 12 | 24;

export interface RateRow {
  minAmount: number;
  tagesgeld: number;
  festgeld6: number;
  festgeld12: number;
  festgeld24: number;
}

// Default-Konditionen — Live-Werte werden via useRates() aus app_settings geladen.
export const DEFAULT_RATE_TABLE: RateRow[] = [
  { minAmount: 30000, tagesgeld: 3.52, festgeld6: 3.48, festgeld12: 3.73, festgeld24: 3.88 },
  { minAmount: 50000, tagesgeld: 3.72, festgeld6: 3.68, festgeld12: 3.93, festgeld24: 4.08 },
  { minAmount: 75000, tagesgeld: 3.92, festgeld6: 3.78, festgeld12: 4.03, festgeld24: 4.18 },
  { minAmount: 100000, tagesgeld: 4.12, festgeld6: 3.88, festgeld12: 4.13, festgeld24: 4.28 },
];

export const DEFAULT_MIN_AMOUNT = 30000;
export const DEFAULT_MAX_AMOUNT = 100000;

// Backwards-compat exports (used as fallbacks in non-hook contexts).
export const RATE_TABLE = DEFAULT_RATE_TABLE;
export const MIN_AMOUNT = DEFAULT_MIN_AMOUNT;
export const MAX_AMOUNT = DEFAULT_MAX_AMOUNT;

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

export const PRODUCTS = [
  {
    id: "festgeld" as const,
    name: "Festgeldkonto",
    description: "Feste Laufzeit, garantierter Zinssatz",
    icon: "🔒",
  },
  {
    id: "tagesgeld" as const,
    name: "Tagesgeldkonto",
    description: "Täglich verfügbar, 6 Monate Zinsgarantie",
    icon: "💧",
  },
];
