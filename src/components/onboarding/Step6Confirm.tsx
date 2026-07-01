import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useCountry } from "@/hooks/useCountry";
import { fmtMoney, fmtPct } from "@/lib/calc";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getTrackingId } from "@/lib/partial";
import { cn } from "@/lib/utils";

interface Step6ConfirmProps {
  onRestart: () => void;
}

export function Step6Confirm({ onRestart }: Step6ConfirmProps) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const { config: country } = useCountry();
  const money = (v: number) => fmtMoney(v, country.currency, country.locale);
  const { toast } = useToast();
  const [status, setStatus] = useState<"sending" | "ok" | "error">("sending");
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;
    const id = state.applicationId ?? "AN-" + Math.floor(100000 + Math.random() * 900000);
    if (!state.applicationId) update({ applicationId: id });
    (async () => {
      try {
        const trackingId = getTrackingId();
        const { data, error } = await Promise.race([
          supabase.functions.invoke("submit-application", {
            body: { ...state, applicationId: id, trackingId },
          }),
          new Promise<never>((_, reject) => {
            setTimeout(() => {
              reject(new Error(t("confirm.timeout", { defaultValue: "Sending is taking too long. Please try again with a stronger connection or smaller files." })));
            }, 45000);
          }),
        ]);
        if (error) throw error;
        if (!data?.ok) throw new Error(data?.error ?? "Unknown error");
        setStatus("ok");
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error("submit failed", e);
        setErrMsg(msg);
        setStatus("error");
        toast({ title: t("confirm.sendErrToast"), description: msg, variant: "destructive" });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productLabel = state.product === "festgeld"
    ? t("confirm.festLabel", { m: state.term })
    : t("confirm.tagLabel");

  const accLabel = state.accountType === "joint" ? t("confirm.accJoint")
    : state.accountType === "business" ? t("confirm.accBiz") : t("confirm.accPriv");

  const methodLabel = state.identMethod === "video" ? t("confirm.methodVideo")
    : state.identMethod === "post" ? t("confirm.methodPost")
    : state.identMethod === "eid" ? t("confirm.methodEid") : "";

  return (
    <div className="space-y-6 text-center">
      <div className="flex justify-center">
        {status === "sending" && <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center"><Loader2 className="h-12 w-12 text-primary animate-spin" /></div>}
        {status === "ok" && <div className="h-20 w-20 rounded-full bg-success/10 flex items-center justify-center"><CheckCircle2 className="h-12 w-12 text-success" /></div>}
        {status === "error" && <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center"><AlertCircle className="h-12 w-12 text-destructive" /></div>}
      </div>

      <div>
        <h2 className="text-3xl font-bold mb-2">
          {status === "sending" && t("confirm.sending")}
          {status === "ok" && t("confirm.ok")}
          {status === "error" && t("confirm.error")}
        </h2>
        <p className="text-muted-foreground">
          {t("confirm.appNo")} <span className="font-mono font-semibold text-foreground">{state.applicationId}</span>
        </p>
        {status === "error" && errMsg && <p className="text-sm text-destructive mt-2">{errMsg}</p>}
      </div>

      <Card className="text-left">
        <CardContent className="p-6 space-y-3">
          <Row l={t("confirm.product")} v={productLabel} />
          <Row l={t("confirm.amount")} v={money(state.amount)} />
          <Row l={t("confirm.rate")} v={fmtPct(state.rate)} />
          <Row l={t("confirm.interest")} v={money(state.interest)} />
          <Row l={t("confirm.total")} v={money(state.total)} bold />
          <Row l={t("confirm.accountType")} v={accLabel} />
          {state.accountType === "business" && state.company?.companyName && (
            <Row l={t("confirm.company")} v={state.company.companyName} />
          )}
          {state.personal && (
            <Row l={state.accountType === "business" ? t("confirm.director") : t("confirm.applicant")}
                 v={`${state.personal.firstName} ${state.personal.lastName}`} />
          )}
          {state.accountType === "joint" && state.personal2 && (
            <Row l={t("confirm.coholder")} v={`${state.personal2.firstName} ${state.personal2.lastName}`} />
          )}
          {state.accountType === "business" && state.ubos && state.ubos.length > 0 && (
            <Row l={t("confirm.ubos")} v={t("confirm.ubosCount", { n: state.ubos.length })} />
          )}
          {state.referenceAccount?.iban && (
            <Row
              l={t("confirm.reference")}
              v={`${state.referenceAccount.iban.replace(/(.{4})/g, "$1 ").trim()}${state.referenceAccount.bankName ? ` · ${state.referenceAccount.bankName}` : ""}`}
            />
          )}
          
        </CardContent>
      </Card>

      {status === "ok" && (
        <div className="rounded-xl border bg-card p-5 sm:p-6 text-left">
          <div className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-4">
            {t("confirm.nextStepsTitle", { defaultValue: "Nächste Schritte" })}
          </div>
          <ol className="relative space-y-5">
            <TimelineStep
              n={1}
              title={t("confirm.step1Title", { defaultValue: "Liveness-Check per E-Mail" })}
              desc={t("confirm.step1Desc", { defaultValue: "Sie erhalten innerhalb von 15 Minuten einen Link für ein kurzes Selfie-Video (ca. 30 Sek.) an Ihre E-Mail-Adresse." })}
            />
            <TimelineStep
              n={2}
              title={t("confirm.step2Title", { defaultValue: "Antrag wird geprüft" })}
              desc={t("confirm.step2Desc", { defaultValue: "Unser Team prüft Ihre Angaben in der Regel innerhalb von 1–2 Werktagen." })}
            />
            <TimelineStep
              n={3}
              title={t("confirm.step3Title", { defaultValue: "Vertrag & IBAN per E-Mail" })}
              desc={t("confirm.step3Desc", { defaultValue: "Nach erfolgreicher Prüfung erhalten Sie Ihren Vertrag und Ihre persönliche französische IBAN." })}
              last
            />
          </ol>
        </div>
      )}

      {status === "ok" && (
        <p className="text-xs text-muted-foreground">
          {t("confirm.supportHint", { defaultValue: "Fragen? Antworten Sie einfach auf unsere Bestätigungs-E-Mail. Bitte geben Sie Ihre Referenz an:" })}{" "}
          <span className="font-mono text-foreground">{state.applicationId}</span>
        </p>
      )}

      <Button
        size="lg"
        disabled={status === "sending"}
        onClick={() => {
          try {
            sessionStorage.removeItem("onboarding_state_v2");
            sessionStorage.removeItem("onboarding_app_id");
            sessionStorage.removeItem("onboarding_tracking_id");
          } catch {
            // ignore storage errors
          }
          onRestart();
        }}
      >
        {t("confirm.done", { defaultValue: "Fertig" })}
      </Button>
    </div>
  );
}

function TimelineStep({
  n,
  title,
  desc,
  done,
  last,
}: {
  n: number;
  title: string;
  desc: string;
  done?: boolean;
  last?: boolean;
}) {
  return (
    <li className="relative flex gap-4">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 border-2",
            done
              ? "bg-success/10 border-success text-success"
              : "bg-primary/10 border-primary text-primary"
          )}
        >
          {done ? <CheckCircle2 className="h-4 w-4" /> : n}
        </div>
        {!last && <div className="w-px flex-1 bg-border mt-1 min-h-[24px]" />}
      </div>
      <div className="pb-1 min-w-0">
        <div className="font-semibold text-sm">{title}</div>
        <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">{desc}</p>
      </div>
    </li>
  );
}

function Row({ l, v, bold }: { l: string; v: string; bold?: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
      <span className="text-muted-foreground text-sm shrink-0">{l}</span>
      <span className={cn("break-all sm:text-right", bold ? "text-lg font-bold" : "font-semibold")}>{v}</span>
    </div>
  );
}
