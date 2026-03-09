// ─── Shared ────────────────────────────────────────────────────────────────
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

// ─── Auth ──────────────────────────────────────────────────────────────────
export type Role = 'customer' | 'admin';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

// ─── Categories ────────────────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryWithCount extends Category {
  _count: { products: number };
}

// ─── Products ──────────────────────────────────────────────────────────────
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  discountPrice: string | null;
  stock: number;
  imageUrls: string[];
  ingredients: string | null;
  weight: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithCategory extends Product {
  category: Pick<Category, 'id' | 'name' | 'slug'>;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<string, number>;
}

export interface ProductWithReviewStats extends ProductWithCategory {
  reviewStats: ReviewStats;
}

// ─── Orders ────────────────────────────────────────────────────────────────
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipping'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  productPrice: string;
  quantity: number;
  subtotal: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  totalAmount: string;
  discountAmount: string;
  finalAmount: string;
  shippingAddress: string;
  shippingPhone: string;
  recipientName: string;
  note: string | null;
  couponId: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderWithUser extends Order {
  user: Pick<UserProfile, 'id' | 'email' | 'fullName' | 'phone'>;
}

export interface CreateOrderRequest {
  recipientName: string;
  shippingPhone: string;
  shippingAddress: string;
  note?: string;
  couponCode?: string;
}

// ─── Cart ──────────────────────────────────────────────────────────────────
export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  price: string;
  discountPrice: string | null;
  quantity: number;
  stock: number;
}

export interface CartData {
  items: CartItem[];
  totalItems: number;
  totalPrice: string;
}

// ─── Reviews ───────────────────────────────────────────────────────────────
export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string | null;
  imageUrls: string[];
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewWithUser extends Review {
  user: Pick<UserProfile, 'id' | 'fullName' | 'avatarUrl'>;
}

export interface ReviewWithProduct extends Review {
  user: Pick<UserProfile, 'id' | 'fullName' | 'avatarUrl'>;
  product: Pick<Product, 'id' | 'name' | 'slug'>;
}

export interface CreateReviewRequest {
  productId: string;
  rating: number;
  comment?: string;
  imageUrls?: string[];
}

export interface UpdateReviewRequest {
  rating?: number;
  comment?: string;
  imageUrls?: string[];
}

// ─── Coupons ───────────────────────────────────────────────────────────────
export type DiscountType = 'percentage' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: string;
  minOrderAmount: string;
  maxUsage: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CouponValidationResult {
  isValid: boolean;
  discountType: DiscountType;
  discountValue: string;
  discountAmount: string;
  minOrderAmount: string;
}

// ─── Content ───────────────────────────────────────────────────────────────
export interface SiteSetting {
  id: string;
  key: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Upload ────────────────────────────────────────────────────────────────
export interface UploadResult {
  url: string;
  key: string;
  size: number;
  mimetype: string;
}

// ─── Admin Types ───────────────────────────────────────────────────────────
export interface AdminCreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  address?: string;
  role: Role;
  isActive?: boolean;
}

export interface AdminUpdateUserRequest {
  email?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  role?: Role;
  isActive?: boolean;
}

export interface CreateCategoryRequest {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryRequest {
  name?: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface CreateProductRequest {
  name: string;
  slug?: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  imageUrls: string[];
  ingredients?: string;
  weight?: string;
  isAvailable?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  categoryId: string;
}

export interface UpdateProductRequest {
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  imageUrls?: string[];
  ingredients?: string;
  weight?: string;
  isAvailable?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  categoryId?: string;
}

export interface CreateCouponRequest {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxUsage?: number;
  isActive?: boolean;
  expiresAt?: string;
}

export interface UpdateCouponRequest {
  code?: string;
  description?: string;
  discountType?: DiscountType;
  discountValue?: number;
  minOrderAmount?: number;
  maxUsage?: number;
  isActive?: boolean;
  expiresAt?: string;
}

export interface CreateBannerRequest {
  title: string;
  imageUrl: string;
  linkUrl?: string;
  isActive?: boolean;
  order?: number;
}

export interface UpdateBannerRequest {
  title?: string;
  imageUrl?: string;
  linkUrl?: string;
  isActive?: boolean;
  order?: number;
}

export interface CreatePageRequest {
  slug: string;
  title: string;
  content: string;
  isPublished?: boolean;
}

export interface UpdatePageRequest {
  slug?: string;
  title?: string;
  content?: string;
  isPublished?: boolean;
}

export interface UpsertSettingRequest {
  key: string;
  value: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}
