'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/utils/format';
import type { CartItem as CartItemType } from '@/types/api.types';

interface CartItemProps {
  item: CartItemType;
  showControls?: boolean;
}

export function CartItem({
  item,
  showControls = true,
}: CartItemProps): React.JSX.Element {
  const { updateQuantity, removeFromCart } = useCart();

  const price = item.discountPrice ?? item.price;
  const subtotal = parseFloat(price) * item.quantity;

  return (
    <div className="flex gap-4">
      <Link href={`/products/${item.slug}`} className="shrink-0">
        <div className="relative h-20 w-20 overflow-hidden rounded-md">
          <Image
            src={item.imageUrl || '/images/placeholder.png'}
            alt={item.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col">
        <Link href={`/products/${item.slug}`}>
          <h4 className="line-clamp-1 font-medium hover:text-primary">
            {item.name}
          </h4>
        </Link>
        <p className="text-sm text-muted-foreground">
          {formatPrice(price)} x {item.quantity}
        </p>
        <p className="font-semibold text-primary">{formatPrice(subtotal)}</p>

        {showControls && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex items-center rounded-md border">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                disabled={item.quantity <= 1}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm">{item.quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => removeFromCart(item.productId)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
