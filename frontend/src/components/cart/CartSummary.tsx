'use client';

import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/lib/utils/format';

interface CartSummaryProps {
  subtotal: string;
  discount?: string;
  total: string;
}

export function CartSummary({
  subtotal,
  discount,
  total,
}: CartSummaryProps): React.JSX.Element {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Tạm tính</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      {discount && parseFloat(discount) > 0 && (
        <div className="flex items-center justify-between text-sm text-green-600">
          <span>Giảm giá</span>
          <span>-{formatPrice(discount)}</span>
        </div>
      )}
      <Separator />
      <div className="flex items-center justify-between text-lg font-semibold">
        <span>Tổng cộng</span>
        <span className="text-primary">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
