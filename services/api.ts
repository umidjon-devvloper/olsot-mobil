import axios, { AxiosError, AxiosInstance } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Config } from "../constants/config";

/**
 * Axios instance konfiguratsiyasi
 */
const api: AxiosInstance = axios.create({
  baseURL: Config.API_URL,
  // Server "cold start" holatida birinchi so'rov sekin bo'lishi mumkin
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request interceptor - har bir so'rovga token qo'shish
 */
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(Config.STORAGE.TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Xato turini aniqlash - UI foydalanuvchiga tushunarli xabar ko'rsatishi uchun
 */
export type ApiErrorCode =
  | "network" // internet yo'q yoki serverga ulanib bo'lmadi
  | "timeout" // server javob bermadi
  | "unauthorized" // 401 - telefon/parol noto'g'ri
  | "forbidden" // 403 - akkaunt faol emas / bloklangan
  | "notFound" // 404
  | "validation" // 400/422
  | "rateLimit" // 429 - juda ko'p urinish
  | "server" // 5xx
  | "unknown";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status?: number;
  data?: any;
}

/**
 * Server yuborgan xabar foydalanuvchiga ko'rsatishga yaroqlimi?
 * Stack trace yoki texnik matnlar ekranga chiqmasligi kerak.
 */
const isHumanMessage = (message: string): boolean =>
  !!message &&
  message.length < 200 &&
  !/\bat \/|internal server error|cannot read|undefined/i.test(message);

const resolveErrorCode = (error: AxiosError<any>): ApiErrorCode => {
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "timeout";
  }
  if (!error.response) {
    return "network";
  }

  const status = error.response.status;
  const serverMessage: string = error.response.data?.message || "";

  // Backend biznes-logika xatolarini ham 500 bilan qaytarishi mumkin
  // ("Telefon raqam yoki parol noto'g'ri"). Bunday holda foydalanuvchiga
  // "server xatosi" emas, aynan shu sababni ko'rsatamiz.
  if (status >= 500) {
    return isHumanMessage(serverMessage) ? "validation" : "server";
  }

  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status === 429) return "rateLimit";
  if (status === 400 || status === 422) return "validation";
  return "unknown";
};

/**
 * Response interceptor - xatolarni boshqarish
 */
api.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError<any>) => {
    // 401 - token expired/invalid
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove([
        Config.STORAGE.TOKEN,
        Config.STORAGE.USER,
      ]);
      // Navigatsiyani auth'ga yo'naltirish event orqali (store ichida)
    }

    // 403 - akkaunt faol emas yoki bloklangan
    if (error.response?.status === 403) {
      const msg: string = error.response.data?.message || "";
      // Lazy import — circular dependency'dan saqlanish uchun
      const { useAuthStore } = require("../store/authStore");
      if (msg.includes("bloklangan")) {
        useAuthStore.getState().setBlockReason("blocked");
      } else if (msg.includes("faol emas")) {
        useAuthStore.getState().setBlockReason("inactive");
      }
    }

    const code = resolveErrorCode(error);
    const message =
      error.response?.data?.message || error.message || "Noma'lum xatolik";

    const apiError: ApiError = {
      code,
      message,
      status: error.response?.status,
      data: error.response?.data,
    };

    return Promise.reject(apiError);
  },
);

export default api;

// Helper types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginationData<T> {
  products?: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
