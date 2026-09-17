import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '../constants/config';
import { authApi } from '../services/authApi';
import { User } from '../services/types';
import { setupPushNotifications } from '../services/notifications';

export type BlockReason = 'inactive' | 'blocked' | null;

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  blockReason: BlockReason;

  // Actions
  initialize: () => Promise<void>;
  register: (data: { phone: string; password: string; name?: string; language?: any; market?: any }) => Promise<void>;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  setBlockReason: (reason: BlockReason) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isInitialized: false,
  blockReason: null,

  /**
   * Ilova ochilganda token va user'ni storage'dan yuklash
   */
  initialize: async () => {
    try {
      const [token, userJson] = await Promise.all([
        AsyncStorage.getItem(Config.STORAGE.TOKEN),
        AsyncStorage.getItem(Config.STORAGE.USER),
      ]);

      if (token && userJson) {
        const user = JSON.parse(userJson);
        set({ token, user, isInitialized: true });

        // Background'da user'ni serverdan yangilash
        try {
          const { user: freshUser } = await authApi.getMe();
          set({ user: freshUser });
          await AsyncStorage.setItem(Config.STORAGE.USER, JSON.stringify(freshUser));
        } catch (e) {
          // Token noto'g'ri yoki internet yo'q - mavjud user bilan davom etish
        }

        // Push notification setup
        await setupPushNotifications();
      } else {
        set({ isInitialized: true });
      }
    } catch (error) {
      set({ isInitialized: true });
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const { user, token } = await authApi.register(data);
      await AsyncStorage.setItem(Config.STORAGE.TOKEN, token);
      await AsyncStorage.setItem(Config.STORAGE.USER, JSON.stringify(user));
      set({ user, token, isLoading: false });

      // Register dan keyin push notification setup
      await setupPushNotifications();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  login: async (phone, password) => {
    set({ isLoading: true });
    try {
      const { user, token } = await authApi.login({ phone, password });
      await AsyncStorage.setItem(Config.STORAGE.TOKEN, token);
      await AsyncStorage.setItem(Config.STORAGE.USER, JSON.stringify(user));
      set({ user, token, isLoading: false });

      // Login dan keyin push notification setup
      await setupPushNotifications();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    await AsyncStorage.multiRemove([Config.STORAGE.TOKEN, Config.STORAGE.USER]);
    set({ user: null, token: null, blockReason: null });
  },

  updateUser: (updates) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...updates };
    set({ user: updated });
    AsyncStorage.setItem(Config.STORAGE.USER, JSON.stringify(updated));
  },

  refreshUser: async () => {
    try {
      const { user } = await authApi.getMe();
      set({ user });
      await AsyncStorage.setItem(Config.STORAGE.USER, JSON.stringify(user));
    } catch (e) {
      // ignore
    }
  },

  setBlockReason: (reason) => {
    set({ blockReason: reason });
  },
}));
