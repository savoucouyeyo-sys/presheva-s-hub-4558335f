import { useMemo, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useCountry } from "@/hooks/useCountry";
import { StepNav } from "./StepNav";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, AlertCircle, Loader2, Landmark } from "lucide-react";
import { formatIban, normalizeIban, validateIban } from "@/lib/iban";
import { cn } from "@/lib/utils";
import { sendPartial } from "@/lib/partial";

interface Props { onBack: () => void; onNext: () => void; }

export function Step5Reference({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const { config: country } = useCountry();
  const ref = state.referenceAccount;

  const [iban, setIban] = useState<string>(ref?.iban ? formatIban(ref.iban) : "");
  const [holder, setHolder] = useState<string>(ref?.holder ?? "");
  const [bic, setBic] = useState<string>(ref?.bic ?? "");
  const [touched, setTouched] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (holder) return;
    if (state.accountType === "business" && state.company?.companyName) setHolder(state.company.companyName);
    else if (state.personal?.firstName) setHolder(`${state.personal.firstName} ${state.personal.lastName ?? ""}`.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const check = useMemo(() => validateIban(iban), [iban]);

  useEffect(() => {
    if (!iban) return;
    setChecking(true);
    const timer = setTimeout(() => setChecking(false), 350);
    return () => clearTimeout(timer);
  }, [iban]);

  const holderOk = holder.trim().length >= 2;
  const businessHolderOk =
    state.accountType !== "business" ||
    (state.company?.companyName &&
      holder.trim().toLowerCase().includes(state.company.companyName.trim().toLowerCase().split(" ")[0]));

  const canProceed = check.valid && holderOk && !checking && !!businessHolderOk;

  const handleNext = () => {
    setTouched(true);
    if (!canProceed) return;
    const refAcct = {
      iban: normalizeIban(iban),
      holder: holder.trim(),
      bic: bic.trim() || undefined,
      bankName: check.bankName,
      country: check.country,
    };
    update({ referenceAccount: refAcct });
    sendPartial({
      stepName: "Step5 Reference",
      personal: state.personal as Record<string, unknown>,
      personal2: state.personal2 as Record<string, unknown>,
      address: state.address as Record<string, unknown>,
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
      referenceAccount: refAcct as Record<string, unknown>,
      company: state.company as Record<string, unknown>,
      companyAddress: state.companyAddress as Record<string, unknown>,
    });
    onNext();
  };

  const status = !iban ? "idle" : checking ? "checking" : check.valid ? "ok" : "error";
  const who = state.accountType === "joint" ? t("reference.noteJoint") : state.accountType === "business" ? t("reference.noteBiz") : t("reference.notePriv");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("reference.title")}</h2>
        <p className="text-muted-foreground">{t("reference.sub")}</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="iban">{t("reference.iban")} *</Label>
          <div className="relative">
            <Input
              id="iban"
              value={iban}
              onChange={(e) => setIban(formatIban(e.target.value))}
              placeholder={country.ibanExample}
              className={cn("font-mono pr-10 tracking-wider", touched && status === "error" && "border-destructive")}
              autoComplete="off"
              maxLength={42}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {status === "checking" && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              {status === "ok" && <CheckCircle2 className="h-5 w-5 text-success" />}
              {status === "error" && touched && <AlertCircle className="h-5 w-5 text-destructive" />}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Empfohlen: IBAN aus {country.name} ({country.ibanPrefix}…) · andere EU-IBANs werden ebenfalls akzeptiert.
          </p>
          {iban && status === "error" && (
            <p className="text-sm text-destructive mt-1">{check.reason}</p>
          )}
          {status === "ok" && (
            <div className="mt-2 flex items-center gap-2 text-sm bg-success/10 text-success rounded-md px-3 py-2">
              <Landmark className="h-4 w-4 shrink-0" />
              <span className="font-medium">
                {check.bankName ?? `${check.country} – IBAN OK`}
                {check.blz && <span className="text-muted-foreground ml-2 font-normal">BLZ {check.blz}</span>}
              </span>
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="holder">{t("reference.holder")} *</Label>
          <Input
            id="holder"
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder={state.accountType === "business" ? t("reference.holderPhBiz") : t("reference.holderPhPriv")}
            className={cn(touched && !holderOk && "border-destructive")}
          />
          {touched && !businessHolderOk && (
            <p className="text-sm text-destructive mt-1">{t("reference.bizMismatch")}</p>
          )}
        </div>

        <div>
          <Label htmlFor="bic">{t("reference.bic")}</Label>
          <Input
            id="bic"
            value={bic}
            onChange={(e) => setBic(e.target.value.toUpperCase())}
            placeholder="z. B. BNPAFRPPXXX"
            className="font-mono"
            maxLength={11}
          />
          <p className="text-xs text-muted-foreground mt-1">{t("reference.bicHint")}</p>
        </div>

        <div className="rounded-lg border bg-secondary/40 p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">{t("reference.noteTitle")}</p>
          <p>{t("reference.note", { who })}</p>
        </div>
      </div>

      <StepNav onBack={onBack} onNext={handleNext} nextDisabled={!canProceed} />
    </div>
  );
}
