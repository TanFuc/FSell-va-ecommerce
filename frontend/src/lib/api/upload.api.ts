import api from './axios';
import type { UploadResult, ApiResponse } from '@/types/api.types';

export type UploadFolder = 'products' | 'categories' | 'banners' | 'avatars' | 'pages';

export const uploadApi = {
  uploadImage: async (file: File, folder: UploadFolder): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<ApiResponse<UploadResult>>(
      `/admin/upload/image?folder=${folder}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.data;
  },

  uploadMultipleImages: async (
    files: File[],
    folder: UploadFolder
  ): Promise<UploadResult[]> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await api.post<ApiResponse<UploadResult[]>>(
      `/admin/upload/images?folder=${folder}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.data;
  },
};
