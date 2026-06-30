import { useTranslation } from "react-i18next";
import { useOnboarding, type AccountType } from "@/hooks/useOnboarding";
import { StepNav } from "./StepNav";
import { User, Users, Building2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { onBack: () => void; onNext: () => void; }

export function Step2AccountType({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const selected = state.accountType;

  const types: { id: AccountType; title: string; desc: string; details: string; icon: typeof User }[] = [
    { id: "private", title: t("account.privateTitle"), desc: t("account.privateDesc"), details: t("account.privateDetails"), icon: User },
    { id: "joint", title: t("account.jointTitle"), desc: t("account.jointDesc"), details: t("account.jointDetails"), icon: Users },
    { id: "business", title: t("account.bizTitle"), desc: t("account.bizDesc"), details: t("account.bizDetails"), icon: Building2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("account.title")}</h2>
        <p className="text-muted-foreground">{t("account.sub")}</p>
      </div>

      <div className="grid gap-4">
        {types.map((tt) => {
          const Icon = tt.icon;
          const sel = selected === tt.id;
          return (
            <button
              key={tt.id}
              type="button"
              onClick={() => update({ accountType: tt.id })}
              className={cn(
                "text-left rounded-xl border-2 p-5 transition-all bg-card flex items-start gap-4",
                sel ? "border-primary shadow-[var(--shadow-card)]" : "border-border hover:border-primary/40"
              )}
            >
              <div className={cn(
                "h-12 w-12 shrink-0 rounded-lg flex items-center justify-center",
                sel ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"
              )}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold">{tt.title}</div>
                  {sel && <Check className="h-5 w-5 text-primary" />}
                </div>
                <div className="text-sm text-primary/80 font-medium mt-0.5">{tt.desc}</div>
                <div className="text-sm text-muted-foreground mt-1">{tt.details}</div>
              </div>
            </button>
          );
        })}
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!selected} />
    </div>
  );
}
