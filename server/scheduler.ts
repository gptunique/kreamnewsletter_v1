import cron from "node-cron";
import { scrapeMockData, scrapeRealtimeData, scrapePopularPage, saveScrapedData } from "./scraper";

/**
 * 스케줄러 초기화
 * 매일 오전 9시에 자동으로 스크래핑 실행
 */
export function initScheduler() {
  // 매일 오전 9시에 실행 (한국 시간 기준)
  cron.schedule("0 9 * * *", async () => {
    console.log("[Scheduler] Starting daily scraping at", new Date().toISOString());
    
    try {
      // Mock 모드로 스크래핑 (실제 환경에서는 realtime 또는 popular 사용)
      const data = await scrapeMockData();
      const result = await saveScrapedData(data);
      
      console.log("[Scheduler] Scraping completed:", result);
    } catch (error) {
      console.error("[Scheduler] Scraping failed:", error);
    }
  }, {
    timezone: "Asia/Seoul"
  });

  console.log("[Scheduler] Daily scraping scheduled at 9:00 AM (Asia/Seoul)");
}

/**
 * 수동 스크래핑 트리거
 */
export async function triggerManualScrape(mode: "mock" | "realtime" | "popular") {
  console.log(`[Manual Scrape] Starting ${mode} mode at`, new Date().toISOString());
  
  try {
    let data;
    if (mode === "mock") {
      data = await scrapeMockData();
    } else if (mode === "realtime") {
      data = await scrapeRealtimeData();
    } else {
      data = await scrapePopularPage();
    }

    const result = await saveScrapedData(data);
    console.log("[Manual Scrape] Completed:", result);
    return result;
  } catch (error) {
    console.error("[Manual Scrape] Failed:", error);
    throw error;
  }
}
