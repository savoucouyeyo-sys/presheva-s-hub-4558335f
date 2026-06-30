import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Briefcase, Wallet, AlertTriangle } from "lucide-react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { complianceSchema, type ComplianceData, OCCUPATION_OPTIONS, INDUSTRY_OPTIONS } from "@/lib/schemas";
import { StepNav } from "./StepNav";

interface Props { onBack: () => void; onNext: () => void; }

export function StepCompliance({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const c = state.compliance;
  const fallbackTaxRes = state.address?.taxResidency ?? state.address?.country ?? "Deutschland";

  const form = useForm<ComplianceData>({
    resolver: zodResolver(complianceSchema),
    mode: "onBlur",
    defaultValues: {
      taxResidency: c?.taxResidency ?? fallbackTaxRes,
      usPerson: (c?.usPerson as ComplianceData["usPerson"]) ?? "no",
      pep: (c?.pep as ComplianceData["pep"]) ?? "no",
      pepDetails: c?.pepDetails ?? "",
      occupation: c?.occupation ?? "",
      occupationOther: c?.occupationOther ?? "",
      industry: c?.industry ?? "",
      industryOther: c?.industryOther ?? "",
      incomeRange: (c?.incomeRange as ComplianceData["incomeRange"]) ?? "30to60k",
      fundsOrigin: (c?.fundsOrigin as ComplianceData["fundsOrigin"]) ?? "salary",
      fundsOriginDetails: c?.fundsOriginDetails ?? "",
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = form;
  const usPerson = watch("usPerson");
  const pep = watch("pep");
  const fundsOrigin = watch("fundsOrigin");
  const incomeRange = watch("incomeRange");
  const occupation = watch("occupation");
  const industry = watch("industry");

  const submit = handleSubmit((data) => {
    update({ compliance: data });
    onNext();
  });

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("compliance.title")}</h2>
        <p className="text-muted-foreground">{t("compliance.sub")}</p>
      </div>

      {/* Steuer */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-primary" /> {t("compliance.taxBlock")}</div>
          <Field label={t("compliance.taxRes")} err={errors.taxResidency?.message}>
            <Input {...register("taxResidency")} />
          </Field>

          <div>
            <Label className="mb-2 block">{t("compliance.usPerson")}</Label>
            <RadioGroup value={usPerson} onValueChange={(v) => setValue("usPerson", v as "yes" | "no", { shouldValidate: true })} className="flex gap-6">
              <RadioOpt id="us-no" value="no" label={t("common.no", { defaultValue: "Nein" })} />
              <RadioOpt id="us-yes" value="yes" label={t("common.yes", { defaultValue: "Ja" })} />
            </RadioGroup>
            <p className="text-xs text-muted-foreground mt-1">{t("compliance.usHint")}</p>
          </div>
        </CardContent>
      </Card>

      {/* PEP */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-5 w-5 text-primary" /> {t("compliance.pepBlock")}</div>
          <p className="text-sm text-muted-foreground -mt-1">{t("compliance.pepHint")}</p>
          <RadioGroup value={pep} onValueChange={(v) => setValue("pep", v as "yes" | "no", { shouldValidate: true })} className="flex gap-6">
            <RadioOpt id="pep-no" value="no" label={t("common.no", { defaultValue: "Nein" })} />
            <RadioOpt id="pep-yes" value="yes" label={t("common.yes", { defaultValue: "Ja" })} />
          </RadioGroup>
          {pep === "yes" && (
            <Field label={t("compliance.pepDetails")} err={errors.pepDetails?.message}>
              <Textarea {...register("pepDetails")} rows={2} placeholder={t("compliance.pepPh")} />
            </Field>
          )}
        </CardContent>
      </Card>

      {/* Beruf / Einkommen */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 font-semibold"><Briefcase className="h-5 w-5 text-primary" /> {t("compliance.workBlock")}</div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t("compliance.occupation")} err={errors.occupation?.message}>
              <Select value={occupation} onValueChange={(v) => setValue("occupation", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder={t("compliance.selectPh")} /></SelectTrigger>
                <SelectContent>
                  {OCCUPATION_OPTIONS.map((k) => (
                    <SelectItem key={k} value={k}>{t(`compliance.occ.${k}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("compliance.industry")} err={errors.industry?.message}>
              <Select value={industry} onValueChange={(v) => setValue("industry", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder={t("compliance.selectPh")} /></SelectTrigger>
                <SelectContent>
                  {INDUSTRY_OPTIONS.map((k) => (
                    <SelectItem key={k} value={k}>{t(`compliance.ind.${k}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {occupation === "other" && (
              <Field label={t("compliance.otherSpecify")} err={errors.occupationOther?.message}>
                <Input {...register("occupationOther")} />
              </Field>
            )}
            {industry === "other" && (
              <Field label={t("compliance.otherSpecify")} err={errors.industryOther?.message}>
                <Input {...register("industryOther")} />
              </Field>
            )}
            <Field label={t("compliance.income")} err={errors.incomeRange?.message}>
              <Select value={incomeRange} onValueChange={(v) => setValue("incomeRange", v as ComplianceData["incomeRange"], { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="lt30k">{t("compliance.incLt30")}</SelectItem>
                  <SelectItem value="30to60k">{t("compliance.inc30_60")}</SelectItem>
                  <SelectItem value="60to100k">{t("compliance.inc60_100")}</SelectItem>
                  <SelectItem value="100to250k">{t("compliance.inc100_250")}</SelectItem>
                  <SelectItem value="gt250k">{t("compliance.incGt250")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 font-semibold"><Wallet className="h-5 w-5 text-primary" /> {t("compliance.fundsBlock")}</div>
          <p className="text-sm text-muted-foreground -mt-1">{t("compliance.fundsHint")}</p>
          <Field label={t("compliance.fundsOrigin")} err={errors.fundsOrigin?.message}>
            <Select value={fundsOrigin} onValueChange={(v) => setValue("fundsOrigin", v as ComplianceData["fundsOrigin"], { shouldValidate: true })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="salary">{t("compliance.fSalary")}</SelectItem>
                <SelectItem value="savings">{t("compliance.fSavings")}</SelectItem>
                <SelectItem value="inheritance">{t("compliance.fInheritance")}</SelectItem>
                <SelectItem value="sale">{t("compliance.fSale")}</SelectItem>
                <SelectItem value="business">{t("compliance.fBusiness")}</SelectItem>
                <SelectItem value="other">{t("compliance.fOther")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          {fundsOrigin === "other" && (
            <Field label={t("compliance.fundsDetails")} err={errors.fundsOriginDetails?.message}>
              <Textarea {...register("fundsOriginDetails")} rows={2} />
            </Field>
          )}
        </CardContent>
      </Card>

      <StepNav onBack={onBack} onNext={submit} />
    </form>
  );
}

function RadioOpt({ id, value, label }: { id: string; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <RadioGroupItem id={id} value={value} />
      <Label htmlFor={id} className="cursor-pointer">{label}</Label>
    </div>
  );
}

function Field({ label, err, children }: { label: string; err?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {err && <p className="text-xs text-destructive mt-1">{err}</p>}
    </div>
  );
}
