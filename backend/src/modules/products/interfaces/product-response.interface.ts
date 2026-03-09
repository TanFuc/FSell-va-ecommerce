import { Decimal } from '@prisma/client/runtime/library';

export interface ProductResponse {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: Decimal;
  discountPrice: Decimal | null;
  stock: number;
  imageUrls: string[];
  ingredients: string | null;
  weight: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductWithCategory extends ProductResponse {
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface ProductWithReviewStats extends ProductWithCategory {
  averageRating: number | null;
  totalReviews: number;
}
