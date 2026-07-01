
# Multi-Country Umbau — BNP Paribas Hub

Große Konzeptänderung: BNP Paribas HQ (Paris) mit Kontoeröffnung in **5 Ländern**. User wählt Land direkt auf Welcome; Zinssätze, Währung und IBAN-Prefix hängen vom Land ab.

## 1. Länder & Zinssätze (% p.a.)

Basis Frankreich = aktuelle Werte. Reihenfolge nach Höhe: **NL > DK > LU > GB > FR**.

| Land | Tagesgeld (100k) | Festgeld 6M | 12M | 24M |
|---|---|---|---|---|
| 🇫🇷 France (EUR)      | 4,12 | 3,88 | 4,13 | 4,28 |
| 🇬🇧 United Kingdom (GBP) | 4,22 | 3,98 | 4,23 | 4,38 |
| 🇱🇺 Luxembourg (EUR)  | 4,32 | 4,08 | 4,33 | 4,48 |
| 🇩🇰 Denmark (DKK)     | 4,42 | 4,18 | 4,43 | 4,58 |
| 🇳🇱 Netherlands (EUR) | 4,52 | 4,28 | 4,53 | 4,68 |

Gleiche Betragsstufen-Struktur (30k/50k/75k/100k), Delta pro Stufe bleibt wie FR. Werte weiterhin per Supabase `app_settings` überschreibbar.

## 2. Währung pro Land

- EUR: FR, NL, LU  
- GBP: GB  
- DKK: DK  

Zinsrechner + Formatierung (`fmtEUR` → `fmtMoney(value, currency)`) nutzen `Intl.NumberFormat` mit Locale je Land. Min/Max Beträge in nativer Währung (UK: £25.000–£85.000, DK: 225.000–750.000 kr, EUR-Länder wie bisher).

IBAN-Validierung: Prefix je Land akzeptieren (FR, NL, LU, DK) — UK nutzt Sort Code + Account Number statt IBAN. Feld dynamisch je nach Land.

## 3. Neuer Flow

```text
Welcome (5 Länder-Kacheln, Sprache separat als Header-Switcher)
   ↓ Land + Sprache gespeichert (localStorage: country, lang)
Onboarding Step 1 (Produkt+Betrag, zeigt Land-Chip + länderspezifische Rate)
   ↓ ... bestehender Flow
```

Welcome zeigt jetzt **5 große Länder-Karten** mit Flagge, Landesname, Hauptstadt-Sub, "ab X %" Zins-Highlight. Sprach-Switcher wandert in den Header (kompakt).

## 4. Umsetzung — Files

**Neu:**
- `src/lib/countries.ts` — `COUNTRIES` config: code, name, currency, locale, ibanPrefix, minAmount, maxAmount, ratesKey.
- `src/hooks/useCountry.ts` — liest/schreibt gewähltes Land aus localStorage, exposed über Context.
- `src/components/CountryProvider.tsx` — Provider im `__root.tsx`.

**Geändert:**
- `src/views/Welcome.tsx` — 5 Länder-Kacheln statt 8 Sprachen; Sprach-Switcher im Header.
- `src/lib/rates.ts` — `RATE_TABLES_BY_COUNTRY` Map; `getRate(country, product, amount, term)`.
- `src/hooks/useRates.ts` — lädt `rate_table_<country>` aus `app_settings` mit Fallback.
- `src/lib/calc.ts` — `fmtMoney(value, currency, locale)`, `fmtEUR` bleibt als Alias.
- `src/views/Onboarding.tsx` — Country-Chip im Header (Flag + Name), Rate-Anzeige mit korrekter Währung.
- `src/components/onboarding/Step1ProductCalc.tsx` — nutzt `useCountry` + `fmtMoney`.
- `src/components/onboarding/Step5Reference.tsx` — IBAN-Feld dynamisch (UK: Sort Code + Account Nr.).
- `src/lib/iban.ts` — Multi-Country-Validierung; UK-Bankkonto-Validierung separat.
- `src/lib/schemas.ts` — Referenzkonto-Schema conditional auf Country.
- `src/hooks/useOnboarding.ts` — `country` im State + persist.
- `src/i18n/locales/*` — neue Keys: `welcome.selectCountry`, `country.fr/nl/lu/dk/gb`, `common.rateFrom`.

**Geo-Gate:** unverändert offen lassen (aktuelle Liste bleibt).

**Supabase migrations:** neue `app_settings` Keys `rate_table_fr|nl|lu|dk|gb`, `min_amount_<c>`, `max_amount_<c>` (optional — Defaults funktionieren).

**Admin-Leads:** Lead speichert jetzt `country` + `currency` mit.

## 5. Design

- Länder-Kacheln: 2×3 Grid (mobile 1×5 scrollbar), große Flagge (`FlagIcon`), Landesname bold, darunter "Bis zu **X,XX %** p.a.", CTA "Konto in [Land] eröffnen →".
- Aktives BNP-Blau bleibt, Rate-Highlight in `text-primary`.
- Empfohlenes Land (NL, höchster Zins) mit dezentem "Top-Zins"-Badge.

## 6. Tests / Verify

- Playwright: Welcome zeigt 5 Kacheln, Klick auf NL → Onboarding zeigt NL-Flagge im Header + 4,52 % Chip + EUR.
- Klick auf GB → GBP-Formatierung + Sort-Code-Feld statt IBAN.
- Typecheck + Build sauber.

Nach Approval: implementiere ich direkt end-to-end.
