import { z } from 'zod';

export const couponSchema = z.object({
  code: z
    .string()
    .min(1, 'Mã giảm giá là bắt buộc')
    .max(50, 'Mã giảm giá tối đa 50 ký tự')
    .toUpperCase(),
  description: z
    .string()
    .max(500, 'Mô tả tối đa 500 ký tự')
    .optional()
    .nullable(),
  discountType: z.enum(['percentage', 'fixed'], {
    required_error: 'Loại giảm giá là bắt buộc',
  }),
  discountValue: z
    .number()
    .min(0, 'Giá trị giảm giá phải lớn hơn hoặc bằng 0'),
  minOrderAmount: z
    .number()
    .min(0, 'Giá trị đơn hàng tối thiểu phải lớn hơn hoặc bằng 0')
    .optional(),
  maxUsage: z
    .number()
    .int('Số lần sử dụng tối đa phải là số nguyên')
    .min(0, 'Số lần sử dụng tối đa phải lớn hơn hoặc bằng 0')
    .optional()
    .nullable(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().optional().nullable(),
});

export type CouponFormData = z.infer<typeof couponSchema>;
