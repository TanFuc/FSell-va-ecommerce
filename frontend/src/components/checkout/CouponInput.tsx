'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Check, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { couponsApi } from '@/lib/api/coupons.api';
import { formatPrice } from '@/lib/utils/format';
import type { CouponValidationResult } from '@/types/api.types';

interface CouponInputProps {
  orderAmount: number;
  onApply: (result: CouponValidationResult, code: string) => void;
  onRemove: () => void;
  appliedCode?: string;
}

export function CouponInput({
  orderAmount,
  onApply,
  onRemove,
  appliedCode,
}: CouponInputProps): React.JSX.Element {
  const [code, setCode] = useState(appliedCode ?? '');

  const validateMutation = useMutation({
    mutationFn: () => couponsApi.validate(code, orderAmount),
    onSuccess: (result) => {
      if (result.isValid) {
        onApply(result, code);
      }
    },
  });

  const handleApply = (): void => {
    if (code.trim()) {
      validateMutation.mutate();
    }
  };

  const handleRemove = (): void => {
    setCode('');
    onRemove();
    validateMutation.reset();
  };

  if (appliedCode) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3">
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span className="font-medium text-green-800">{appliedCode}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleRemove}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Nhập mã giảm giá"
          disabled={validateMutation.isPending}
        />
        <Button
          onClick={handleApply}
          disabled={!code.trim() || validateMutation.isPending}
        >
          {validateMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            'Áp dụng'
          )}
        </Button>
      </div>
      {validateMutation.isError && (
        <p className="text-sm text-destructive">
          Mã giảm giá không hợp lệ hoặc đã hết hạn
        </p>
      )}
      {validateMutation.data && !validateMutation.data.isValid && (
        <p className="text-sm text-destructive">
          Đơn hàng tối thiểu {formatPrice(validateMutation.data.minOrderAmount)}
        </p>
      )}
    </div>
  );
}
