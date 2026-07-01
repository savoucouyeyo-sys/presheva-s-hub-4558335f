import { useEffect, useState } from "react";
import { COUNTRIES, getCountry, type CountryCode, type CountryConfig } from "@/lib/countries";

const KEY = "bnp_country_v1";

const listeners = new Set<(c: CountryCode) => void>();
let current: CountryCode | null = null;

function read(): CountryCode {
  if (typeof window === "undefined") return "fr";
  try {
    const v = localStorage.getItem(KEY);
    if (v && v in COUNTRIES) return v as CountryCode;
  } catch { /* ignore */ }
  return "fr";
}

export function setCountry(code: CountryCode) {
  current = code;
  try { localStorage.setItem(KEY, code); } catch { /* ignore */ }
  listeners.forEach((l) => l(code));
}

export function useCountry(): { code: CountryCode; config: CountryConfig; set: (c: CountryCode) => void } {
  const [code, setCode] = useState<CountryCode>(() => current ?? read());

  useEffect(() => {
    if (current === null) current = read();
    setCode(current);
    const l = (c: CountryCode) => setCode(c);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  return { code, config: getCountry(code), set: setCountry };
}
