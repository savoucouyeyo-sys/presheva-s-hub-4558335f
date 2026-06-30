import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function Datenschutz() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container max-w-5xl flex items-center justify-between h-16 gap-3 px-4">
          <Link to="/"><img src={logo} alt="BNP Paribas" className="h-8 w-auto" /></Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link to="/" className="text-sm text-primary hover:underline">{t("legal.backHome")}</Link>
          </div>
        </div>
      </header>

      <main className="container max-w-3xl py-10 px-4 prose prose-slate">
        <h1 className="text-3xl font-bold mb-2">{t("privacy.title")}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t("privacy.lastUpdated")}: {new Date().toLocaleDateString()}</p>

        <Section title={t("privacy.s1Title")}>{t("privacy.s1Body")}</Section>
        <Section title={t("privacy.s2Title")}>{t("privacy.s2Body")}</Section>
        <Section title={t("privacy.s3Title")}>{t("privacy.s3Body")}</Section>
        <Section title={t("privacy.s4Title")}>{t("privacy.s4Body")}</Section>
        <Section title={t("privacy.s5Title")}>{t("privacy.s5Body")}</Section>
        <Section title={t("privacy.s6Title")}>{t("privacy.s6Body")}</Section>
        <Section title={t("privacy.s7Title")}>
          BNP Paribas S.A.<br />
          Délégué à la Protection des Données (DPO)<br />
          16, boulevard des Italiens, 75009 Paris, France<br />
          E-mail : data.protection@bnpparibas.com
        </Section>
      </main>

      <footer className="border-t bg-card mt-12">
        <div className="container max-w-5xl py-6 px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} BNP Paribas — {t("common.allRights")}
        </div>
      </footer>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">{children}</p>
    </section>
  );
}
