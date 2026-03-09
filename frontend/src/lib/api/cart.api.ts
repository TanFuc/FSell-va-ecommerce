import api from './axios';
import type { CartData, ApiResponse } from '@/types/api.types';

export const cartApi = {
  getCart: async (): Promise<CartData> => {
    const response = await api.get<ApiResponse<CartData>>('/customer/cart');
    return response.data.data;
  },

  addItem: async (productId: string, quantity: number): Promise<CartData> => {
    const response = await api.post<ApiResponse<CartData>>('/customer/cart/items', {
      productId,
      quantity,
    });
    return response.data.data;
  },

  updateItem: async (productId: string, quantity: number): Promise<CartData> => {
    const response = await api.patch<ApiResponse<CartData>>(
      `/customer/cart/items/${productId}`,
      { quantity }
    );
    return response.data.data;
  },

  removeItem: async (productId: string): Promise<CartData> => {
    const response = await api.delete<ApiResponse<CartData>>(
      `/customer/cart/items/${productId}`
    );
    return response.data.data;
  },

  clearCart: async (): Promise<void> => {
    await api.delete('/customer/cart');
  },
};
