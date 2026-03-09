# PROMPT – FRONTEND VANANH BAKERY (Next.js)

## MISSION

Build a complete, production-ready frontend for a Vietnamese homemade bakery e-commerce.
Three distinct surfaces:
1. **Public storefront** – for all visitors (SEO-first, server-rendered)
2. **Customer portal** – for logged-in customers (cart, orders, profile, reviews)
3. **Admin dashboard** – full CRUD management (SPA-like, client-rendered)

No text, images, colors, phone numbers, social links, or any other content may be
hardcoded. Everything comes from the API (`/content/settings`, `/content/banners`,
`/content/pages/:slug`).

---

## TECHNOLOGY STACK

| Concern | Choice |
|---------|--------|
| Framework | **Next.js 14+** (App Router) |
| Language | **TypeScript 5** – strict mode, no `any`, no untyped returns |
| Styling | **Tailwind CSS v3** + `tailwindcss-animate` |
| UI Components | **shadcn/ui** (Radix UI primitives) |
| State | **Zustand** (cart, auth) + **TanStack Query v5** (server state) |
| Forms | **React Hook Form** + **Zod** for schema validation |
| HTTP Client | **Axios** with typed response interceptors |
| Images | `next/image` with automatic WebP + blur placeholder |
| Fonts | `next/font/google` (no external font requests after build) |
| Rich Text | **Tiptap** (for admin page editor) |
| File Upload | `react-dropzone` + preview |
| Icons | **Lucide React** only |
| Date | **date-fns** |
| SEO | `next/metadata` API + JSON-LD structured data |
| Analytics | Pluggable (env-gated, no hardcode) |
| Testing | Vitest + React Testing Library (unit), Playwright (e2e) |

---

## PROJECT STRUCTURE

