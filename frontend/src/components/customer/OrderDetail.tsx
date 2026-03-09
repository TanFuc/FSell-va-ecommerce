'use client';

import Image from 'next/image';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { OrderStatusBadge } from './OrderStatusBadge';
import { formatPrice, formatDateTime } from '@/lib/utils/format';
import { ordersApi } from '@/lib/api/orders.api';
import { toast } from '@/hooks/useToast';
import type { Order } from '@/types/api.types';

interface OrderDetailProps {
  order: Order;
}

export function OrderDetail({ order }: OrderDetailProps): React.JSX.Element {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancelOrder(order.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: 'Đã hủy đơn hàng', variant: 'success' });
    },
    onError: () => {
      toast({ title: 'Không thể hủy đơn hàng', variant: 'destructive' });
    },
  });

  return (
    <div className="space-y-6">
      {/* Order Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Đơn hàng #{order.orderNumber}</CardTitle>
            <OrderStatusBadge status={order.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Ngày đặt hàng</p>
              <p className="font-medium">{formatDateTime(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Người nhận</p>
              <p className="font-medium">{order.recipientName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số điện thoại</p>
              <p className="font-medium">{order.shippingPhone}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Địa chỉ</p>
              <p className="font-medium">{order.shippingAddress}</p>
            </div>
          </div>
          {order.note && (
            <div>
              <p className="text-sm text-muted-foreground">Ghi chú</p>
              <p className="font-medium">{order.note}</p>
            </div>
          )}
          {order.status === 'pending' && (
            <Button
              variant="destructive"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? 'Đang xử lý...' : 'Hủy đơn hàng'}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle>Sản phẩm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md">
                <Image
                  src={item.productImage || '/images/placeholder.png'}
                  alt={item.productName}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col">
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatPrice(item.productPrice)} x {item.quantity}
                </p>
              </div>
              <p className="font-medium">{formatPrice(item.subtotal)}</p>
            </div>
          ))}

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tạm tính</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
            {parseFloat(order.discountAmount) > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Giảm giá</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-lg font-semibold">
              <span>Tổng cộng</span>
              <span className="text-primary">{formatPrice(order.finalAmount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
