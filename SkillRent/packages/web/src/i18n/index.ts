import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr', 'ar'],
    ns: [
      'common', 'auth', 'dashboard', 'missions', 'profile', 'wallet',
      'settings', 'skillDna', 'skillStream', 'skillLegacy', 'skillSquads',
      'skillFutures', 'surgeMode', 'ecoScore', 'neighbourhoodPulse',
      'skillPassport', 'notifications', 'admin', 'errors',
    ],
    defaultNS: 'common',
    backend: { loadPath: '/locales/{{lng}}/{{ns}}.json' },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: true },
  });

export default i18n;

export const RTL_LANGS = ['ar'];

export const isRTL = (lang: string): boolean => RTL_LANGS.includes(lang);

export const setLanguage = async (lang: string): Promise<void> => {
  await i18n.changeLanguage(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr';
  localStorage.setItem('i18nextLng', lang);
};
