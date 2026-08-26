import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@wholesale_cart_v2';

/**
 * Savatdagi bitta qator — tanlangan taklif bilan.
 */
export interface WholesaleCartItem {
  name: string;
  condition: string;
  variant: string;
  priceUSD: number | null;
  quantity: number;
}

/**
 * Ulgurji buyurtma savati.
 * items: { [productId]: WholesaleCartItem }
 * AsyncStorage'da saqlanadi.
 */
interface WholesaleCartState {
  items: Record<string, WholesaleCartItem>;
  isHydrated: boolean;

  hydrate: () => Promise<void>;
  setLine: (productId: string, item: WholesaleCartItem) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;

  // Selektorlar
  getItem: (productId: string) => WholesaleCartItem | undefined;
  getQuantity: (productId: string) => number;
  distinctCount: () => number;
  totalQuantity: () => number;
  totalUSD: () => number;
}

const persist = (items: Record<string, WholesaleCartItem>) => {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {});
};

export const useWholesaleCart = create<WholesaleCartState>((set, get) => ({
  items: {},
  isHydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const items = raw ? JSON.parse(raw) : {};
      set({
        items: items && typeof items === 'object' ? items : {},
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },

  setLine: (productId, item) => {
    const items = { ...get().items };
    const qty = Math.min(Math.max(0, Math.floor(item.quantity || 0)), 99999);
    if (qty <= 0) {
      delete items[productId];
    } else {
      items[productId] = { ...item, quantity: qty };
    }
    set({ items });
    persist(items);
  },

  setQuantity: (productId, quantity) => {
    const existing = get().items[productId];
    if (!existing) return;
    get().setLine(productId, { ...existing, quantity });
  },

  remove: (productId) => {
    const items = { ...get().items };
    delete items[productId];
    set({ items });
    persist(items);
  },

  clear: () => {
    set({ items: {} });
    persist({});
  },

  getItem: (productId) => get().items[productId],

  getQuantity: (productId) => get().items[productId]?.quantity || 0,

  distinctCount: () =>
    Object.values(get().items).filter((i) => i.quantity > 0).length,

  totalQuantity: () =>
    Object.values(get().items).reduce(
      (s, i) => s + (i.quantity > 0 ? i.quantity : 0),
      0
    ),

  totalUSD: () =>
    Object.values(get().items).reduce(
      (s, i) => s + (i.priceUSD || 0) * (i.quantity > 0 ? i.quantity : 0),
      0
    ),
}));
