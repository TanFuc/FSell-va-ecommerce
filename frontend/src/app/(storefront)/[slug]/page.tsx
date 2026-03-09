import { notFound } from 'next/navigation';
import { contentApi } from '@/lib/api/content.api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { generateBreadcrumbJsonLd } from '@/lib/utils/seo';
import type { Metadata } from 'next';

interface CMSPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;

  try {
    const page = await contentApi.getPageBySlug(resolvedParams.slug);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

    return {
      title: page.title,
      description: page.content.slice(0, 160).replace(/<[^>]*>/g, ''),
      openGraph: {
        title: page.title,
        description: page.content.slice(0, 160).replace(/<[^>]*>/g, ''),
        url: `${siteUrl}/${page.slug}`,
        type: 'website',
      },
      alternates: {
        canonical: `${siteUrl}/${page.slug}`,
      },
    };
  } catch {
    return {
      title: 'Trang khong ton tai',
    };
  }
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const pages = await contentApi.getPublishedPages();
    return pages.map((page) => ({
      slug: page.slug,
    }));
  } catch {
    return [];
  }
}

export default async function CMSPage({
  params,
}: CMSPageProps): Promise<React.JSX.Element> {
  const resolvedParams = await params;

  const page = await contentApi.getPageBySlug(resolvedParams.slug).catch(() => null);

  if (!page || !page.isPublished) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const breadcrumbItems = [
    { label: 'Trang chu', href: '/' },
    { label: page.title },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: page.title,
            description: page.content.slice(0, 160).replace(/<[^>]*>/g, ''),
            url: `${siteUrl}/${page.slug}`,
          }),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbJsonLd([
            { name: 'Trang chu', url: siteUrl },
            { name: page.title, url: `${siteUrl}/${page.slug}` },
          ])),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        <article className="prose prose-lg mx-auto max-w-4xl">
          <h1>{page.title}</h1>
          <div
            dangerouslySetInnerHTML={{ __html: page.content }}
            className="[&>*:first-child]:mt-0"
          />
        </article>
      </div>
    </>
  );
}

export const revalidate = 60;
