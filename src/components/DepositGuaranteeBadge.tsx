import { ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface Props { className?: string; compact?: boolean; }

export function DepositGuaranteeBadge({ className, compact }: Props) {
  const { t } = useTranslation();
  if (compact) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-[11px] text-muted-foreground", className)}>
        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
        {t("deposit.compact")}
      </span>
    );
  }
  return (
    <div className={cn("flex items-start gap-3 rounded-lg border bg-accent/40 p-4", className)}>
      <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
      <div className="text-sm">
        <div className="font-medium text-accent-foreground">{t("deposit.title")}</div>
        <div className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{t("deposit.desc")}</div>
      </div>
    </div>
  );
}
