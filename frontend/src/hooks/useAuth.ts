'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store/auth.store';
import { useCartStore } from '@/lib/store/cart.store';
import { authApi } from '@/lib/api/auth.api';
import { cartApi } from '@/lib/api/cart.api';
import type { LoginRequest, RegisterRequest } from '@/types/api.types';

interface UseAuthReturn {
  user: ReturnType<typeof useAuthStore>['user'];
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  isLoginPending: boolean;
  isRegisterPending: boolean;
  loginError: Error | null;
  registerError: Error | null;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    isLoading,
    setTokens,
    setUser,
    logout: clearAuth,
  } = useAuthStore();
  const { items: cartItems, clearCart } = useCartStore();

  const syncCartToServer = useCallback(async (): Promise<void> => {
    if (cartItems.length > 0) {
      for (const item of cartItems) {
        try {
          await cartApi.addItem(item.productId, item.quantity);
        } catch {
          // Ignore errors for individual items
        }
      }
      clearCart();
    }
  }, [cartItems, clearCart]);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data) => {
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      await syncCartToServer();
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      router.push('/');
    },
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: async (data) => {
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      await syncCartToServer();
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      router.push('/');
    },
  });

  const login = async (data: LoginRequest): Promise<void> => {
    await loginMutation.mutateAsync(data);
  };

  const register = async (data: RegisterRequest): Promise<void> => {
    await registerMutation.mutateAsync(data);
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout errors
    } finally {
      clearAuth();
      queryClient.clear();
      router.push('/');
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}
