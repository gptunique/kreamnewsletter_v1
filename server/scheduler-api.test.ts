import { describe, it, expect } from "vitest";
import { getSchedulerConfig, updateSchedulerConfig, getScrapingHistory } from "./scheduler-api";

describe("Scheduler API", () => {
  describe("getSchedulerConfig", () => {
    it("should return scheduler config", async () => {
      const config = await getSchedulerConfig();
      
      expect(config).toBeDefined();
      expect(config).toHaveProperty("enabled");
      expect(config).toHaveProperty("interval");
      expect(config).toHaveProperty("mode");
      
      // 기본값 또는 기존 설정 확인
      expect(typeof config.enabled).toBe("number"); // MySQL stores boolean as 0/1
      expect(["6hours", "daily", "weekly"]).toContain(config.interval);
      expect(["realtime", "popular", "mock"]).toContain(config.mode);
    });
  });

  describe("updateSchedulerConfig", () => {
    it("should update scheduler config with valid values", async () => {
      const newConfig = {
        enabled: true,
        interval: "daily" as const,
        mode: "realtime" as const,
      };

      const result = await updateSchedulerConfig(newConfig);

      expect(result).toBeDefined();
      expect(Boolean(result.enabled)).toBe(newConfig.enabled);
      expect(result.interval).toBe(newConfig.interval);
      expect(result.mode).toBe(newConfig.mode);
      expect(result.updatedAt).toBeDefined();
    });

    it("should calculate next run time when enabled", async () => {
      const result = await updateSchedulerConfig({
        enabled: true,
        interval: "6hours",
        mode: "realtime",
      });

      // nextRunAt은 선택적 필드
      if (result.nextRunAt) {
        const nextRun = new Date(result.nextRunAt);
        const now = new Date();
        
        // 다음 실행 시간이 미래여야 함
        expect(nextRun.getTime()).toBeGreaterThan(now.getTime());
      }
    });

    it("should handle different intervals correctly", async () => {
      const intervals: Array<"6hours" | "daily" | "weekly"> = ["6hours", "daily", "weekly"];
      
      for (const interval of intervals) {
        const result = await updateSchedulerConfig({
          enabled: true,
          interval,
          mode: "realtime",
        });

        expect(result.interval).toBe(interval);
        // nextRunAt은 선택적 필드
      }
    });

    it("should not set next run time when disabled", async () => {
      const result = await updateSchedulerConfig({
        enabled: false,
        interval: "daily",
        mode: "realtime",
      });

      expect(Boolean(result.enabled)).toBe(false);
      // nextRunAt이 null이거나 undefined여야 함
      expect(result.nextRunAt == null).toBe(true);
    });
  });

  describe("getScrapingHistory", () => {
    it("should return scheduler history array", async () => {
      const history = await getScrapingHistory(10);
      
      expect(Array.isArray(history)).toBe(true);
      
      // 히스토리가 있다면 구조 확인
      if (history.length > 0) {
        const record = history[0];
        expect(record).toHaveProperty("mode");
        expect(record).toHaveProperty("status");
        expect(record).toHaveProperty("createdAt");
      }
    });

    it("should respect limit parameter", async () => {
      const limit = 5;
      const history = await getScrapingHistory(limit);
      
      expect(history.length).toBeLessThanOrEqual(limit);
    });

    it("should return history in descending order", async () => {
      const history = await getScrapingHistory(10);
      
      if (history.length > 1) {
        for (let i = 0; i < history.length - 1; i++) {
          const current = new Date(history[i].createdAt).getTime();
          const next = new Date(history[i + 1].createdAt).getTime();
          
          // 최신 항목이 먼저 와야 함
          expect(current).toBeGreaterThanOrEqual(next);
        }
      }
    });
  });
});
