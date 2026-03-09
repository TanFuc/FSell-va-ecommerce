'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OrderDetail } from '@/components/customer/OrderDetail';
import { Skeleton } from '@/components/ui/skeleton';
import { ordersApi } from '@/lib/api/orders.api';

interface OrderDetailPageProps {
  params: { id: string };
}

export default function OrderDetailPage({
  params,
}: OrderDetailPageProps): React.JSX.Element {
  const { data: order, isLoading } = useQuery({
    queryKey: ['orders', 'my', params.id],
    queryFn: () => ordersApi.getMyOrderById(params.id),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Khong tim thay don hang</h1>
        <Button asChild>
          <Link href="/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Quay lai danh sach
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/orders">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Chi tiet don hang</h1>
      </div>
      <OrderDetail order={order} />
    </div>
  );
}
