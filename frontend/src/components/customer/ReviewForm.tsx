'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StarRating } from '@/components/storefront/StarRating';
import { reviewSchema, type ReviewFormData } from '@/lib/validations/review.schema';
import { reviewsApi } from '@/lib/api/reviews.api';
import { toast } from '@/hooks/useToast';

interface ReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

export function ReviewForm({ productId, onSuccess }: ReviewFormProps): React.JSX.Element {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: ReviewFormData) =>
      reviewsApi.create({
        productId,
        rating: data.rating,
        comment: data.comment,
        imageUrls: data.imageUrls,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast({ title: 'Đánh giá đã được gửi', variant: 'success' });
      reset();
      onSuccess?.();
    },
    onError: () => {
      toast({ title: 'Có lỗi xảy ra', variant: 'destructive' });
    },
  });

  const onSubmit = (data: ReviewFormData): void => {
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Đánh giá của bạn</Label>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <StarRating
              rating={field.value}
              onChange={field.onChange}
              interactive
              size="lg"
            />
          )}
        />
        {errors.rating && (
          <p className="text-sm text-destructive">{errors.rating.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Nhận xét (không bắt buộc)</Label>
        <Textarea
          id="comment"
          {...register('comment')}
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
          rows={4}
        />
        {errors.comment && (
          <p className="text-sm text-destructive">{errors.comment.message}</p>
        )}
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Đang gửi...' : 'Gửi đánh giá'}
      </Button>
    </form>
  );
}
