import "server-only";
import { getDatabase } from "@/shared/server/db";
import { getServerEnv } from "@/shared/server/env";
import { createAuth } from "./create-auth";

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth(getDatabase(), getServerEnv()));
}
