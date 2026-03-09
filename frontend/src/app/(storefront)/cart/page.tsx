'use client';

import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CartItem } from '@/components/cart/CartItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyState } from '@/components/shared/EmptyState';
import { useCart } from '@/hooks/useCart';
import { useAuthStore } from '@/lib/store/auth.store';

export default function CartPage(): React.JSX.Element {
  const { items, totalItems, totalPrice } = useCart();
  const { isAuthenticated } = useAuthStore();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Gio hang trong"
          description="Ban chua co san pham nao trong gio hang"
          action={{
            label: 'Mua sam ngay',
            href: '/san-pham',
          }}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/san-pham">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Gio hang ({totalItems} san pham)</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>San pham trong gio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item, index) => (
                <div key={item.productId}>
                  <CartItem item={item} />
                  {index < items.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <CartSummary
            totalPrice={totalPrice}
            totalItems={totalItems}
            checkoutUrl={isAuthenticated ? '/checkout' : '/login?redirect=/checkout'}
          />
        </div>
      </div>
    </div>
  );
}
