import api from './axios';
import type {
  Category,
  CategoryWithCount,
  ApiResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/types/api.types';

export const categoriesApi = {
  // Public
  getAll: async (): Promise<CategoryWithCount[]> => {
    const response = await api.get<ApiResponse<CategoryWithCount[]>>('/categories');
    return response.data.data;
  },

  getBySlug: async (slug: string): Promise<Category> => {
    const response = await api.get<ApiResponse<Category>>(`/categories/${slug}`);
    return response.data.data;
  },

  // Admin
  adminGetAll: async (): Promise<Category[]> => {
    const response = await api.get<ApiResponse<Category[]>>('/admin/categories');
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<Category> => {
    const response = await api.get<ApiResponse<Category>>(`/admin/categories/${id}`);
    return response.data.data;
  },

  adminCreate: async (data: CreateCategoryRequest): Promise<Category> => {
    const response = await api.post<ApiResponse<Category>>('/admin/categories', data);
    return response.data.data;
  },

  adminUpdate: async (id: string, data: UpdateCategoryRequest): Promise<Category> => {
    const response = await api.patch<ApiResponse<Category>>(
      `/admin/categories/${id}`,
      data
    );
    return response.data.data;
  },

  adminDelete: async (id: string): Promise<void> => {
    await api.delete(`/admin/categories/${id}`);
  },
};
