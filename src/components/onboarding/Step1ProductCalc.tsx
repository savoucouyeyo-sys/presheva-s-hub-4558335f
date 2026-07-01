import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useCountry } from "@/hooks/useCountry";
import { getRateFrom, type RateRow, type Term } from "@/lib/rates";
import { useRates } from "@/hooks/useRates";
import { calcInterest, fmtMoney, fmtPct } from "@/lib/calc";

import { StepNav } from "./StepNav";
import { Lock, Droplets, Check, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/useCountUp";

interface Props { onNext: () => void; }

export function Step1ProductCalc({ onNext }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state, update } = useOnboarding();
  const { config: country } = useCountry();
  const { table, minAmount: MIN_AMOUNT, maxAmount: MAX_AMOUNT } = useRates();
  const money = (v: number) => fmtMoney(v, country.currency, country.locale);

  // Clamp amount when country changes (Betragsstufen unterschiedlich pro Land).
  useEffect(() => {
    if (state.amount < MIN_AMOUNT || state.amount > MAX_AMOUNT) {
      update({ amount: Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, state.amount || MIN_AMOUNT)) });
    }
    if (state.country !== country.code || state.currency !== country.currency) {
      update({ country: country.code, currency: country.currency });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country.code, MIN_AMOUNT, MAX_AMOUNT]);

  const products = [
    { id: "festgeld" as const, name: t("step1.productFest"), description: t("step1.productFestDesc"), icon: Lock },
    { id: "tagesgeld" as const, name: t("step1.productTag"), description: t("step1.productTagDesc"), icon: Droplets },
  ];

  const result = useMemo(() => {
    const rate = getRateFrom(table, state.product, state.amount, state.term);
    const { interest, total } = calcInterest(state.amount, rate, state.product, state.term);
    return { rate, interest, total };
  }, [state.product, state.amount, state.term, table]);

  useEffect(() => {
    update({ rate: result.rate, interest: result.interest, total: result.total });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.rate, result.interest, result.total]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">{t("step1.title")}</h2>
        <p className="text-muted-foreground">
          {t("step1.sub")} <span className="font-medium text-foreground">· BNP Paribas {country.name}</span>
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {products.map((p) => {
          const selected = state.product === p.id;
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => update({ product: p.id })}
              className={cn(
                "text-left rounded-lg border p-5 transition-all bg-card relative",
                selected
                  ? "border-primary border-2 bg-primary/[0.04] shadow-[var(--shadow-card)]"
                  : "border-border hover:border-muted-foreground/40"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-md flex items-center justify-center shrink-0",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className={cn(
                  "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0",
                  selected ? "border-primary bg-primary" : "border-border"
                )}>
                  {selected && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
                </div>
              </div>
              <div className="mt-4">
                <div className="font-semibold text-foreground">{p.name}</div>
                <div className="text-xs text-muted-foreground mt-1 leading-snug">{p.description}</div>
              </div>
            </button>
          );
        })}
      </div>

      {state.product === "festgeld" && (
        <TermPicker
          term={state.term}
          amount={state.amount}
          onSelect={(m) => update({ term: m })}
          table={table}
          money={money}
        />
      )}

      <div>
        <div className="flex items-center justify-between mb-3 gap-3">
          <label className="text-sm font-medium">{t("step1.amount")}</label>
          <div className="relative">
            <Input
              type="text"
              inputMode="numeric"
              value={state.amount.toLocaleString(country.locale)}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d]/g, "");
                const v = digits === "" ? 0 : Number(digits);
                update({ amount: Math.min(MAX_AMOUNT, v) });
              }}
              onBlur={(e) => {
                const digits = e.target.value.replace(/[^\d]/g, "");
                const v = digits === "" ? MIN_AMOUNT : Math.max(MIN_AMOUNT, Math.min(MAX_AMOUNT, Number(digits)));
                update({ amount: v });
              }}
              className="w-44 sm:w-52 pr-10 text-right font-semibold"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-semibold">{country.currency}</span>
          </div>
        </div>
        <Slider
          min={MIN_AMOUNT}
          max={MAX_AMOUNT}
          step={country.amountStep}
          value={[state.amount]}
          onValueChange={([v]) => update({ amount: v })}
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>{money(MIN_AMOUNT)}</span>
          <span>{money(MAX_AMOUNT)}</span>
        </div>
      </div>

      <ResultCard
        rate={result.rate}
        interest={result.interest}
        total={result.total}
        product={state.product}
        amount={state.amount}
        term={state.term}
        money={money}
      />

      <StepNav onNext={onNext} onBack={() => navigate({ to: "/" })} nextLabel={t("step1.nextLabel")} />
    </div>
  );
}

