import axios, { AxiosError, AxiosInstance } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Config } from "../constants/config";

/**
 * Axios instance konfiguratsiyasi
 */
const api: AxiosInstance = axios.create({
  baseURL: Config.API_URL,
  timeout: 15000,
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

    const message =
      error.response?.data?.message || error.message || "Noma'lum xatolik";

    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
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
