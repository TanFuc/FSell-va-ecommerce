# NestJS Backend – Tiem Banh Nha Lam (Homemade Bakery)

## Muc tieu

Xay dung hoan chinh backend RESTful API cho trang web ban banh nha lam bang **NestJS**, su dung **PostgreSQL** + **Prisma ORM**, **Redis**, va **MinIO** de upload file. Toan bo noi dung hien thi tren frontend deu do admin quan ly qua API - khong hardcode bat ky du lieu tinh nao. Code phai production-ready, type-safe tuyet doi, khong dung `any`.

---

## Tech Stack

| Thanh phan     | Lua chon                                      |
|----------------|-----------------------------------------------|
| Framework      | NestJS (latest)                               |
| Language       | TypeScript (strict mode)                      |
| Database       | PostgreSQL                                    |
| ORM            | Prisma (`@prisma/client`)                     |
| Cache          | Redis (`ioredis` + `@nestjs/cache-manager`)   |
| Auth           | JWT (Access Token + Refresh Token)            |
| File Storage   | MinIO (`minio` SDK)                           |
| Validation     | `class-validator` + `class-transformer`       |
| Config         | `@nestjs/config` + `.env` typed               |
| API Docs       | Swagger (`@nestjs/swagger`)                   |
| Password Hash  | `bcrypt`                                      |

---

## Cau truc thu muc

> Toan bo du an nam trong folder `backend/`

```
backend/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── common/
│   │   ├── constants/
│   │   │   ├── cache-keys.constant.ts
│   │   │   └── app.constant.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── public.decorator.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts
│   │   ├── enums/
│   │   │   └── role.enum.ts
│   │   └── interfaces/
│   │       ├── api-response.interface.ts
│   │       ├── paginated-result.interface.ts
│   │       ├── jwt-payload.interface.ts
│   │       └── request-with-user.interface.ts
│   ├── config/
│   │   ├── env.interface.ts
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── jwt.config.ts
│   │   └── minio.config.ts
│   └── modules/
│       ├── auth/
│       │   ├── auth.module.ts
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── strategies/
│       │   │   ├── jwt.strategy.ts
│       │   │   └── jwt-refresh.strategy.ts
│       │   ├── interfaces/
│       │   │   └── auth-tokens.interface.ts
│       │   └── dto/
│       │       ├── login.dto.ts
│       │       ├── register.dto.ts
│       │       └── refresh-token.dto.ts
│       ├── users/
│       │   ├── users.module.ts
│       │   ├── users.controller.ts            <- customer tu quan ly profile
│       │   ├── admin-users.controller.ts      <- admin quan ly toan bo users
│       │   ├── users.service.ts
│       │   ├── interfaces/
│       │   │   └── user-response.interface.ts
│       │   └── dto/
│       │       ├── update-profile.dto.ts
│       │       ├── change-password.dto.ts
│       │       ├── admin-create-user.dto.ts
│       │       └── admin-update-user.dto.ts
│       ├── products/
│       │   ├── products.module.ts
│       │   ├── products.controller.ts         <- public + customer
│       │   ├── admin-products.controller.ts   <- admin CRUD
│       │   ├── products.service.ts
│       │   ├── interfaces/
│       │   │   └── product-response.interface.ts
│       │   └── dto/
│       │       ├── create-product.dto.ts
│       │       ├── update-product.dto.ts
│       │       ├── query-product.dto.ts
│       │       └── update-stock.dto.ts
│       ├── categories/
│       │   ├── categories.module.ts
│       │   ├── categories.controller.ts       <- public
│       │   ├── admin-categories.controller.ts <- admin CRUD
│       │   ├── categories.service.ts
│       │   ├── interfaces/
│       │   │   └── category-response.interface.ts
│       │   └── dto/
│       │       ├── create-category.dto.ts
│       │       └── update-category.dto.ts
│       ├── orders/
│       │   ├── orders.module.ts
│       │   ├── orders.controller.ts           <- customer dat/xem don
│       │   ├── admin-orders.controller.ts     <- admin quan ly don
│       │   ├── orders.service.ts
│       │   ├── interfaces/
│       │   │   └── order-response.interface.ts
│       │   └── dto/
│       │       ├── create-order.dto.ts
│       │       ├── update-order-status.dto.ts
│       │       └── query-order.dto.ts
│       ├── cart/
│       │   ├── cart.module.ts
│       │   ├── cart.controller.ts
│       │   ├── cart.service.ts
│       │   ├── interfaces/
│       │   │   └── cart.interface.ts
│       │   └── dto/
│       │       ├── add-to-cart.dto.ts
│       │       └── update-cart-item.dto.ts
│       ├── reviews/
│       │   ├── reviews.module.ts
│       │   ├── reviews.controller.ts          <- customer tao/sua/xoa review
│       │   ├── admin-reviews.controller.ts    <- admin duyet/xoa
│       │   ├── reviews.service.ts
│       │   ├── interfaces/
│       │   │   └── review-response.interface.ts
│       │   └── dto/
│       │       ├── create-review.dto.ts
│       │       └── update-review.dto.ts
│       ├── coupons/
│       │   ├── coupons.module.ts
│       │   ├── coupons.controller.ts          <- customer validate coupon
│       │   ├── admin-coupons.controller.ts    <- admin CRUD coupon
│       │   ├── coupons.service.ts
│       │   ├── interfaces/
│       │   │   └── coupon-validation.interface.ts
│       │   └── dto/
│       │       ├── create-coupon.dto.ts
│       │       ├── update-coupon.dto.ts
│       │       └── validate-coupon.dto.ts
│       ├── upload/
│       │   ├── upload.module.ts
│       │   ├── upload.controller.ts
│       │   ├── upload.service.ts
│       │   └── interfaces/
│       │       └── upload-result.interface.ts
│       └── content/
│           ├── content.module.ts
│           ├── content.controller.ts          <- public read
│           ├── admin-content.controller.ts    <- admin CRUD
│           ├── content.service.ts
│           ├── interfaces/
│           │   └── content-response.interface.ts
│           └── dto/
│               ├── upsert-site-setting.dto.ts
│               ├── upsert-many-settings.dto.ts
│               ├── create-banner.dto.ts
│               ├── update-banner.dto.ts
│               ├── create-page.dto.ts
│               └── update-page.dto.ts
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## Bien moi truong `.env`

```env
# App
PORT=3000
NODE_ENV=development

