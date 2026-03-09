'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { contentApi } from '@/lib/api/content.api';

export function FooterLinks(): React.JSX.Element {
  const { data: pages } = useQuery({
    queryKey: ['pages', 'published'],
    queryFn: () => contentApi.getPublishedPages(),
    staleTime: 10 * 60 * 1000,
  });

  const staticLinks = [
    { href: '/', label: 'Trang chủ' },
    { href: '/products', label: 'Sản phẩm' },
  ];

  return (
    <ul className="space-y-3 text-sm">
      {staticLinks.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            {link.label}
          </Link>
        </li>
      ))}
      {pages?.map((page) => (
        <li key={page.id}>
          <Link
            href={`/${page.slug}`}
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            {page.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
