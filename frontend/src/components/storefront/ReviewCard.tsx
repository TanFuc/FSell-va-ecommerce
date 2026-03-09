import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StarRating } from './StarRating';
import { formatRelativeTime, getInitials } from '@/lib/utils/format';
import type { ReviewWithUser } from '@/types/api.types';

interface ReviewCardProps {
  review: ReviewWithUser;
}

export function ReviewCard({ review }: ReviewCardProps): React.JSX.Element {
  return (
    <div className="border-b py-4 last:border-0">
      <div className="mb-2 flex items-start gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={review.user.avatarUrl ?? undefined} />
          <AvatarFallback>{getInitials(review.user.fullName)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="font-medium">{review.user.fullName}</p>
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(review.createdAt)}
            </span>
          </div>
          <StarRating rating={review.rating} size="sm" className="mt-1" />
        </div>
      </div>
      {review.comment && (
        <p className="text-sm text-muted-foreground">{review.comment}</p>
      )}
      {review.imageUrls.length > 0 && (
        <div className="mt-3 flex gap-2">
          {review.imageUrls.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`Review image ${index + 1}`}
              className="h-16 w-16 rounded object-cover"
            />
          ))}
        </div>
      )}
    </div>
  );
}
