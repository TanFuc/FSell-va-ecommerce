'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories.api';
import { cn } from '@/lib/utils/cn';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

interface NavLinksProps {
  mobile?: boolean;
}

export function NavLinks({ mobile = false }: NavLinksProps): React.JSX.Element {
  const pathname = usePathname();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  const links = [
    { href: '/', label: 'Trang chủ' },
    { href: '/products', label: 'Sản phẩm' },
  ];

  if (mobile) {
    return (
      <>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'text-lg font-medium transition-colors hover:text-primary',
              pathname === link.href
                ? 'text-primary'
                : 'text-muted-foreground'
            )}
          >
            {link.label}
          </Link>
        ))}
        {categories && categories.length > 0 && (
          <div className="space-y-2">
            <span className="text-lg font-medium text-muted-foreground">
              Danh mục
            </span>
            <div className="ml-4 space-y-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className={cn(
                    'block text-base transition-colors hover:text-primary',
                    pathname === `/categories/${category.slug}`
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  )}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'transition-colors hover:text-foreground/80',
            pathname === link.href ? 'text-foreground' : 'text-foreground/60'
          )}
        >
          {link.label}
        </Link>
      ))}
      {categories && categories.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                'h-auto p-0 font-medium hover:bg-transparent',
                pathname.startsWith('/categories')
                  ? 'text-foreground'
                  : 'text-foreground/60'
              )}
            >
              Danh mục
              <ChevronDown className="ml-1 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {categories.map((category) => (
              <DropdownMenuItem key={category.id} asChild>
                <Link href={`/categories/${category.slug}`}>
                  {category.name}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  );
}
