import { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOnboarding } from "@/hooks/useOnboarding";
import { personalSchema, companySchema, addressSchema, type PersonalData, type CompanyData, type AddressData } from "@/lib/schemas";
import { sendPartial } from "@/lib/partial";
import { StepNav } from "./StepNav";
import { Check, User, Building2 } from "lucide-react";
import { PhoneInput } from "./PhoneInput";

interface Props { onBack: () => void; onNext: () => void; }

export function Step3Personal({ onBack, onNext }: Props) {
  const { state } = useOnboarding();
  const type = state.accountType ?? "private";
  if (type === "business") return <BusinessForm onBack={onBack} onNext={onNext} />;
  if (type === "joint") return <JointForm onBack={onBack} onNext={onNext} />;
  return <PrivateForm onBack={onBack} onNext={onNext} />;
}

function PrivateForm({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const form = usePersonalForm(state.personal);
  const addrForm = useAddressForm(state.address);

  const onContinue = async () => {
    const okP = await form.trigger();
    const okA = await addrForm.trigger();
    if (!okP || !okA) return;
    const personal = form.getValues();
    const address = addrForm.getValues();
    update({ personal, address });
    sendPartial({
      stepName: "Step3 Personal+Address (private)",
      personal,
      address,
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("personal.titlePrivate")}</h2>
        <p className="text-muted-foreground">{t("personal.subPrivate")}</p>
      </div>
      <PersonalFields form={form} />
      <div className="pt-2">
        <h3 className="text-lg font-semibold mb-3">{t("address.titlePrivate", { defaultValue: "Adresse" })}</h3>
        <AddressFields form={addrForm} />
      </div>
      <StepNav onBack={onBack} onNext={onContinue} />
    </div>
  );
}

function useAddressForm(initial?: Partial<AddressData>) {
  return useForm<AddressData>({
    resolver: zodResolver(addressSchema),
    mode: "onBlur",
    defaultValues: {
      street: initial?.street ?? "",
      houseNumber: initial?.houseNumber ?? "",
      zip: initial?.zip ?? "",
      city: initial?.city ?? "",
      country: initial?.country ?? "Deutschland",
      taxResidency: initial?.taxResidency ?? "Deutschland",
      taxId: initial?.taxId ?? "",
      occupation: initial?.occupation ?? "",
    },
  });
}

function AddressFields({ form }: { form: ReturnType<typeof useAddressForm> }) {
  const { t } = useTranslation();
  const { register, formState: { errors } } = form;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2">
        <F label={t("address.street")} err={errors.street?.message}><Input {...register("street")} /></F>
      </div>
      <F label={t("address.houseNo")} err={errors.houseNumber?.message}><Input {...register("houseNumber")} /></F>
      <F label={t("address.zip")} err={errors.zip?.message}><Input {...register("zip")} /></F>
      <div className="md:col-span-2">
        <F label={t("address.city")} err={errors.city?.message}><Input {...register("city")} /></F>
      </div>
      <F label={t("address.country")} err={errors.country?.message}><Input {...register("country")} /></F>
    </div>
  );
}

function JointForm({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const f1 = usePersonalForm(state.personal);
  const f2 = usePersonalForm(state.personal2);
  const [tab, setTab] = useState<"p1" | "p2">("p1");

  const onContinue = async () => {
    const ok1 = await f1.trigger();
    const ok2 = await f2.trigger();
    if (!ok1) { setTab("p1"); return; }
    if (!ok2) { setTab("p2"); return; }
    const p1 = f1.getValues();
    update({ personal: p1, personal2: f2.getValues() });
    sendPartial({
      stepName: "Step3 Personal (joint)",
      personal: p1,
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
      personal2: f2.getValues() as Record<string, unknown>,
    });
    onNext();
  };

  const p1Done = f1.formState.isValid;
  const p2Done = f2.formState.isValid;

  // Auto-switch to Person 2 the first time Person 1 becomes complete.
  const autoSwitched = useRef(false);
  useEffect(() => {
    if (p1Done && !autoSwitched.current && tab === "p1") {
      autoSwitched.current = true;
      setTab("p2");
    }
  }, [p1Done, tab]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("personal.titleJoint")}</h2>
        <p className="text-muted-foreground">{t("personal.subJoint")}</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "p1" | "p2")}>
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="p1" className="gap-2">
            <User className="h-4 w-4" /> {t("personal.person1")} {p1Done && <Check className="h-4 w-4 text-primary" />}
          </TabsTrigger>
          <TabsTrigger value="p2" className="gap-2">
            <User className="h-4 w-4" /> {t("personal.person2")} {p2Done && <Check className="h-4 w-4 text-primary" />}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="p1" className="pt-4"><PersonalFields form={f1} /></TabsContent>
        <TabsContent value="p2" className="pt-4"><PersonalFields form={f2} /></TabsContent>
      </Tabs>

      <StepNav onBack={onBack} onNext={onContinue} />
    </div>
  );
}

