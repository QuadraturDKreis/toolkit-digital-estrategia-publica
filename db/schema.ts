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

export const writeWindows = sqliteTable("write_windows", {
  ownerId: text("owner_id").primaryKey(),
  minute: integer("minute").notNull(),
  writes: integer("writes").notNull(),
}, table => [index("write_windows_minute").on(table.minute)]);

export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  owner: text("owner").notNull(),
  kind: text("kind").notNull(),
  content: text("content").notNull(),
  revision: integer("revision").notNull(),
}, table => [index("workspace_owner").on(table.owner, table.kind)]);
