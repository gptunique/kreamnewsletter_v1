import { z } from "zod";
import { getDb } from "./db";
import { schedulerConfig, scrapingHistory } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

/**
 * Get current scheduler configuration
 */
export async function getSchedulerConfig() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const configs = await db.select().from(schedulerConfig).limit(1);
  
  if (configs.length === 0) {
    // Create default config if not exists
    const [newConfig] = await db.insert(schedulerConfig).values({
      enabled: 1,
      interval: "6hours",
      mode: "realtime",
    });
    
    return await db.select().from(schedulerConfig).where(eq(schedulerConfig.id, newConfig.insertId)).limit(1).then((r: any) => r[0]);
  }
  
  return configs[0];
}

/**
 * Update scheduler configuration
 */
export async function updateSchedulerConfig(data: {
  enabled?: boolean;
  interval?: string;
  mode?: string;
  lastRun?: Date;
  nextRun?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const config = await getSchedulerConfig();
  
  await db.update(schedulerConfig)
    .set({
      enabled: data.enabled !== undefined ? (data.enabled ? 1 : 0) : undefined,
      interval: data.interval,
      mode: data.mode,
      lastRun: data.lastRun,
      nextRun: data.nextRun,
    })
    .where(eq(schedulerConfig.id, config.id));
  
  return await getSchedulerConfig();
}

/**
 * Add scraping history entry
 */
export async function addScrapingHistory(data: {
  mode: string;
  status: string;
  itemsScraped?: number;
  errorMessage?: string;
  duration?: number;
  triggeredBy?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(scrapingHistory).values({
    mode: data.mode,
    status: data.status,
    itemsScraped: data.itemsScraped || 0,
    errorMessage: data.errorMessage,
    duration: data.duration,
    triggeredBy: data.triggeredBy || "manual",
  });
}

/**
 * Get scraping history
 */
export async function getScrapingHistory(limit: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(scrapingHistory)
    .orderBy(desc(scrapingHistory.createdAt))
    .limit(limit);
}

/**
 * Calculate next run time based on interval
 */
export function calculateNextRun(interval: string, lastRun?: Date): Date {
  const now = lastRun || new Date();
  
  switch (interval) {
    case "6hours":
      return new Date(now.getTime() + 6 * 60 * 60 * 1000);
    case "daily":
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case "weekly":
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    default:
      return new Date(now.getTime() + 6 * 60 * 60 * 1000);
  }
}
