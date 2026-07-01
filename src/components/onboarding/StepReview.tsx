import { useTranslation } from "react-i18next";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useCountry } from "@/hooks/useCountry";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fmtMoney, fmtPct } from "@/lib/calc";
import { Pencil, ArrowRight, ArrowLeft, ShieldCheck, Phone, Mail, MessageCircle, Video } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onBack: () => void;
  onNext: () => void;
  /** Springt zu einem bestimmten Step (für Edit-Buttons). */
  onJump: (step: number) => void;
}

/**
 * Letzte Übersicht VOR dem Absenden. Erlaubt Sprünge zu allen Steps.
 */
export function StepReview({ onBack, onNext, onJump }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const { config: country } = useCountry();
  const money = (v: number) => fmtMoney(v, country.currency, country.locale);

  const liveness = state.liveness;
  const livenessChannel = liveness?.channel ?? "email";
  const livenessContact = (liveness?.contact ?? "").trim();
  const livenessValid = !!livenessChannel && livenessContact.length >= 3;

  const setLivenessChannel = (channel: "phone" | "email" | "whatsapp") => {
    update({ liveness: { channel, contact: liveness?.contact ?? "" } });
  };
  const setLivenessContact = (contact: string) => {
    if (!livenessChannel) return;
    update({ liveness: { channel: livenessChannel, contact } });
  };

  const contactInputType =
    livenessChannel === "email" ? "email" : livenessChannel ? "tel" : "text";
  const contactPlaceholder =
    livenessChannel === "email"
      ? "name@example.com"
      : livenessChannel === "whatsapp"
      ? "+49 151 1234567"
      : livenessChannel === "phone"
      ? "+49 151 1234567"
      : "";

  const productLabel =
    state.product === "festgeld"
      ? t("confirm.festLabel", { m: state.term })
      : t("confirm.tagLabel");

  const accLabel =
    state.accountType === "joint"
      ? t("confirm.accJoint")
      : state.accountType === "business"
      ? t("confirm.accBiz")
      : t("confirm.accPriv");

  const methodLabel =
    state.identMethod === "video"
      ? t("confirm.methodVideo")
      : state.identMethod === "post"
      ? t("confirm.methodPost")
      : state.identMethod === "eid"
      ? t("confirm.methodEid")
      : "—";

  const fullName = state.personal
    ? `${state.personal.firstName ?? ""} ${state.personal.lastName ?? ""}`.trim()
    : "—";

  const addrLine = state.address
    ? `${state.address.street ?? ""} ${state.address.houseNumber ?? ""}, ${state.address.zip ?? ""} ${state.address.city ?? ""}`
    : "—";

  const ibanFmt = state.referenceAccount?.iban
    ? state.referenceAccount.iban.replace(/(.{4})/g, "$1 ").trim()
    : "—";

  return (
    <div className="space-y-6 pb-32 sm:pb-0">
      <div>
        <h2 className="text-2xl font-bold mb-2">
          {t("review.title", { defaultValue: "Bitte prüfen Sie Ihre Angaben" })}
        </h2>
        <p className="text-muted-foreground">
          {t("review.sub", {
            defaultValue:
              "Vor dem Absenden — überprüfen Sie alle Angaben sorgfältig. Sie können jeden Bereich noch einmal bearbeiten.",
          })}
        </p>
      </div>

      {/* Produkt */}
      <Section
        title={t("review.product", { defaultValue: "Produkt & Konditionen" })}
        onEdit={() => onJump(0)}
      >
        <Row l={t("confirm.product")} v={productLabel} />
        <Row l={t("confirm.amount")} v={money(state.amount)} />
        <Row l={t("confirm.rate")} v={fmtPct(state.rate)} />
        <Row l={t("confirm.interest")} v={money(state.interest)} />
        <Row l={t("confirm.total")} v={money(state.total)} bold />
      </Section>

      {/* Kontotyp & Person */}
      <Section
        title={t("review.account", { defaultValue: "Kontotyp & Antragsteller" })}
        onEdit={() => onJump(2)}
      >
        <Row l={t("confirm.accountType")} v={accLabel} />
        {state.accountType === "business" && state.company?.companyName && (
          <Row l={t("confirm.company")} v={state.company.companyName} />
        )}
        <Row
          l={state.accountType === "business" ? t("confirm.director") : t("confirm.applicant")}
          v={fullName}
        />
        <Row l={t("personal.email")} v={state.personal?.email ?? "—"} />
        <Row l={t("personal.phone")} v={state.personal?.phone ?? "—"} />
        {state.accountType === "joint" && state.personal2 && (
          <Row
            l={t("confirm.coholder")}
            v={`${state.personal2.firstName ?? ""} ${state.personal2.lastName ?? ""}`.trim()}
          />
        )}
      </Section>

      {/* Adresse */}
      <Section title={t("review.address", { defaultValue: "Adresse" })} onEdit={() => onJump(4)}>
        <Row l={t("review.addrLine", { defaultValue: "Anschrift" })} v={addrLine} />
        <Row l={t("address.country")} v={state.address?.country ?? "—"} />
      </Section>

      {/* Compliance */}
      <Section
        title={t("review.compliance", { defaultValue: "Steuer & Beruf" })}
        onEdit={() => onJump(5)}
      >
        <Row l={t("address.taxRes")} v={state.compliance?.taxResidency ?? "—"} />
        <Row l={t("address.occupation")} v={state.compliance?.occupation ?? "—"} />
        <Row l={t("address.branch")} v={state.compliance?.industry ?? "—"} />
      </Section>

      {/* Referenzkonto */}
      <Section
        title={t("review.reference", { defaultValue: "Referenzkonto" })}
        onEdit={() => onJump(6)}
      >
        <Row l={t("reference.iban")} v={ibanFmt} mono />
        <Row l={t("reference.holder")} v={state.referenceAccount?.holder ?? "—"} />
        {state.referenceAccount?.bankName && (
          <Row l={t("review.bank", { defaultValue: "Bank" })} v={state.referenceAccount.bankName} />
        )}
      </Section>


      {/* Liveness — Pflicht vor Absenden */}
      <Card className="border-primary/40 bg-primary/[0.03]">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Video className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold flex items-center gap-2 flex-wrap">
                {t("liveness.title", { defaultValue: "Liveness-Check (Lebendigkeitsprüfung)" })}
                <span className="text-xs text-destructive">{t("common.required", { defaultValue: "Pflicht" })}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {t("liveness.intro", {
                  defaultValue:
                    "Aus regulatorischen Gründen führen wir eine kurze Lebendigkeitsprüfung durch. Bitte halten Sie Ihren Ausweis dafür noch bereit.",
                })}
              </p>
            </div>
          </div>

          <div>
            <Label className="mb-2 block text-sm font-medium">
              {t("liveness.channelLabel", { defaultValue: "Bitte tragen Sie Ihre E-Mail-Adresse ein, an die wir den Link senden sollen." })}
            </Label>
            <div className="grid grid-cols-1 gap-2">
              <ChannelButton
                active={livenessChannel === "email"}
                onClick={() => setLivenessChannel("email")}
                icon={<Mail className="h-4 w-4" />}
                label={t("liveness.email", { defaultValue: "E-Mail" })}
              />
            </div>
          </div>

          {livenessChannel && (
            <div>
              <Label htmlFor="liveness-contact" className="mb-1.5 block text-sm font-medium">
                {livenessChannel === "email"
                  ? t("liveness.contactEmail", { defaultValue: "E-Mail-Adresse" })
                  : livenessChannel === "whatsapp"
                  ? t("liveness.contactWhatsapp", { defaultValue: "WhatsApp-Nummer" })
                  : t("liveness.contactPhone", { defaultValue: "Mobilnummer" })}
              </Label>
              <Input
                id="liveness-contact"
                type={contactInputType}
                inputMode={livenessChannel === "email" ? "email" : "tel"}
                value={liveness?.contact ?? ""}
                onChange={(e) => setLivenessContact(e.target.value)}
                placeholder={contactPlaceholder}
                className="h-11"
                maxLength={120}
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                {t("liveness.hint", {
                  defaultValue: "Sie erhalten in Kürze einen Link mit Anleitung. Halten Sie Ihren Ausweis bereit.",
                })}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 text-xs text-muted-foreground rounded-lg bg-secondary/50 p-3">
        <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p>
          {t("review.note", {
            defaultValue:
              "Mit „Antrag absenden\" geben Sie eine verbindliche Erklärung ab. Bitte stellen Sie sicher, dass alle Angaben korrekt sind.",
          })}
        </p>
      </div>

      {/* Desktop */}
      <div className="hidden sm:flex items-center justify-between gap-4 pt-6 border-t mt-8">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft /> {t("common.back")}
        </Button>
        <Button type="button" onClick={onNext} size="lg" disabled={!livenessValid}>
          {t("review.submit", { defaultValue: "Antrag absenden" })} <ArrowRight />
        </Button>
      </div>

      {/* Mobile */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-card/95 backdrop-blur safe-bottom px-4 pt-3">
        {!livenessValid && (
          <p className="text-xs text-destructive text-center mb-2">
            {t("liveness.required", { defaultValue: "Bitte Liveness-Kanal & Kontakt angeben." })}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="h-12 w-12 p-0 rounded-xl shrink-0"
            aria-label={t("common.back")}
          >
            <ArrowLeft />
          </Button>
          <Button
            type="button"
            onClick={onNext}
            disabled={!livenessValid}
            className="flex-1 h-12 text-base font-semibold rounded-xl shadow-[var(--shadow-elevated)]"
          >
            {t("review.submit", { defaultValue: "Antrag absenden" })} <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

function ChannelButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-11 px-3 rounded-lg border-2 flex items-center justify-center gap-2 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:border-primary/50"
      )}
      aria-pressed={active}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

function Section({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
            {title}
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="h-8 px-2 text-xs gap-1"
          >
            <Pencil className="h-3 w-3" /> {t("review.edit", { defaultValue: "Bearbeiten" })}
          </Button>
        </div>
        <div className="space-y-2">{children}</div>
      </CardContent>
    </Card>
  );
}

function Row({
  l,
  v,
  bold,
  mono,
}: {
  l: string;
  v: string;
  bold?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-sm">
      <span className="text-muted-foreground shrink-0">{l}</span>
      <span
        className={cn(
          "break-all sm:text-right",
          mono && "font-mono",
          bold ? "text-base font-bold text-foreground" : "font-medium"
        )}
      >
        {v}
      </span>
    </div>
  );
}
