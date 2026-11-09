import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email không hợp lệ.").max(254).trim().toLowerCase(),
  password: z.string().min(1, "Nhập mật khẩu.").max(128),
});
export const registrationSchema = loginSchema.extend({
  name: z.string().trim().min(1, "Nhập tên hiển thị.").max(100),
  password: z.string().min(12, "Mật khẩu cần ít nhất 12 ký tự.").max(128),
});
export const profileSchema = registrationSchema.pick({ name: true });
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Nhập mật khẩu hiện tại.").max(128),
    newPassword: registrationSchema.shape.password,
    confirmPassword: z.string().min(1, "Nhập lại mật khẩu mới.").max(128),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Mật khẩu xác nhận không trùng khớp.",
    path: ["confirmPassword"],
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    message: "Chọn mật khẩu mới khác mật khẩu hiện tại.",
    path: ["newPassword"],
  });
export const seedAccountsSchema = z
  .array(registrationSchema)
  .min(2)
  .max(20)
  .refine(
    (accounts) =>
      new Set(accounts.map(({ email }) => email)).size === accounts.length,
    "Seed emails must be unique",
  );
