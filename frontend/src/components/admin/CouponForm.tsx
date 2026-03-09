'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  couponSchema,
  type CouponFormData,
} from '@/lib/validations/coupon.schema';
import type { Coupon } from '@/types/api.types';

interface CouponFormProps {
  coupon?: Coupon;
  onSubmit: (data: CouponFormData) => Promise<void>;
  isLoading?: boolean;
}

export function CouponForm({
  coupon,
  onSubmit,
  isLoading = false,
}: CouponFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: coupon?.code ?? '',
      discountType: coupon?.discountType ?? 'percentage',
      discountValue: coupon?.discountValue ?? 0,
      minOrderAmount: coupon?.minOrderAmount ?? undefined,
      maxDiscountAmount: coupon?.maxDiscountAmount ?? undefined,
      usageLimit: coupon?.usageLimit ?? undefined,
      startDate: coupon?.startDate
        ? new Date(coupon.startDate).toISOString().split('T')[0]
        : '',
      endDate: coupon?.endDate
        ? new Date(coupon.endDate).toISOString().split('T')[0]
        : '',
      isActive: coupon?.isActive ?? true,
    },
  });

  const discountType = watch('discountType');
  const isActive = watch('isActive');

  useEffect(() => {
    if (coupon) {
      setValue('code', coupon.code);
      setValue('discountType', coupon.discountType);
      setValue('discountValue', coupon.discountValue);
      setValue('minOrderAmount', coupon.minOrderAmount ?? undefined);
      setValue('maxDiscountAmount', coupon.maxDiscountAmount ?? undefined);
      setValue('usageLimit', coupon.usageLimit ?? undefined);
      setValue(
        'startDate',
        coupon.startDate
          ? new Date(coupon.startDate).toISOString().split('T')[0]
          : ''
      );
      setValue(
        'endDate',
        coupon.endDate
          ? new Date(coupon.endDate).toISOString().split('T')[0]
          : ''
      );
      setValue('isActive', coupon.isActive);
    }
  }, [coupon, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="code">Mã giảm giá *</Label>
        <Input
          id="code"
          {...register('code')}
          placeholder="VD: SALE10"
          className="uppercase"
          disabled={isLoading || !!coupon}
        />
        {errors.code && (
          <p className="mt-1 text-sm text-destructive">{errors.code.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="discountType">Loại giảm giá *</Label>
          <Select
            value={discountType}
            onValueChange={(value: 'percentage' | 'fixed') =>
              setValue('discountType', value)
            }
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn loại giảm giá" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Phần trăm (%)</SelectItem>
              <SelectItem value="fixed">Số tiền cố định (VNĐ)</SelectItem>
            </SelectContent>
          </Select>
          {errors.discountType && (
            <p className="mt-1 text-sm text-destructive">
              {errors.discountType.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="discountValue">
            Giá trị giảm {discountType === 'percentage' ? '(%)' : '(VNĐ)'} *
          </Label>
          <Input
            id="discountValue"
            type="number"
            {...register('discountValue', { valueAsNumber: true })}
            placeholder="0"
            disabled={isLoading}
          />
          {errors.discountValue && (
            <p className="mt-1 text-sm text-destructive">
              {errors.discountValue.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="minOrderAmount">Đơn hàng tối thiểu (VNĐ)</Label>
          <Input
            id="minOrderAmount"
            type="number"
            {...register('minOrderAmount', { valueAsNumber: true })}
            placeholder="Không giới hạn"
            disabled={isLoading}
          />
          {errors.minOrderAmount && (
            <p className="mt-1 text-sm text-destructive">
              {errors.minOrderAmount.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="maxDiscountAmount">Giảm tối đa (VNĐ)</Label>
          <Input
            id="maxDiscountAmount"
            type="number"
            {...register('maxDiscountAmount', { valueAsNumber: true })}
            placeholder="Không giới hạn"
            disabled={isLoading}
          />
          {errors.maxDiscountAmount && (
            <p className="mt-1 text-sm text-destructive">
              {errors.maxDiscountAmount.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="usageLimit">Giới hạn lượt sử dụng</Label>
        <Input
          id="usageLimit"
          type="number"
          {...register('usageLimit', { valueAsNumber: true })}
          placeholder="Không giới hạn"
          disabled={isLoading}
        />
        {errors.usageLimit && (
          <p className="mt-1 text-sm text-destructive">
            {errors.usageLimit.message}
          </p>
        )}
        {coupon && (
          <p className="mt-1 text-xs text-muted-foreground">
            Đã sử dụng: {coupon.usageCount} lượt
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startDate">Ngày bắt đầu</Label>
          <Input
            id="startDate"
            type="date"
            {...register('startDate')}
            disabled={isLoading}
          />
          {errors.startDate && (
            <p className="mt-1 text-sm text-destructive">
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="endDate">Ngày kết thúc</Label>
          <Input
            id="endDate"
            type="date"
            {...register('endDate')}
            disabled={isLoading}
          />
          {errors.endDate && (
            <p className="mt-1 text-sm text-destructive">
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
          disabled={isLoading}
        />
        <Label htmlFor="isActive">Kích hoạt mã giảm giá</Label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : coupon ? 'Cập nhật' : 'Tạo mã giảm giá'}
        </Button>
      </div>
    </form>
  );
}
