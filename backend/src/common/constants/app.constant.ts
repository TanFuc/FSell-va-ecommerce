export const AppConstant = {
  BCRYPT_ROUNDS: 10,
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 50,
  MAX_UPLOAD_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_UPLOAD_FILES: 10,
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
  UPLOAD_FOLDERS: {
    PRODUCTS: 'products',
    CATEGORIES: 'categories',
    AVATARS: 'avatars',
    REVIEWS: 'reviews',
    BANNERS: 'banners',
    PAGES: 'pages',
  } as const,
} as const;

export type UploadFolder =
  (typeof AppConstant.UPLOAD_FOLDERS)[keyof typeof AppConstant.UPLOAD_FOLDERS];
