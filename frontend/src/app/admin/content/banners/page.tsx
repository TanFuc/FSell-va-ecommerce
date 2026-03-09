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
import { contentApi } from '@/lib/api/content.api';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { Banner } from '@/types/api.types';

export default function AdminBannersPage(): React.JSX.Element {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'banners'],
    queryFn: contentApi.adminGetAllBanners,
  });

  const toggleMutation = useMutation({
    mutationFn: (banner: Banner) =>
      contentApi.adminUpdateBanner(banner.id, { isActive: !banner.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'banners'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: contentApi.adminDeleteBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'banners'] });
      toast({ title: 'Xoa banner thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<Banner>[] = [
    {
      accessorKey: 'imageUrl',
      header: 'Anh',
      cell: ({ row }) => (
        <div className="relative h-16 w-28 overflow-hidden rounded">
          <Image
            src={row.original.imageUrl}
            alt={row.original.title}
            fill
            className="object-cover"
          />
        </div>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Tieu de',
    },
    {
      accessorKey: 'order',
      header: 'Thu tu',
    },
    {
      accessorKey: 'linkUrl',
      header: 'Link',
      cell: ({ row }) =>
        row.original.linkUrl ? (
          <a
            href={row.original.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {row.original.linkUrl}
          </a>
        ) : (
          '-'
        ),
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
              <a href={`/admin/content/banners/${row.original.id}`}>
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
          <h1 className="text-3xl font-bold">Banner</h1>
          <p className="text-muted-foreground">Quan ly banner trang chu</p>
        </div>
        <Button asChild>
          <a href="/admin/content/banners/new">
            <Plus className="mr-2 h-4 w-4" />
            Them banner
          </a>
        </Button>
      </div>

      <DataTable columns={columns} data={data ?? []} isLoading={isLoading} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Xoa banner"
        description="Ban co chac chan muon xoa banner nay?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
