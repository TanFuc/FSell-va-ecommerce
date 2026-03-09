'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api/orders.api';
import { OrderCard } from './OrderCard';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { OrderStatus } from '@/types/api.types';

const statusTabs: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'delivered', label: 'Đã giao' },
  { value: 'cancelled', label: 'Đã hủy' },
];

export function OrderList(): React.JSX.Element {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['orders', 'my', status, page],
    queryFn: () =>
      ordersApi.getMyOrders({
        page,
        limit,
        status: status === 'all' ? undefined : status,
      }),
    staleTime: 30 * 1000,
  });

  const handleStatusChange = (value: string): void => {
    setStatus(value as OrderStatus | 'all');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <Tabs value={status} onValueChange={handleStatusChange}>
        <TabsList className="flex-wrap h-auto gap-1">
          {statusTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng"
          description="Bạn chưa có đơn hàng nào trong mục này"
          action={{ label: 'Mua sắm ngay', href: '/products' }}
        />
      ) : (
        <>
          <div className="space-y-4">
            {data.data.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
          {data.meta.totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={data.meta.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
