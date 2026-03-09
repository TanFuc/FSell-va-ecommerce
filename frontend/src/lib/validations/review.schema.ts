import { z } from 'zod';

export const reviewSchema = z.object({
  rating: z
    .number()
    .min(1, 'Vui lòng chọn đánh giá')
    .max(5, 'Đánh giá tối đa 5 sao'),
  comment: z
    .string()
    .max(1000, 'Nhận xét tối đa 1000 ký tự')
    .optional(),
  imageUrls: z.array(z.string().url()).optional(),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;
