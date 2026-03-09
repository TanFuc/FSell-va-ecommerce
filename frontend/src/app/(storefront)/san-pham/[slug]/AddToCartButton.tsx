'use client';

import { useState } from 'react';
import { ShoppingCart, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/useToast';
import type { Product } from '@/types/api.types';

interface AddToCartButtonProps {
  product: Product;
}

export function AddToCartButton({
  product,
}: AddToCartButtonProps): React.JSX.Element {
  const [quantity, setQuantity] = useState(1);
  const { addItem, isLoading } = useCart();
  const { toast } = useToast();

  const handleAddToCart = async (): Promise<void> => {
    try {
      await addItem(product.id, quantity);
      toast({
        title: 'Đã thêm vào giỏ hàng',
        description: `${quantity} x ${product.name}`,
      });
    } catch (error) {
      toast({
        title: 'Lỗi',
        description: 'Không thể thêm sản phẩm vào giỏ hàng',
        variant: 'destructive',
      });
    }
  };

  const incrementQuantity = (): void => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decrementQuantity = (): void => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  if (product.stock <= 0) {
    return (
      <Button disabled className="w-full">
        Hết hàng
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      {/* Quantity Selector */}
      <div className="flex items-center rounded-md border">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={decrementQuantity}
          disabled={quantity <= 1 || isLoading}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-12 text-center font-medium">{quantity}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={incrementQuantity}
          disabled={quantity >= product.stock || isLoading}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={isLoading}
        className="flex-1"
      >
        <ShoppingCart className="mr-2 h-4 w-4" />
        {isLoading ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
      </Button>
    </div>
  );
}
