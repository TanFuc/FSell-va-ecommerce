'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { OrderStatusSelect } from '@/components/admin/OrderStatusSelect';
import { ordersApi } from '@/lib/api/orders.api';
import { formatPrice, formatDateTime } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { OrderWithUser, OrderStatus } from '@/types/api.types';

const statusOptions: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Tat ca' },
  { value: 'pending', label: 'Cho xac nhan' },
  { value: 'confirmed', label: 'Da xac nhan' },
  { value: 'processing', label: 'Dang xu ly' },
  { value: 'shipping', label: 'Dang giao' },
  { value: 'delivered', label: 'Da giao' },
  { value: 'cancelled', label: 'Da huy' },
];

export default function AdminOrdersPage(): React.JSX.Element {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'orders', page, statusFilter],
    queryFn: () =>
      ordersApi.adminGetAll({
        page,
        limit: 10,
        status: statusFilter || undefined,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersApi.adminUpdateStatus(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast({ title: 'Cap nhat trang thai thanh cong', variant: 'success' });
    },
  });

  const columns: ColumnDef<OrderWithUser>[] = [
    {
      accessorKey: 'orderNumber',
      header: 'Ma don',
      cell: ({ row }) => (
        <span className="font-medium">#{row.original.orderNumber}</span>
      ),
    },
    {
      accessorKey: 'user.fullName',
      header: 'Khach hang',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.user.fullName}</p>
          <p className="text-sm text-muted-foreground">{row.original.user.email}</p>
        </div>
      ),
    },
    {
      accessorKey: 'items',
      header: 'San pham',
      cell: ({ row }) => `${row.original.items.length} san pham`,
    },
    {
      accessorKey: 'finalAmount',
      header: 'Tong tien',
      cell: ({ row }) => formatPrice(row.original.finalAmount),
    },
    {
      accessorKey: 'status',
      header: 'Trang thai',
      cell: ({ row }) => (
        <OrderStatusSelect
          value={row.original.status}
          onChange={(status) =>
            updateStatusMutation.mutate({ id: row.original.id, status })
          }
          disabled={updateStatusMutation.isPending}
        />
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngay dat',
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/admin/orders/${row.original.id}`}>
            <Eye className="h-4 w-4" />
          </Link>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Don hang</h1>
        <p className="text-muted-foreground">Quan ly don hang</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
      />
    </div>
  );
}
