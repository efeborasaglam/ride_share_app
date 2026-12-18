// src/i18n.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
import de from "./src/locales/de.json";
import en from "./src/locales/en.json";
import it from "./src/locales/it.json";
import es from "./src/locales/es.json";
import tr from "./src/locales/tr.json";

const SUPPORTED = ["de", "en", "it", "es", "tr"];

// Handysprache ermitteln. Ist sie nicht unterstützt (z. B. Französisch) -> Englisch.
const deviceLang = getLocales()[0]?.languageCode ?? "en";
const initialLang = SUPPORTED.includes(deviceLang) ? deviceLang : "en";

i18n.use(initReactI18next).init({
  resources: {
    de: { translation: de },
    en: { translation: en },
    it: { translation: it },
    es: { translation: es },
    tr: { translation: tr },
  },
  lng: initialLang,
  fallbackLng: "en",
  supportedLngs: SUPPORTED,
  keySeparator: false, // nötig, weil deine Keys "auth.login" flach sind
  interpolation: { escapeValue: false },
});

export default i18n;