```
frontend/
├── public/
│   └── (only static assets: favicons, robots.txt, sitemap.xml generated at build)
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (storefront)/             # Route group – layout with Navbar + Footer
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Homepage /
│   │   │   ├── categories/
│   │   │   │   └── [slug]/page.tsx   # /categories/[slug]
│   │   │   ├── products/
│   │   │   │   ├── page.tsx          # /products (listing)
│   │   │   │   └── [slug]/page.tsx   # /products/[slug] (detail)
│   │   │   ├── cart/page.tsx         # /cart (public page, state from Zustand)
│   │   │   ├── checkout/page.tsx     # /checkout (protected)
│   │   │   └── [slug]/page.tsx       # /[slug] → CMS pages (about, faq, etc.)
│   │   ├── (auth)/                   # Route group – minimal layout
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (customer)/               # Route group – authenticated, sidebar layout
│   │   │   ├── layout.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   └── reviews/page.tsx
│   │   ├── admin/                    # Admin SPA – protected, dashboard layout
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Dashboard overview
│   │   │   ├── users/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── categories/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── products/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── reviews/page.tsx
│   │   │   ├── coupons/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── content/
│   │   │   │   ├── settings/page.tsx
│   │   │   │   ├── banners/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   └── pages/
│   │   │   │       ├── page.tsx
│   │   │   │       └── [id]/page.tsx
│   │   │   └── upload/page.tsx
│   │   ├── api/                      # Next.js Route Handlers (BFF / proxy)
│   │   │   └── [...path]/route.ts    # Transparent proxy to NestJS backend
│   │   ├── sitemap.ts                # Dynamic sitemap generation
│   │   ├── robots.ts                 # Dynamic robots.txt
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   └── layout.tsx                # Root layout
│   ├── components/
│   │   ├── ui/                       # shadcn/ui generated components
│   │   ├── layout/
│   │   │   ├── navbar/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   ├── NavLinks.tsx
│   │   │   │   ├── CartIcon.tsx
│   │   │   │   └── UserMenu.tsx
│   │   │   ├── footer/
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── FooterLinks.tsx
│   │   │   │   └── SocialLinks.tsx
│   │   │   ├── AdminSidebar.tsx
│   │   │   └── CustomerSidebar.tsx
│   │   ├── storefront/
│   │   │   ├── HeroBanner.tsx
│   │   │   ├── HeroBannerSlider.tsx
│   │   │   ├── CategoryCard.tsx
│   │   │   ├── CategoryGrid.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   ├── ProductFilters.tsx
│   │   │   ├── ProductSort.tsx
│   │   │   ├── ProductImageGallery.tsx
│   │   │   ├── ProductBreadcrumb.tsx
│   │   │   ├── ReviewList.tsx
│   │   │   ├── ReviewCard.tsx
│   │   │   ├── StarRating.tsx
│   │   │   ├── FeaturedProducts.tsx
│   │   │   └── PopupBanner.tsx
│   │   ├── cart/
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CartItem.tsx
│   │   │   └── CartSummary.tsx
│   │   ├── checkout/
│   │   │   ├── CheckoutForm.tsx
│   │   │   ├── CouponInput.tsx
│   │   │   └── OrderSummary.tsx
│   │   ├── customer/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── ChangePasswordForm.tsx
│   │   │   ├── OrderList.tsx
│   │   │   ├── OrderCard.tsx
│   │   │   ├── OrderDetail.tsx
│   │   │   ├── OrderStatusBadge.tsx
│   │   │   ├── ReviewForm.tsx
│   │   │   └── MyReviews.tsx
│   │   ├── admin/
│   │   │   ├── DataTable.tsx          # Generic reusable table
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── ImageUploader.tsx
│   │   │   ├── RichTextEditor.tsx     # Tiptap wrapper
│   │   │   ├── StatCard.tsx
│   │   │   ├── SortableList.tsx       # drag-and-drop sort order
│   │   │   ├── users/
│   │   │   │   ├── UserTable.tsx
│   │   │   │   └── UserForm.tsx
│   │   │   ├── categories/
│   │   │   │   ├── CategoryTable.tsx
│   │   │   │   └── CategoryForm.tsx
│   │   │   ├── products/
│   │   │   │   ├── ProductTable.tsx
│   │   │   │   └── ProductForm.tsx
│   │   │   ├── orders/
│   │   │   │   ├── OrderTable.tsx
│   │   │   │   ├── OrderDetail.tsx
│   │   │   │   └── StatusSelect.tsx
│   │   │   ├── reviews/
│   │   │   │   └── ReviewTable.tsx
│   │   │   ├── coupons/
│   │   │   │   ├── CouponTable.tsx
│   │   │   │   └── CouponForm.tsx
│   │   │   └── content/
│   │   │       ├── SettingsForm.tsx   # grouped key-value editor
│   │   │       ├── BannerTable.tsx
│   │   │       ├── BannerForm.tsx
│   │   │       ├── PageTable.tsx
│   │   │       └── PageForm.tsx       # Tiptap editor
│   │   └── shared/
│   │       ├── Pagination.tsx
│   │       ├── LoadingSpinner.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── ProtectedRoute.tsx
│   │       ├── SearchInput.tsx
│   │       ├── Breadcrumb.tsx
│   │       └── ImageWithFallback.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useSettings.ts            # reads site settings from API
│   │   ├── useToast.ts
│   │   └── useMediaQuery.ts
│   ├── lib/
│   │   ├── api/
│   │   │   ├── axios.ts              # Axios instance + interceptors
│   │   │   ├── auth.api.ts
│   │   │   ├── products.api.ts
│   │   │   ├── categories.api.ts
│   │   │   ├── orders.api.ts
│   │   │   ├── cart.api.ts
│   │   │   ├── reviews.api.ts
│   │   │   ├── coupons.api.ts
│   │   │   ├── users.api.ts
│   │   │   ├── content.api.ts
│   │   │   └── upload.api.ts
│   │   ├── store/
│   │   │   ├── auth.store.ts         # Zustand – tokens, user, isAuthenticated
│   │   │   └── cart.store.ts         # Zustand – items (persisted to localStorage)
│   │   ├── utils/
│   │   │   ├── format.ts             # currency, date, number helpers
│   │   │   ├── seo.ts                # metadata builder helpers
│   │   │   └── cn.ts                 # Tailwind class merge
│   │   └── validations/
│   │       ├── auth.schema.ts
│   │       ├── checkout.schema.ts
│   │       ├── profile.schema.ts
│   │       ├── product.schema.ts
│   │       ├── category.schema.ts
│   │       ├── coupon.schema.ts
│   │       ├── review.schema.ts
│   │       ├── banner.schema.ts
│   │       └── page.schema.ts
│   ├── types/
│   │   ├── api.types.ts              # mirrors backend interfaces exactly
│   │   ├── store.types.ts
│   │   └── next.d.ts                 # augment Next types if needed
│   └── middleware.ts                 # JWT check → redirect logic
├── .env.local.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## ENVIRONMENT VARIABLES (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3000   # NestJS backend base URL
NEXT_PUBLIC_MINIO_URL=http://localhost:9000 # MinIO public URL (for image src)
NEXT_PUBLIC_SITE_URL=https://vananh.vn      # Canonical domain for SEO
# Add Google Analytics ID, etc. here – never hardcode
NEXT_PUBLIC_GA_ID=
```