# PostgreSQL (Prisma)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bakery_db?schema=public"

# JWT
JWT_ACCESS_SECRET=your_access_secret_key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_TTL=300

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET_NAME=bakery-files
```

---

## Prisma Schema (`backend/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  customer
  admin
}

enum OrderStatus {
  pending
  confirmed
  processing
  shipping
  delivered
  cancelled
}

enum DiscountType {
  percentage
  fixed
}

enum BannerPosition {
  hero
  popup
  sidebar
}

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  password     String
  fullName     String
  phone        String?
  address      String?
  avatarUrl    String?
  role         Role     @default(customer)
  refreshToken String?
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  orders  Order[]
  reviews Review[]

  @@index([email])
  @@index([isActive])
}

model Category {
  id          String   @id @default(uuid())
  name        String   @unique
  slug        String   @unique
  description String?
  imageUrl    String?
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  products Product[]

  @@index([slug])
  @@index([isActive, sortOrder])
}

model Product {
  id            String   @id @default(uuid())
  name          String
  slug          String   @unique
  description   String
  price         Decimal  @db.Decimal(10, 2)
  discountPrice Decimal? @db.Decimal(10, 2)
  stock         Int      @default(0)
  imageUrls     String[]
  ingredients   String?
  weight        String?
  isAvailable   Boolean  @default(true)
  isFeatured    Boolean  @default(false)
  sortOrder     Int      @default(0)
  categoryId    String
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  category   Category    @relation(fields: [categoryId], references: [id])
  orderItems OrderItem[]
  reviews    Review[]

  @@index([slug])
  @@index([categoryId])
  @@index([isAvailable, isFeatured])
  @@index([price])
}

