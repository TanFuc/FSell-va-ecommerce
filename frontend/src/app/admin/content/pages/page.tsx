'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, MoreHorizontal, Pencil, Trash2, ExternalLink } from 'lucide-react';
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
import { contentApi } from '@/lib/api/content.api';
import { formatDateTime } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ColumnDef } from '@tanstack/react-table';
import type { Page } from '@/types/api.types';

export default function AdminPagesPage(): React.JSX.Element {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'pages'],
    queryFn: contentApi.adminGetAllPages,
  });

  const toggleMutation = useMutation({
    mutationFn: (page: Page) =>
      contentApi.adminUpdatePage(page.id, { isPublished: !page.isPublished }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pages'] });
      toast({ title: 'Cap nhat thanh cong', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: contentApi.adminDeletePage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pages'] });
      toast({ title: 'Xoa trang thanh cong', variant: 'success' });
      setDeleteId(null);
    },
  });

  const columns: ColumnDef<Page>[] = [
    {
      accessorKey: 'title',
      header: 'Tieu de',
    },
    {
      accessorKey: 'slug',
      header: 'Slug',
      cell: ({ row }) => (
        <code className="rounded bg-muted px-2 py-1 text-sm">/{row.original.slug}</code>
      ),
    },
    {
      accessorKey: 'isPublished',
      header: 'Trang thai',
      cell: ({ row }) => (
        <Switch
          checked={row.original.isPublished}
          onCheckedChange={() => toggleMutation.mutate(row.original)}
          disabled={toggleMutation.isPending}
        />
      ),
    },
    {
      accessorKey: 'updatedAt',
      header: 'Cap nhat',
      cell: ({ row }) => formatDateTime(row.original.updatedAt),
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
              <a
                href={`/${row.original.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Xem trang
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={`/admin/content/pages/${row.original.id}`}>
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
          <h1 className="text-3xl font-bold">Trang noi dung</h1>
          <p className="text-muted-foreground">Quan ly cac trang tinh nhu gioi thieu, FAQ, etc.</p>
        </div>
        <Button asChild>
          <a href="/admin/content/pages/new">
            <Plus className="mr-2 h-4 w-4" />
            Them trang
          </a>
        </Button>
      </div>

      <DataTable columns={columns} data={data ?? []} isLoading={isLoading} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Xoa trang"
        description="Ban co chac chan muon xoa trang nay?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
