import { z } from 'zod';

export const checkoutSchema = z.object({
  recipientName: z
    .string()
    .min(1, 'Tên người nhận là bắt buộc')
    .min(2, 'Tên người nhận phải có ít nhất 2 ký tự'),
  shippingPhone: z
    .string()
    .min(1, 'Số điện thoại là bắt buộc')
    .regex(/^(0[3|5|7|8|9])+([0-9]{8})$/, 'Số điện thoại không hợp lệ'),
  shippingAddress: z
    .string()
    .min(1, 'Địa chỉ giao hàng là bắt buộc')
    .min(10, 'Địa chỉ giao hàng phải có ít nhất 10 ký tự'),
  note: z.string().optional(),
  couponCode: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
