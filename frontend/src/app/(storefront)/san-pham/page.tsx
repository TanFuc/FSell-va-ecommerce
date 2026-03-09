import { Suspense } from 'react';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { ProductFilters } from '@/components/storefront/ProductFilters';
import { ProductSort } from '@/components/storefront/ProductSort';
import { Pagination } from '@/components/shared/Pagination';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { productsApi } from '@/lib/api/products.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { generateBreadcrumbJsonLd } from '@/lib/utils/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sản phẩm',
  description: 'Khám phá các loại bánh tươi ngon, được làm thủ công từ nguyên liệu tự nhiên.',
  openGraph: {
    title: 'Sản phẩm | Tiệm Bánh Nhà Làm',
    description: 'Khám phá các loại bánh tươi ngon, được làm thủ công từ nguyên liệu tự nhiên.',
  },
};

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    categoryId?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    search?: string;
  }>;
}

async function ProductsContent({
  searchParams,
}: {
  searchParams: {
    page?: string;
    categoryId?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    search?: string;
  };
}): Promise<React.JSX.Element> {
  const page = parseInt(searchParams.page ?? '1', 10);
  const categoryId = searchParams.categoryId;
  const minPrice = searchParams.minPrice ? parseInt(searchParams.minPrice, 10) : undefined;
  const maxPrice = searchParams.maxPrice ? parseInt(searchParams.maxPrice, 10) : undefined;
  const sort = searchParams.sort ?? 'createdAt:desc';
  const search = searchParams.search;

  const [sortField, sortOrder] = sort.split(':') as [string, 'asc' | 'desc'];

  const [productsResponse, categories] = await Promise.all([
    productsApi.getAll({
      page,
      limit: 12,
      categoryId,
      minPrice,
      maxPrice,
      sortBy: sortField,
      sortOrder,
      search,
    }),
    categoriesApi.getAll(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const breadcrumbItems = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Sản phẩm' },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbJsonLd([
            { name: 'Trang chủ', url: siteUrl },
            { name: 'Sản phẩm', url: `${siteUrl}/san-pham` },
          ])),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        <h1 className="mb-6 text-3xl font-bold">Sản phẩm</h1>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-64">
            <ProductFilters
              categories={categories}
              currentFilters={{
                categoryId,
                minPrice,
                maxPrice,
              }}
            />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {productsResponse.meta.total} sản phẩm
              </p>
              <ProductSort currentSort={sort} />
            </div>

            <ProductGrid products={productsResponse.data} />

            {productsResponse.meta.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={productsResponse.meta.page}
                  totalPages={productsResponse.meta.totalPages}
                  baseUrl="/san-pham"
                  searchParams={searchParams}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps): Promise<React.JSX.Element> {
  const resolvedSearchParams = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <ProductsContent searchParams={resolvedSearchParams} />
    </Suspense>
  );
}
