import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Suspense } from 'react';
import { ProductImageGallery } from '@/components/storefront/ProductImageGallery';
import { StarRating } from '@/components/storefront/StarRating';
import { ReviewList } from '@/components/storefront/ReviewList';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { AddToCartButton } from './AddToCartButton';
import { productsApi } from '@/lib/api/products.api';
import { reviewsApi } from '@/lib/api/reviews.api';
import { formatCurrency } from '@/lib/utils/format';
import { generateProductJsonLd, generateBreadcrumbJsonLd } from '@/lib/utils/seo';
import type { Metadata } from 'next';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const product = await productsApi.getBySlug(slug);
    return {
      title: product.name,
      description: product.description.slice(0, 160),
      openGraph: {
        title: product.name,
        description: product.description.slice(0, 160),
        images: product.images[0] ? [{ url: product.images[0] }] : [],
        type: 'website',
      },
    };
  } catch {
    return {
      title: 'Sản phẩm không tồn tại',
    };
  }
}

async function ProductContent({
  slug,
}: {
  slug: string;
}): Promise<React.JSX.Element> {
  let product;
  try {
    product = await productsApi.getBySlug(slug);
  } catch {
    notFound();
  }

  const [reviewsResponse, relatedProducts] = await Promise.all([
    reviewsApi.getByProduct(product.id, { page: 1, limit: 10 }).catch(() => ({
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    })),
    productsApi
      .getAll({ categoryId: product.categoryId, limit: 4 })
      .then((res) => res.data.filter((p) => p.id !== product.id).slice(0, 4))
      .catch(() => []),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const productUrl = `${siteUrl}/san-pham/${product.slug}`;

  const breadcrumbItems = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Sản phẩm', href: '/san-pham' },
    { label: product.category?.name ?? 'Danh mục', href: `/danh-muc/${product.category?.slug ?? ''}` },
    { label: product.name },
  ];

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateProductJsonLd({
              name: product.name,
              description: product.description,
              image: product.images[0] ?? '',
              price: product.price,
              currency: 'VND',
              availability: product.stock > 0 ? 'InStock' : 'OutOfStock',
              url: productUrl,
              rating: product.averageRating ?? undefined,
              reviewCount: product.reviewCount ?? 0,
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbJsonLd([
              { name: 'Trang chủ', url: siteUrl },
              { name: 'Sản phẩm', url: `${siteUrl}/san-pham` },
              { name: product.category?.name ?? 'Danh mục', url: `${siteUrl}/danh-muc/${product.category?.slug ?? ''}` },
              { name: product.name, url: productUrl },
            ])
          ),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {/* Product Images */}
          <ProductImageGallery images={product.images} name={product.name} />

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">{product.name}</h1>
              {product.category && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {product.category.name}
                </p>
              )}
            </div>

            {/* Rating */}
            {product.reviewCount > 0 && (
              <div className="flex items-center gap-2">
                <StarRating rating={product.averageRating ?? 0} />
                <span className="text-sm text-muted-foreground">
                  ({product.reviewCount} đánh giá)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                  <span className="rounded bg-destructive px-2 py-1 text-sm font-medium text-destructive-foreground">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div>
              {product.stock > 0 ? (
                <span className="text-sm text-green-600">
                  Còn {product.stock} sản phẩm
                </span>
              ) : (
                <span className="text-sm text-destructive">Hết hàng</span>
              )}
            </div>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <h3 className="mb-2 font-medium">Biến thể</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant, index) => (
                    <span
                      key={index}
                      className="rounded border px-3 py-1 text-sm"
                    >
                      {variant.name}
                      {variant.price > 0 && ` (+${formatCurrency(variant.price)})`}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <AddToCartButton product={product} />

            {/* Description */}
            <div className="border-t pt-6">
              <h3 className="mb-3 font-medium">Mô tả sản phẩm</h3>
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p className="whitespace-pre-line">{product.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-12 border-t pt-8">
          <h2 className="mb-6 text-2xl font-bold">
            Đánh giá ({reviewsResponse.meta.total})
          </h2>
          <ReviewList
            reviews={reviewsResponse.data}
            productId={product.id}
            emptyMessage="Chưa có đánh giá nào cho sản phẩm này."
          />
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 border-t pt-8">
            <h2 className="mb-6 text-2xl font-bold">Sản phẩm liên quan</h2>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>
    </>
  );
}

export default async function ProductPage({
  params,
}: ProductPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <ProductContent slug={slug} />
    </Suspense>
  );
}
