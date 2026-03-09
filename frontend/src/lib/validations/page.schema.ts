import { z } from 'zod';

export const pageSchema = z.object({
  title: z
    .string()
    .min(1, 'Tiêu đề là bắt buộc')
    .max(200, 'Tiêu đề tối đa 200 ký tự'),
  slug: z
    .string()
    .min(1, 'Slug là bắt buộc')
    .max(200, 'Slug tối đa 200 ký tự')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug chỉ chứa chữ thường, số và dấu gạch ngang'
    ),
  content: z
    .string()
    .min(1, 'Nội dung là bắt buộc'),
  isPublished: z.boolean().default(false),
});

export type PageFormData = z.infer<typeof pageSchema>;
