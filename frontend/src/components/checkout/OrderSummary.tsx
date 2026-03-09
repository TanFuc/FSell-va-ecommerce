'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/lib/utils/format';
import { CouponInput } from './CouponInput';
import type { CartItem, CouponValidationResult } from '@/types/api.types';

interface OrderSummaryProps {
  items: CartItem[];
  subtotal: string;
  discount?: string;
  total: string;
  couponCode?: string;
  onApplyCoupon: (result: CouponValidationResult, code: string) => void;
  onRemoveCoupon: () => void;
}

export function OrderSummary({
  items,
  subtotal,
  discount,
  total,
  couponCode,
  onApplyCoupon,
  onRemoveCoupon,
}: OrderSummaryProps): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Đơn hàng của bạn</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Items */}
        <div className="space-y-3">
          {items.map((item) => {
            const price = item.discountPrice ?? item.price;
            return (
              <div key={item.productId} className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
                  <Image
                    src={item.imageUrl || '/images/placeholder.png'}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex flex-1 flex-col">
                  <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(price)}
                  </p>
                </div>
                <p className="text-sm font-medium">
                  {formatPrice(parseFloat(price) * item.quantity)}
                </p>
              </div>
            );
          })}
        </div>

        <Separator />

        {/* Coupon */}
        <CouponInput
          orderAmount={parseFloat(subtotal)}
          onApply={onApplyCoupon}
          onRemove={onRemoveCoupon}
          appliedCode={couponCode}
        />

        <Separator />

        {/* Totals */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tạm tính</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          {discount && parseFloat(discount) > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Giảm giá</span>
              <span>-{formatPrice(discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Phí vận chuyển</span>
            <span className="text-green-600">Miễn phí</span>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-semibold">
            <span>Tổng cộng</span>
            <span className="text-primary">{formatPrice(total)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
