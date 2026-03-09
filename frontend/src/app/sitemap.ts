import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vananh.vn';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/san-pham`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/cart`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];

  try {
    // Fetch products
    const productsRes = await fetch(`${apiUrl}/products?limit=1000`, {
      next: { revalidate: 3600 },
    });
    const productsData = await productsRes.json();
    const products = productsData.data?.data ?? [];

    const productUrls: MetadataRoute.Sitemap = products.map(
      (p: { slug: string; updatedAt: string }) => ({
        url: `${baseUrl}/san-pham/${p.slug}`,
        lastModified: new Date(p.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })
    );

    // Fetch categories
    const categoriesRes = await fetch(`${apiUrl}/categories`, {
      next: { revalidate: 3600 },
    });
    const categoriesData = await categoriesRes.json();
    const categories = categoriesData.data ?? [];

    const categoryUrls: MetadataRoute.Sitemap = categories.map(
      (c: { slug: string; updatedAt: string }) => ({
        url: `${baseUrl}/categories/${c.slug}`,
        lastModified: new Date(c.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })
    );

    // Fetch CMS pages
    const pagesRes = await fetch(`${apiUrl}/content/pages`, {
      next: { revalidate: 3600 },
    });
    const pagesData = await pagesRes.json();
    const pages = pagesData.data ?? [];

    const pageUrls: MetadataRoute.Sitemap = pages.map(
      (p: { slug: string; updatedAt: string }) => ({
        url: `${baseUrl}/${p.slug}`,
        lastModified: new Date(p.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })
    );

    return [...staticPages, ...productUrls, ...categoryUrls, ...pageUrls];
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
    return staticPages;
  }
}
