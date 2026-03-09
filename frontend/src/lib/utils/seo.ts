import type { Metadata } from 'next';

interface SEOParams {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
}

export function generateMetadata({
  title,
  description,
  image,
  url,
  type = 'website',
}: SEOParams): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: url ? `${siteUrl}${url}` : siteUrl,
      type,
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
    alternates: {
      canonical: url ? `${siteUrl}${url}` : siteUrl,
    },
  };
}

interface ProductJsonLdParams {
  name: string;
  description: string;
  image: string;
  price: string;
  currency?: string;
  availability?: 'InStock' | 'OutOfStock';
  url: string;
  rating?: {
    average: number;
    count: number;
  };
}

export function generateProductJsonLd({
  name,
  description,
  image,
  price,
  currency = 'VND',
  availability = 'InStock',
  url,
  rating,
}: ProductJsonLdParams): Record<string, unknown> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image,
    url: `${siteUrl}${url}`,
    offers: {
      '@type': 'Offer',
      price,
      priceCurrency: currency,
      availability: `https://schema.org/${availability}`,
    },
  };

  if (rating && rating.count > 0) {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: rating.average,
      reviewCount: rating.count,
    };
  }

  return jsonLd;
}

interface WebPageJsonLdParams {
  name: string;
  description: string;
  url: string;
}

export function generateWebPageJsonLd({
  name,
  description,
  url,
}: WebPageJsonLdParams): Record<string, unknown> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url: `${siteUrl}${url}`,
  };
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function generateBreadcrumbJsonLd(
  items: BreadcrumbItem[]
): Record<string, unknown> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.url}`,
    })),
  };
}