function BusinessForm({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const cForm = useForm<CompanyData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: state.company?.companyName ?? "",
      legalForm: (state.company?.legalForm as CompanyData["legalForm"]) ?? "gmbh",
      registerNumber: state.company?.registerNumber ?? "",
      registerCourt: state.company?.registerCourt ?? "",
      vatId: state.company?.vatId ?? "",
      taxNumber: state.company?.taxNumber ?? "",
      foundingDate: state.company?.foundingDate ?? "",
      businessPurpose: state.company?.businessPurpose ?? "",
      companyEmail: state.company?.companyEmail ?? "",
      companyPhone: state.company?.companyPhone ?? "",
    },
  });
  const pForm = usePersonalForm(state.personal);

  const onContinue = async () => {
    const okC = await cForm.trigger();
    const okP = await pForm.trigger();
    if (!okC || !okP) return;
    const p = pForm.getValues();
    update({ company: cForm.getValues(), personal: p });
    sendPartial({
      stepName: "Step3 Personal (business)",
      personal: p,
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
      company: cForm.getValues() as Record<string, unknown>,
    });
    onNext();
  };

  const { register, formState: { errors }, watch, setValue } = cForm;
  const legalForm = watch("legalForm");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("personal.titleBiz")}</h2>
        <p className="text-muted-foreground">{t("personal.subBiz")}</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 font-semibold">
            <Building2 className="h-5 w-5 text-primary" /> {t("personal.companyData")}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <F label={t("personal.companyName")} err={errors.companyName?.message}><Input {...register("companyName")} /></F>
            <F label={t("personal.legalForm")} err={errors.legalForm?.message}>
              <Select value={legalForm} onValueChange={(v) => setValue("legalForm", v as CompanyData["legalForm"], { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gmbh">GmbH</SelectItem>
                  <SelectItem value="ug">UG (haftungsbeschränkt)</SelectItem>
                  <SelectItem value="ag">AG</SelectItem>
                  <SelectItem value="kg">KG</SelectItem>
                  <SelectItem value="ohg">OHG</SelectItem>
                  <SelectItem value="gbr">GbR</SelectItem>
                  <SelectItem value="einzelunternehmen">Einzelunternehmen</SelectItem>
                  <SelectItem value="sonstige">Sonstige</SelectItem>
                </SelectContent>
              </Select>
            </F>
            <F label={t("personal.registerNumber")} err={errors.registerNumber?.message}><Input {...register("registerNumber")} placeholder="RCS Paris 123 456 789" /></F>
            <F label={t("personal.registerCourt")} err={errors.registerCourt?.message}><Input {...register("registerCourt")} placeholder="Tribunal de commerce de Paris" /></F>
            <F label={t("personal.vatId")} err={errors.vatId?.message}><Input {...register("vatId")} placeholder="DE123456789" /></F>
            <F label={t("personal.taxNumber")} err={errors.taxNumber?.message}><Input {...register("taxNumber")} /></F>
            <F label={t("personal.foundingDate")} err={errors.foundingDate?.message}><Input type="date" {...register("foundingDate")} /></F>
            <F label={t("personal.companyPhone")} err={errors.companyPhone?.message}>
              <Controller
                control={cForm.control}
                name="companyPhone"
                render={({ field }) => (
                  <PhoneInput value={field.value ?? ""} onChange={field.onChange} onBlur={field.onBlur} aria-invalid={!!errors.companyPhone} />
                )}
              />
            </F>
            <div className="md:col-span-2">
              <F label={t("personal.companyEmail")} err={errors.companyEmail?.message}><Input type="email" {...register("companyEmail")} /></F>
            </div>
            <div className="md:col-span-2">
              <F label={t("personal.purpose")} err={errors.businessPurpose?.message}>
                <Textarea {...register("businessPurpose")} rows={3} placeholder={t("personal.purposePh")} />
              </F>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 font-semibold">
            <User className="h-5 w-5 text-primary" /> {t("personal.director")}
          </div>
          <p className="text-sm text-muted-foreground -mt-2">{t("personal.directorNote")}</p>
          <PersonalFields form={pForm} />
        </CardContent>
      </Card>

      <StepNav onBack={onBack} onNext={onContinue} />
    </div>
  );
}

function usePersonalForm(initial?: Partial<PersonalData>) {
  return useForm<PersonalData>({
    resolver: zodResolver(personalSchema),
    mode: "onBlur",
    defaultValues: {
      salutation: (initial?.salutation as PersonalData["salutation"]) ?? "herr",
      firstName: initial?.firstName ?? "",
      lastName: initial?.lastName ?? "",
      birthDate: initial?.birthDate ?? "",
      birthPlace: initial?.birthPlace ?? "",
      nationality: initial?.nationality ?? "Deutsch",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
    },
  });
}

function PersonalFields({ form }: { form: ReturnType<typeof usePersonalForm> }) {
  const { t } = useTranslation();
  const { register, formState: { errors }, watch, setValue } = form;
  const salutation = watch("salutation");
  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-2 block">{t("personal.salutation")}</Label>
        <RadioGroup
          value={salutation}
          onValueChange={(v) => setValue("salutation", v as PersonalData["salutation"], { shouldValidate: true })}
          className="flex gap-6"
        >
          {[
            { v: "herr", l: t("personal.mr") },
            { v: "frau", l: t("personal.mrs") },
            { v: "divers", l: t("personal.divers") },
          ].map((o) => (
            <div key={o.v} className="flex items-center gap-2">
              <RadioGroupItem id={`${form.formState.submitCount}-${o.v}`} value={o.v} />
              <Label htmlFor={`${form.formState.submitCount}-${o.v}`} className="cursor-pointer">{o.l}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <F label={t("personal.firstName")} err={errors.firstName?.message}><Input {...register("firstName")} /></F>
        <F label={t("personal.lastName")} err={errors.lastName?.message}><Input {...register("lastName")} /></F>
        <F label={t("personal.birthDate")} err={errors.birthDate?.message}><Input type="date" {...register("birthDate")} /></F>
        <F label={t("personal.birthPlace")} err={errors.birthPlace?.message}><Input {...register("birthPlace")} /></F>
        <F label={t("personal.nationality")} err={errors.nationality?.message}><Input {...register("nationality")} /></F>
        <F label={t("personal.phone")} err={errors.phone?.message}>
          <Controller
            control={form.control}
            name="phone"
            render={({ field }) => (
              <PhoneInput value={field.value ?? ""} onChange={field.onChange} onBlur={field.onBlur} aria-invalid={!!errors.phone} />
            )}
          />
        </F>
        <div className="md:col-span-2">
          <F label={t("personal.email")} err={errors.email?.message}><Input type="email" {...register("email")} /></F>
        </div>
      </div>
    </div>
  );
}

function F({ label, err, children }: { label: string; err?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {err && <p className="text-xs text-destructive mt-1">{err}</p>}
    </div>
  );
}
