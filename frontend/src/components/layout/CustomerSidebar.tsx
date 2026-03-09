'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Package, Star, Lock } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const customerLinks = [
  {
    href: '/profile',
    label: 'Hồ sơ',
    icon: User,
  },
  {
    href: '/orders',
    label: 'Đơn hàng',
    icon: Package,
  },
  {
    href: '/reviews',
    label: 'Đánh giá của tôi',
    icon: Star,
  },
];

export function CustomerSidebar(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <nav className="space-y-1">
        {customerLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
