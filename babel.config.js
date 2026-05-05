/**
 * Expo SDK 54 + Reanimated v4
 *
 * MUHIM: SDK 54 va Reanimated v4 da `react-native-reanimated/plugin`
 * KERAK EMAS! Worklets v0.5+ buni avtomatik hal qiladi.
 *
 * Eski SDK 53 va undan past versiyalarda 'react-native-reanimated/plugin'
 * qo'shilgan bo'lsa, uni olib tashlash kerak.
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated v4 uchun plugin kerak emas - worklets avtomatik ishlaydi
    plugins: [],
  };
};
