import { z } from "zod";

export async function requestJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    const parsed = z.object({ error: z.string() }).safeParse(body);
    throw new Error(
      parsed.success
        ? parsed.data.error
        : "Không tải được dữ liệu. Vui lòng thử lại.",
    );
  }
  return schema.parse(body);
}
