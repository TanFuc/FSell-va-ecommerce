'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ImageUploader } from './ImageUploader';
import {
  bannerSchema,
  type BannerFormData,
} from '@/lib/validations/banner.schema';
import type { Banner } from '@/types/api.types';

interface BannerFormProps {
  banner?: Banner;
  onSubmit: (data: BannerFormData) => Promise<void>;
  isLoading?: boolean;
}

export function BannerForm({
  banner,
  onSubmit,
  isLoading = false,
}: BannerFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: banner?.title ?? '',
      subtitle: banner?.subtitle ?? '',
      image: banner?.image ?? '',
      link: banner?.link ?? '',
      sortOrder: banner?.sortOrder ?? 0,
      isActive: banner?.isActive ?? true,
    },
  });

  const image = watch('image');
  const isActive = watch('isActive');

  useEffect(() => {
    if (banner) {
      setValue('title', banner.title);
      setValue('subtitle', banner.subtitle ?? '');
      setValue('image', banner.image);
      setValue('link', banner.link ?? '');
      setValue('sortOrder', banner.sortOrder);
      setValue('isActive', banner.isActive);
    }
  }, [banner, setValue]);

  const handleImageChange = (urls: string[]): void => {
    setValue('image', urls[0] ?? '');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="title">Tiêu đề *</Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Nhập tiêu đề banner"
          disabled={isLoading}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="subtitle">Phụ đề</Label>
        <Input
          id="subtitle"
          {...register('subtitle')}
          placeholder="Nhập phụ đề (tùy chọn)"
          disabled={isLoading}
        />
        {errors.subtitle && (
          <p className="mt-1 text-sm text-destructive">
            {errors.subtitle.message}
          </p>
        )}
      </div>

      <div>
        <Label>Hình ảnh banner *</Label>
        <ImageUploader
          value={image ? [image] : []}
          onChange={handleImageChange}
          maxFiles={1}
          folder="banners"
          className="mt-2"
        />
        {errors.image && (
          <p className="mt-1 text-sm text-destructive">{errors.image.message}</p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Khuyến nghị: 1920x600 pixel
        </p>
      </div>

      <div>
        <Label htmlFor="link">Đường dẫn (URL)</Label>
        <Input
          id="link"
          {...register('link')}
          placeholder="VD: /san-pham hoặc https://..."
          disabled={isLoading}
        />
        {errors.link && (
          <p className="mt-1 text-sm text-destructive">{errors.link.message}</p>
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

      <div className="flex items-center gap-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
          disabled={isLoading}
        />
        <Label htmlFor="isActive">Hiển thị banner</Label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : banner ? 'Cập nhật' : 'Tạo banner'}
        </Button>
      </div>
    </form>
  );
}
