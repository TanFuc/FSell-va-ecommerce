import api from './axios';
import type {
  UserProfile,
  PaginatedResult,
  ApiResponse,
  AdminCreateUserRequest,
  AdminUpdateUserRequest,
  Role,
} from '@/types/api.types';

export interface UserQueryParams {
  page?: number;
  limit?: number;
  role?: Role;
  isActive?: boolean;
  search?: string;
}

export const usersApi = {
  // Admin
  adminGetAll: async (params?: UserQueryParams): Promise<PaginatedResult<UserProfile>> => {
    const response = await api.get<ApiResponse<PaginatedResult<UserProfile>>>(
      '/admin/users',
      { params }
    );
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<UserProfile> => {
    const response = await api.get<ApiResponse<UserProfile>>(`/admin/users/${id}`);
    return response.data.data;
  },

  adminCreate: async (data: AdminCreateUserRequest): Promise<UserProfile> => {
    const response = await api.post<ApiResponse<UserProfile>>('/admin/users', data);
    return response.data.data;
  },

  adminUpdate: async (id: string, data: AdminUpdateUserRequest): Promise<UserProfile> => {
    const response = await api.patch<ApiResponse<UserProfile>>(`/admin/users/${id}`, data);
    return response.data.data;
  },

  adminToggleActive: async (id: string): Promise<UserProfile> => {
    const response = await api.patch<ApiResponse<UserProfile>>(
      `/admin/users/${id}/toggle-active`
    );
    return response.data.data;
  },

  adminDelete: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },
};
