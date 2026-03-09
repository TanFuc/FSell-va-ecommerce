'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImageUploader } from './ImageUploader';
import {
  categorySchema,
  type CategoryFormData,
} from '@/lib/validations/category.schema';
import type { Category } from '@/types/api.types';

interface CategoryFormProps {
  category?: Category;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  isLoading?: boolean;
}

export function CategoryForm({
  category,
  onSubmit,
  isLoading = false,
}: CategoryFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      image: category?.image ?? '',
      sortOrder: category?.sortOrder ?? 0,
    },
  });

  const image = watch('image');

  useEffect(() => {
    if (category) {
      setValue('name', category.name);
      setValue('description', category.description ?? '');
      setValue('image', category.image ?? '');
      setValue('sortOrder', category.sortOrder);
    }
  }, [category, setValue]);

  const handleImageChange = (urls: string[]): void => {
    setValue('image', urls[0] ?? '');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="name">Tên danh mục *</Label>
        <Input
          id="name"
          {...register('name')}
          placeholder="Nhập tên danh mục"
          disabled={isLoading}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="description">Mô tả</Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="Nhập mô tả danh mục"
          rows={3}
          disabled={isLoading}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <Label>Hình ảnh danh mục</Label>
        <ImageUploader
          value={image ? [image] : []}
          onChange={handleImageChange}
          maxFiles={1}
          folder="categories"
          className="mt-2"
        />
        {errors.image && (
          <p className="mt-1 text-sm text-destructive">{errors.image.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="sortOrder">Thứ tự hiển thị</Label>
        <Input
          id="sortOrder"
          type="number"
          {...register('sortOrder', { valueAsNumber: true })}
          placeholder="0"
          disabled={isLoading}
        />
        {errors.sortOrder && (
          <p className="mt-1 text-sm text-destructive">
            {errors.sortOrder.message}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : category ? 'Cập nhật' : 'Tạo danh mục'}
        </Button>
      </div>
    </form>
  );
}
