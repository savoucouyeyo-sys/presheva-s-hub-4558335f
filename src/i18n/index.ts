import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import de from "./locales/de";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      de: { translation: de },
      fr: { translation: de },
      en: { translation: de },
      it: { translation: de },
      es: { translation: de },
      nl: { translation: de },
      pt: { translation: de },
      pl: { translation: de },
    },
    lng: "de",
    fallbackLng: "de",
    supportedLngs: ["de"],
    interpolation: { escapeValue: false },
  });

if (typeof window !== "undefined") {
  try { window.localStorage.setItem("lang", "de"); } catch {}
}

export default i18n;
