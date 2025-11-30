import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  rankings: router({
    latest: publicProcedure.query(async () => {
      const { getLatestRankings } = await import("./db");
      return await getLatestRankings();
    }),
    byDate: publicProcedure
      .input(z.object({ date: z.string() }))
      .query(async ({ input }) => {
        const { getRankingsByDate } = await import("./db");
        const date = new Date(input.date);
        return await getRankingsByDate(date);
      }),
  }),

  products: router({
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const { getProductById } = await import("./db");
        return await getProductById(input.id);
      }),
    updateThumbnail: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          thumbnailUrl: z.string().url(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // admin 권한 체크
        if (ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can update product thumbnails",
          });
        }

        const { updateProductThumbnail } = await import("./db");
        return await updateProductThumbnail(input.productId, input.thumbnailUrl);
      }),
    priceHistory: publicProcedure
      .input(
        z.object({
          productId: z.number(),
          days: z.number().optional().default(30),
        })
      )
      .query(async ({ input }) => {
        const { getPriceHistory } = await import("./db");
        return await getPriceHistory(input.productId, input.days);
      }),
  }),

  scraper: router({
    trigger: publicProcedure
      .input(z.object({ mode: z.enum(["mock", "realtime", "popular"]) }))
      .mutation(async ({ input }) => {
        const { scrapeMockData, scrapeRealtimeData, scrapePopularPage, saveScrapedData } = await import("./scraper");
        
        let data;
        if (input.mode === "mock") {
          data = await scrapeMockData();
        } else if (input.mode === "realtime") {
          data = await scrapeRealtimeData();
        } else {
          data = await scrapePopularPage();
        }

        const result = await saveScrapedData(data);
        return result;
      }),
  }),
});

export type AppRouter = typeof appRouter;
