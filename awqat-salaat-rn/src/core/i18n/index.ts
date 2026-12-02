import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './en.json';
import ar from './ar.json';
import tr from './tr.json';
import ku from './ku.json';

export const SUPPORTED_LANGUAGES = [
  {code: 'en', name: 'English', rtl: false},
  {code: 'ar', name: 'العربية', rtl: true},
  {code: 'tr', name: 'Türkçe', rtl: false},
  {code: 'ku', name: 'کوردی', rtl: true},
] as const;

i18n.use(initReactI18next).init({
  resources: {
    en: {translation: en},
    ar: {translation: ar},
    tr: {translation: tr},
    ku: {translation: ku},
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function isRtlLanguage(code: string): boolean {
  return code === 'ar' || code === 'ku';
}

export default i18n;
