import { z } from 'zod';

export const productSchema = z.object({
  name: z
    .string()
    .min(1, 'Tên sản phẩm là bắt buộc')
    .max(200, 'Tên sản phẩm tối đa 200 ký tự'),
  slug: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      'Slug chỉ chứa chữ thường, số và dấu gạch ngang'
    ),
  description: z
    .string()
    .min(1, 'Mô tả là bắt buộc'),
  price: z
    .number()
    .min(0, 'Giá phải lớn hơn hoặc bằng 0'),
  discountPrice: z
    .number()
    .min(0, 'Giá khuyến mãi phải lớn hơn hoặc bằng 0')
    .optional()
    .nullable(),
  stock: z
    .number()
    .int('Số lượng phải là số nguyên')
    .min(0, 'Số lượng phải lớn hơn hoặc bằng 0'),
  imageUrls: z
    .array(z.string().url())
    .min(1, 'Cần ít nhất 1 hình ảnh'),
  ingredients: z.string().optional().nullable(),
  weight: z.string().optional().nullable(),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  categoryId: z.string().min(1, 'Danh mục là bắt buộc'),
});

export type ProductFormData = z.infer<typeof productSchema>;
