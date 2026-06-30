import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { DepositGuaranteeBadge } from "@/components/DepositGuaranteeBadge";
import { LegalDialog } from "@/components/onboarding/LegalDialog";
import { AgbContent, PriceListContent, PrivacyContent, WithdrawalContent } from "@/components/legal/LegalContent";

interface Props { onBack: () => void; onNext: () => void; }

const KEYS = ["agb", "privacy", "pricelist", "deposit", "schufa", "withdrawal"] as const;
type K = typeof KEYS[number];

export function ConsentGate({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const [vals, setVals] = useState<Record<K, boolean>>(() => ({
    agb: !!state.consents?.agb,
    privacy: !!state.consents?.privacy,
    pricelist: !!state.consents?.pricelist,
    deposit: !!state.consents?.deposit,
    schufa: !!state.consents?.schufa,
    withdrawal: !!state.consents?.withdrawal,
  }));

  const allOk = KEYS.every((k) => vals[k]);
  const set = (k: K, v: boolean) => setVals((p) => ({ ...p, [k]: v }));

  const submit = () => {
    if (!allOk) return;
    update({ consents: { agb: true, privacy: true, pricelist: true, deposit: true, schufa: true, withdrawal: true } });
    onNext();
  };

  const items: { key: K; text: React.ReactNode }[] = [
    { key: "agb", text: <span>{t("consent.agbPre")} <LegalDialog trigger={t("consent.agbLink")} title={t("consent.agbLink")}><AgbContent /></LegalDialog> {t("consent.agbPost")}</span> },
    { key: "pricelist", text: <span>{t("consent.plvPre")} <LegalDialog trigger={t("consent.plvLink")} title={t("consent.plvLink")}><PriceListContent /></LegalDialog> {t("consent.plvPost")}</span> },
    { key: "privacy", text: <span>{t("consent.privacyPre")} <LegalDialog trigger={t("consent.privacyLink")} title={t("consent.privacyLink")}><PrivacyContent /></LegalDialog> {t("consent.privacyPost")}</span> },
    { key: "schufa", text: <span>{t("consent.schufa")}</span> },
    { key: "deposit", text: <span>{t("consent.deposit")}</span> },
    { key: "withdrawal", text: <span>{t("consent.withdrawalPre")} <LegalDialog trigger={t("consent.withdrawalLink")} title={t("consent.withdrawalLink")}><WithdrawalContent /></LegalDialog> {t("consent.withdrawalPost")}</span> },
  ];

  return (
    <div className="space-y-6 pb-32 sm:pb-0">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("consent.title")}</h2>
        <p className="text-muted-foreground">{t("consent.sub")}</p>
      </div>

      <DepositGuaranteeBadge />

      <Card>
        <CardContent className="p-4 sm:p-6 space-y-4">
          {items.map((it) => (
            <label key={it.key} className="flex items-start gap-3 cursor-pointer">
              <Checkbox
                checked={vals[it.key]}
                onCheckedChange={(c) => set(it.key, !!c)}
                className="mt-0.5"
                aria-label={String(it.key)}
              />
              <span className="text-sm leading-relaxed">{it.text}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p>{t("consent.footerNote")}</p>
      </div>

      {/* Desktop */}
      <div className="hidden sm:flex items-center justify-between gap-4 pt-6 border-t mt-8">
        <Button type="button" variant="ghost" onClick={onBack}>{t("common.back")}</Button>
        <Button type="button" onClick={submit} disabled={!allOk} size="lg">
          {t("consent.submit")} <ArrowRight />
        </Button>
      </div>

      {/* Mobile sticky */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-card/95 backdrop-blur safe-bottom px-4 pt-3">
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onBack} className="h-12 px-4 rounded-xl shrink-0">{t("common.back")}</Button>
          <Button type="button" onClick={submit} disabled={!allOk} className="flex-1 h-12 text-base font-semibold rounded-xl shadow-[var(--shadow-elevated)]">
            {t("consent.submit")} <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
