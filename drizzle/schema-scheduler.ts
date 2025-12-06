import { mysqlTable, varchar, boolean, timestamp, int } from "drizzle-orm/mysql-core";

/**
 * Scheduler configuration table
 * Stores auto-scraping schedule settings
 */
export const schedulerConfig = mysqlTable("scheduler_config", {
  id: int("id").primaryKey().autoincrement(),
  enabled: boolean("enabled").default(true).notNull(),
  interval: varchar("interval", { length: 50 }).default("6hours").notNull(), // "6hours", "daily", "weekly"
  lastRun: timestamp("last_run"),
  nextRun: timestamp("next_run"),
  mode: varchar("mode", { length: 20 }).default("realtime").notNull(), // "mock", "realtime", "popular"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

/**
 * Scraping history table
 * Tracks all scraping operations
 */
export const scrapingHistory = mysqlTable("scraping_history", {
  id: int("id").primaryKey().autoincrement(),
  mode: varchar("mode", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).notNull(), // "success", "failed", "partial"
  itemsScraped: int("items_scraped").default(0),
  errorMessage: varchar("error_message", { length: 500 }),
  duration: int("duration"), // in seconds
  triggeredBy: varchar("triggered_by", { length: 50 }).default("manual"), // "manual", "scheduled", "api"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
