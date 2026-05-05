import { useTranslation } from 'react-i18next';
import { MultiLangText } from '../services/types';

/**
 * Multilingual matn'dan to'g'ri tilni olish
 *
 * Misol:
 * const { getText } = useML();
 * <Text>{getText(product.title)}</Text>
 */
export const useML = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'uz') as 'uz' | 'ru' | 'en';

  const getText = (multiLang?: MultiLangText | string): string => {
    if (!multiLang) return '';
    if (typeof multiLang === 'string') return multiLang;
    return multiLang[lang] || multiLang.uz || multiLang.en || '';
  };

  return { getText, lang };
};
