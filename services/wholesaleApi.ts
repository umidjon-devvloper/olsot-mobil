import api from './api';
import {
  WholesaleProduct,
  WholesaleOrder,
  WholesaleOrderItem,
  WholesaleOffer,
  WholesaleSettings,
  CargoPrice,
} from './types';

interface CreateOrderPayload {
  items: WholesaleOrderItem[];
  phone?: string;
  shopName?: string;
  note?: string;
}

export const wholesaleApi = {
  /**
   * Ulgurji (Dubaydan) mahsulotlar ro'yxati
   */
  getProducts: async (
    opts?: number | { limit?: number; market?: string }
  ): Promise<{ products: WholesaleProduct[] }> => {
    const params =
      typeof opts === 'number' ? { limit: opts } : { ...(opts || {}) };
    const response: any = await api.get('/wholesale/products', { params });
    return response.data;
  },

  /**
   * Xarajat sozlamalari (bojxona %, IMEI, kargo, USD kursi)
   */
  getSettings: async (): Promise<{ settings: WholesaleSettings }> => {
    const response: any = await api.get('/wholesale/settings');
    return response.data;
  },

  /**
   * Ulgurji buyurtma yuborish (auth majburiy) - admin Telegram botiga boradi
   */
  createOrder: async (payload: CreateOrderPayload): Promise<{ order: WholesaleOrder }> => {
    const response: any = await api.post('/wholesale/orders', payload);
    return response.data;
  },

  /**
   * iPhone cargo narxlari ro'yxati
   */
  getCargoPrices: async (): Promise<{ items: CargoPrice[] }> => {
    const response: any = await api.get('/wholesale/cargo');
    return response.data;
  },
};

interface AdminProductPayload {
  name: string;
  brand?: string;
  note?: string;
  image?: string;
  priceUSD?: number | null;
  offers?: WholesaleOffer[];
  order?: number;
  isActive?: boolean;
}

/**
 * Admin (mobil ilova - JWT + rol) uchun ulgurji mahsulotlarni boshqarish
 */
export const wholesaleAdminApi = {
  getProducts: async (): Promise<{ products: WholesaleProduct[] }> => {
    const response: any = await api.get('/wholesale/manage/products');
    return response.data;
  },

  createProduct: async (
    payload: AdminProductPayload
  ): Promise<{ product: WholesaleProduct }> => {
    const response: any = await api.post('/wholesale/manage/products', payload);
    return response.data;
  },

  updateProduct: async (
    id: string,
    payload: Partial<AdminProductPayload>
  ): Promise<{ product: WholesaleProduct }> => {
    const response: any = await api.patch(`/wholesale/manage/products/${id}`, payload);
    return response.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/wholesale/manage/products/${id}`);
  },

  getOrders: async (): Promise<{ orders: WholesaleOrder[] }> => {
    const response: any = await api.get('/wholesale/manage/orders');
    return response.data;
  },

  /**
   * Xarajat sozlamalarini yangilash (super_admin)
   */
  updateSettings: async (
    payload: Partial<WholesaleSettings>
  ): Promise<{ settings: WholesaleSettings }> => {
    const response: any = await api.patch('/wholesale/manage/settings', payload);
    return response.data;
  },

  /**
   * Cargo narxlarini to'liq yangilash (super_admin)
   */
  updateCargoPrices: async (
    items: CargoPrice[]
  ): Promise<{ items: CargoPrice[] }> => {
    const response: any = await api.patch('/wholesale/manage/cargo', { items });
    return response.data;
  },
};
