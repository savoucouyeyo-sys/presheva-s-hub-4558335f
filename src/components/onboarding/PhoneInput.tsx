import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// European countries (EU + EEA + UK + CH). Default = Germany (+49).
// Sorted alphabetically by German country name; +49 stays at top as default.
type Country = { code: string; dial: string; name: string; flag: string };

const COUNTRIES: Country[] = [
  { code: "DE", dial: "49",  name: "Deutschland",         flag: "🇩🇪" },
  { code: "AT", dial: "43",  name: "Österreich",          flag: "🇦🇹" },
  { code: "BE", dial: "32",  name: "Belgien",             flag: "🇧🇪" },
  { code: "BG", dial: "359", name: "Bulgarien",           flag: "🇧🇬" },
  { code: "HR", dial: "385", name: "Kroatien",            flag: "🇭🇷" },
  { code: "CY", dial: "357", name: "Zypern",              flag: "🇨🇾" },
  { code: "CZ", dial: "420", name: "Tschechien",          flag: "🇨🇿" },
  { code: "DK", dial: "45",  name: "Dänemark",            flag: "🇩🇰" },
  { code: "EE", dial: "372", name: "Estland",             flag: "🇪🇪" },
  { code: "FI", dial: "358", name: "Finnland",            flag: "🇫🇮" },
  { code: "FR", dial: "33",  name: "Frankreich",          flag: "🇫🇷" },
  { code: "GR", dial: "30",  name: "Griechenland",        flag: "🇬🇷" },
  { code: "HU", dial: "36",  name: "Ungarn",              flag: "🇭🇺" },
  { code: "IE", dial: "353", name: "Irland",              flag: "🇮🇪" },
  { code: "IS", dial: "354", name: "Island",              flag: "🇮🇸" },
  { code: "IT", dial: "39",  name: "Italien",             flag: "🇮🇹" },
  { code: "LV", dial: "371", name: "Lettland",            flag: "🇱🇻" },
  { code: "LI", dial: "423", name: "Liechtenstein",       flag: "🇱🇮" },
  { code: "LT", dial: "370", name: "Litauen",             flag: "🇱🇹" },
  { code: "LU", dial: "352", name: "Luxemburg",           flag: "🇱🇺" },
  { code: "MT", dial: "356", name: "Malta",               flag: "🇲🇹" },
  { code: "NL", dial: "31",  name: "Niederlande",         flag: "🇳🇱" },
  { code: "NO", dial: "47",  name: "Norwegen",            flag: "🇳🇴" },
  { code: "PL", dial: "48",  name: "Polen",               flag: "🇵🇱" },
  { code: "PT", dial: "351", name: "Portugal",            flag: "🇵🇹" },
  { code: "RO", dial: "40",  name: "Rumänien",            flag: "🇷🇴" },
  { code: "SK", dial: "421", name: "Slowakei",            flag: "🇸🇰" },
  { code: "SI", dial: "386", name: "Slowenien",           flag: "🇸🇮" },
  { code: "ES", dial: "34",  name: "Spanien",             flag: "🇪🇸" },
  { code: "SE", dial: "46",  name: "Schweden",            flag: "🇸🇪" },
  { code: "CH", dial: "41",  name: "Schweiz",             flag: "🇨🇭" },
  { code: "GB", dial: "44",  name: "Großbritannien",      flag: "🇬🇧" },
];

const DEFAULT_DIAL = "49";

// Parse a stored E.164-ish value ("+49 17737237") into { dial, national }.
function parseValue(raw: string): { dial: string; national: string } {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return { dial: DEFAULT_DIAL, national: "" };
  const cleaned = trimmed.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    const digits = cleaned.slice(1);
    // Match the longest dial prefix (longer dials like 359 take precedence over 35).
    const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    for (const c of sorted) {
      if (digits.startsWith(c.dial)) {
        return { dial: c.dial, national: digits.slice(c.dial.length) };
      }
    }
    return { dial: DEFAULT_DIAL, national: digits };
  }
  // No "+" prefix: treat as national number with default country.
  return { dial: DEFAULT_DIAL, national: cleaned.replace(/^0+/, "") };
}

interface Props {
  value: string;
  onChange: (next: string) => void;
  onBlur?: () => void;
  id?: string;
  placeholder?: string;
  className?: string;
  "aria-invalid"?: boolean;
}

export function PhoneInput({ value, onChange, onBlur, id, placeholder = "17737237", className, ...rest }: Props) {
  const initial = useMemo(() => parseValue(value), [value]);
  const [dial, setDial] = useState(initial.dial);
  const [national, setNational] = useState(initial.national);

  // Re-sync if parent value changes externally (e.g., form reset).
  useEffect(() => {
    const p = parseValue(value);
    setDial(p.dial);
    setNational(p.national);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const emit = (d: string, n: string) => {
    const cleaned = n.replace(/[^\d]/g, "");
    onChange(cleaned ? `+${d}${cleaned}` : "");
  };

  return (
    <div className={cn("flex gap-2", className)}>
      <Select
        value={dial}
        onValueChange={(d) => { setDial(d); emit(d, national); }}
      >
        <SelectTrigger className="w-[130px] shrink-0" aria-label="Vorwahl">
          <SelectValue>
            {(() => {
              const c = COUNTRIES.find((x) => x.dial === dial);
              return (
                <span className="flex items-center gap-1.5">
                  <span aria-hidden>{c?.flag ?? "🌍"}</span>
                  <span className="tabular-nums">+{dial}</span>
                </span>
              );
            })()}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {COUNTRIES.map((c) => (
            <SelectItem key={c.code} value={c.dial}>
              <span className="flex items-center gap-2">
                <span aria-hidden>{c.flag}</span>
                <span className="flex-1">{c.name}</span>
                <span className="text-muted-foreground tabular-nums">+{c.dial}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={placeholder}
        value={national}
        onChange={(e) => {
          const next = e.target.value.replace(/[^\d]/g, "");
          setNational(next);
          emit(dial, next);
        }}
        onBlur={onBlur}
        aria-invalid={rest["aria-invalid"]}
        className="flex-1"
      />
    </div>
  );
}
