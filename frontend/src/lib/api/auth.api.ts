import api from './axios';
import type {
  AuthTokens,
  UserProfile,
  LoginRequest,
  RegisterRequest,
  ApiResponse,
} from '@/types/api.types';

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthTokens & { user: UserProfile }> => {
    const response = await api.post<ApiResponse<AuthTokens & { user: UserProfile }>>(
      '/auth/login',
      data
    );
    return response.data.data;
  },

  register: async (data: RegisterRequest): Promise<AuthTokens & { user: UserProfile }> => {
    const response = await api.post<ApiResponse<AuthTokens & { user: UserProfile }>>(
      '/auth/register',
      data
    );
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await api.post<ApiResponse<AuthTokens>>('/auth/refresh', {
      refreshToken,
    });
    return response.data.data;
  },

  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<ApiResponse<UserProfile>>('/customer/profile');
    return response.data.data;
  },

  updateProfile: async (data: {
    fullName?: string;
    phone?: string;
    address?: string;
  }): Promise<UserProfile> => {
    const response = await api.patch<ApiResponse<UserProfile>>('/customer/profile', data);
    return response.data.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await api.patch('/customer/password', data);
  },
};
