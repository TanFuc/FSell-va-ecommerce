import { z } from 'zod';

export const profileSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Họ tên là bắt buộc')
    .min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^(0[3|5|7|8|9])+([0-9]{8})$/.test(val),
      'Số điện thoại không hợp lệ'
    ),
  address: z.string().optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Mật khẩu hiện tại là bắt buộc'),
    newPassword: z
      .string()
      .min(1, 'Mật khẩu mới là bắt buộc')
      .min(6, 'Mật khẩu mới phải có ít nhất 6 ký tự'),
    confirmNewPassword: z
      .string()
      .min(1, 'Xác nhận mật khẩu mới là bắt buộc'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmNewPassword'],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
