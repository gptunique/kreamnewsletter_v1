import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LayoutGrid, List, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

type ViewMode = "card" | "table";

interface RankingItem {
  rankingId: number;
  rank: number;
  price: number | null;
  tradeVolume: string | null;
  wishCount: number | null;
  recordedAt: Date;
  productId: number;
  kreamId: string | null;
  brand: string | null;
  name: string | null;
  nameKo: string | null;
  thumbnailUrl: string | null;
  detailUrl: string | null;
}

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const { data: rankings, isLoading, refetch } = trpc.rankings.latest.useQuery();
  const scrapeMutation = trpc.scraper.trigger.useMutation({
    onSuccess: () => {
      toast.success("스크래핑이 완료되었습니다!");
      refetch();
    },
    onError: (error) => {
      toast.error(`스크래핑 실패: ${error.message}`);
    },
  });

  // localStorage에서 뷰 모드 불러오기
  useEffect(() => {
    const savedMode = localStorage.getItem("kream-view-mode") as ViewMode | null;
    if (savedMode) {
      setViewMode(savedMode);
    }
  }, []);

  // 뷰 모드 변경 시 localStorage에 저장
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem("kream-view-mode", mode);
  };

  const handleScrape = (mode: "mock" | "realtime" | "popular") => {
    scrapeMutation.mutate({ mode });
  };

  const getRankBadgeClass = (rank: number) => {
    if (rank === 1) return "gradient-rank-1 text-black font-bold";
    if (rank === 2) return "gradient-rank-2 text-black font-bold";
    if (rank === 3) return "gradient-rank-3 text-black font-bold";
    return "bg-muted text-muted-foreground";
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "가격 정보 없음";
    return `${price.toLocaleString()}원`;
  };

  const formatWishCount = (count: number | null) => {
    if (!count) return "0";
    if (count >= 10000) {
      return `${(count / 10000).toFixed(1)}만`;
    }
    return count.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                KREAM 스니커즈 랭킹
              </h1>
              <p className="text-muted-foreground">
                실시간 인기 스니커즈 TOP 30
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleViewModeChange("card")}
                className={viewMode === "card" ? "bg-accent" : ""}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleViewModeChange("table")}
                className={viewMode === "table" ? "bg-accent" : ""}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Scrape Controls */}
          <div className="flex gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape("mock")}
              disabled={scrapeMutation.isPending}
            >
              {scrapeMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Mock 데이터
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape("realtime")}
              disabled={scrapeMutation.isPending}
            >
              실시간 가격 조회
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleScrape("popular")}
              disabled={scrapeMutation.isPending}
            >
              인기 페이지 스크래핑
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container py-8">
        {!rankings || rankings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              아직 데이터가 없습니다. 스크래핑을 시작해주세요.
            </p>
            <Button onClick={() => handleScrape("mock")}>
              Mock 데이터로 시작하기
            </Button>
          </div>
        ) : viewMode === "card" ? (
          <CardView rankings={rankings} getRankBadgeClass={getRankBadgeClass} formatPrice={formatPrice} formatWishCount={formatWishCount} />
        ) : (
          <TableView rankings={rankings} getRankBadgeClass={getRankBadgeClass} formatPrice={formatPrice} formatWishCount={formatWishCount} />
        )}
      </main>
    </div>
  );
}

interface ViewProps {
  rankings: RankingItem[];
  getRankBadgeClass: (rank: number) => string;
  formatPrice: (price: number | null) => string;
  formatWishCount: (count: number | null) => string;
}

function CardView({ rankings, getRankBadgeClass, formatPrice, formatWishCount }: ViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {rankings.map((item) => (
        <Card
          key={item.rankingId}
          className={`group hover:shadow-lg transition-all cursor-pointer overflow-hidden ${
            item.rank === 1 ? "md:col-span-2 lg:col-span-2" : ""
          }`}
          onClick={() => {
            if (item.detailUrl) {
              window.open(item.detailUrl, "_blank");
            }
          }}
        >
          <CardContent className="p-0">
            <div className={`relative ${item.rank === 1 ? "h-80" : "h-64"}`}>
              <img
                src={item.thumbnailUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"}
                alt={item.nameKo || "제품 이미지"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-4 left-4">
                <span className={`inline-block px-3 py-1 rounded-full text-sm ${getRankBadgeClass(item.rank)}`}>
                  #{item.rank}
                </span>
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm text-muted-foreground mb-1">{item.brand}</p>
              <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                {item.nameKo || item.name}
              </h3>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-foreground">
                  {formatPrice(item.price)}
                </span>
                <div className="text-sm text-muted-foreground">
                  관심 {formatWishCount(item.wishCount)}
                </div>
              </div>
              {item.tradeVolume && (
                <div className="text-xs text-muted-foreground mt-1">
                  거래 {item.tradeVolume}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TableView({ rankings, getRankBadgeClass, formatPrice, formatWishCount }: ViewProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left p-4 text-foreground font-semibold">순위</th>
            <th className="text-left p-4 text-foreground font-semibold">제품</th>
            <th className="text-left p-4 text-foreground font-semibold">브랜드</th>
            <th className="text-right p-4 text-foreground font-semibold">가격</th>
            <th className="text-right p-4 text-foreground font-semibold">관심수</th>
            <th className="text-right p-4 text-foreground font-semibold">거래량</th>
          </tr>
        </thead>
        <tbody>
          {rankings.map((item) => (
            <tr
              key={item.rankingId}
              className="border-b border-border hover:bg-accent/50 cursor-pointer transition-colors"
              onClick={() => {
                if (item.detailUrl) {
                  window.open(item.detailUrl, "_blank");
                }
              }}
            >
              <td className="p-4">
                <span className={`inline-block px-3 py-1 rounded-full text-sm ${getRankBadgeClass(item.rank)}`}>
                  #{item.rank}
                </span>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.thumbnailUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"}
                    alt={item.nameKo || "제품 이미지"}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div>
                    <p className="font-medium text-foreground">{item.nameKo || item.name}</p>
                  </div>
                </div>
              </td>
              <td className="p-4 text-muted-foreground">{item.brand}</td>
              <td className="p-4 text-right font-semibold text-foreground">
                {formatPrice(item.price)}
              </td>
              <td className="p-4 text-right text-muted-foreground">
                {formatWishCount(item.wishCount)}
              </td>
              <td className="p-4 text-right text-muted-foreground">
                {item.tradeVolume || "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
