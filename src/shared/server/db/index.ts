import "server-only";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getServerEnv } from "@/shared/server/env";
import * as schema from "./schema";
let database: ReturnType<typeof createDatabase> | undefined;
function createDatabase() {
  const pool = new Pool({
    connectionString: getServerEnv().DATABASE_URL,
    max: 10,
    connectionTimeoutMillis: 5000,
  });
  return drizzle(pool, { schema });
}
export function getDatabase() {
  return (database ??= createDatabase());
}
