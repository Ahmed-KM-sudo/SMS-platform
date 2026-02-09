import { useLanguage } from '../contexts/LanguageContext';
import { translations, TranslationKey } from '../locales/translations';

export const useTranslation = () => {
  const { language } = useLanguage();

  const t = (key: TranslationKey): string => {
    return (translations[language] as any)[key] || (translations.fr as any)[key] || key;
  };

  return { t, language };
};
