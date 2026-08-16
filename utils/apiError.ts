import type { ApiErrorCode } from "../services/api";

type Translate = (key: string) => string;

/**
 * API xatosini foydalanuvchiga tushunarli matnga aylantirish.
 *
 * Backend'ning texnik xabarlari (stack trace, "Request failed with status
 * code 500", "timeout of 30000ms exceeded") hech qachon ekranga chiqmasligi
 * kerak - ular faqat tarjima qilingan xabarlarga almashtiriladi.
 */
export const getApiErrorMessage = (
  error: any,
  t: Translate,
  fallbackKey = "errors.unknown",
): string => {
  const code: ApiErrorCode | undefined = error?.code;

  switch (code) {
    case "network":
      return t("errors.network");
    case "timeout":
      return t("errors.timeout");
    case "rateLimit":
      return t("errors.rateLimit");
    case "server":
      return t("errors.server");
    case "notFound":
      return t("errors.notFound");
    case "unauthorized":
      // Ekranga xos xabar (masalan "Telefon raqam yoki parol noto'g'ri")
      return t(fallbackKey);
  }

  // Server mazmunli xabar yuborgan bo'lsa (masalan "Parol kamida 6 ta
  // belgidan iborat bo'lishi kerak") - o'shani ko'rsatamiz.
  const message: string = error?.message || "";
  const isTechnical =
    !message ||
    /status code|timeout|network error|econn|axios|undefined|\bat \//i.test(
      message,
    );

  return isTechnical ? t(fallbackKey) : message;
};