model Order {
  id              String      @id @default(uuid())
  orderNumber     String      @unique
  userId          String
  status          OrderStatus @default(pending)
  totalAmount     Decimal     @db.Decimal(10, 2)
  discountAmount  Decimal     @default(0) @db.Decimal(10, 2)
  finalAmount     Decimal     @db.Decimal(10, 2)
  shippingAddress String
  shippingPhone   String
  recipientName   String
  note            String?
  couponId        String?
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  user   User        @relation(fields: [userId], references: [id])
  coupon Coupon?     @relation(fields: [couponId], references: [id])
  items  OrderItem[]

  @@index([userId])
  @@index([status])
  @@index([orderNumber])
  @@index([createdAt])
}

model OrderItem {
  id           String  @id @default(uuid())
  orderId      String
  productId    String
  productName  String
  productPrice Decimal @db.Decimal(10, 2)
  quantity     Int
  subtotal     Decimal @db.Decimal(10, 2)

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])
}

model Review {
  id         String   @id @default(uuid())
  userId     String
  productId  String
  rating     Int
  comment    String?
  imageUrls  String[]
  isApproved Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user    User    @relation(fields: [userId], references: [id])
  product Product @relation(fields: [productId], references: [id])

  @@unique([userId, productId])
  @@index([productId, isApproved])
}

model Coupon {
  id             String       @id @default(uuid())
  code           String       @unique
  description    String?
  discountType   DiscountType
  discountValue  Decimal      @db.Decimal(10, 2)
  minOrderAmount Decimal      @default(0) @db.Decimal(10, 2)
  maxUsage       Int?
  usedCount      Int          @default(0)
  isActive       Boolean      @default(true)
  expiresAt      DateTime?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  orders Order[]

  @@index([code])
  @@index([isActive, expiresAt])
}

// Content Management

model SiteSetting {
  id        String   @id @default(uuid())
  key       String   @unique
  value     String
  label     String
  group     String
  updatedAt DateTime @updatedAt

  @@index([group])
}

model Banner {
  id        String         @id @default(uuid())
  title     String
  subtitle  String?
  imageUrl  String
  linkUrl   String?
  position  BannerPosition
  sortOrder Int            @default(0)
  isActive  Boolean        @default(true)
  startsAt  DateTime?
  endsAt    DateTime?
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt

  @@index([position, isActive, sortOrder])
}

model Page {
  id          String   @id @default(uuid())
  title       String
  slug        String   @unique
  content     String   @db.Text
  metaTitle   String?
  metaDesc    String?
  isPublished Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([slug, isPublished])
}
```

---

## PrismaService

Tao `PrismaService` extends `PrismaClient`, implement `OnModuleInit` (`$connect`) va `OnModuleDestroy` (`$disconnect`). `PrismaModule` co `global: true` de inject vao bat ky module nao ma khong can import lai.

---

## Cache Keys tap trung

```typescript
// common/constants/cache-keys.constant.ts
export const CacheKey = {
  CATEGORY_LIST:    'bakery:cat:list',
  PRODUCT_FEATURED: 'bakery:prod:featured',
  CONTENT_SETTINGS: 'bakery:content:settings',
  CONTENT_BANNERS:  (position: string): string => `bakery:content:banners:${position}`,
  CONTENT_PAGE:     (slug: string): string     => `bakery:content:page:${slug}`,
  cart:             (userId: string): string   => `bakery:cart:${userId}`,
  blacklist:        (jti: string): string      => `bakery:bl:${jti}`,
} as const;

export const CacheTTL = {
  CATEGORY_LIST:    5 * 60,
  PRODUCT_FEATURED: 5 * 60,
  CONTENT_SETTINGS: 10 * 60,
  CONTENT_BANNERS:  10 * 60,
  CONTENT_PAGE:     10 * 60,
  CART:             7 * 24 * 3600,
} as const;
```

Khong duoc hardcode string Redis key o bat ky service nao khac ngoai file nay.

---

## TypeScript Interfaces bat buoc

```typescript
// config/env.interface.ts
export interface EnvironmentVariables {
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  DATABASE_URL: string;
  JWT_ACCESS_SECRET: string;
  JWT_ACCESS_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRES_IN: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string;
  REDIS_TTL: number;
  MINIO_ENDPOINT: string;
  MINIO_PORT: number;
  MINIO_USE_SSL: boolean;
  MINIO_ACCESS_KEY: string;
  MINIO_SECRET_KEY: string;
  MINIO_BUCKET_NAME: string;
}

