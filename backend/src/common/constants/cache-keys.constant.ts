export const CacheKey = {
  CATEGORY_LIST: 'bakery:cat:list',
  PRODUCT_FEATURED: 'bakery:prod:featured',
  CONTENT_SETTINGS: 'bakery:content:settings',
  CONTENT_BANNERS: (position: string): string =>
    `bakery:content:banners:${position}`,
  CONTENT_PAGE: (slug: string): string => `bakery:content:page:${slug}`,
  cart: (userId: string): string => `bakery:cart:${userId}`,
  blacklist: (jti: string): string => `bakery:bl:${jti}`,
} as const;

export const CacheTTL = {
  CATEGORY_LIST: 5 * 60,
  PRODUCT_FEATURED: 5 * 60,
  CONTENT_SETTINGS: 10 * 60,
  CONTENT_BANNERS: 10 * 60,
  CONTENT_PAGE: 10 * 60,
  CART: 7 * 24 * 3600,
} as const;
