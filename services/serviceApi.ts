import api from './api';
import { ServiceSettings } from './types';

/**
 * Xizmat haqi sozlamalari (grad foizlari, yetkazib berish, kafolat, to'lov usullari)
 */
export const serviceApi = {
  getSettings: async (): Promise<{ settings: ServiceSettings }> => {
    const response: any = await api.get('/service/settings');
    return response.data;
  },

  updateSettings: async (
    payload: Partial<ServiceSettings>
  ): Promise<{ settings: ServiceSettings }> => {
    const response: any = await api.patch('/service/manage/settings', payload);
    return response.data;
  },
};
