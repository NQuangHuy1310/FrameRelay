import "dotenv/config";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { createAuth } from "../src/features/auth/server/create-auth";
import { user } from "../src/features/auth/server/schema";
import { seedAccountsSchema } from "../src/features/auth/schemas";
import { serverEnvSchema } from "../src/shared/config/env-schema";

async function seed() {
  const env = serverEnvSchema.parse(process.env);
  const accounts = seedAccountsSchema.parse(
    JSON.parse(process.env.SEED_ACCOUNTS_JSON ?? "[]"),
  );
  const pool = new Pool({ connectionString: env.DATABASE_URL });
  const database = drizzle(pool);
  const auth = createAuth(database, env);
  try {
    for (const account of accounts) {
      const [existing] = await database
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, account.email));
      if (!existing) await auth.api.signUpEmail({ body: account });
    }
    console.log("Seed accounts ready");
  } finally {
    await pool.end();
  }
}

seed().catch(() => {
  console.error(
    "Account seed failed; check configuration, input and migrations",
  );
  process.exitCode = 1;
});