// common/interfaces/jwt-payload.interface.ts
export interface JwtPayload {
  sub: string;    // userId
  email: string;
  role: Role;
  jti: string;    // unique token id de blacklist chinh xac
  iat?: number;
  exp?: number;
}

// common/interfaces/paginated-result.interface.ts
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

// common/interfaces/api-response.interface.ts
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}
export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors: string[];
  timestamp: string;
  path: string;
}

// auth/interfaces/auth-tokens.interface.ts
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// cart/interfaces/cart.interface.ts
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  stock: number;
}
export interface CartData {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  updatedAt: string;
}

// upload/interfaces/upload-result.interface.ts
export interface UploadResult {
  url: string;
  fileName: string;
  folder: string;
  size: number;
  mimeType: string;
}

// coupons/interfaces/coupon-validation.interface.ts
export interface CouponValidationResult {
  isValid: boolean;
  couponId: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  finalAmount: number;
}

// content/interfaces/content-response.interface.ts
export interface SiteSettingItem {
  key: string;
  value: string;
  label: string;
  group: string;
}
export interface SiteSettingsGrouped {
  [group: string]: SiteSettingItem[];
}
export interface BannerResponse {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  position: BannerPosition;
  sortOrder: number;
}
export interface PageResponse {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string | null;
  metaDesc: string | null;
}
```

---

## Role & Route Separation

```typescript
// common/enums/role.enum.ts
export enum Role {
  CUSTOMER = 'customer',
  ADMIN    = 'admin',
}
```

**Quy tac phan tach route:**

| Route prefix      | Ai truy cap              | Co che bao ve                           |
|-------------------|--------------------------|-----------------------------------------|
| `/auth/*`         | Public                   | `@Public()`                             |
| `/admin/*`        | Admin only               | `JwtAuthGuard` + `@Roles(Role.ADMIN)`   |
| `/customer/*`     | Authenticated customer   | `JwtAuthGuard`                          |
| (khong prefix)    | Public (read-only)       | `@Public()`                             |

`JwtAuthGuard` apply **global**. Dung `@Public()` de exempt public routes, `@Roles(Role.ADMIN)` + guard cho admin routes.

---

## Modules & API Endpoints

### Auth Module

```
POST  /auth/register    -- Dang ky (Public, role mac dinh: customer)
POST  /auth/login       -- Dang nhap (Public)
POST  /auth/refresh     -- Refresh access token (Public, refreshToken trong body)
POST  /auth/logout      -- Dang xuat (can auth)
GET   /auth/me          -- Thong tin ban than (can auth)
```

**Logic:**
- `register`: bcrypt hash password (rounds=10), role mac dinh `customer`
- `login`: verify password -> tao accessToken (15m) va refreshToken (7d) voi `jti` (uuid v4) nhung vao payload; luu hash refreshToken vao DB
- `logout`: them `jti` cua accessToken vao Redis blacklist (TTL = thoi gian con lai cua token); xoa refreshToken khoi DB
- `JwtAuthGuard`: verify token -> check `jti` trong Redis blacklist -> reject neu bi blacklist
- `refresh`: verify refreshToken signature -> so sanh hash voi DB -> cap accessToken moi voi `jti` moi

### Users Module

**Customer tu quan ly (`/customer/*`):**
```
GET   /customer/profile     -- Xem profile cua minh
PATCH /customer/profile     -- Cap nhat profile (fullName, phone, address, avatarUrl)
PATCH /customer/password    -- Doi mat khau (body: { oldPassword, newPassword })
```

**Admin quan ly users (`/admin/users`):**
```
GET    /admin/users              -- Danh sach (phan trang, filter: role, isActive, search)
GET    /admin/users/:id          -- Chi tiet user
POST   /admin/users              -- Tao user (admin co the tao ca role admin)
PATCH  /admin/users/:id          -- Cap nhat thong tin
PATCH  /admin/users/:id/status   -- Toggle isActive
DELETE /admin/users/:id          -- Xoa cung (chi khi user chua co order)
```

Response user **khong bao gio** chua `password` hoac `refreshToken`. Dung `select` Prisma de loai tru.

### Categories Module

**Public:**
```
GET  /categories         -- Danh sach category active (cache CacheKey.CATEGORY_LIST)
GET  /categories/:slug   -- Chi tiet kem tong so san pham
```

**Admin (`/admin/categories`):**
```
GET    /admin/categories           -- Tat ca (ke ca inactive)
GET    /admin/categories/:id       -- Chi tiet
POST   /admin/categories           -- Tao (slug tu generate tu name bang slugify)
PATCH  /admin/categories/:id       -- Cap nhat
PATCH  /admin/categories/:id/sort  -- Cap nhat sortOrder
DELETE /admin/categories/:id       -- Xoa (loi 409 neu con product thuoc category nay)
```

Cache invalidate khi POST/PATCH/DELETE.

### Products Module

**Public:**
```
GET  /products           -- Danh sach (phan trang, filter, search)
GET  /products/featured  -- San pham noi bat (cache CacheKey.PRODUCT_FEATURED)
GET  /products/:slug     -- Chi tiet + averageRating + totalReviews
```

**Query params `GET /products`:**
- `page` (default 1), `limit` (default 12, max 50)
- `search` -- tim theo name hoac description
- `categoryId`, `categorySlug`
- `minPrice`, `maxPrice` (number)
- `isAvailable` (boolean)
- `isFeatured` (boolean)
- `sortBy`: `price` | `name` | `createdAt` | `sortOrder` (default `sortOrder`)
- `sortOrder`: `asc` | `desc` (default `asc`)

**Admin (`/admin/products`):**
```
GET    /admin/products              -- Tat ca (ke ca unavailable)
GET    /admin/products/:id          -- Chi tiet
POST   /admin/products              -- Tao (slug auto-generate)
PATCH  /admin/products/:id          -- Cap nhat
PATCH  /admin/products/:id/stock    -- Cap nhat ton kho ({ quantity: number })
PATCH  /admin/products/:id/sort     -- Cap nhat sortOrder
DELETE /admin/products/:id          -- Xoa
```

`averageRating` va `totalReviews` lay tu Prisma `_avg` va `_count` trong cung 1 query.

### Orders Module

**Customer (`/customer/orders`):**
```
POST  /customer/orders              -- Tao don hang
GET   /customer/orders              -- Danh sach don cua minh (phan trang, filter status)
GET   /customer/orders/:id          -- Chi tiet don cua minh
POST  /customer/orders/:id/cancel   -- Huy don (chi khi status=pending)
```

**Admin (`/admin/orders`):**
```
GET    /admin/orders              -- Tat ca don (filter: status, userId, date range, orderNumber)
GET    /admin/orders/:id          -- Chi tiet
PATCH  /admin/orders/:id/status   -- Cap nhat status
```

**Logic tao don - toan bo trong `prisma.$transaction()`:**
1. Validate tung product: `isAvailable=true`, `stock >= quantity`
2. Validate coupon neu co: `isActive`, `expiresAt > now`, `usedCount < maxUsage` (neu co), `totalAmount >= minOrderAmount`
3. Tinh `totalAmount`, `discountAmount`, `finalAmount`
4. Trong transaction: tao Order + OrderItems, decrement stock tung product, increment `usedCount` coupon
5. `orderNumber` format: `ORD-YYYYMMDD-{nanoid(6).toUpperCase()}`
6. Sau transaction thanh cong: xoa cart Redis cua customer

### Cart Module (`/customer/cart`) - Redis only

```
GET    /customer/cart                   -- Lay gio hang
POST   /customer/cart/items             -- Them san pham (body: AddToCartDto)
PATCH  /customer/cart/items/:productId  -- Cap nhat so luong (body: UpdateCartItemDto)
DELETE /customer/cart/items/:productId  -- Xoa 1 san pham
DELETE /customer/cart                   -- Xoa toan bo gio
```

- Key Redis: `CacheKey.cart(userId)`, TTL 7 ngay
- Moi thao tac doc/ghi phai serialize/deserialize dung kieu `CartData`
- Khi them san pham: validate product ton tai va `isAvailable=true` tu DB; sync `stock` thuc te
- `CartData` va `CartItem` phai dung interface, khong dung `any`

### Reviews Module

**Customer (`/customer/reviews`):**
```
POST   /customer/reviews       -- Tao review (phai co order delivered chua productId)
PATCH  /customer/reviews/:id   -- Sua review cua minh
DELETE /customer/reviews/:id   -- Xoa review cua minh
```

**Public:**
```
GET  /reviews/product/:productId  -- Danh sach review da duyet cua san pham (phan trang)
```

**Admin (`/admin/reviews`):**
```
GET    /admin/reviews              -- Tat ca (filter: isApproved, productId, userId)
PATCH  /admin/reviews/:id/approve  -- Toggle isApproved
DELETE /admin/reviews/:id          -- Xoa
```

Moi customer chi duoc review 1 lan / san pham (unique constraint DB). Review moi tao mac dinh `isApproved=false`.

### Coupons Module

**Customer (`/customer/coupons`):**
```
POST  /customer/coupons/validate  -- Validate coupon (body: { code: string, orderAmount: number })
                                     Tra ve CouponValidationResult
```

**Admin (`/admin/coupons`):**
```
GET    /admin/coupons       -- Danh sach (filter: isActive)
GET    /admin/coupons/:id   -- Chi tiet
POST   /admin/coupons       -- Tao
PATCH  /admin/coupons/:id   -- Cap nhat
DELETE /admin/coupons/:id   -- Xoa
```

### Upload Module

```
POST   /admin/upload/image    -- Upload 1 anh (multipart/form-data, field: file)
POST   /admin/upload/images   -- Upload nhieu anh toi da 10 (field: files)
DELETE /admin/upload          -- Xoa file (body: { fileUrl: string })
```

**MinIO config:**
- Bucket `bakery-files` tu tao khi startup neu chua ton tai (`ensureBucket()` trong `UploadService`)
- Policy: public-read
- Path: `products/` | `categories/` | `avatars/` | `reviews/` | `banners/` | `pages/`
- Ten file: `{folder}/{uuid}.{ext}`
- Accept: `image/jpeg`, `image/png`, `image/webp` -- toi da 5MB/file
- Tra ve `UploadResult` (typed interface, khong tra `any`)
- `UploadService` la global injectable provider de cac service khac reuse

### Content Module - Quan ly noi dung trang web

> **Toan bo noi dung hien thi tren frontend deu do admin quan ly qua module nay. Khong hardcode bat ky text, URL, hay cau hinh nao trong codebase.**

#### Site Settings

```
GET  /settings                   -- Tat ca settings nhom theo group (Public, cache)
GET  /admin/settings             -- Tat ca settings dang flat list
PUT  /admin/settings             -- Upsert nhieu settings (body: { settings: [{ key, value }] })
PUT  /admin/settings/:key        -- Upsert 1 setting
```

Key mac dinh (seed san, khong the xoa - chi update value):

| group     | key                  | label                  |
|-----------|----------------------|------------------------|
| general   | site_name            | Ten trang web          |
| general   | site_logo_url        | URL logo               |
| general   | site_favicon_url     | URL favicon            |
| general   | site_description     | Mo ta trang web        |
| contact   | contact_email        | Email lien he          |
| contact   | contact_phone        | So dien thoai          |
| contact   | contact_address      | Dia chi                |
| contact   | google_maps_embed    | Embed Google Maps URL  |
| social    | facebook_url         | Facebook               |
| social    | instagram_url        | Instagram              |
| social    | tiktok_url           | TikTok                 |
| social    | youtube_url          | YouTube                |
| seo       | meta_title           | SEO title mac dinh     |
| seo       | meta_description     | SEO description        |
| seo       | meta_keywords        | SEO keywords           |

#### Banners

```
GET    /banners                  -- Banners active theo position (Public, cache)
                                    query: ?position=hero|popup|sidebar
GET    /admin/banners            -- Tat ca banners
GET    /admin/banners/:id        -- Chi tiet
POST   /admin/banners            -- Tao
PATCH  /admin/banners/:id        -- Cap nhat
PATCH  /admin/banners/:id/sort   -- Cap nhat sortOrder
DELETE /admin/banners/:id        -- Xoa
```

#### Pages (Trang noi dung)

```
GET    /pages/:slug              -- Lay page (Public, cache, chi isPublished=true)
GET    /admin/pages              -- Danh sach tat ca
GET    /admin/pages/:id          -- Chi tiet
POST   /admin/pages              -- Tao (slug auto-generate tu title)
PATCH  /admin/pages/:id          -- Cap nhat
PATCH  /admin/pages/:id/publish  -- Toggle isPublished
DELETE /admin/pages/:id          -- Xoa
```

---

## Common Infrastructure

### Global Exception Filter

Format chuan tat ca loi (`ApiErrorResponse`):
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": ["email must be an email"],
  "timestamp": "2026-03-04T00:00:00.000Z",
  "path": "/auth/login"
}
```

### Transform Interceptor

Wrap tat ca response thanh `ApiSuccessResponse<T>`:
```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-03-04T00:00:00.000Z"
}
```

### Pagination

`PaginationDto` (page, limit) va `PaginatedResult<T>` dung chung. Prisma pagination:
```typescript
const skip = (page - 1) * limit;
const [data, total] = await this.prisma.$transaction([
  this.prisma.model.findMany({ skip, take: limit, where, orderBy }),
  this.prisma.model.count({ where }),
]);
```

### Guards & Decorators

- `@Public()` -- bo qua JwtAuthGuard (dung `SetMetadata` + Reflector)
- `@Roles(Role.ADMIN)` + `RolesGuard` -- chi admin di qua
- `@CurrentUser()` -- lay `JwtPayload` tu `request.user`, typed khong dung `any`
- `JwtAuthGuard` apply global; check Redis blacklist bang `jti` sau khi verify signature

### Validation

`ValidationPipe` global:
```typescript
new ValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: true,
  transformOptions: { enableImplicitConversion: true },
})
```

---

## TypeScript Strict Rules - Bat buoc toan bo codebase

- **Khong dung `any`** -- dung generic `<T>`, union type, hoac `unknown` + type narrowing
- **Khong dung `undefined` lam return type** -- ham tra gia tri cu the hoac nem exception
- **Moi function/method phai co return type tuong minh**
- **Moi object literal phai tuong ung interface hoac DTO**
- **Logic nghiep vu nam hoan toan trong service** -- controller chi nhan DTO, goi service, tra ket qua
- **Khong dung Prisma model type truc tiep lam return type public** -- dung response interface rieng
- **Khong hardcode noi dung trang web** -- tat ca phai den tu DB qua Content module

```json
// tsconfig.json bat buoc bat
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true
  }
}
```

---

## Database Indexing - Bat buoc

Da dinh nghia trong Prisma schema bang `@@index([...])`:

| Model       | Index                                           |
|-------------|-------------------------------------------------|
| User        | email (unique), isActive                        |
| Category    | slug (unique), isActive+sortOrder               |
| Product     | slug (unique), categoryId, isAvailable+isFeatured, price |
| Order       | userId, status, orderNumber, createdAt          |
| Review      | productId+isApproved                            |
| Coupon      | code (unique), isActive+expiresAt               |
| SiteSetting | key (unique), group                             |
| Banner      | position+isActive+sortOrder                     |
| Page        | slug (unique), slug+isPublished                 |

---

## Performance & Scalability

- **Select chi cot can thiet** -- dung `select` Prisma, khong fetch toan bo record
- **Khong eager load quan he mac dinh** -- chi `include` khi thuc su can
- **Order creation** -- dung `prisma.$transaction()` voi array operations de atomic
- **Cart service** -- serialize/deserialize `CartData` tu Redis, khong parse `any`
- **Cache invalidation** -- sau moi mutate (POST/PATCH/DELETE) phai `del` dung key lien quan
- **`UploadService`** -- global provider, inject vao module khac thong qua `UploadModule`
- **`ConfigService`** -- typed bang `ConfigService<EnvironmentVariables>`, khong dung generic `any`

---

## Swagger Documentation

- UI tai `/api/docs`
- Moi endpoint co `@ApiTags`, `@ApiOperation`, `@ApiBearerAuth`, `@ApiResponse`
- Moi DTO va response interface co `@ApiProperty` day du
- JWT Bearer auth duoc cau hinh trong Swagger builder

---

## main.ts Setup

```typescript
// main.ts phai co:
// 1. Global ValidationPipe (whitelist, transform, forbidNonWhitelisted)
// 2. Global TransformInterceptor
// 3. Global HttpExceptionFilter
// 4. CORS enabled
// 5. Swagger setup tai /api/docs
// 6. UploadService.ensureBucket() khi startup
// 7. app.listen(configService.get<number>('PORT'))
```

---

## Prisma Seed (`backend/prisma/seed.ts`)

Seed du lieu mac dinh de app run duoc ngay:
1. Admin account: `admin@bakery.com` / `Admin@123` (hashed bcrypt)
2. Tat ca `SiteSetting` key mac dinh (15 keys theo bang tren, value de trong hoac placeholder)
3. 3 category mau: "Banh kem", "Banh mi", "Banh quy"
4. 2 banner hero mau
5. 2 page: "Ve chung toi" (slug: `about`), "Chinh sach" (slug: `policy`)

---

## package.json dependencies

```json
{
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/cache-manager": "^2.0.0",
    "@nestjs/swagger": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.0",
    "bcrypt": "^5.0.0",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.0",
    "ioredis": "^5.0.0",
    "cache-manager": "^5.0.0",
    "cache-manager-ioredis-yet": "^2.0.0",
    "minio": "^8.0.0",
    "multer": "^1.4.5",
    "nanoid": "^3.3.7",
    "slugify": "^1.6.0",
    "uuid": "^9.0.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/bcrypt": "^5.0.0",
    "@types/multer": "^1.4.0",
    "@types/passport-jwt": "^4.0.0",
    "@types/uuid": "^9.0.0",
    "prisma": "^5.0.0",
    "typescript": "^5.0.0"
  }
}
```

---

## README.md

Bao gom:
1. Yeu cau moi truong: Node 20+, PostgreSQL 15+, Redis 7+, MinIO
2. Cai dat: `cd backend`, `npm install`, copy `.env.example` -> `.env`, dien du bien
3. Khoi tao DB: `npx prisma migrate dev --name init`, `npx prisma db seed`
4. Chay dev: `npm run start:dev`
5. Swagger: `http://localhost:3000/api/docs`
6. Bang mo ta tat ca endpoint nhom theo Public / Customer / Admin

---

## Rang buoc nghiep vu

- Khong the dat hang san pham het hang (`stock=0`) hoac `isAvailable=false`
- Khong the huy don neu status khac `pending`
- Review chi tao duoc neu customer co don `delivered` chua productId
- Coupon validate day du: `isActive`, `expiresAt > now`, `usedCount < maxUsage`, `orderAmount >= minOrderAmount`
- Khong xoa category dang co product (loi 409 Conflict)
- Khong xoa user dang co order (loi 409 Conflict)
- `SiteSetting` khong the xoa key -- chi update value
- Admin co toan quyen; `customer` chi truy cap resource cua minh

---

*Implement toan bo source code theo dung spec nay. Khong dung `any`, khong hardcode Redis key, khong hardcode noi dung trang web, khong de placeholder hay TODO. Logic nghiep vu hoan toan trong service. Controller chi dinh tuyen request.*