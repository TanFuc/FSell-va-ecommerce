import api from './axios';
import type {
  Product,
  ProductWithCategory,
  ProductWithReviewStats,
  PaginatedResult,
  ApiResponse,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/types/api.types';

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  isAvailable?: boolean;
  isFeatured?: boolean;
  search?: string;
  sortBy?: 'createdAt' | 'price' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export const productsApi = {
  // Public
  getAll: async (params?: ProductQueryParams): Promise<PaginatedResult<ProductWithCategory>> => {
    const response = await api.get<ApiResponse<PaginatedResult<ProductWithCategory>>>(
      '/products',
      { params }
    );
    return response.data.data;
  },

  getBySlug: async (slug: string): Promise<ProductWithReviewStats> => {
    const response = await api.get<ApiResponse<ProductWithReviewStats>>(
      `/products/${slug}`
    );
    return response.data.data;
  },

  getFeatured: async (): Promise<ProductWithCategory[]> => {
    const response = await api.get<ApiResponse<ProductWithCategory[]>>('/products/featured');
    return response.data.data;
  },

  // Admin
  adminGetAll: async (
    params?: ProductQueryParams
  ): Promise<PaginatedResult<ProductWithCategory>> => {
    const response = await api.get<ApiResponse<PaginatedResult<ProductWithCategory>>>(
      '/admin/products',
      { params }
    );
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<Product> => {
    const response = await api.get<ApiResponse<Product>>(`/admin/products/${id}`);
    return response.data.data;
  },

  adminCreate: async (data: CreateProductRequest): Promise<Product> => {
    const response = await api.post<ApiResponse<Product>>('/admin/products', data);
    return response.data.data;
  },

  adminUpdate: async (id: string, data: UpdateProductRequest): Promise<Product> => {
    const response = await api.patch<ApiResponse<Product>>(`/admin/products/${id}`, data);
    return response.data.data;
  },

  adminUpdateStock: async (id: string, stock: number): Promise<Product> => {
    const response = await api.patch<ApiResponse<Product>>(`/admin/products/${id}/stock`, {
      stock,
    });
    return response.data.data;
  },

  adminDelete: async (id: string): Promise<void> => {
    await api.delete(`/admin/products/${id}`);
  },
};
