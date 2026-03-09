'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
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
import { SearchInput } from '@/components/shared/SearchInput';
import { productsApi } from '@/lib/api/products.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { formatPrice } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { ProductWithCategory } from '@/types/api.types';

export default function AdminProductsPage(): React.JSX.Element {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', page, search, categoryFilter],
    queryFn: () =>
      productsApi.adminGetAll({
        page,
        limit: 10,
        search: search || undefined,
        categoryId: categoryFilter || undefined,
      }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, field, value }: { id: string; field: string; value: boolean }) =>
      productsApi.adminUpdate(id, { [field]: value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: productsApi.adminDelete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast({ title: 'Xoa san pham thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<ProductWithCategory>[] = [
    {
      accessorKey: 'imageUrls',
      header: 'Anh',
      cell: ({ row }) =>
        row.original.imageUrls[0] ? (
          <div className="relative h-10 w-10 overflow-hidden rounded">
            <Image
              src={row.original.imageUrls[0]}
              alt={row.original.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="h-10 w-10 rounded bg-muted" />
        ),
    },
    {
      accessorKey: 'name',
      header: 'Ten san pham',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-sm text-muted-foreground">{row.original.category.name}</p>
        </div>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Gia',
      cell: ({ row }) => (
        <div>
          <p>{formatPrice(row.original.price)}</p>
          {row.original.discountPrice && (
            <p className="text-sm text-green-600">
              {formatPrice(row.original.discountPrice)}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'stock',
      header: 'Kho',
      cell: ({ row }) => (
        <Badge variant={row.original.stock > 0 ? 'default' : 'destructive'}>
          {row.original.stock}
        </Badge>
      ),
    },
    {
      accessorKey: 'isAvailable',
      header: 'Hien thi',
      cell: ({ row }) => (
        <Switch
          checked={row.original.isAvailable}
          onCheckedChange={(value) =>
            toggleMutation.mutate({
              id: row.original.id,
              field: 'isAvailable',
              value,
            })
          }
          disabled={toggleMutation.isPending}
        />
      ),
    },
    {
      accessorKey: 'isFeatured',
      header: 'Noi bat',
      cell: ({ row }) => (
        <Switch
          checked={row.original.isFeatured}
          onCheckedChange={(value) =>
            toggleMutation.mutate({
              id: row.original.id,
              field: 'isFeatured',
              value,
            })
          }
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
              <a href={`/admin/products/${row.original.id}`}>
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
          <h1 className="text-3xl font-bold">San pham</h1>
          <p className="text-muted-foreground">Quan ly san pham cua hang</p>
        </div>
        <Button asChild>
          <a href="/admin/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Them san pham
          </a>
        </Button>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="w-full max-w-xs">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tim kiem theo ten..."
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Tat ca danh muc</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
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

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Xoa san pham"
        description="Ban co chac chan muon xoa san pham nay? Hanh dong nay khong the hoan tac."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
