'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { pageSchema, type PageFormData } from '@/lib/validations/page.schema';
import type { Page } from '@/types/api.types';

interface PageFormProps {
  page?: Page;
  onSubmit: (data: PageFormData) => Promise<void>;
  isLoading?: boolean;
}

export function PageForm({
  page,
  onSubmit,
  isLoading = false,
}: PageFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PageFormData>({
    resolver: zodResolver(pageSchema),
    defaultValues: {
      title: page?.title ?? '',
      slug: page?.slug ?? '',
      content: page?.content ?? '',
      metaTitle: page?.metaTitle ?? '',
      metaDescription: page?.metaDescription ?? '',
      isPublished: page?.isPublished ?? true,
    },
  });

  const isPublished = watch('isPublished');

  useEffect(() => {
    if (page) {
      setValue('title', page.title);
      setValue('slug', page.slug);
      setValue('content', page.content);
      setValue('metaTitle', page.metaTitle ?? '');
      setValue('metaDescription', page.metaDescription ?? '');
      setValue('isPublished', page.isPublished);
    }
  }, [page, setValue]);

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const title = e.target.value;
    if (!page) {
      // Only auto-generate slug for new pages
      const slug = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setValue('slug', slug);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="title">Tiêu đề trang *</Label>
        <Input
          id="title"
          {...register('title', {
            onChange: handleTitleChange,
          })}
          placeholder="Nhập tiêu đề trang"
          disabled={isLoading}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="slug">Đường dẫn (slug) *</Label>
        <div className="flex items-center">
          <span className="rounded-l-md border border-r-0 bg-muted px-3 py-2 text-sm text-muted-foreground">
            /trang/
          </span>
          <Input
            id="slug"
            {...register('slug')}
            placeholder="duong-dan-trang"
            className="rounded-l-none"
            disabled={isLoading || !!page}
          />
        </div>
        {errors.slug && (
          <p className="mt-1 text-sm text-destructive">{errors.slug.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="content">Nội dung *</Label>
        <Textarea
          id="content"
          {...register('content')}
          placeholder="Nhập nội dung trang (hỗ trợ HTML)"
          rows={12}
          disabled={isLoading}
        />
        {errors.content && (
          <p className="mt-1 text-sm text-destructive">
            {errors.content.message}
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Hỗ trợ HTML cơ bản: p, h1-h6, ul, ol, li, strong, em, a, img
        </p>
      </div>

      <div className="border-t pt-4">
        <h3 className="mb-4 text-sm font-medium">SEO (Tùy chọn)</h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="metaTitle">Meta Title</Label>
            <Input
              id="metaTitle"
              {...register('metaTitle')}
              placeholder="Tiêu đề SEO (mặc định dùng tiêu đề trang)"
              disabled={isLoading}
            />
            {errors.metaTitle && (
              <p className="mt-1 text-sm text-destructive">
                {errors.metaTitle.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="metaDescription">Meta Description</Label>
            <Textarea
              id="metaDescription"
              {...register('metaDescription')}
              placeholder="Mô tả SEO (150-160 ký tự)"
              rows={2}
              disabled={isLoading}
            />
            {errors.metaDescription && (
              <p className="mt-1 text-sm text-destructive">
                {errors.metaDescription.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="isPublished"
          checked={isPublished}
          onCheckedChange={(checked) => setValue('isPublished', checked)}
          disabled={isLoading}
        />
        <Label htmlFor="isPublished">Xuất bản trang</Label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : page ? 'Cập nhật' : 'Tạo trang'}
        </Button>
      </div>
    </form>
  );
}
