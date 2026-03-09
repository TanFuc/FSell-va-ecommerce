'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { checkoutSchema, type CheckoutFormData } from '@/lib/validations/checkout.schema';
import { useAuthStore } from '@/lib/store/auth.store';
import { useEffect } from 'react';

interface CheckoutFormProps {
  onSubmit: (data: CheckoutFormData) => void;
  isLoading: boolean;
}

export function CheckoutForm({
  onSubmit,
  isLoading,
}: CheckoutFormProps): React.JSX.Element {
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: '',
      shippingPhone: '',
      shippingAddress: '',
      note: '',
      couponCode: '',
    },
  });

  useEffect(() => {
    if (user) {
      setValue('recipientName', user.fullName);
      if (user.phone) setValue('shippingPhone', user.phone);
      if (user.address) setValue('shippingAddress', user.address);
    }
  }, [user, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Thông tin giao hàng</h2>

        <div className="space-y-2">
          <Label htmlFor="recipientName">Tên người nhận *</Label>
          <Input
            id="recipientName"
            {...register('recipientName')}
            placeholder="Nguyễn Văn A"
          />
          {errors.recipientName && (
            <p className="text-sm text-destructive">{errors.recipientName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shippingPhone">Số điện thoại *</Label>
          <Input
            id="shippingPhone"
            {...register('shippingPhone')}
            placeholder="0912345678"
          />
          {errors.shippingPhone && (
            <p className="text-sm text-destructive">{errors.shippingPhone.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shippingAddress">Địa chỉ giao hàng *</Label>
          <Textarea
            id="shippingAddress"
            {...register('shippingAddress')}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
            rows={3}
          />
          {errors.shippingAddress && (
            <p className="text-sm text-destructive">{errors.shippingAddress.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="note">Ghi chú</Label>
          <Textarea
            id="note"
            {...register('note')}
            placeholder="Ghi chú cho đơn hàng (không bắt buộc)"
            rows={2}
          />
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
        {isLoading ? 'Đang xử lý...' : 'Đặt hàng'}
      </Button>
    </form>
  );
}
