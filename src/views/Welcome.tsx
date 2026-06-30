import { useNavigate } from "@tanstack/react-router";
import i18n from "@/i18n";
import { ShieldCheck, ArrowRight, Lock } from "lucide-react";
import logo from "@/assets/logo.png";
import { FLAGS } from "@/components/FlagIcon";

type Lang = {
  code: string;
  name: string;
  label: string;
  greeting: string;
};

const LANGS: Lang[] = [
  { code: "fr", name: "Français",   label: "French",     greeting: "Bienvenue chez BNP Paribas" },
  { code: "de", name: "Deutsch",    label: "German",     greeting: "Herzlich willkommen bei BNP Paribas" },
  { code: "en", name: "English",    label: "English",    greeting: "Welcome to BNP Paribas" },
  { code: "it", name: "Italiano",   label: "Italian",    greeting: "Benvenuti in BNP Paribas" },
  { code: "es", name: "Español",    label: "Spanish",    greeting: "Bienvenido a BNP Paribas" },
  { code: "pt", name: "Português",  label: "Portuguese", greeting: "Bem-vindo ao BNP Paribas" },
  { code: "nl", name: "Nederlands", label: "Dutch",      greeting: "Welkom bij BNP Paribas" },
  { code: "pl", name: "Polski",     label: "Polish",     greeting: "Witamy w BNP Paribas" },
];

export default function Welcome() {
  const navigate = useNavigate();

  const choose = (code: string) => {
    void i18n.changeLanguage(code);
    try {
      localStorage.setItem("lang", code);
      localStorage.setItem("welcome_seen", "1");
    } catch {}
    navigate({ to: "/onboarding" });
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      {/* Top brand bar */}
      <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/5 to-transparent" />

      {/* Header with logo */}
      <header className="relative border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <img src={logo} alt="BNP Paribas" className="h-9 sm:h-10 w-auto" />
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-primary" />
            <span>Sichere Verbindung</span>
          </div>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Heading */}
        <div className="text-center mb-10 sm:mb-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4 uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            BNP Paribas France · Paris
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 text-foreground">
            Herzlich willkommen bei BNP Paribas
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-3">
            Eröffnen Sie Ihr Konto bei einer der führenden Banken Europas — BNP Paribas S.A. mit Hauptsitz in Paris, Frankreich. Über 190.000 Mitarbeitende in 65 Ländern, reguliert durch die Banque de France und die Europäische Zentralbank.
          </p>
          <p className="text-sm sm:text-base text-muted-foreground">
            Bitte wählen Sie Ihre Sprache · Please select your language · Veuillez choisir votre langue
          </p>
        </div>

        {/* Language grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {LANGS.map((l, i) => {
            const Flag = FLAGS[l.code];
            return (
              <button
                key={l.code}
                onClick={() => choose(l.code)}
                style={{ animationDelay: `${i * 40}ms` }}
                className="group relative bg-card border border-border rounded-xl p-4 sm:p-5 text-left shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] hover:border-primary hover:-translate-y-0.5 transition-all duration-200 animate-in fade-in"
              >
                <div className="flex items-center gap-3 mb-3">
                  {Flag && <Flag className="h-7 w-10" />}
                  <div className="min-w-0">
                    <div className="font-semibold text-base leading-tight truncate">{l.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{l.label}</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 min-h-[2rem]">
                  {l.greeting}
                </p>
                <div className="mt-3 flex items-center text-primary text-sm font-medium opacity-70 group-hover:opacity-100 transition-opacity">
                  <span>Fortfahren</span>
                  <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Trust note */}
        <div className="mt-12 sm:mt-16 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Einlagensicherung bis 100.000 €</span>
          </div>
          <span className="hidden sm:inline">·</span>
          <span>BaFin reguliert</span>
        </div>
      </main>

      {/* Footer */}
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
