import api from './axios';
import type {
  Review,
  ReviewWithUser,
  ReviewWithProduct,
  PaginatedResult,
  ApiResponse,
  CreateReviewRequest,
  UpdateReviewRequest,
} from '@/types/api.types';

export interface ReviewQueryParams {
  page?: number;
  limit?: number;
  isApproved?: boolean;
  productId?: string;
  userId?: string;
}

export const reviewsApi = {
  // Public
  getByProduct: async (
    productId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedResult<ReviewWithUser>> => {
    const response = await api.get<ApiResponse<PaginatedResult<ReviewWithUser>>>(
      `/reviews/product/${productId}`,
      { params }
    );
    return response.data.data;
  },

  // Customer
  create: async (data: CreateReviewRequest): Promise<Review> => {
    const response = await api.post<ApiResponse<Review>>('/customer/reviews', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateReviewRequest): Promise<Review> => {
    const response = await api.patch<ApiResponse<Review>>(`/customer/reviews/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/customer/reviews/${id}`);
  },

  // Admin
  adminGetAll: async (
    params?: ReviewQueryParams
  ): Promise<PaginatedResult<ReviewWithProduct>> => {
    const response = await api.get<ApiResponse<PaginatedResult<ReviewWithProduct>>>(
      '/admin/reviews',
      { params }
    );
    return response.data.data;
  },

  adminToggleApproval: async (id: string): Promise<ReviewWithProduct> => {
    const response = await api.patch<ApiResponse<ReviewWithProduct>>(
      `/admin/reviews/${id}/approve`
    );
    return response.data.data;
  },

  adminDelete: async (id: string): Promise<void> => {
    await api.delete(`/admin/reviews/${id}`);
  },
};
