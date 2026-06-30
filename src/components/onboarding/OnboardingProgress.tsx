import { Progress } from "@/components/ui/progress";
import { useTranslation } from "react-i18next";
import { Cloud, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  step: number;
  total: number;
  saved?: boolean;
}

/**
 * Dezente Progressbar oben im Onboarding + Auto-Save-Indikator.
 * Keine Schritt-Zahlen — nur visueller Fortschritt.
 */
export function OnboardingProgress({ step, total, saved }: Props) {
  const { t } = useTranslation();
  const pct = Math.round(((step + 1) / total) * 100);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    setShowSaved(true);
    const id = setTimeout(() => setShowSaved(false), 1800);
    return () => clearTimeout(id);
  }, [saved]);

  return (
    <div className="container max-w-3xl px-3 sm:px-4 pt-3">
      <div className="flex items-center gap-3">
        <Progress value={pct} className="h-1.5 flex-1" />
        <div
          className={cn(
            "flex items-center gap-1.5 text-[11px] text-muted-foreground transition-opacity duration-300 shrink-0 min-w-[80px] justify-end",
            showSaved ? "opacity-100" : "opacity-0"
          )}
          aria-live="polite"
        >
          <Check className="h-3.5 w-3.5 text-success" />
          <span>{t("common.autoSaved", { defaultValue: "Gespeichert" })}</span>
        </div>
      </div>
    </div>
  );
}
