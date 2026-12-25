import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { ru } from './locales/ru';

export const i18nReady = i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: { en, ru },
        fallbackLng: 'en',
        supportedLngs: ['en', 'ru'],
        nonExplicitSupportedLngs: true,
        load: 'languageOnly',
        defaultNS: 'translation',
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: 'labelPrinterLocale',
            caches: ['localStorage'],
        },
        interpolation: { escapeValue: false },
        returnEmptyString: false,
        returnNull: false,
    });

export default i18n;
