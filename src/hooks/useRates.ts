import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_MAX_AMOUNT,
  DEFAULT_MIN_AMOUNT,
  DEFAULT_RATE_TABLE,
  type RateRow,
} from "@/lib/rates";

interface RatesState {
  table: RateRow[];
  minAmount: number;
  maxAmount: number;
  loading: boolean;
}

let cache: RatesState | null = null;
const listeners = new Set<(s: RatesState) => void>();

function setCache(next: RatesState) {
  cache = next;
  listeners.forEach((l) => l(next));
}

function isValidTable(v: unknown): v is RateRow[] {
  if (!Array.isArray(v) || v.length === 0) return false;
  return v.every(
    (r) =>
      r &&
      typeof r.minAmount === "number" &&
      typeof r.tagesgeld === "number" &&
      typeof r.festgeld6 === "number" &&
      typeof r.festgeld12 === "number" &&
      typeof r.festgeld24 === "number",
  );
}

async function loadFromDb(): Promise<RatesState> {
  try {
    const { data, error } = await supabase
      .from("app_settings")
      .select("key,value")
      .in("key", ["rate_table", "min_amount", "max_amount"]);
    if (error) throw error;
    const map = new Map<string, string>((data ?? []).map((r) => [r.key, r.value]));

    let table: RateRow[] = DEFAULT_RATE_TABLE;
    const rt = map.get("rate_table");
    if (rt) {
      try {
        const parsed = JSON.parse(rt);
        if (isValidTable(parsed)) table = parsed;
      } catch { /* fallback */ }
    }

    const minN = Number(map.get("min_amount"));
    const maxN = Number(map.get("max_amount"));

    return {
      table,
      minAmount: Number.isFinite(minN) && minN > 0 ? minN : DEFAULT_MIN_AMOUNT,
      maxAmount: Number.isFinite(maxN) && maxN > 0 ? maxN : DEFAULT_MAX_AMOUNT,
      loading: false,
    };
  } catch {
    return {
      table: DEFAULT_RATE_TABLE,
      minAmount: DEFAULT_MIN_AMOUNT,
      maxAmount: DEFAULT_MAX_AMOUNT,
      loading: false,
    };
  }
}

let pending: Promise<RatesState> | null = null;

export function useRates(): RatesState {
  const [state, setState] = useState<RatesState>(
    cache ?? {
      table: DEFAULT_RATE_TABLE,
      minAmount: DEFAULT_MIN_AMOUNT,
      maxAmount: DEFAULT_MAX_AMOUNT,
      loading: true,
    },
  );

  useEffect(() => {
    listeners.add(setState);
    if (!cache) {
      if (!pending) pending = loadFromDb().then((s) => { setCache(s); pending = null; return s; });
      void pending;
    }
    return () => { listeners.delete(setState); };
  }, []);

  return state;
}

/** Force a refresh — call after admin saves new values. */
export async function refreshRates(): Promise<void> {
  pending = loadFromDb();
  const s = await pending;
  pending = null;
  setCache(s);
}