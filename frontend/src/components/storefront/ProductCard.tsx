'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils/format';
import { useCart } from '@/hooks/useCart';
import type { ProductWithCategory } from '@/types/api.types';

interface ProductCardProps {
  product: ProductWithCategory;
}

export function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  const { addToCart } = useCart();

  const hasDiscount = product.discountPrice !== null;
  const isOutOfStock = product.stock === 0 || !product.isAvailable;
  const displayPrice = hasDiscount ? product.discountPrice : product.price;

  const handleAddToCart = (e: React.MouseEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock) {
      addToCart(product, 1);
    }
  };

  return (
    <Card className="group overflow-hidden">
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.imageUrls[0] ?? '/images/placeholder.png'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
          {product.isFeatured && (
            <Badge className="absolute left-2 top-2" variant="default">
              Nổi bật
            </Badge>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Badge variant="destructive">Hết hàng</Badge>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <p className="mb-1 text-xs text-muted-foreground">
            {product.category.name}
          </p>
          <h3 className="mb-2 line-clamp-2 font-medium leading-tight">
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-primary">
                {formatPrice(displayPrice!)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label="Thêm vào giỏ hàng"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