Rule: Only variables prefixed `NEXT_PUBLIC_` are accessible client-side. Server-only
secrets must NOT have that prefix.

---

## API TYPES (src/types/api.types.ts) – must match backend exactly

```typescript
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
  price: string;           // Decimal serialized as string from Prisma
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
  | 'pending' | 'confirmed' | 'processing'
  | 'shipping' | 'delivered' | 'cancelled';
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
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
  user: Pick<UserProfile, 'id' | 'fullName'>;
  product: Pick<Product, 'id' | 'name' | 'slug'>;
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
  label: string;
  group: string;
  updatedAt: string;
}
export type BannerPosition = 'hero' | 'popup' | 'sidebar';
export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  position: BannerPosition;
  sortOrder: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string | null;
  metaDesc: string | null;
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
```

---

## AXIOS INSTANCE (src/lib/api/axios.ts)

```typescript
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/lib/store/auth.store';
import { ApiError } from '@/types/api.types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request: inject Authorization header
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: auto-refresh on 401
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token!),
  );
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }
      originalRequest._retry = true;
      isRefreshing = true;
      const { refreshToken, setTokens, logout } = useAuthStore.getState();
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          { refreshToken },
        );
        setTokens(data.accessToken, data.refreshToken);
        processQueue(null, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        logout();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
```

---

## AUTH STORE (src/lib/store/auth.store.ts)

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProfile } from '@/types/api.types';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: UserProfile) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      setTokens: (access, refresh) =>
        set({ accessToken: access, refreshToken: refresh, isAuthenticated: true }),
      setUser: (user) => set({ user }),
      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
```

---

## CART STORE (src/lib/store/cart.store.ts)

The cart has two modes:
- **Guest**: stored in Zustand (persisted to localStorage)
- **Authenticated**: synced with backend (`/customer/cart`). On login, merge
  guest cart into backend cart, then clear local state.

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, CartData } from '@/types/api.types';

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: string;
  isOpen: boolean;                                     // drawer open/close
  setCart: (cart: CartData) => void;
  addGuestItem: (item: CartItem) => void;
  removeGuestItem: (productId: string) => void;
  clearGuestCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: '0',
      isOpen: false,
      setCart: (cart) => set({ items: cart.items, totalItems: cart.totalItems, totalPrice: cart.totalPrice }),
      addGuestItem: (item) => {
        const existing = get().items.find((i) => i.productId === item.productId);
        const items = existing
          ? get().items.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
                : i,
            )
          : [...get().items, item];
        const totalItems = items.reduce((s, i) => s + i.quantity, 0);
        const totalPrice = items
          .reduce((s, i) => s + parseFloat(i.discountPrice ?? i.price) * i.quantity, 0)
          .toFixed(2);
        set({ items, totalItems, totalPrice });
      },
      removeGuestItem: (productId) => {
        const items = get().items.filter((i) => i.productId !== productId);
        set({ items, totalItems: items.reduce((s, i) => s + i.quantity, 0) });
      },
      clearGuestCart: () => set({ items: [], totalItems: 0, totalPrice: '0' }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, totalItems: state.totalItems, totalPrice: state.totalPrice }),
    },
  ),
);
```

---

