'use client';

import { useQuery } from '@tanstack/react-query';
import { reviewsApi } from '@/lib/api/reviews.api';
import { ReviewCard } from './ReviewCard';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

interface ReviewListProps {
  productId: string;
}

export function ReviewList({ productId }: ReviewListProps): React.JSX.Element {
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', 'product', productId, page],
    queryFn: () => reviewsApi.getByProduct(productId, { page, limit }),
    staleTime: 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        title="Chưa có đánh giá"
        description="Hãy là người đầu tiên đánh giá sản phẩm này"
      />
    );
  }

  return (
    <div>
      <div className="divide-y">
        {data.data.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
      {data.meta.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={data.meta.totalPages}
          onPageChange={setPage}
          className="mt-6"
        />
      )}
    </div>
  );
}
