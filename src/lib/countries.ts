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
    name: "France",
    city: "Paris",
    currency: "EUR",
    locale: "fr-FR",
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
    name: "United Kingdom",
    city: "London",
    currency: "GBP",
    locale: "en-GB",
    ibanPrefix: "GB",
    ibanExample: "GB29 NWBK 6016 1331 9268 19",
    minAmount: 25_000,
    maxAmount: 85_000,
    amountStep: 1_000,
    amountTiers: [25_000, 42_500, 63_500, 85_000],
    rateDelta: 0.1,
    fgdrText: "FSCS — up to £85,000 per depositor",
  },
  lu: {
    code: "lu",
    name: "Luxembourg",
    city: "Luxembourg",
    currency: "EUR",
    locale: "fr-LU",
    ibanPrefix: "LU",
    ibanExample: "LU28 0019 4006 4475 0000",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.2,
    fgdrText: "FGDL — jusqu'à 100.000 € par déposant",
  },
  dk: {
    code: "dk",
    name: "Denmark",
    city: "Copenhagen",
    currency: "DKK",
    locale: "da-DK",
    ibanPrefix: "DK",
    ibanExample: "DK50 0040 0440 1162 43",
    minAmount: 225_000,
    maxAmount: 750_000,
    amountStep: 5_000,
    amountTiers: [225_000, 375_000, 560_000, 750_000],
    rateDelta: 0.3,
    fgdrText: "Garantiformuen — op til 750.000 DKK",
  },
  nl: {
    code: "nl",
    name: "Netherlands",
    city: "Amsterdam",
    currency: "EUR",
    locale: "nl-NL",
    ibanPrefix: "NL",
    ibanExample: "NL91 ABNA 0417 1643 00",
    minAmount: 30_000,
    maxAmount: 100_000,
    amountStep: 1_000,
    amountTiers: [30_000, 50_000, 75_000, 100_000],
    rateDelta: 0.4,
    fgdrText: "DGS — tot € 100.000 per persoon",
  },
};

export const COUNTRY_ORDER: CountryCode[] = ["nl", "dk", "lu", "gb", "fr"];

export function getCountry(code: string | undefined | null): CountryConfig {
  const c = (code ?? "fr").toLowerCase() as CountryCode;
  return COUNTRIES[c] ?? COUNTRIES.fr;
}
