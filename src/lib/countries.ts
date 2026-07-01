// Multi-Country config for BNP Paribas Hub.
// FR = Basis; Zinssatz-Delta pro Land wird auf FR-Tabelle addiert.

export type CountryCode = "fr" | "gb" | "lu" | "dk" | "nl";
export type CurrencyCode = "EUR" | "GBP" | "DKK";

export interface CountryConfig {
  code: CountryCode;
  name: string;                 // Anzeigename (i18n-Fallback)
  city: string;                 // BNP-Standort / Hauptstadt-Kontext
  currency: CurrencyCode;
  locale: string;               // Intl-Locale für Formatierung
  ibanPrefix: string;           // erwarteter IBAN-Ländercode
  ibanExample: string;          // Beispiel für Placeholder
  minAmount: number;            // in nativer Währung
  maxAmount: number;
  amountStep: number;           // Slider-Schritt
  amountTiers: number[];        // Betragsstufen für Rate-Zuordnung
  rateDelta: number;            // %-Aufschlag auf FR-Basis
  fgdrText: string;             // Einlagensicherungs-Kurztext
}

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  fr: {
    code: "fr",
    name: "Frankreich",
    city: "Paris",
    currency: "EUR",
    locale: "de-DE",
    ibanPrefix: "FR",
    ibanExample: "FR76 3000 4000 0100 0012 3456 789",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.0,
    fgdrText: "FGDR — bis 100.000 € pro Einleger",
  },
  gb: {
    code: "gb",
    name: "Großbritannien",
    city: "London",
    currency: "EUR",
    locale: "de-DE",
    ibanPrefix: "GB",
    ibanExample: "GB29 NWBK 6016 1331 9268 19",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.1,
    fgdrText: "FSCS — bis 100.000 € pro Einleger",
  },
  lu: {
    code: "lu",
    name: "Luxemburg",
    city: "Luxemburg",
    currency: "EUR",
    locale: "de-DE",
    ibanPrefix: "LU",
    ibanExample: "LU28 0019 4006 4475 0000",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.2,
    fgdrText: "FGDL — bis 100.000 € pro Einleger",
  },
  dk: {
    code: "dk",
    name: "Dänemark",
    city: "Kopenhagen",
    currency: "EUR",
    locale: "de-DE",
    ibanPrefix: "DK",
    ibanExample: "DK50 0040 0440 1162 43",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.3,
    fgdrText: "Garantiformuen — bis 100.000 € pro Einleger",
  },
  nl: {
    code: "nl",
    name: "Niederlande",
    city: "Amsterdam",
    currency: "EUR",
    locale: "de-DE",
    ibanPrefix: "NL",
    ibanExample: "NL91 ABNA 0417 1643 00",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.4,
    fgdrText: "DGS — bis 100.000 € pro Einleger",
  },
};

export const COUNTRY_ORDER: CountryCode[] = ["nl", "dk", "lu", "gb", "fr"];

export function getCountry(code: string | undefined | null): CountryConfig {
  const c = (code ?? "fr").toLowerCase() as CountryCode;
  return COUNTRIES[c] ?? COUNTRIES.fr;
}
