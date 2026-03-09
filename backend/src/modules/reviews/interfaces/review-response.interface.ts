export interface ReviewResponse {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string | null;
  imageUrls: string[];
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewWithUser extends ReviewResponse {
  user: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface ReviewWithProduct extends ReviewWithUser {
  product: {
    id: string;
    name: string;
    slug: string;
  };
}
