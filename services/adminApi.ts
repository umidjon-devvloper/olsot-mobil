import api from './api';
import { User } from './types';

interface UsersResponse {
  users: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Super_admin (mobil ilova - JWT) uchun foydalanuvchilarni boshqarish
 */
export const adminApi = {
  getUsers: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  } = {}): Promise<UsersResponse> => {
    const response: any = await api.get('/manage/users', { params });
    return response.data;
  },

  changeUserRole: async (
    id: string,
    role: 'user' | 'admin'
  ): Promise<{ user: User }> => {
    const response: any = await api.patch(`/manage/users/${id}/role`, { role });
    return response.data;
  },
};
