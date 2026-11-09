import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
// Infrastructure only. Domain and authentication schemas require dedicated tasks.
export const infrastructureChecks = pgTable("infrastructure_checks", {
  key: text("key").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