## MIDDLEWARE (src/middleware.ts)

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CUSTOMER_PATHS = ['/profile', '/orders', '/checkout', '/reviews'];
const ADMIN_PATHS = ['/admin'];

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('access_token')?.value;

  const isCustomerPath = CUSTOMER_PATHS.some((p) => pathname.startsWith(p));
  const isAdminPath = ADMIN_PATHS.some((p) => pathname.startsWith(p));

  if ((isCustomerPath || isAdminPath) && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
};
```

Note: Store the access token in an HttpOnly cookie (set via API route handler)
in addition to Zustand for SSR access and middleware checks.

---

## SEO RULES – MANDATORY

### generateMetadata (every public page)

```typescript
// app/(storefront)/products/[slug]/page.tsx
import type { Metadata } from 'next';

export async function generateMetadata(
  { params }: { params: { slug: string } },
): Promise<Metadata> {
  const product = await fetchProduct(params.slug); // server-side fetch, cached
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return {
    title: product.name,                          // never hardcode site name
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: [{ url: product.imageUrls[0], width: 1200, height: 630 }],
      url: `${siteUrl}/products/${product.slug}`,
      type: 'website',
    },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: `${siteUrl}/products/${product.slug}` },
  };
}
```

### JSON-LD Structured Data

Every product page must emit a `<script type="application/ld+json">` with:
- `@type: "Product"` with `name`, `description`, `image`, `offers` (price, availability)
- `aggregateRating` if reviews exist

Every CMS page must emit `@type: "WebPage"` with `name`, `description`.

### generateStaticParams

All pages with dynamic slugs must implement `generateStaticParams` to enable SSG:

```typescript
// app/(storefront)/products/[slug]/page.tsx
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?limit=500`);
  const { data } = await res.json();
  return data.map((p: { slug: string }) => ({ slug: p.slug }));
}
```

### Sitemap (app/sitemap.ts)

