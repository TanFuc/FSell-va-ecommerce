'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/storefront/StarRating';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/dialog';
import { reviewsApi } from '@/lib/api/reviews.api';
import { formatDateTime } from '@/lib/utils/format';
import { toast } from '@/hooks/useToast';
import type { ReviewWithProduct } from '@/types/api.types';

export default function MyReviewsPage(): React.JSX.Element {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', 'my'],
    queryFn: () => reviewsApi.adminGetAll({}),
    select: (result) => result.data,
  });

  const deleteMutation = useMutation({
    mutationFn: reviewsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast({ title: 'Da xoa danh gia', variant: 'success' });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: 'Khong the xoa danh gia', variant: 'destructive' });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Danh gia cua toi</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Danh gia cua toi</h1>
        <EmptyState
          title="Chua co danh gia nao"
          description="Ban chua danh gia san pham nao"
          action={{ label: 'Mua sam ngay', href: '/san-pham' }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Danh gia cua toi</h1>

      <div className="space-y-4">
        {data.map((review: ReviewWithProduct) => (
          <Card key={review.id}>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <Link
                  href={`/san-pham/${review.product.slug}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md"
                >
                  <Image
                    src={review.imageUrls[0] || '/images/placeholder.png'}
                    alt={review.product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        href={`/san-pham/${review.product.slug}`}
                        className="font-medium hover:underline"
                      >
                        {review.product.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <StarRating rating={review.rating} size="sm" />
                        <span className="text-sm text-muted-foreground">
                          {formatDateTime(review.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={review.isApproved ? 'default' : 'secondary'}>
                        {review.isApproved ? 'Da duyet' : 'Cho duyet'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(review.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {review.comment && (
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoa danh gia</AlertDialogTitle>
            <AlertDialogDescription>
              Ban co chac chan muon xoa danh gia nay? Hanh dong nay khong the hoan tac.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Dang xoa...' : 'Xoa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