function TermPicker({
  term, amount, onSelect, table, money,
}: { term: Term; amount: number; onSelect: (m: Term) => void; table: RateRow[]; money: (v: number) => string }) {
  const { t } = useTranslation();
  const terms: Term[] = [6, 12, 24];
  const recommended: Term = 12;
  return (
    <div>
      <label className="text-xs font-semibold tracking-wider text-muted-foreground mb-3 block uppercase">
        {t("step1.term")}
      </label>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {terms.map((m) => {
          const r = getRateFrom(table, "festgeld", amount, m);
          const { interest } = calcInterest(amount, r, "festgeld", m);
          const selected = term === m;
          const isRec = m === recommended;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onSelect(m)}
              className={cn(
                "relative rounded-xl border-2 px-2 sm:px-4 py-4 sm:py-5 text-center transition-all bg-card",
                "hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]",
                selected
                  ? "border-primary shadow-[var(--shadow-card)]"
                  : isRec
                    ? "border-primary/40 hover:border-primary"
                    : "border-border hover:border-primary/40"
              )}
            >
              {isRec && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-sm bg-primary text-primary-foreground">
                  {t("step1.recommended", { defaultValue: "Empfohlen" })}
                </span>
              )}
              <div className={cn("text-sm font-semibold", selected || isRec ? "text-primary" : "text-foreground")}>
                {m} {t("step1.months")}
              </div>
              <div className={cn("text-xl sm:text-2xl font-bold mt-1 tabular-nums", selected || isRec ? "text-primary" : "text-foreground")}>
                {r.toFixed(2).replace(".", ",")} %
              </div>
              <div className="text-[11px] sm:text-xs text-muted-foreground mt-1 tabular-nums">
                +{money(interest)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ResultCard({
  rate, interest, total, product, amount, term, money,
}: {
  rate: number; interest: number; total: number;
  product: "festgeld" | "tagesgeld"; amount: number; term: Term;
  money: (v: number) => string;
}) {
  const { t } = useTranslation();
  const animRate = useCountUp(rate);
  const animInterest = useCountUp(interest);
  const animTotal = useCountUp(total);
  const months = product === "tagesgeld" ? 12 : term;
  return (
    <div className="space-y-4">
      <Card className="bg-primary text-primary-foreground border-0 shadow-[var(--shadow-elevated)]">
        <CardContent className="p-6 sm:p-7">
          <div className="grid gap-6 sm:gap-0 sm:grid-cols-3 sm:divide-x sm:divide-white/15">
            <div className="min-w-0 sm:pr-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] opacity-80 font-medium">{t("step1.rate")}</div>
              <div className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums leading-none truncate">{fmtPct(animRate)}</div>
            </div>
            <div className="min-w-0 sm:px-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] opacity-80 font-medium">{t("step1.interest")}</div>
              <div className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums leading-none truncate">{money(animInterest)}</div>
            </div>
            <div className="min-w-0 sm:pl-4">
              <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] opacity-80 font-medium">
                {product === "tagesgeld" ? t("step1.totalAfter12") : t("step1.totalMaturity")}
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums leading-none truncate">{money(animTotal)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/40">
          <div className="h-9 w-9 rounded-md bg-card border border-border text-primary flex items-center justify-center shrink-0">
            <Calculator className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-foreground">
              {t("step1.breakdownTitle", { defaultValue: "So wird Ihr Zinsertrag berechnet" })}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {t("step1.breakdownSub", { defaultValue: "Transparente Live-Berechnung Ihrer Erträge" })}
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Live
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t("step1.breakdownIntro", {
              defaultValue: "Die Zinsen werden linear (einfach) auf den Anlagebetrag, anteilig zur Laufzeit, berechnet:",
            })}
          </p>

          <div className="rounded-lg border border-border bg-muted/40 p-4 sm:p-5 font-mono text-[11px] sm:text-xs leading-relaxed text-foreground overflow-x-auto">
            <div className="text-muted-foreground uppercase tracking-widest text-[10px] font-sans font-bold mb-1.5">{t("step1.formula", { defaultValue: "Formel" })}:</div>
            <div className="font-medium">
              ({t("step1.amount")} × {t("step1.rate")} × {t("step1.formulaMonths", { defaultValue: "Monate" })}) ÷ (100 × 12)
            </div>
            <div className="text-muted-foreground uppercase tracking-widest text-[10px] font-sans font-bold mt-4 mb-1.5">{t("step1.yourValues", { defaultValue: "Ihre Werte" })}:</div>
            <div className="tabular-nums">
              ({amount.toLocaleString("de-DE")} × {rate.toFixed(2).replace(".", ",")} × {months}) ÷ 1.200{"  "}
              <span className="text-primary font-bold">= {money(interest)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <BdRow label={t("step1.bdAmount", { defaultValue: "Anlagebetrag" })} value={money(amount)} />
            <BdRow label={t("step1.bdRate", { defaultValue: "Zinssatz p. a." })} value={`${rate.toFixed(2).replace(".", ",")} %`} />
            <BdRow
              label={t("step1.bdTerm", { defaultValue: "Laufzeit" })}
              value={
                product === "tagesgeld"
                  ? t("step1.bdTagRef", { defaultValue: "12 Monate (Referenz)" })
                  : `${term} ${t("step1.months")}`
              }
            />
            <BdRow
              label={t("step1.bdInterest", { defaultValue: "Zinsertrag (brutto)" })}
              value={money(interest)}
              highlight
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function BdRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn(
      "rounded-lg border p-3",
      highlight ? "border-primary/40 bg-primary/5" : "border-border bg-card"
    )}>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn(
        "text-sm sm:text-base font-bold mt-0.5 tabular-nums",
        highlight ? "text-primary" : "text-foreground"
      )}>
        {value}
      </div>
    </div>
  );
}
