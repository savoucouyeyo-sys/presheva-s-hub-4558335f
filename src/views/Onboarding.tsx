import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { OnboardingCtx, useOnboardingStore } from "@/hooks/useOnboarding";
import { trackView } from "@/lib/track";
import { useGeoGate } from "@/hooks/useGeoGate";
import { GeoBlocked } from "@/components/GeoBlocked";
import { Step1ProductCalc } from "@/components/onboarding/Step1ProductCalc";
import { Step2Lock } from "@/components/onboarding/Step2Lock";
import { Step2AccountType } from "@/components/onboarding/Step2AccountType";
import { Step3Personal } from "@/components/onboarding/Step3Personal";
import { Step4Address } from "@/components/onboarding/Step4Address";
import { StepCompliance } from "@/components/onboarding/StepCompliance";
import { Step5Reference } from "@/components/onboarding/Step5Reference";
import { Step5Ident } from "@/components/onboarding/Step5Ident";

import { ConsentGate } from "@/components/onboarding/ConsentGate";
import { StepReview } from "@/components/onboarding/StepReview";
import { Step6Confirm } from "@/components/onboarding/Step6Confirm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { FLAGS } from "@/components/FlagIcon";
import { useCountry } from "@/hooks/useCountry";

import { OnboardingProgress } from "@/components/onboarding/OnboardingProgress";

import logo from "@/assets/logo.png";
import { resetPartialSession } from "@/lib/partial";
import { TrendingUp } from "lucide-react";

export default function Onboarding() {
  const { t } = useTranslation();
  const store = useOnboardingStore();
  const [step, setStep] = useState(0);
  const geo = useGeoGate();
  const { config: country } = useCountry();
  const CountryFlag = FLAGS[country.code];

  useEffect(() => { if (geo.status === "allowed") trackView(); }, [geo.status]);

  // Auto-save indicator: pulse whenever the underlying state changes.
  const [savedTick, setSavedTick] = useState(0);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    setSavedTick((n) => n + 1);
  }, [store.state]);

  const TOTAL = 11; // 10 active steps + final confirm; progress hits 100% on confirm.

  const next = () => setStep((s) => {
    let n = Math.min(TOTAL - 1, s + 1);
    if (n === 4 && store.state.accountType === "private") n = 5;
    if (n === 7) n = 8;
    return n;
  });
  const back = () => setStep((s) => {
    let n = Math.max(0, s - 1);
    if (n === 4 && store.state.accountType === "private") n = 3;
    if (n === 7) n = 6;
    return Math.max(0, n);
  });
  const jump = (target: number) => setStep(Math.max(0, Math.min(TOTAL - 1, target)));
  const restart = () => {
    resetPartialSession();
    store.reset();
    setStep(0);
  };

  // Scroll to top when step changes (mobile UX)
  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);


  if (geo.status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }
  if (geo.status === "blocked") {
    return <GeoBlocked country={geo.country} />;
  }

  return (
    <OnboardingCtx.Provider value={store}>
      <div className="min-h-screen bg-muted/30 flex flex-col">
        {/* App-Header */}
        <header className="border-b bg-card sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-card/85 safe-top">
          <div className="container max-w-5xl flex items-center justify-between h-14 sm:h-16 gap-2 px-4">
            <Link to="/" aria-label={t("common.home")} className="shrink-0">
              <img src={logo} alt="BNP Paribas" className="h-7 sm:h-8 w-auto" />
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden xs:flex items-center gap-1.5 rounded-full bg-muted/60 border border-border px-2 py-1">
                {CountryFlag && <CountryFlag className="h-4 w-6" />}
                <span className="text-xs font-medium">{country.name}</span>
              </div>
              {step > 0 && store.state.rate > 0 && (
                <div className="flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2.5 sm:px-3 py-1 sm:py-1.5 border border-primary/20">
                  <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="hidden sm:inline text-xs font-medium opacity-80">{t("step1.rate")}</span>
                  <span className="text-sm sm:text-base font-bold tabular-nums">
                    {store.state.rate.toFixed(2).replace(".", ",")} %
                  </span>
                </div>
              )}
              <LanguageSwitcher />
            </div>
          </div>
          <OnboardingProgress step={step} total={TOTAL} saved={savedTick > 0} />
        </header>

        <div className="container max-w-3xl py-4 sm:py-8 md:py-12 px-3 sm:px-4 flex-1">
          <div className="bg-card rounded-2xl sm:rounded-2xl border p-4 sm:p-6 md:p-10 shadow-[var(--shadow-card)] pb-28 sm:pb-10">
            {step === 0 && <Step1ProductCalc onNext={next} />}
            {step === 1 && <Step2Lock onBack={back} onNext={next} />}
            {step === 2 && <Step2AccountType onBack={back} onNext={next} />}
            {step === 3 && <Step3Personal onBack={back} onNext={next} />}
            {step === 4 && <Step4Address onBack={back} onNext={next} />}
            {step === 5 && <StepCompliance onBack={back} onNext={next} />}
            {step === 6 && <Step5Reference onBack={back} onNext={next} />}
            {step === 7 && <Step5Ident onBack={back} onNext={next} />}
            {step === 8 && <ConsentGate onBack={back} onNext={next} />}
            {step === 9 && <StepReview onBack={back} onNext={next} onJump={jump} />}
            {step === 10 && <Step6Confirm onRestart={restart} />}
          </div>
        </div>

        <footer className="hidden sm:block border-t bg-card mt-12">
          <div className="container max-w-5xl py-6 px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <span>© {new Date().getFullYear()} BNP Paribas — {t("common.allRights")}</span>
            </div>
            <nav className="flex flex-wrap gap-4">
              <Link to="/impressum" className="hover:text-primary">{t("common.impressum")}</Link>
              <Link to="/datenschutz" className="hover:text-primary">{t("common.privacy")}</Link>
              <Link to="/agb" className="hover:text-primary">{t("common.agb")}</Link>
              <Link to="/" className="hover:text-primary">{t("common.home")}</Link>
            </nav>
          </div>
          <div className="container max-w-5xl pb-4 px-4 text-xs text-muted-foreground">
            {t("deposit.footer")}
          </div>
        </footer>
      </div>
    </OnboardingCtx.Provider>
  );
}
