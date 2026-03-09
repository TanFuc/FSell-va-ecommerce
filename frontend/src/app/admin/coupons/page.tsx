'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/components/admin/DataTable';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { couponsApi } from '@/lib/api/coupons.api';
import { formatPrice, formatDate } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { Coupon } from '@/types/api.types';

export default function AdminCouponsPage(): React.JSX.Element {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'coupons', page],
    queryFn: () => couponsApi.adminGetAll({ page, limit: 10 }),
  });

  const toggleMutation = useMutation({
    mutationFn: (coupon: Coupon) =>
      couponsApi.adminUpdate(coupon.id, { isActive: !coupon.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: couponsApi.adminDelete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast({ title: 'Xoa ma giam gia thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<Coupon>[] = [
    {
      accessorKey: 'code',
      header: 'Ma',
      cell: ({ row }) => (
        <code className="rounded bg-muted px-2 py-1 font-mono text-sm">
          {row.original.code}
        </code>
      ),
    },
    {
      accessorKey: 'discountType',
      header: 'Loai',
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.discountType === 'percentage' ? '%' : 'VND'}
        </Badge>
      ),
    },
    {
      accessorKey: 'discountValue',
      header: 'Gia tri',
      cell: ({ row }) =>
        row.original.discountType === 'percentage'
          ? `${row.original.discountValue}%`
          : formatPrice(row.original.discountValue),
    },
    {
      accessorKey: 'minOrderAmount',
      header: 'Don toi thieu',
      cell: ({ row }) => formatPrice(row.original.minOrderAmount),
    },
    {
      accessorKey: 'usedCount',
      header: 'Da dung',
      cell: ({ row }) =>
        `${row.original.usedCount}${row.original.maxUsage ? `/${row.original.maxUsage}` : ''}`,
    },
    {
      accessorKey: 'expiresAt',
      header: 'Het han',
      cell: ({ row }) =>
        row.original.expiresAt ? formatDate(row.original.expiresAt) : 'Khong gioi han',
    },
    {
      accessorKey: 'isActive',
      header: 'Trang thai',
      cell: ({ row }) => (
        <Switch
          checked={row.original.isActive}
          onCheckedChange={() => toggleMutation.mutate(row.original)}
          disabled={toggleMutation.isPending}
        />
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <a href={`/admin/coupons/${row.original.id}`}>
                <Pencil className="mr-2 h-4 w-4" />
                Chinh sua
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => setDeleteId(row.original.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Xoa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ma giam gia</h1>
          <p className="text-muted-foreground">Quan ly cac ma giam gia</p>
        </div>
        <Button asChild>
          <a href="/admin/coupons/new">
            <Plus className="mr-2 h-4 w-4" />
            Them ma giam gia
          </a>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Xoa ma giam gia"
        description="Ban co chac chan muon xoa ma giam gia nay?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
