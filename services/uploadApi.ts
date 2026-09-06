import api from './api';

/**
 * Rasm yuklash (mobil admin) — UploadThing'ga boradi, URL qaytadi.
 * Endpoint: POST /api/upload/manage/image (JWT + adminOnly)
 */
export const uploadApi = {
  uploadImage: async (
    uri: string
  ): Promise<{ url: string; key: string; name: string; size: number }> => {
    const filename = uri.split('/').pop() || `photo_${Date.now()}.jpg`;
    const extMatch = /\.(\w+)$/.exec(filename);
    const ext = (extMatch ? extMatch[1] : 'jpg').toLowerCase();
    const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;

    const form = new FormData();
    form.append('image', { uri, name: filename, type: mime } as any);

    // interceptor javob body'ni qaytaradi: { success, data: { url, key, ... } }
    const response: any = await api.post('/upload/manage/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
