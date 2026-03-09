'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/components/admin/DataTable';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { categoriesApi } from '@/lib/api/categories.api';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { Category } from '@/types/api.types';

export default function AdminCategoriesPage(): React.JSX.Element {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: categoriesApi.adminGetAll,
  });

  const toggleMutation = useMutation({
    mutationFn: (category: Category) =>
      categoriesApi.adminUpdate(category.id, { isActive: !category.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: categoriesApi.adminDelete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      toast({ title: 'Xoa danh muc thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: 'imageUrl',
      header: 'Anh',
      cell: ({ row }) =>
        row.original.imageUrl ? (
          <div className="relative h-10 w-10 overflow-hidden rounded">
            <Image
              src={row.original.imageUrl}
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
      header: 'Ten danh muc',
    },
    {
      accessorKey: 'slug',
      header: 'Slug',
    },
    {
      accessorKey: 'sortOrder',
      header: 'Thu tu',
    },
    {
      accessorKey: 'isActive',
      header: 'Hien thi',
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
              <a href={`/admin/categories/${row.original.id}`}>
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
          <h1 className="text-3xl font-bold">Danh muc</h1>
          <p className="text-muted-foreground">Quan ly danh muc san pham</p>
        </div>
        <Button asChild>
          <a href="/admin/categories/new">
            <Plus className="mr-2 h-4 w-4" />
            Them danh muc
          </a>
        </Button>
      </div>

      <DataTable columns={columns} data={data ?? []} isLoading={isLoading} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Xoa danh muc"
        description="Ban co chac chan muon xoa danh muc nay? San pham trong danh muc se khong bi xoa."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
