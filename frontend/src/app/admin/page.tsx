'use client';

import { useQuery } from '@tanstack/react-query';
import { DollarSign, Users, Package, ShoppingCart, Star } from 'lucide-react';
import { StatCard } from '@/components/admin/StatCard';
import { DataTable } from '@/components/admin/DataTable';
import { OrderStatusBadge } from '@/components/customer/OrderStatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ordersApi } from '@/lib/api/orders.api';
import { usersApi } from '@/lib/api/users.api';
import { productsApi } from '@/lib/api/products.api';
import { reviewsApi } from '@/lib/api/reviews.api';
import { formatPrice, formatDateTime } from '@/lib/utils/format';
import type { ColumnDef } from '@tanstack/react-table';
import type { OrderWithUser } from '@/types/api.types';

const recentOrderColumns: ColumnDef<OrderWithUser>[] = [
  {
    accessorKey: 'orderNumber',
    header: 'Ma don',
    cell: ({ row }) => <span className="font-medium">#{row.original.orderNumber}</span>,
  },
  {
    accessorKey: 'user.fullName',
    header: 'Khach hang',
  },
  {
    accessorKey: 'finalAmount',
    header: 'Tong tien',
    cell: ({ row }) => formatPrice(row.original.finalAmount),
  },
  {
    accessorKey: 'status',
    header: 'Trang thai',
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'createdAt',
    header: 'Ngay dat',
    cell: ({ row }) => formatDateTime(row.original.createdAt),
  },
];

export default function AdminDashboardPage(): React.JSX.Element {
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['admin', 'orders', 'recent'],
    queryFn: () => ordersApi.adminGetAll({ limit: 10 }),
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin', 'users', 'count'],
    queryFn: () => usersApi.adminGetAll({ limit: 1 }),
  });

  const { data: productsData } = useQuery({
    queryKey: ['admin', 'products', 'count'],
    queryFn: () => productsApi.adminGetAll({ limit: 1 }),
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['admin', 'reviews', 'pending'],
    queryFn: () => reviewsApi.adminGetAll({ isApproved: false, limit: 1 }),
  });

  // Calculate stats
  const totalOrders = ordersData?.meta.total ?? 0;
  const totalUsers = usersData?.meta.total ?? 0;
  const totalProducts = productsData?.meta.total ?? 0;
  const pendingReviews = reviewsData?.meta.total ?? 0;

  // Calculate revenue from delivered orders
  const deliveredOrders = ordersData?.data.filter((o) => o.status === 'delivered') ?? [];
  const totalRevenue = deliveredOrders.reduce(
    (sum, order) => sum + parseFloat(order.finalAmount),
    0
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Tong quan ve cua hang cua ban</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Tong doanh thu"
          value={formatPrice(totalRevenue)}
          description="Tu cac don hang da giao"
          icon={<DollarSign className="h-4 w-4" />}
        />
        <StatCard
          title="Tong don hang"
          value={totalOrders}
          description="Tat ca don hang"
          icon={<ShoppingCart className="h-4 w-4" />}
        />
        <StatCard
          title="Nguoi dung"
          value={totalUsers}
          description="Da dang ky"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          title="San pham"
          value={totalProducts}
          description="Dang ban"
          icon={<Package className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pending Reviews Alert */}
        {pendingReviews > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader className="flex flex-row items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-800">
                {pendingReviews} danh gia dang cho duyet
              </CardTitle>
            </CardHeader>
          </Card>
        )}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Don hang gan day</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={recentOrderColumns}
            data={ordersData?.data ?? []}
            isLoading={ordersLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
