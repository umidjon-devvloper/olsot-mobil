import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

import uz from './uz';
import ru from './ru';
import en from './en';
import { Config } from '../constants/config';

const resources = {
  uz: { translation: uz },
  ru: { translation: ru },
  en: { translation: en },
};

/**
 * Foydalanuvchi qurilmasidan default tilni aniqlash
 */
const detectLanguage = async (): Promise<'uz' | 'ru' | 'en'> => {
  try {
    // Avval saqlangan tilni tekshirish
    const saved = await AsyncStorage.getItem(Config.STORAGE.LANGUAGE);
    if (saved && ['uz', 'ru', 'en'].includes(saved)) {
      return saved as 'uz' | 'ru' | 'en';
    }

    // Tizim tili
    const locales = Localization.getLocales();
    const deviceLang = locales[0]?.languageCode;

    if (deviceLang === 'ru') return 'ru';
    if (deviceLang === 'en') return 'en';
    return 'uz'; // default
  } catch {
    return 'uz';
  }
};

export const initI18n = async () => {
  const lng = await detectLanguage();

  // i18next v24+ React 19 va React Native 0.81 bilan to'liq mos
  // Eski 'compatibilityJSON: v3' endi kerak emas - default v4 ishlaydi
  await i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: 'uz',
    interpolation: { escapeValue: false },
  });

  return i18n;
};

export const changeLanguage = async (lng: 'uz' | 'ru' | 'en') => {
  await i18n.changeLanguage(lng);
  await AsyncStorage.setItem(Config.STORAGE.LANGUAGE, lng);
};

export default i18n;
