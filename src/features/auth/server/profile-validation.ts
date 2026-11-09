import "server-only";
import { APIError } from "better-auth/api";
import { profileSchema } from "../schemas";

export async function validateProfileUpdate(user: { name?: string }) {
  if (user.name === undefined) return;
  const result = profileSchema.safeParse({ name: user.name });
  if (!result.success) {
    throw new APIError("BAD_REQUEST", {
      code: "INVALID_PROFILE_NAME",
      message: "Tên hiển thị cần từ 1 đến 100 ký tự.",
    });
  }
  return { data: result.data };
}
