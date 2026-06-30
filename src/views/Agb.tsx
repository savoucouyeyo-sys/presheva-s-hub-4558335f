import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function Agb() {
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
        <h1 className="text-3xl font-bold mb-2">{t("agb.title")}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t("agb.intro")}</p>

        <Section title={t("agb.s1Title")}>{t("agb.s1Body")}</Section>
        <Section title={t("agb.s2Title")}>{t("agb.s2Body")}</Section>
        <Section title={t("agb.s3Title")}>{t("agb.s3Body")}</Section>

        <h2 id="plv" className="text-2xl font-bold mt-10 mb-3">{t("agb.plvTitle")}</h2>
        <p className="text-muted-foreground text-sm mb-4">{t("agb.plvBody")}</p>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 mb-8">
          <li>{t("agb.plvLi1")}</li>
          <li>{t("agb.plvLi2")}</li>
          <li>{t("agb.plvLi3")}</li>
          <li>{t("agb.plvLi4")}</li>
        </ul>

        <h2 id="widerruf" className="text-2xl font-bold mt-10 mb-3">{t("agb.widerrufTitle")}</h2>
        <p className="text-muted-foreground text-sm whitespace-pre-line">{t("agb.widerrufBody")}</p>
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
