'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/useCart';
import { useAuthStore } from '@/lib/store/auth.store';
import { formatPrice } from '@/lib/utils/format';
import { CartItem } from './CartItem';
import { EmptyState } from '@/components/shared/EmptyState';

export function CartDrawer(): React.JSX.Element {
  const { items, totalItems, totalPrice, isOpen, closeCart } = useCart();
  const { isAuthenticated } = useAuthStore();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Giỏ hàng ({totalItems})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState
              title="Giỏ hàng trống"
              description="Hãy thêm sản phẩm vào giỏ hàng"
              action={{
                label: 'Mua sắm ngay',
                href: '/products',
                onClick: closeCart,
              }}
            />
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4">
                {items.map((item) => (
                  <CartItem key={item.productId} item={item} />
                ))}
              </div>
            </ScrollArea>

            <div className="space-y-4 pt-4">
              <Separator />
              <div className="flex items-center justify-between text-lg font-semibold">
                <span>Tổng cộng</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="space-y-2">
                <Button asChild className="w-full" onClick={closeCart}>
                  <Link href={isAuthenticated ? '/checkout' : '/login?redirect=/checkout'}>
                    Thanh toán
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild onClick={closeCart}>
                  <Link href="/cart">Xem giỏ hàng</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
