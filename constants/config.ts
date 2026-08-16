/**
 * Ilova konfiguratsiyasi
 *
 * Production'da API_URL ni o'zgartiring
 */
export const Config = {
  // Backend API URL
  // Development:
  //   - Android emulator: http://10.0.2.2:5000/api
  //   - iOS simulator: http://localhost:5000/api
  //   - Real device: http://YOUR_IP:5000/api
  //   - Internet: https://your-domain.com/api
  API_URL:
    process.env.EXPO_PUBLIC_API_URL ||
    "https://toshkent-mobile-production.up.railway.app/api",

  // Storage keys
  STORAGE: {
    TOKEN: "@auth_token",
    USER: "@auth_user",
    LANGUAGE: "@app_language",
    THEME: "@app_theme",
    ONBOARDING: "@onboarding_completed",
    PUSH_TOKEN: "@push_token",
  },

  // Pagination
  PAGE_SIZE: 20,

  // Image
  IMAGE_PLACEHOLDER:
    "https://via.placeholder.com/400x400/1C1C24/FFFFFF?text=No+Image",

  // Currency
  DEFAULT_CURRENCY: "UZS",
};
