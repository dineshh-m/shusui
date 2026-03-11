import { pgTable, text, timestamp, uuid, index } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";
import { user } from "./auth";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),

    // Link to your users table — swap text for uuid if needed
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id),

    title: text("title"), // optional: auto-generated or user-set
    model: text("model"), // e.g. "gpt-4o", "claude-sonnet-4-6"

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),

    // Soft delete
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("conversations_user_id_idx").on(t.userId),
    index("conversations_updated_at_idx").on(t.updatedAt),
  ],
);

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;