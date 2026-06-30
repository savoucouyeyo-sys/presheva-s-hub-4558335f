import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function Impressum() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container max-w-5xl flex items-center justify-between h-16 gap-3">
          <Link to="/">
            <img src={logo} alt="BNP Paribas" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link to="/" className="text-sm text-primary hover:underline">{t("legal.backHome")}</Link>
          </div>
        </div>
      </header>

      <main className="container max-w-3xl py-12 prose prose-slate">
        <h1 className="text-3xl font-bold mb-6">{t("legal.title")}</h1>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.provider")}</h2>
          <p className="text-muted-foreground">
            BNP Paribas S.A.<br />
            16, boulevard des Italiens<br />
            75009 Paris<br />
            France
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.contact")}</h2>
          <p className="text-muted-foreground">
            Téléphone : +33 (0)1 40 14 45 46<br />
            Fax : +33 (0)1 40 14 75 46<br />
            E-mail : <a href="mailto:contact@bnpparibas.com" className="text-primary hover:underline">contact@bnpparibas.com</a>
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.repr")}</h2>
          <p className="text-muted-foreground">
            Jean-Laurent Bonnafé (Directeur Général)<br />
            Yann Gérardin (Directeur Général Adjoint)<br />
            Thierry Laborde (Directeur Général Adjoint)
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.auth")}</h2>
          <p className="text-muted-foreground">
            Banque Centrale Européenne (BCE), Sonnemannstraße 20, 60314 Frankfurt am Main<br />
            ainsi que Autorité de Contrôle Prudentiel et de Résolution (ACPR),<br />
            4 Place de Budapest, 75436 Paris Cedex 09 — <a href="https://acpr.banque-france.fr" target="_blank" rel="noopener" className="text-primary hover:underline">acpr.banque-france.fr</a><br />
            Autorité des Marchés Financiers (AMF), 17 Place de la Bourse, 75002 Paris — <a href="https://www.amf-france.org" target="_blank" rel="noopener" className="text-primary hover:underline">www.amf-france.org</a>
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.register")}</h2>
          <p className="text-muted-foreground">
            RCS Paris : 662 042 449<br />
            Code APE : 6419Z<br />
            N° TVA intracommunautaire : FR 76 662 042 449<br />
            BIC : BNPAFRPPXXX
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.responsible")}</h2>
          <p className="text-muted-foreground">
            Directeur de la publication :<br />
            Jean-Laurent Bonnafé<br />
            BNP Paribas S.A.<br />
            16, boulevard des Italiens, 75009 Paris, France
          </p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.deposit")}</h2>
          <p className="text-muted-foreground text-sm">{t("legal.depositText")}</p>
        </section>

        <section className="space-y-2 mb-8">
          <h2 className="text-xl font-semibold">{t("legal.disclaimer")}</h2>
          <p className="text-muted-foreground text-sm">{t("legal.disclaimerText")}</p>
        </section>
      </main>

      <footer className="border-t bg-card mt-12">
        <div className="container max-w-5xl py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} BNP Paribas — {t("common.allRights")}
        </div>
      </footer>
    </div>
  );
}
