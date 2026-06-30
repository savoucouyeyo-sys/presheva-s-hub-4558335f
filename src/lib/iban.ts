// IBAN-Validierung (mod-97) + länderspezifische Längenprüfung.
// Eine kleine Auswahl Bundesbank-BLZ → Bankname (Top-Banken DE).

const IBAN_LENGTHS: Record<string, number> = {
  AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18, EE: 20,
  ES: 24, FI: 18, FR: 27, GB: 22, GR: 27, HR: 21, HU: 28, IE: 22, IS: 26,
  IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MT: 31, NL: 18, NO: 15, PL: 28,
  PT: 25, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27, TR: 26,
};

const DE_BLZ_BANKS: Record<string, string> = {
  "10000000": "Deutsche Bundesbank Berlin",
  "10010010": "Postbank / DSL Berlin",
  "10010424": "ING-DiBa Frankfurt",
  "10011001": "N26 Bank Berlin",
  "10070000": "Deutsche Bank Berlin",
  "10070024": "Deutsche Bank PGK Berlin",
  "10080000": "Commerzbank Berlin",
  "12030000": "DKB Deutsche Kreditbank Berlin",
  "20041111": "comdirect Quickborn",
  "20041144": "comdirect Quickborn",
  "20070000": "Deutsche Bank Hamburg",
  "20080000": "Commerzbank Hamburg",
  "30060601": "Apo-Bank Düsseldorf",
  "30070024": "Deutsche Bank Düsseldorf",
  "37040044": "Commerzbank Köln",
  "37070060": "Deutsche Bank Köln",
  "50010517": "ING-DiBa Frankfurt",
  "50050201": "Frankfurter Sparkasse",
  "50070010": "Deutsche Bank Frankfurt",
  "50070024": "Deutsche Bank Frankfurt",
  "50080000": "Commerzbank Frankfurt",
  "60050101": "BW-Bank Stuttgart",
  "70020270": "UniCredit / HypoVereinsbank München",
  "70070010": "Deutsche Bank München",
  "70070024": "Deutsche Bank München",
  "70080000": "Commerzbank München",
  "76026000": "Sparda-Bank Nürnberg",
  "10120100": "BNP Paribas",
  "51210600": "BNP Paribas",
  "30310400": "Consorsbank / BNP Paribas Nürnberg",
};

export function normalizeIban(input: string): string {
  return (input || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatIban(input: string): string {
  return normalizeIban(input).replace(/(.{4})/g, "$1 ").trim();
}

function mod97(iban: string): number {
  // Move first 4 chars to the end, replace letters with numbers (A=10..Z=35), then mod 97.
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let expanded = "";
  for (const ch of rearranged) {
    if (ch >= "0" && ch <= "9") expanded += ch;
    else expanded += String(ch.charCodeAt(0) - 55);
  }
  // Compute mod 97 in chunks to avoid BigInt
  let remainder = 0;
  for (let i = 0; i < expanded.length; i += 7) {
    const chunk = String(remainder) + expanded.substring(i, i + 7);
    remainder = parseInt(chunk, 10) % 97;
  }
  return remainder;
}

export interface IbanCheck {
  valid: boolean;
  country?: string;
  bankName?: string;
  blz?: string;
  reason?: string;
}

export function validateIban(input: string): IbanCheck {
  const iban = normalizeIban(input);
  if (iban.length < 5) return { valid: false, reason: "IBAN zu kurz" };
  const country = iban.slice(0, 2);
  if (!/^[A-Z]{2}$/.test(country)) return { valid: false, reason: "Ungültiger Ländercode" };
  const expectedLen = IBAN_LENGTHS[country];
  if (!expectedLen) return { valid: false, reason: `Land ${country} nicht unterstützt` };
  if (iban.length !== expectedLen) {
    return { valid: false, country, reason: `IBAN für ${country} muss ${expectedLen} Zeichen haben` };
  }
  if (mod97(iban) !== 1) return { valid: false, country, reason: "Prüfsumme falsch" };

  let blz: string | undefined;
  let bankName: string | undefined;
  if (country === "DE") {
    blz = iban.slice(4, 12);
    bankName = DE_BLZ_BANKS[blz];
  }
  return { valid: true, country, blz, bankName };
}
