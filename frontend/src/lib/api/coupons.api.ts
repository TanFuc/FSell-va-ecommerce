import api from './axios';
import type {
  Coupon,
  CouponValidationResult,
  PaginatedResult,
  ApiResponse,
  CreateCouponRequest,
  UpdateCouponRequest,
} from '@/types/api.types';

export interface CouponQueryParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export const couponsApi = {
  // Customer
  validate: async (code: string, orderAmount: number): Promise<CouponValidationResult> => {
    const response = await api.post<ApiResponse<CouponValidationResult>>(
      '/customer/coupons/validate',
      { code, orderAmount }
    );
    return response.data.data;
  },

  // Admin
  adminGetAll: async (params?: CouponQueryParams): Promise<PaginatedResult<Coupon>> => {
    const response = await api.get<ApiResponse<PaginatedResult<Coupon>>>(
      '/admin/coupons',
      { params }
    );
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<Coupon> => {
    const response = await api.get<ApiResponse<Coupon>>(`/admin/coupons/${id}`);
    return response.data.data;
  },

  adminCreate: async (data: CreateCouponRequest): Promise<Coupon> => {
    const response = await api.post<ApiResponse<Coupon>>('/admin/coupons', data);
    return response.data.data;
  },

  adminUpdate: async (id: string, data: UpdateCouponRequest): Promise<Coupon> => {
    const response = await api.patch<ApiResponse<Coupon>>(`/admin/coupons/${id}`, data);
    return response.data.data;
  },

  adminDelete: async (id: string): Promise<void> => {
    await api.delete(`/admin/coupons/${id}`);
  },
};
