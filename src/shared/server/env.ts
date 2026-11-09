import "server-only";
import { serverEnvSchema } from "@/shared/config/env-schema";
export function getServerEnv() {
  return serverEnvSchema.parse(process.env);
}
