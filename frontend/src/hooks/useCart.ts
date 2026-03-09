'use client';

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCartStore } from '@/lib/store/cart.store';
import { useAuthStore } from '@/lib/store/auth.store';
import { cartApi } from '@/lib/api/cart.api';
import type { CartItem, ProductWithCategory } from '@/types/api.types';

interface UseCartReturn {
  items: CartItem[];
  totalItems: number;
  totalPrice: string;
  isOpen: boolean;
  isLoading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: ProductWithCategory, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

export function useCart(): UseCartReturn {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    openCart,
    closeCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart: clearLocalCart,
    setCart,
  } = useCartStore();

  // Fetch cart from server if authenticated
  const { isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const data = await cartApi.getCart();
      setCart(data.items, data.totalItems, data.totalPrice);
      return data;
    },
    enabled: isAuthenticated,
    staleTime: 0,
  });

  const addMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.addItem(productId, quantity),
    onSuccess: (data) => {
      setCart(data.items, data.totalItems, data.totalPrice);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.updateItem(productId, quantity),
    onSuccess: (data) => {
      setCart(data.items, data.totalItems, data.totalPrice);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => cartApi.removeItem(productId),
    onSuccess: (data) => {
      setCart(data.items, data.totalItems, data.totalPrice);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      clearLocalCart();
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const addToCart = useCallback(
    (product: ProductWithCategory, quantity: number = 1): void => {
      const cartItem: CartItem = {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        imageUrl: product.imageUrls[0] ?? '',
        price: product.price,
        discountPrice: product.discountPrice,
        quantity,
        stock: product.stock,
      };

      if (isAuthenticated) {
        addMutation.mutate({ productId: product.id, quantity });
      } else {
        addItem(cartItem);
      }
      openCart();
    },
    [isAuthenticated, addMutation, addItem, openCart]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number): void => {
      if (isAuthenticated) {
        updateMutation.mutate({ productId, quantity });
      } else {
        updateItemQuantity(productId, quantity);
      }
    },
    [isAuthenticated, updateMutation, updateItemQuantity]
  );

  const removeFromCart = useCallback(
    (productId: string): void => {
      if (isAuthenticated) {
        removeMutation.mutate(productId);
      } else {
        removeItem(productId);
      }
    },
    [isAuthenticated, removeMutation, removeItem]
  );

  const clearCart = useCallback((): void => {
    if (isAuthenticated) {
      clearMutation.mutate();
    } else {
      clearLocalCart();
    }
  }, [isAuthenticated, clearMutation, clearLocalCart]);

  return {
    items,
    totalItems,
    totalPrice,
    isOpen,
    isLoading,
    openCart,
    closeCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };
}
