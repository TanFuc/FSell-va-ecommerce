import { Suspense } from 'react';
import { HeroBannerSlider } from '@/components/storefront/HeroBannerSlider';
import { FeaturedProducts } from '@/components/storefront/FeaturedProducts';
import { CategoryGrid } from '@/components/storefront/CategoryGrid';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { contentApi } from '@/lib/api/content.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { productsApi } from '@/lib/api/products.api';
import { generateBreadcrumbJsonLd, generateOrganizationJsonLd } from '@/lib/utils/seo';
import type { Metadata } from 'next';

export const revalidate = 60; // ISR: revalidate every 60 seconds

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await contentApi.getAllSettings();
    const siteName = settings.siteName ?? 'Tiệm Bánh Nhà Làm';
    const siteDescription =
      settings.siteDescription ??
      'Tiệm bánh nhà làm với các loại bánh tươi ngon, được làm thủ công từ nguyên liệu tự nhiên.';

    return {
      title: siteName,
      description: siteDescription,
      openGraph: {
        title: siteName,
        description: siteDescription,
        type: 'website',
      },
    };
  } catch {
    return {
      title: 'Tiệm Bánh Nhà Làm',
    };
  }
}

async function HomeContent(): Promise<React.JSX.Element> {
  const [bannersResult, categoriesResult, featuredResult, settings] =
    await Promise.all([
      contentApi.getBanners().catch(() => []),
      categoriesApi.getAll().catch(() => []),
      productsApi.getFeatured().catch(() => []),
      contentApi.getAllSettings().catch(() => ({})),
    ]);

  const banners = Array.isArray(bannersResult) ? bannersResult : [];
  const categories = Array.isArray(categoriesResult) ? categoriesResult : [];
  const featuredProducts = Array.isArray(featuredResult) ? featuredResult : [];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateOrganizationJsonLd({
            name: settings.siteName ?? 'Tiệm Bánh Nhà Làm',
            url: siteUrl,
            logo: settings.logo ?? '',
            description: settings.siteDescription ?? '',
            phone: settings.phone ?? '',
            email: settings.email ?? '',
            address: settings.address ?? '',
          })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbJsonLd([
            { name: 'Trang chủ', url: siteUrl },
          ])),
        }}
      />

      {/* Hero Banner */}
      {banners.length > 0 && (
        <section className="mb-8">
          <HeroBannerSlider banners={banners} />
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container mx-auto mb-12 px-4">
          <h2 className="mb-6 text-2xl font-bold">Danh mục sản phẩm</h2>
          <CategoryGrid categories={categories} />
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="container mx-auto mb-12 px-4">
          <FeaturedProducts products={featuredProducts} />
        </section>
      )}

      {/* About Section */}
      <section className="bg-muted py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold">
            {settings.siteName ?? 'Tiệm Bánh Nhà Làm'}
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            {settings.siteDescription ??
              'Chúng tôi chuyên cung cấp các loại bánh tươi ngon, được làm thủ công từ nguyên liệu tự nhiên, mang đến hương vị đậm đà cho gia đình bạn.'}
          </p>
        </div>
      </section>
    </>
  );
}

export default function HomePage(): React.JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
