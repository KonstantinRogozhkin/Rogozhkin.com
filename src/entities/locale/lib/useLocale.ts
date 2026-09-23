import { useTranslation } from 'react-i18next';
import { Language } from '../model/types';

export const useLocale = () => {
  const { t, i18n } = useTranslation();
  const currentLanguage: Language = (i18n.resolvedLanguage || i18n.language)?.split('-')[0] === 'ru' ? 'ru' : 'en';
  const setLanguage = (language: Language) => i18n.changeLanguage(language);

  const toggleLanguage = () => {
    const newLang: Language = currentLanguage === 'en' ? 'ru' : 'en';
    setLanguage(newLang);
  };

  return {
    t,
    currentLanguage,
    setLanguage,
    toggleLanguage,
  };
}; 