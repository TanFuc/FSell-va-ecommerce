import { z } from 'zod';

export const bannerSchema = z.object({
  title: z
    .string()
    .min(1, 'Tiêu đề là bắt buộc')
    .max(200, 'Tiêu đề tối đa 200 ký tự'),
  imageUrl: z
    .string()
    .min(1, 'Hình ảnh là bắt buộc')
    .url('URL hình ảnh không hợp lệ'),
  linkUrl: z
    .string()
    .max(500, 'Link tối đa 500 ký tự')
    .optional()
    .nullable(),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type BannerFormData = z.infer<typeof bannerSchema>;
