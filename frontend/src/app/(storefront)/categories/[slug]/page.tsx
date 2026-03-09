import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { ProductSort } from '@/components/storefront/ProductSort';
import { Pagination } from '@/components/shared/Pagination';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { productsApi } from '@/lib/api/products.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { generateBreadcrumbJsonLd } from '@/lib/utils/seo';
import type { Metadata } from 'next';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;

  try {
    const category = await categoriesApi.getBySlug(resolvedParams.slug);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

    return {
      title: category.name,
      description: category.description ?? `Khám phá các sản phẩm trong danh mục ${category.name}`,
      openGraph: {
        title: category.name,
        description: category.description ?? `Khám phá các sản phẩm trong danh mục ${category.name}`,
        images: category.imageUrl ? [{ url: category.imageUrl }] : undefined,
        url: `${siteUrl}/categories/${category.slug}`,
      },
      alternates: {
        canonical: `${siteUrl}/categories/${category.slug}`,
      },
    };
  } catch {
    return {
      title: 'Danh mục không tồn tại',
    };
  }
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const categories = await categoriesApi.getAll();
    return categories.map((category) => ({
      slug: category.slug,
    }));
  } catch {
    return [];
  }
}

async function CategoryContent({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: { page?: string; sort?: string };
}): Promise<React.JSX.Element> {
  const category = await categoriesApi.getBySlug(slug).catch(() => null);

  if (!category) {
    notFound();
  }

  const page = parseInt(searchParams.page ?? '1', 10);
  const sort = searchParams.sort ?? 'createdAt:desc';
  const [sortField, sortOrder] = sort.split(':') as [string, 'asc' | 'desc'];

  const productsResponse = await productsApi.getAll({
    page,
    limit: 12,
    categoryId: category.id,
    sortBy: sortField,
    sortOrder,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const breadcrumbItems = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Danh mục', href: '/san-pham' },
    { label: category.name },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbJsonLd([
            { name: 'Trang chủ', url: siteUrl },
            { name: 'Danh mục', url: `${siteUrl}/san-pham` },
            { name: category.name, url: `${siteUrl}/categories/${category.slug}` },
          ])),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        {/* Category Hero */}
        <div className="mb-8 overflow-hidden rounded-lg bg-muted">
          <div className="flex flex-col items-center gap-6 p-8 md:flex-row">
            {category.imageUrl && (
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={category.imageUrl}
                  alt={category.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold">{category.name}</h1>
              {category.description && (
                <p className="mt-2 text-muted-foreground">{category.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Products */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {productsResponse.meta.total} san pham
          </p>
          <ProductSort currentSort={sort} />
        </div>

        <ProductGrid products={productsResponse.data} />

        {productsResponse.meta.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={productsResponse.meta.page}
              totalPages={productsResponse.meta.totalPages}
              baseUrl={`/categories/${slug}`}
              searchParams={searchParams}
            />
          </div>
        )}
      </div>
    </>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps): Promise<React.JSX.Element> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <CategoryContent slug={resolvedParams.slug} searchParams={resolvedSearchParams} />
    </Suspense>
  );
}
