import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const strategies = sqliteTable("strategies", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  title: text("title").notNull(),
  data: text("data").notNull(),
  revision: integer("revision").notNull(),
  updatedAt: text("updated_at").notNull(),
  consentVersion: text("consent_version").notNull(),
  consentAt: text("consent_at").notNull(),
}, table => [
  index("strategies_owner_updated").on(table.ownerId, table.updatedAt),
]);
