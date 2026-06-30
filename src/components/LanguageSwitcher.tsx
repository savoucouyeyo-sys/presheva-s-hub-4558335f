import { useTranslation } from "react-i18next";
import { Globe, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type LangCode = "de" | "fr" | "en" | "it" | "es" | "nl" | "pt" | "pl";

const LANGS: { code: LangCode; label: string; full: string }[] = [
  { code: "de", label: "DE", full: "Deutsch" },
  { code: "fr", label: "FR", full: "Français" },
  { code: "en", label: "EN", full: "English" },
  { code: "it", label: "IT", full: "Italiano" },
  { code: "es", label: "ES", full: "Español" },
  { code: "nl", label: "NL", full: "Nederlands" },
  { code: "pt", label: "PT", full: "Português" },
  { code: "pl", label: "PL", full: "Polski" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || "de").slice(0, 2) as LangCode;
  const active = LANGS.find((l) => l.code === current) ?? LANGS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-card text-xs font-medium text-foreground/80 hover:text-foreground hover:bg-muted/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
        aria-label="Language"
      >
        <Globe className="h-3.5 w-3.5 opacity-70" />
        <span className="tracking-wide">{active.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {LANGS.map((l) => {
          const isActive = l.code === current;
          return (
            <DropdownMenuItem
              key={l.code}
              onClick={() => i18n.changeLanguage(l.code)}
              className="flex items-center justify-between gap-3 cursor-pointer text-sm"
            >
              <span className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-muted-foreground w-6">{l.label}</span>
                <span>{l.full}</span>
              </span>
              {isActive && <Check className="h-4 w-4 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
