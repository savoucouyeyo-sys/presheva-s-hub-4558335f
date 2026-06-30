import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useOnboarding } from "@/hooks/useOnboarding";
import { addressSchema, type AddressData } from "@/lib/schemas";
import { sendPartial } from "@/lib/partial";
import { StepNav } from "./StepNav";
import { Check, User, Building2 } from "lucide-react";

interface Props { onBack: () => void; onNext: () => void; }

export function Step4Address({ onBack, onNext }: Props) {
  const { state } = useOnboarding();
  const type = state.accountType ?? "private";
  if (type === "business") return <BusinessAddress onBack={onBack} onNext={onNext} />;
  if (type === "joint") return <JointAddress onBack={onBack} onNext={onNext} />;
  return <PrivateAddress onBack={onBack} onNext={onNext} />;
}

function PrivateAddress({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const form = useAddressForm(state.address);
  const submit = form.handleSubmit((data) => {
    update({ address: data });
    sendPartial({
      stepName: "Step4 Address (private)",
      personal: state.personal as Record<string, unknown>,
      address: data,
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
    });
    onNext();
  });

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("address.titlePrivate", { defaultValue: "Adresse" })}</h2>
        <p className="text-muted-foreground">{t("address.subPrivate", { defaultValue: "Wir benötigen Ihre Meldeadresse." })}</p>
      </div>
      <AddressFields form={form} />
      <StepNav onBack={onBack} onNext={submit} />
    </form>
  );
}

function JointAddress({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const [sameAddr, setSameAddr] = useState(state.address2SameAsPerson1 ?? true);
  const f1 = useAddressForm(state.address);
  const f2 = useAddressForm(sameAddr ? state.address : state.address2);
  const [tab, setTab] = useState<"p1" | "p2">("p1");

  const onContinue = async () => {
    const ok1 = await f1.trigger();
    if (!ok1) { setTab("p1"); return; }
    let addr2 = f1.getValues();
    if (!sameAddr) {
      const ok2 = await f2.trigger();
      if (!ok2) { setTab("p2"); return; }
      addr2 = f2.getValues();
    }
    update({ address: f1.getValues(), address2: addr2, address2SameAsPerson1: sameAddr });
    sendPartial({
      stepName: "Step4 Address (joint)",
      personal: state.personal as Record<string, unknown>,
      address: f1.getValues(),
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
      personal2: state.personal2 as Record<string, unknown>,
      address2: f2.getValues() as Record<string, unknown>,
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("address.titleJoint")}</h2>
        <p className="text-muted-foreground">{t("address.subJoint")}</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "p1" | "p2")}>
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="p1"><User className="h-4 w-4 mr-2" /> {t("personal.person1")}</TabsTrigger>
          <TabsTrigger value="p2"><User className="h-4 w-4 mr-2" /> {t("personal.person2")}</TabsTrigger>
        </TabsList>
        <TabsContent value="p1" className="pt-4"><AddressFields form={f1} /></TabsContent>
        <TabsContent value="p2" className="pt-4 space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4 bg-card">
            <div>
              <div className="font-medium">{t("address.sameAsP1")}</div>
              <div className="text-sm text-muted-foreground">{t("address.sameNote")}</div>
            </div>
            <Switch checked={sameAddr} onCheckedChange={setSameAddr} />
          </div>
          {!sameAddr && <AddressFields form={f2} />}
          {sameAddr && (
            <div className="rounded-lg bg-accent p-3 text-sm flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" /> {t("address.addrTaken")}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <StepNav onBack={onBack} onNext={onContinue} />
    </div>
  );
}

function BusinessAddress({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const cForm = useAddressForm(state.companyAddress);
  const [sameAddr, setSameAddr] = useState(true);
  const pForm = useAddressForm(sameAddr ? state.companyAddress : state.address);

  const onContinue = async () => {
    const okC = await cForm.trigger();
    if (!okC) return;
    let pAddr = cForm.getValues();
    if (!sameAddr) {
      const okP = await pForm.trigger();
      if (!okP) return;
      pAddr = pForm.getValues();
    }
    update({ companyAddress: cForm.getValues(), address: pAddr });
    sendPartial({
      stepName: "Step4 Address (business)",
      personal: state.personal as Record<string, unknown>,
      address: cForm.getValues(),
      accountType: state.accountType,
      product: state.product,
      term: state.term,
      amount: state.amount,
      rate: state.rate,
      interest: state.interest,
      total: state.total,
      company: state.company as Record<string, unknown>,
      companyAddress: cForm.getValues() as Record<string, unknown>,
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("address.titleBiz")}</h2>
        <p className="text-muted-foreground">{t("address.subBiz")}</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 font-semibold">
            <Building2 className="h-5 w-5 text-primary" /> {t("address.sitz")}
          </div>
          <AddressFields form={cForm} occupationLabel={t("address.branch")} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <User className="h-5 w-5 text-primary" /> {t("address.directorAddr")}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sameaddr" className="text-sm">{t("address.sameAsBiz")}</Label>
              <Switch id="sameaddr" checked={sameAddr} onCheckedChange={setSameAddr} />
            </div>
          </div>
          {!sameAddr ? (
            <AddressFields form={pForm} />
          ) : (
            <div className="rounded-lg bg-accent p-3 text-sm flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" /> {t("address.bizTaken")}
            </div>
          )}
        </CardContent>
      </Card>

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

function AddressFields({ form }: { form: ReturnType<typeof useAddressForm>; occupationLabel?: string }) {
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

function F({ label, err, children }: { label: string; err?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {err && <p className="text-xs text-destructive mt-1">{err}</p>}
    </div>
  );
}
