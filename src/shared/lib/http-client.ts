import { z } from "zod";

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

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
    const parsed = z
      .object({
        error: z.string(),
        code: z.string().optional(),
        details: z.unknown().optional(),
      })
      .safeParse(body);
    throw new HttpError(
      parsed.success
        ? parsed.data.error
        : "Không tải được dữ liệu. Vui lòng thử lại.",
      response.status,
      parsed.success ? parsed.data.code : undefined,
      parsed.success ? parsed.data.details : undefined,
    );
  }
  return schema.parse(body);
}
