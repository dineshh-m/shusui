import { pgTable, varchar, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { uuidv7 } from "uuidv7";

export const integrations = pgTable("integrations", {
  id: uuid("id")
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  userId: uuid("user_id").references(() => user.id),
  appKey: varchar("app_key", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
