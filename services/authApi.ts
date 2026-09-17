import api from './api';
import { AuthResponse, User } from './types';

interface RegisterData {
  phone: string;
  password: string;
  name?: string;
  language?: 'uz' | 'ru' | 'en';
  market?: 'dubai_b2b' | 'uzb_b2b' | 'shaxsiy';
}

interface LoginData {
  phone: string;
  password: string;
}

interface UpdateProfileData {
  name?: string;
  avatar?: string;
  language?: 'uz' | 'ru' | 'en';
  notificationSettings?: User['notificationSettings'];
}

export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response: any = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    const response: any = await api.post('/auth/login', data);
    return response.data;
  },

  getMe: async (): Promise<{ user: User }> => {
    const response: any = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: UpdateProfileData): Promise<{ user: User }> => {
    const response: any = await api.patch('/auth/me', data);
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    return await api.post('/auth/change-password', { currentPassword, newPassword });
  },

  savePushToken: async (pushToken: string) => {
    return await api.post('/auth/push-token', { pushToken });
  },

  completeOnboarding: async () => {
    return await api.post('/auth/complete-onboarding');
  },

  deleteAccount: async () => {
    return await api.delete('/auth/me');
  },
};
