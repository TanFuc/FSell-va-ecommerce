'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { CouponInput } from '@/components/checkout/CouponInput';
import { OrderSummary } from '@/components/checkout/OrderSummary';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useCart } from '@/hooks/useCart';
import { useAuthStore } from '@/lib/store/auth.store';
import { ordersApi } from '@/lib/api/orders.api';
import { toast } from '@/hooks/useToast';
import type { CheckoutFormData } from '@/lib/validations/checkout.schema';
import type { CouponValidationResult } from '@/types/api.types';

export default function CheckoutPage(): React.JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthStore();
  const [coupon, setCoupon] = useState<CouponValidationResult | null>(null);
  const [couponCode, setCouponCode] = useState<string>('');

  const createOrderMutation = useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: (order) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: 'Dat hang thanh cong!', variant: 'success' });
      router.push(`/orders/${order.id}`);
    },
    onError: () => {
      toast({ title: 'Co loi xay ra. Vui long thu lai.', variant: 'destructive' });
    },
  });

  const handleCouponValidated = (
    result: CouponValidationResult | null,
    code: string
  ): void => {
    setCoupon(result);
    setCouponCode(code);
  };

  const handleSubmit = (data: CheckoutFormData): void => {
    createOrderMutation.mutate({
      recipientName: data.recipientName,
      shippingPhone: data.shippingPhone,
      shippingAddress: data.shippingAddress,
      note: data.note,
      couponCode: couponCode || undefined,
    });
  };

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    router.push('/login?redirect=/checkout');
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <EmptyState
          title="Gio hang trong"
          description="Ban can them san pham vao gio hang truoc khi thanh toan"
          action={{
            label: 'Mua sam ngay',
            href: '/san-pham',
          }}
        />
      </div>
    );
  }

  const discountAmount = coupon?.isValid ? parseFloat(coupon.discountAmount) : 0;
  const finalTotal = parseFloat(totalPrice) - discountAmount;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">Thanh toan</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Checkout Form */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Thong tin giao hang</CardTitle>
            </CardHeader>
            <CardContent>
              <CheckoutForm
                onSubmit={handleSubmit}
                isLoading={createOrderMutation.isPending}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ma giam gia</CardTitle>
            </CardHeader>
            <CardContent>
              <CouponInput
                totalAmount={totalPrice}
                onCouponValidated={handleCouponValidated}
              />
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <OrderSummary
            items={items}
            subtotal={totalPrice}
            discountAmount={discountAmount.toString()}
            finalTotal={finalTotal.toString()}
            coupon={coupon}
          />
        </div>
      </div>
    </div>
  );
}
