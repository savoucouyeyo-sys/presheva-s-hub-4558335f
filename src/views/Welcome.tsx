import { useNavigate } from "@tanstack/react-router";
import { ShieldCheck, ArrowRight, Lock, Sparkles, Droplets, Lock as LockIcon } from "lucide-react";
import logo from "@/assets/logo.png";
import { FLAGS } from "@/components/FlagIcon";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { COUNTRIES, COUNTRY_ORDER, type CountryCode } from "@/lib/countries";
import { ratesSummaryForCountry } from "@/lib/rates";
import { useCountry } from "@/hooks/useCountry";
import { cn } from "@/lib/utils";

export default function Welcome() {
  const navigate = useNavigate();
  const { set } = useCountry();

  const choose = (code: CountryCode) => {
    set(code);
    try { localStorage.setItem("welcome_seen", "1"); } catch { /* ignore */ }
    navigate({ to: "/onboarding" });
  };

  const topCountry: CountryCode = "nl";

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/5 to-transparent" />

      <header className="relative border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <img src={logo} alt="BNP Paribas" className="h-9 sm:h-10 w-auto" />
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-primary" />
              <span>Sichere Verbindung</span>
            </div>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center mb-10 sm:mb-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4 uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            BNP PARIBAS GROUP · HAUPTSITZ PARIS
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 text-foreground">
            Willkommen bei BNP Paribas — Europas Bank für Ihr Vermögen
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-3">
            Seit über 170 Jahren steht BNP Paribas für verlässliches Banking in Europa. Mit dem Hauptsitz in Paris und einer Präsenz in mehr als 65 Ländern zählen wir zu den größten Banken des Kontinents. Unsere Stärke: eine solide Kapitalausstattung, erstklassige Einlagensicherung und ein Netzwerk, das Sie in ganz Europa begleitet.
          </p>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-3">
            Bei uns eröffnen Sie Ihr Konto nicht irgendwo — Sie wählen aus fünf starken europäischen Märkten mit lokal reguliertem Schutz und konkurrenzfähigen Zinssätzen. Ob Tagesgeld mit täglicher Verfügbarkeit oder Festgeld für bis zu 24 Monate — Ihr Kapital arbeitet sicher und profitabel.
          </p>
          <p className="text-sm sm:text-base text-muted-foreground font-medium">
            Wählen Sie Ihr Wunschland für die Kontoführung:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {COUNTRY_ORDER.map((code, i) => {
            const c = COUNTRIES[code];
            const Flag = FLAGS[code];
            const rates = ratesSummaryForCountry(code);
            const isTop = code === topCountry;
            return (
              <button
                key={code}
                onClick={() => choose(code)}
                style={{ animationDelay: `${i * 60}ms` }}
                className={cn(
                  "group relative bg-card border rounded-2xl p-5 pt-6 text-left shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] hover:-translate-y-0.5 transition-all duration-200 animate-in fade-in",
                  isTop ? "border-primary/60 ring-1 ring-primary/20" : "border-border hover:border-primary/60",
                )}
              >
                {isTop && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-sm bg-primary text-primary-foreground">
                    <Sparkles className="h-3 w-3" /> Top-Zins
                  </span>
                )}

                <div className="flex items-center gap-3 mb-5">
                  {Flag && <Flag className="h-10 w-14 rounded-sm shadow-sm ring-1 ring-border/60" />}
                  <div className="min-w-0">
                    <div className="font-semibold text-lg leading-tight truncate">{c.name}</div>
                    <div className="text-xs text-muted-foreground truncate">BNP Paribas · {c.city}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                      <Droplets className="h-3 w-3" /> Tagesgeld
                    </div>
                    <div className="mt-1 flex items-baseline gap-0.5">
                      <span className="text-lg font-bold text-foreground tabular-nums">
                        {rates.tagesgeld.toFixed(2).replace(".", ",")}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">%</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">p. a. · täglich verfügbar</div>
                  </div>
                  <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5">
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-primary font-semibold">
                      <LockIcon className="h-3 w-3" /> Festgeld
                    </div>
                    <div className="mt-1 flex items-baseline gap-0.5">
                      <span className="text-lg font-bold text-primary tabular-nums">
                        {rates.festgeld.toFixed(2).replace(".", ",")}
                      </span>
                      <span className="text-xs font-semibold text-primary">%</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">p. a. · bis 24 Monate</div>
                  </div>
                </div>

                <div className="text-[11px] text-muted-foreground mb-4 truncate">
                  {c.currency} · {c.fgdrText}
                </div>

                <div className="flex items-center justify-between text-primary text-sm font-medium pt-3 border-t border-border/60">
                  <span>Konto eröffnen</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 sm:mt-16 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Lokale Einlagensicherung in jedem Land</span>
          </div>
          <span className="hidden sm:inline">·</span>
          <span>BNP Paribas S.A. · reguliert durch die EZB</span>
        </div>
      </main>

      <footer className="relative border-t border-border/60 bg-card/60 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} BNP Paribas S.A. — Alle Rechte vorbehalten</div>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="/impressum" className="hover:text-primary transition-colors">Impressum</a>
            <a href="/datenschutz" className="hover:text-primary transition-colors">Datenschutz</a>
            <a href="/agb" className="hover:text-primary transition-colors">AGB</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
