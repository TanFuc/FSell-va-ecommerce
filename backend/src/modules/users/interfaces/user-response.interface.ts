export interface UserResponse {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserListResponse extends UserResponse {
  _count?: {
    orders: number;
    reviews: number;
  };
}