```typescript
import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL!;
  const [products, categories, pages] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?limit=1000`).then(r => r.json()),
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`).then(r => r.json()),
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/pages`).then(r => r.json()),
  ]);

  const productUrls = products.data.map((p: { slug: string; updatedAt: string }) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const categoryUrls = categories.map((c: { slug: string; updatedAt: string }) => ({
    url: `${base}/categories/${c.slug}`,
    lastModified: new Date(c.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const pageUrls = pages.map((p: { slug: string; updatedAt: string }) => ({
    url: `${base}/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  return [
    { url: base, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    ...productUrls,
    ...categoryUrls,
    ...pageUrls,
  ];
}
```

---

## PAGES SPECIFICATION

### (storefront) Homepage /

**Rendering**: ISR (revalidate: 60s)

Sections (all data from API, zero hardcoding):
1. **HeroBannerSlider** – fetches `GET /content/banners?position=hero`
   - Auto-play slider with pause on hover
   - Each slide: full-width image, title, subtitle, optional CTA button (linkUrl)
   - `next/image` with `priority` on first slide, lazy on rest
2. **CategoryGrid** – fetches `GET /categories` (active only)
   - Responsive grid: 2 cols mobile, 3 cols tablet, 4-6 cols desktop
   - Each card: image, name, product count
3. **FeaturedProducts** – fetches `GET /products/featured`
   - Horizontal scroll on mobile, grid on desktop
   - ProductCard with add-to-cart button
4. **PopupBanner** – fetches `GET /content/banners?position=popup`
   - Show once per session (sessionStorage flag)
   - Modal with close button
5. **Content sections** – from SiteSettings:
   - `home.about_text`, `home.tagline`, etc. (keys defined by admin)

### (storefront) /products

**Rendering**: SSR (always fresh, supports query params)

Features:
- URL-based filters: `?category=slug&minPrice=&maxPrice=&sort=price_asc&page=1`
- Left sidebar filters (desktop) / bottom sheet filters (mobile)
  - Category checkboxes (from `GET /categories`)
  - Price range slider
  - Availability toggle
  - Sort dropdown: newest, price asc/desc, most reviewed
- Infinite scroll OR numbered pagination (controlled by UX preference)
- ProductCard shows: image carousel dot indicator, name, price (with strikethrough if discounted), badge (featured/out-of-stock), add-to-cart CTA
- `<ProductGrid>` uses CSS Grid, not flex, for consistent gutters

### (storefront) /products/[slug]

**Rendering**: ISR (revalidate: 30s) + `generateStaticParams`

Sections:
- **Breadcrumb**: Home > Category > Product Name
- **ProductImageGallery**: main image + thumbnail strip, zoom on hover
- **Product Info**: name, price (original + discounted), weight, stock badge, badges (featured, availability)
- **Description**: full markdown/HTML rendered safely (DOMPurify or server-side)
- **Ingredients**: collapsible accordion
- **AddToCart**: quantity selector + add button; if out of stock → disabled with message
- **ReviewSummary**: star distribution bar chart + average
- **ReviewList**: paginated, `GET /reviews/product/:productId`, each card shows user avatar (first letter fallback), rating, date, comment, approved images
- **Write Review**: only appears if user is authenticated AND has a delivered order with this product
- **JSON-LD**: Product schema with AggregateRating if reviews exist
- **Related Products**: same category, client-fetched after hydration

### (storefront) /categories/[slug]

**Rendering**: ISR (revalidate: 60s) + `generateStaticParams`

- Category hero: image, name, description
- Same filter/sort/pagination as /products but locked to category
- Breadcrumb: Home > Categories > [Category Name]

### (storefront) /cart

**Rendering**: Client component (cart is local state)

- CartItem list: image, name, price, quantity stepper, remove button
- Summary panel: subtotal, discount (if coupon), total
- CouponInput: POST `/customer/coupons/validate`
- Checkout CTA → redirect to `/checkout` (if authenticated) or `/login?redirect=/checkout`
- Empty state with CTA to /products

### (storefront) /checkout

**Rendering**: Client component, requires auth

Fields (React Hook Form + Zod):
```
recipientName: string (prefill from profile.fullName)
shippingPhone:  string (prefill from profile.phone)
shippingAddress: string (prefill from profile.address)
note: string (optional)
couponCode: string (optional, validated on blur)
```
- Order summary sidebar (fixed on desktop, collapsed on mobile)
- Coupon validation feedback inline
- On submit: POST `/customer/orders`, redirect to `/orders/:id` with success toast
- Show loading overlay during submission to prevent double-submit

### (storefront) /[slug] – CMS Pages

**Rendering**: ISR (revalidate: 60s) + `generateStaticParams` from `/content/pages`

- Full-width layout, render `page.content` as sanitized HTML
- `generateMetadata` uses `page.metaTitle`, `page.metaDesc`, `page.title`
- 404 if `isPublished = false`

---

## CUSTOMER PORTAL (authenticated, left sidebar layout)

### /profile

- `GET /customer/profile` to fetch current data
- `ProfileForm`: fullName, phone, address; PATCH `/customer/profile`
- `ChangePasswordForm`: currentPassword, newPassword, confirmNewPassword; PATCH `/customer/password`
- Avatar display (avatarUrl from profile, or initials fallback)

### /orders

- `GET /customer/orders?page=&status=`
- Filter tabs: All / Pending / Confirmed / Processing / Shipping / Delivered / Cancelled
- OrderCard: orderNumber, date, finalAmount, status badge, item count, "View Detail" link
- Pagination

### /orders/[id]

- `GET /customer/orders/:id`
- Full order detail: recipient info, items list with images, price breakdown, status timeline
- Cancel button: only visible if status is `pending`; POST `/customer/orders/:id/cancel`
- Write Review button per item: only visible if status is `delivered` and item not yet reviewed

### /reviews

- Display all reviews the customer has written
- Each: product image, product name, rating, comment, approve status badge
- Edit / Delete options

---

## ADMIN DASHBOARD (admin role only, sidebar layout)

### Layout

Persistent left sidebar (collapsible on mobile) with:
- Logo (from SiteSettings, not hardcoded)
- Nav items: Dashboard, Users, Categories, Products, Orders, Reviews, Coupons, Content, Upload
- User avatar + name in sidebar footer
- Logout button

### /admin – Dashboard

Summary cards (GET `/admin/orders`, `/admin/users`, `/admin/products`):
- Total revenue (sum of finalAmount for delivered orders)
- Total orders today / this month
- New users today
- Total products / out-of-stock products
- Pending reviews count
- Recent orders table (last 10)

### /admin/users

- DataTable: email, fullName, phone, role badge, isActive toggle, createdAt, Actions
- Filters: search (email/name), role filter, isActive filter
- Pagination
- "Create User" button → modal form
- Row actions: Edit, Toggle Active, Delete (with confirm dialog)
- UserForm fields: email, fullName, phone, address, role (select), isActive, password (required on create)

### /admin/categories

- DataTable with drag-and-drop row reorder (PATCH `/admin/categories/:id/sort`)
- Columns: image thumbnail, name, slug, product count, isActive toggle, sortOrder, Actions
- CategoryForm: name (auto-generate slug from name), description, imageUrl (ImageUploader), isActive, sortOrder

### /admin/products

- DataTable: image, name, category, price, discountPrice, stock, isAvailable toggle, isFeatured toggle, Actions
- Filters: category select, isAvailable, isFeatured, search by name
- ProductForm:
  - name (auto-slug), description (Tiptap rich text), category (select)
  - price, discountPrice
  - stock, weight
  - imageUrls: multi-image uploader (drag-reorder, max 10 images)
  - ingredients, isAvailable, isFeatured, sortOrder
- Quick stock update inline (click stock number → edit in place)

### /admin/orders

- DataTable: orderNumber, customer name, items count, totalAmount, finalAmount, status badge, createdAt, Actions
- Filters: status filter, date range, search by orderNumber or customer email
- Status change: dropdown select per row (update immediately via PATCH)
- Order detail page: full breakdown with user info, items, amounts, status history timeline

### /admin/reviews

- DataTable: product name, user name, rating stars, comment preview, isApproved toggle, createdAt, Actions
- Filters: isApproved filter, productId filter
- Approve / Delete actions

### /admin/coupons

- DataTable: code, discountType, discountValue, minOrderAmount, maxUsage, usedCount, isActive toggle, expiresAt, Actions
- CouponForm: code, description, discountType (select), discountValue, minOrderAmount, maxUsage, isActive, expiresAt (date picker)

### /admin/content/settings

- Grouped display by `group` field (accordion or tabs)
- Inline edit: click a value → edit input → Save button per setting
- Bulk save: "Save Group" button for each accordion section
- Common groups (admin defines these, frontend reads dynamically):
  - `general`: site name, tagline, logo url, favicon url
  - `contact`: phone, email, address, map embed url
  - `social`: facebook url, instagram url, tiktok url, zalo url
  - `seo`: default meta title, default meta description
  - `home`: hero tagline, about section text, etc.

### /admin/content/banners

- DataTable: image preview, title, position badge, sortOrder, isActive toggle, dates, Actions
- BannerForm: title, subtitle, imageUrl (uploader), linkUrl, position (hero/popup/sidebar), sortOrder, isActive, startsAt, endsAt (date pickers)

### /admin/content/pages

- DataTable: title, slug, isPublished toggle, metaTitle, updatedAt, Actions
- PageForm: title (auto-slug), content (Tiptap full rich text editor), metaTitle, metaDesc, isPublished

### /admin/upload

- Drag-and-drop zone, supports single and multi-image upload
- Preview grid after upload
- Each uploaded file shows: thumbnail, URL, copy-to-clipboard button
- Folder selector: products / categories / banners / avatars / pages

---

## USEAGE SETTINGS HOOK (src/hooks/useSettings.ts)

All site content (name, contact, social, etc.) MUST be read via this hook:

```typescript
'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/axios';
import { SiteSetting } from '@/types/api.types';

export function useSettings(): Record<string, string> {
  const { data } = useQuery<SiteSetting[]>({
    queryKey: ['content', 'settings'],
    queryFn: async () => {
      const res = await api.get<SiteSetting[]>('/content/settings');
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
  });

  if (!data) return {};
  return Object.fromEntries(data.map((s) => [s.key, s.value]));
}

// Usage:
// const settings = useSettings();
// <p>{settings['general.site_name']}</p>
// <img src={settings['general.logo_url']} />
// <a href={settings['social.facebook_url']}>Facebook</a>
```

For server components, fetch directly:
```typescript
async function getSettings(): Promise<Record<string, string>> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/settings`, {
    next: { revalidate: 600 },
  });
  const data: SiteSetting[] = await res.json();
  return Object.fromEntries(data.map((s) => [s.key, s.value]));
}
```

---

## FORMAT UTILITIES (src/lib/utils/format.ts)

```typescript
// Currency: read locale from settings if possible, fallback to vi-VN
export function formatCurrency(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(num);
}

// Date
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso));
}

// Slug
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}
```

---

## RESPONSIVE BREAKPOINTS (Tailwind)

| Breakpoint | Width | Usage |
|------------|-------|-------|
| (default) | < 640px | Mobile – single column, bottom nav |
| `sm` | 640px | Small mobile tweak |
| `md` | 768px | Tablet – 2 columns, side-by-side layouts |
| `lg` | 1024px | Desktop – full sidebar, 3+ column grids |
| `xl` | 1280px | Wide desktop |
| `2xl` | 1536px | Ultra-wide max-width container |

Rules:
- Max content width: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- ProductGrid: `grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- CategoryGrid: `grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6`
- Admin table: horizontal scroll on mobile (`overflow-x-auto`)
- Admin sidebar: fixed left on `lg+`, slide-over drawer on mobile (use shadcn Sheet)
- Checkout: 1 column on mobile, `lg:grid-cols-3` (2+1) on desktop
- Cart drawer: full-screen on mobile, side panel (max-w-md) on desktop

---

## PERFORMANCE RULES

1. **next/image everywhere** – never `<img>` tags. Always provide `width`, `height` or `fill`. Use `sizes` prop for responsive images.
2. **Streaming & Suspense** – wrap async Server Components in `<Suspense fallback={<Skeleton />}>`. Use `loading.tsx` at route level.
3. **No layout shift** – always reserve space for images before they load. Use skeleton loaders matching actual content dimensions.
4. **Font optimization** – `next/font/google` with `display: 'swap'`, `preload: true`. Subset to latin + vietnamese characters.
5. **Bundle splitting** – admin dashboard components lazy-loaded with `dynamic(() => import(...), { ssr: false })` since they are client-heavy.
6. **TanStack Query caching** – configure `staleTime` appropriately per query type:
   - Settings/Banners: 10 minutes
   - Product listing: 2 minutes
   - Cart/Orders: 0 (always fresh)
7. **ISR strategy**:
   - Homepage: `revalidate: 60`
   - Product detail: `revalidate: 30`
   - Category pages: `revalidate: 60`
   - CMS pages: `revalidate: 60`
8. **Prefetch** – use `<Link prefetch={true}>` for primary navigation, `prefetch={false}` for secondary links.
9. **Critical CSS** – Tailwind purges unused styles at build. No unused imports.
10. **Web Vitals targets**: LCP < 2.5s, CLS < 0.1, FID/INP < 200ms

---

## ACCESSIBILITY (a11y) RULES

- All images have meaningful `alt` (from product name, banner title, etc.)
- Interactive elements have accessible labels (`aria-label` on icon-only buttons)
- Color contrast ratio minimum 4.5:1 for text
- Focus visible rings on all interactive elements
- Keyboard navigation for all menus, modals, dropdowns
- ARIA roles on landmark regions (`<nav>`, `<main>`, `<footer>`, `<aside>`)
- Loading states announced via `aria-live="polite"`

---

## COMPONENT PATTERNS

### Protected Pages

```typescript
// app/(customer)/layout.tsx
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const token = cookies().get('access_token')?.value;
  if (!token) redirect('/login');
  return <div className="...customer-layout">{children}</div>;
}
```

### Admin Data Table (generic)

```typescript
// components/admin/DataTable.tsx
interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  isLoading: boolean;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
}
```

Uses TanStack Table v8 under the hood. Columns are fully typed with no `any`.

### Image Uploader

```typescript
// components/admin/ImageUploader.tsx
interface ImageUploaderProps {
  value: string[];        // array of URLs
  onChange: (urls: string[]) => void;
  maxFiles?: number;
  folder: 'products' | 'categories' | 'banners' | 'avatars' | 'pages';
}
```

Flow: drop file → POST `/admin/upload/image?folder=products` → get URL → append to value.
Show preview immediately using `URL.createObjectURL`.

### OrderStatusBadge

```typescript
const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  pending:    { label: 'Cho xac nhan', className: 'bg-yellow-100 text-yellow-800' },
  confirmed:  { label: 'Da xac nhan',  className: 'bg-blue-100 text-blue-800' },
  processing: { label: 'Dang xu ly',   className: 'bg-purple-100 text-purple-800' },
  shipping:   { label: 'Dang giao',    className: 'bg-orange-100 text-orange-800' },
  delivered:  { label: 'Da giao',      className: 'bg-green-100 text-green-800' },
  cancelled:  { label: 'Da huy',       className: 'bg-red-100 text-red-800' },
};
// Labels should come from SiteSettings if CMS supports it; otherwise hardcode only status KEYS
```

---

## NEXT.CONFIG.TS

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: process.env.NEXT_PUBLIC_MINIO_URL?.replace('http://', '') ?? 'localhost',
        port: '9000',
        pathname: '/**',
      },
    ],
  },
  // Enable React strict mode
  reactStrictMode: true,
  // Compress output
  compress: true,
  // Power by header removal
  poweredByHeader: false,
};

