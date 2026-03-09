'use client';

import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories.api';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils/format';

interface ProductFiltersProps {
  selectedCategory?: string;
  minPrice?: number;
  maxPrice?: number;
  onCategoryChange: (categoryId: string | undefined) => void;
  onPriceChange: (min: number, max: number) => void;
  onReset: () => void;
}

const MAX_PRICE = 1000000;

export function ProductFilters({
  selectedCategory,
  minPrice = 0,
  maxPrice = MAX_PRICE,
  onCategoryChange,
  onPriceChange,
  onReset,
}: ProductFiltersProps): React.JSX.Element {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="mb-3 font-semibold">Danh mục</h3>
        <div className="space-y-2">
          {categories?.map((category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={category.id}
                checked={selectedCategory === category.id}
                onCheckedChange={(checked) => {
                  onCategoryChange(checked ? category.id : undefined);
                }}
              />
              <Label
                htmlFor={category.id}
                className="cursor-pointer text-sm font-normal"
              >
                {category.name} ({category._count.products})
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <h3 className="mb-3 font-semibold">Khoảng giá</h3>
        <div className="px-2">
          <Slider
            value={[minPrice, maxPrice]}
            min={0}
            max={MAX_PRICE}
            step={10000}
            onValueChange={([min, max]) => {
              if (min !== undefined && max !== undefined) {
                onPriceChange(min, max);
              }
            }}
            className="mb-4"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{formatPrice(minPrice)}</span>
            <span>{formatPrice(maxPrice)}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Reset */}
      <Button variant="outline" className="w-full" onClick={onReset}>
        Xóa bộ lọc
      </Button>
    </div>
  );
}
