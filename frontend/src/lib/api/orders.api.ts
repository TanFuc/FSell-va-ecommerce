import api from './axios';
import type {
  Order,
  OrderWithUser,
  PaginatedResult,
  ApiResponse,
  CreateOrderRequest,
  UpdateOrderStatusRequest,
  OrderStatus,
} from '@/types/api.types';

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export const ordersApi = {
  // Customer
  getMyOrders: async (params?: OrderQueryParams): Promise<PaginatedResult<Order>> => {
    const response = await api.get<ApiResponse<PaginatedResult<Order>>>(
      '/customer/orders',
      { params }
    );
    return response.data.data;
  },

  getMyOrderById: async (id: string): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`/customer/orders/${id}`);
    return response.data.data;
  },

  createOrder: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>('/customer/orders', data);
    return response.data.data;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const response = await api.patch<ApiResponse<Order>>(`/customer/orders/${id}/cancel`);
    return response.data.data;
  },

  // Admin
  adminGetAll: async (
    params?: OrderQueryParams & { search?: string }
  ): Promise<PaginatedResult<OrderWithUser>> => {
    const response = await api.get<ApiResponse<PaginatedResult<OrderWithUser>>>(
      '/admin/orders',
      { params }
    );
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<OrderWithUser> => {
    const response = await api.get<ApiResponse<OrderWithUser>>(`/admin/orders/${id}`);
    return response.data.data;
  },

  adminUpdateStatus: async (
    id: string,
    data: UpdateOrderStatusRequest
  ): Promise<OrderWithUser> => {
    const response = await api.patch<ApiResponse<OrderWithUser>>(
      `/admin/orders/${id}/status`,
      data
    );
    return response.data.data;
  },
};
