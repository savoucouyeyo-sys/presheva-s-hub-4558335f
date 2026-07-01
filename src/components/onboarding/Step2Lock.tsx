import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useCountry } from "@/hooks/useCountry";
import { fmtMoney, fmtPct } from "@/lib/calc";
import { StepNav } from "./StepNav";
import { Shield, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DepositGuaranteeBadge } from "@/components/DepositGuaranteeBadge";

interface Props { onBack: () => void; onNext: () => void; }

export function Step2Lock({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const { config: country } = useCountry();
  const money = (v: number) => fmtMoney(v, country.currency, country.locale);
  const { toast } = useToast();

  const handleLock = () => {
    update({ locked: true });
    toast({ title: t("step2.toastTitle"), description: t("step2.toastDesc") });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("step2.title")}</h2>
        <p className="text-muted-foreground">{t("step2.sub")}</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <Row label={t("step2.product")} value={state.product === "festgeld" ? t("step1.productFest") : t("step1.productTag")} />
          {state.product === "festgeld" && <Row label={t("step2.term")} value={`${state.term} ${t("step1.months")}`} />}
          <Row label={t("step2.amount")} value={money(state.amount)} />
          <Row label={t("step2.rate")} value={fmtPct(state.rate)} highlight />
          <Row label={t("step2.interest")} value={money(state.interest)} highlight />
          <div className="border-t pt-4">
            <Row label={t("step2.total")} value={money(state.total)} bold />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 rounded-lg bg-accent p-4">
        <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm">
          <div className="font-medium text-accent-foreground">{t("step2.guaranteeTitle")}</div>
          <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {t("step2.guaranteeDesc")}
          </div>
        </div>
      </div>

      <DepositGuaranteeBadge />

      <StepNav onBack={onBack} onNext={handleLock} nextLabel={t("step2.nextLabel")} />
    </div>
  );
}

function Row({ label, value, highlight, bold }: { label: string; value: string; highlight?: boolean; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className={`${bold ? "text-xl font-bold" : "font-semibold"} ${highlight ? "text-primary" : ""}`}>{value}</span>
    </div>
  );
}
