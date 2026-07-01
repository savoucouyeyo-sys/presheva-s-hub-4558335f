import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  buildRateTableForCountry,
  type RateRow,
} from "@/lib/rates";
import { COUNTRIES, type CountryCode } from "@/lib/countries";
import { useCountry } from "@/hooks/useCountry";

interface RatesState {
  table: RateRow[];
  minAmount: number;
  maxAmount: number;
  loading: boolean;
}

const cache = new Map<CountryCode, RatesState>();
const listeners = new Map<CountryCode, Set<(s: RatesState) => void>>();
const pending = new Map<CountryCode, Promise<RatesState>>();

function defaultsFor(country: CountryCode): RatesState {
  const cfg = COUNTRIES[country];
  return {
    table: buildRateTableForCountry(country),
    minAmount: cfg.minAmount,
    maxAmount: cfg.maxAmount,
    loading: false,
  };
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

async function loadFromDb(country: CountryCode): Promise<RatesState> {
  const fallback = defaultsFor(country);
  try {
    const keys = [`rate_table_${country}`, `min_amount_${country}`, `max_amount_${country}`];
    const { data, error } = await supabase.from("app_settings").select("key,value").in("key", keys);
    if (error) throw error;
    const map = new Map<string, string>((data ?? []).map((r) => [r.key, r.value]));

    let table = fallback.table;
    const rt = map.get(`rate_table_${country}`);
    if (rt) {
      try {
        const parsed = JSON.parse(rt);
        if (isValidTable(parsed)) table = parsed;
      } catch { /* fallback */ }
    }
    const minN = Number(map.get(`min_amount_${country}`));
    const maxN = Number(map.get(`max_amount_${country}`));
    return {
      table,
      minAmount: Number.isFinite(minN) && minN > 0 ? minN : fallback.minAmount,
      maxAmount: Number.isFinite(maxN) && maxN > 0 ? maxN : fallback.maxAmount,
      loading: false,
    };
  } catch {
    return fallback;
  }
}

function setCache(country: CountryCode, next: RatesState) {
  cache.set(country, next);
  listeners.get(country)?.forEach((l) => l(next));
}

export function useRates(): RatesState {
  const { code: country } = useCountry();
  const [state, setState] = useState<RatesState>(
    () => cache.get(country) ?? { ...defaultsFor(country), loading: true },
  );

  useEffect(() => {
    const cached = cache.get(country);
    if (cached) setState(cached);
    else setState({ ...defaultsFor(country), loading: true });

    if (!listeners.has(country)) listeners.set(country, new Set());
    listeners.get(country)!.add(setState);

    if (!cache.has(country)) {
      if (!pending.has(country)) {
        pending.set(
          country,
          loadFromDb(country).then((s) => {
            setCache(country, s);
            pending.delete(country);
            return s;
          }),
        );
      }
    }

    return () => {
      listeners.get(country)?.delete(setState);
    };
  }, [country]);

  return state;
}

export async function refreshRates(country: CountryCode): Promise<void> {
  const p = loadFromDb(country);
  pending.set(country, p);
  const s = await p;
  pending.delete(country);
  setCache(country, s);
}