export default nextConfig;
```

---

## PACKAGE.JSON (key dependencies)

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "typescript": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "axios": "^1.7.0",
    "@tanstack/react-query": "^5.45.0",
    "@tanstack/react-table": "^8.17.0",
    "zustand": "^4.5.0",
    "react-hook-form": "^7.52.0",
    "@hookform/resolvers": "^3.6.0",
    "zod": "^3.23.0",
    "lucide-react": "^0.400.0",
    "date-fns": "^3.6.0",
    "@tiptap/react": "^2.5.0",
    "@tiptap/starter-kit": "^2.5.0",
    "@tiptap/extension-image": "^2.5.0",
    "@tiptap/extension-link": "^2.5.0",
    "react-dropzone": "^14.2.0",
    "dompurify": "^3.1.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.3.0",
    "tailwindcss-animate": "^1.0.7",
    "@radix-ui/react-dialog": "^1.1.0",
    "@radix-ui/react-dropdown-menu": "^2.1.0",
    "@radix-ui/react-select": "^2.1.0",
    "@radix-ui/react-toast": "^1.2.0",
    "@radix-ui/react-accordion": "^1.2.0",
    "@radix-ui/react-tabs": "^1.1.0",
    "@radix-ui/react-switch": "^1.1.0",
    "@radix-ui/react-slider": "^1.2.0",
    "@radix-ui/react-avatar": "^1.1.0",
    "@radix-ui/react-separator": "^1.1.0",
    "@radix-ui/react-badge": "^1.1.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/dompurify": "^3.0.0",
    "vitest": "^1.6.0",
    "@testing-library/react": "^16.0.0",
    "@playwright/test": "^1.45.0",
    "eslint": "^8.57.0",
    "eslint-config-next": "^14.2.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## TYPESCRIPT CONFIG (tsconfig.json)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## CRITICAL RULES

1. **Zero hardcoding**: site name, phone, address, email, social links, color theme name, logo, banner images — all from API via SiteSettings.
2. **TypeScript strict**: no `any`, every function has explicit return type, no `!` non-null assertions except where absolutely provable.
3. **Separation of concerns**: Server Components fetch data; Client Components handle interaction. Do not fetch in client components when SSR is possible.
4. **Error handling**: every API call wrapped in try/catch; errors shown via toast (Radix Toast); 404 rendered via `not-found.tsx`; 500 via `error.tsx`.
5. **Loading states**: every async operation shows skeleton / spinner; never leave user with blank screen.
6. **No external scripts in `<head>`**: only `next/script` with `strategy="afterInteractive"` or `"lazyOnload"`.
7. **Image optimization**: always `next/image`; never direct `<img>` tags; always supply alt from data.
8. **Form UX**: disable submit button while submitting; show field-level validation errors from Zod; clear form on success.
9. **Cart sync**: on user login, check localStorage cart; if items exist, call `POST /customer/cart/items` for each, then clear localStorage cart.
10. **Admin navigation**: after CRUD operations, always invalidate the relevant TanStack Query cache key so the table refreshes automatically.
11. **Role enforcement**: admin routes have server-side role check in layout; if user is authenticated but not admin, redirect to `/`.
12. **Canonical URLs**: every public page sets `alternates.canonical` in generateMetadata.
13. **OpenGraph images**: prefer actual product/category images over generic placeholders; fall back to site OG image from SiteSettings `seo.og_image_url`.