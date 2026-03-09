import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { OrderStatusBadge } from './OrderStatusBadge';
import { formatPrice, formatDateTime } from '@/lib/utils/format';
import type { Order } from '@/types/api.types';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps): React.JSX.Element {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">#{order.orderNumber}</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {formatDateTime(order.createdAt)}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.items.length} sản phẩm
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
            <p className="text-lg font-semibold text-primary">
              {formatPrice(order.finalAmount)}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/orders/${order.id}`}>
                Chi tiết
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
