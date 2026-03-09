'use client';

import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ImageUploader } from './ImageUploader';
import {
  productSchema,
  type ProductFormData,
} from '@/lib/validations/product.schema';
import type { Product, Category } from '@/types/api.types';

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  onSubmit: (data: ProductFormData) => Promise<void>;
  isLoading?: boolean;
}

export function ProductForm({
  product,
  categories,
  onSubmit,
  isLoading = false,
}: ProductFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      description: product?.description ?? '',
      price: product?.price ?? 0,
      compareAtPrice: product?.compareAtPrice ?? undefined,
      categoryId: product?.categoryId ?? '',
      images: product?.images ?? [],
      isActive: product?.isActive ?? true,
      isFeatured: product?.isFeatured ?? false,
      stock: product?.stock ?? 0,
      variants: product?.variants ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  });

  const images = watch('images');
  const isActive = watch('isActive');
  const isFeatured = watch('isFeatured');

  useEffect(() => {
    if (product) {
      setValue('name', product.name);
      setValue('description', product.description);
      setValue('price', product.price);
      setValue('compareAtPrice', product.compareAtPrice ?? undefined);
      setValue('categoryId', product.categoryId);
      setValue('images', product.images);
      setValue('isActive', product.isActive);
      setValue('isFeatured', product.isFeatured);
      setValue('stock', product.stock);
      setValue('variants', product.variants ?? []);
    }
  }, [product, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Tên sản phẩm *</Label>
          <Input
            id="name"
            {...register('name')}
            placeholder="Nhập tên sản phẩm"
            disabled={isLoading}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="description">Mô tả *</Label>
          <Textarea
            id="description"
            {...register('description')}
            placeholder="Nhập mô tả sản phẩm"
            rows={4}
            disabled={isLoading}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="categoryId">Danh mục *</Label>
          <Select
            value={watch('categoryId')}
            onValueChange={(value) => setValue('categoryId', value)}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn danh mục" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categoryId && (
            <p className="mt-1 text-sm text-destructive">
              {errors.categoryId.message}
            </p>
          )}
        </div>
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Giá bán (VNĐ) *</Label>
          <Input
            id="price"
            type="number"
            {...register('price', { valueAsNumber: true })}
            placeholder="0"
            disabled={isLoading}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-destructive">{errors.price.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="compareAtPrice">Giá gốc (VNĐ)</Label>
          <Input
            id="compareAtPrice"
            type="number"
            {...register('compareAtPrice', { valueAsNumber: true })}
            placeholder="0"
            disabled={isLoading}
          />
          {errors.compareAtPrice && (
            <p className="mt-1 text-sm text-destructive">
              {errors.compareAtPrice.message}
            </p>
          )}
        </div>
      </div>

      {/* Stock */}
      <div>
        <Label htmlFor="stock">Số lượng tồn kho *</Label>
        <Input
          id="stock"
          type="number"
          {...register('stock', { valueAsNumber: true })}
          placeholder="0"
          disabled={isLoading}
        />
        {errors.stock && (
          <p className="mt-1 text-sm text-destructive">{errors.stock.message}</p>
        )}
      </div>

      {/* Images */}
      <div>
        <Label>Hình ảnh sản phẩm</Label>
        <ImageUploader
          value={images}
          onChange={(urls) => setValue('images', urls)}
          maxFiles={10}
          folder="products"
          className="mt-2"
        />
        {errors.images && (
          <p className="mt-1 text-sm text-destructive">{errors.images.message}</p>
        )}
      </div>

      {/* Variants */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Biến thể sản phẩm</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ name: '', price: 0 })}
            disabled={isLoading}
          >
            <Plus className="mr-1 h-4 w-4" />
            Thêm biến thể
          </Button>
        </div>
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <Input
                {...register(`variants.${index}.name`)}
                placeholder="Tên biến thể (vd: Size L)"
                disabled={isLoading}
              />
              <Input
                type="number"
                {...register(`variants.${index}.price`, { valueAsNumber: true })}
                placeholder="Giá thêm"
                className="w-32"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                disabled={isLoading}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Switch
            id="isActive"
            checked={isActive}
            onCheckedChange={(checked) => setValue('isActive', checked)}
            disabled={isLoading}
          />
          <Label htmlFor="isActive">Đang bán</Label>
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="isFeatured"
            checked={isFeatured}
            onCheckedChange={(checked) => setValue('isFeatured', checked)}
            disabled={isLoading}
          />
          <Label htmlFor="isFeatured">Sản phẩm nổi bật</Label>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : product ? 'Cập nhật' : 'Tạo sản phẩm'}
        </Button>
      </div>
    </form>
  );
}
