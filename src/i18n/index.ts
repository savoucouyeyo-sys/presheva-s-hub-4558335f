import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import de from "./locales/de";
import fr from "./locales/fr";
import en from "./locales/en";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: { translation: de },
      fr: { translation: fr },
      en: { translation: en },
      it: { translation: en },
      es: { translation: en },
      nl: { translation: en },
      pt: { translation: en },
      pl: { translation: en },
    },
    lng: "de",
    fallbackLng: "de",
    supportedLngs: ["de", "fr", "en", "it", "es", "nl", "pt", "pl"],
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage"],
      caches: ["localStorage"],
      lookupLocalStorage: "lang",
    },
  });

export default i18n;
