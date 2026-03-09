'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { StarRating } from '@/components/storefront/StarRating';
import { reviewsApi } from '@/lib/api/reviews.api';
import { formatDateTime, truncate } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { ReviewWithProduct } from '@/types/api.types';

export default function AdminReviewsPage(): React.JSX.Element {
  const [page, setPage] = useState(1);
  const [approvedFilter, setApprovedFilter] = useState<boolean | ''>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'reviews', page, approvedFilter],
    queryFn: () =>
      reviewsApi.adminGetAll({
        page,
        limit: 10,
        isApproved: approvedFilter === '' ? undefined : approvedFilter,
      }),
  });

  const approveMutation = useMutation({
    mutationFn: reviewsApi.adminToggleApproval,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: reviewsApi.adminDelete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      toast({ title: 'Xoa danh gia thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<ReviewWithProduct>[] = [
    {
      accessorKey: 'product.name',
      header: 'San pham',
      cell: ({ row }) => (
        <p className="max-w-[200px] truncate">{row.original.product.name}</p>
      ),
    },
    {
      accessorKey: 'user.fullName',
      header: 'Nguoi danh gia',
    },
    {
      accessorKey: 'rating',
      header: 'Diem',
      cell: ({ row }) => <StarRating rating={row.original.rating} size="sm" />,
    },
    {
      accessorKey: 'comment',
      header: 'Noi dung',
      cell: ({ row }) => (
        <p className="max-w-[300px] truncate text-muted-foreground">
          {row.original.comment ? truncate(row.original.comment, 100) : '-'}
        </p>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngay tao',
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            variant={row.original.isApproved ? 'outline' : 'default'}
            size="icon"
            onClick={() => approveMutation.mutate(row.original.id)}
            disabled={approveMutation.isPending}
            title={row.original.isApproved ? 'Bo duyet' : 'Duyet'}
          >
            {row.original.isApproved ? (
              <X className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteId(row.original.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Danh gia</h1>
        <p className="text-muted-foreground">Quan ly danh gia san pham</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <select
          value={String(approvedFilter)}
          onChange={(e) => {
            const val = e.target.value;
            setApprovedFilter(val === '' ? '' : val === 'true');
          }}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Tat ca</option>
          <option value="true">Da duyet</option>
          <option value="false">Chua duyet</option>
        </select>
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
        title="Xoa danh gia"
        description="Ban co chac chan muon xoa danh gia nay?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
