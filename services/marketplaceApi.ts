import api from './api';
import { Product, Category, AIMessage, ProductGrade, WholesaleProduct } from './types';

interface ProductsParams {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  grade?: ProductGrade;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
  isNew?: boolean;
}

interface PaginatedResponse<T> {
  products: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const productApi = {
  getProducts: async (params: ProductsParams = {}): Promise<PaginatedResponse<Product>> => {
    const response: any = await api.get('/products', { params });
    return response.data;
  },

  getProduct: async (id: string): Promise<{ product: Product; similar: Product[] }> => {
    const response: any = await api.get(`/products/${id}`);
    return response.data;
  },
};

export const categoryApi = {
  getCategories: async (): Promise<{ categories: Category[] }> => {
    const response: any = await api.get('/categories');
    return response.data;
  },

  getCategory: async (id: string): Promise<{ category: Category }> => {
    const response: any = await api.get(`/categories/${id}`);
    return response.data;
  },
};

export const favoriteApi = {
  getFavorites: async (page = 1, limit = 20): Promise<PaginatedResponse<Product>> => {
    const response: any = await api.get('/favorites', { params: { page, limit } });
    return response.data;
  },

  toggleFavorite: async (productId: string): Promise<{ isFavorite: boolean }> => {
    const response: any = await api.post(`/favorites/${productId}`);
    return response.data;
  },

  clearAll: async () => {
    return await api.delete('/favorites');
  },
};

export const aiApi = {
  ask: async (
    message: string,
    history: Array<{ role: string; content: string }> = []
  ): Promise<{ message: string; recommendedProducts: WholesaleProduct[] }> => {
    const response: any = await api.post('/ai/ask', { message, history });
    return response.data;
  },
};

export const notificationApi = {
  getNotifications: async (page = 1, limit = 50): Promise<{ notifications: any[]; pagination: any }> => {
    const response: any = await api.get('/notifications', { params: { page, limit } });
    return response.data;
  },
};
