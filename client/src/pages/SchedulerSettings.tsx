import { useState } from "react";
import { trpc } from "../lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Label } from "../components/ui/label";
import { Loader2, Clock, Calendar, CheckCircle2, XCircle, AlertCircle } from "lucide-react";


export default function SchedulerSettings() {

  const utils = trpc.useUtils();

  // 스케줄러 설정 조회
  const { data: config, isLoading } = trpc.admin.schedulerConfig.useQuery();

  // 스케줄러 설정 업데이트
  const updateMutation = trpc.admin.updateSchedulerConfig.useMutation({
    onSuccess: () => {
      utils.admin.schedulerConfig.invalidate();
      alert("스케줄러 설정이 업데이트되었습니다.");
    },
    onError: (error) => {
      alert(`설정 저장 실패: ${error.message}`);
    },
  });

  // 스크래핑 히스토리 조회
  const { data: history } = trpc.admin.schedulerHistory.useQuery({ limit: 10 });

  const handleToggle = (enabled: boolean) => {
    updateMutation.mutate({ enabled });
  };

  const handleIntervalChange = (interval: "6hours" | "daily" | "weekly") => {
    updateMutation.mutate({ interval });
  };

  const handleModeChange = (mode: "mock" | "realtime" | "popular") => {
    updateMutation.mutate({ mode });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "없음";
    return new Date(date).toLocaleString("ko-KR");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "partial":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">스케줄러 설정</h1>
        <p className="text-muted-foreground mt-2">
          자동 스크래핑 스케줄을 관리하고 히스토리를 확인하세요.
        </p>
      </div>

      {/* 스케줄러 활성화/비활성화 */}
      <Card>
        <CardHeader>
          <CardTitle>자동 스크래핑</CardTitle>
          <CardDescription>
            스케줄에 따라 자동으로 KREAM 데이터를 수집합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="enabled">자동 스크래핑 활성화</Label>
              <p className="text-sm text-muted-foreground">
                활성화하면 설정된 주기마다 자동으로 스크래핑이 실행됩니다.
              </p>
            </div>
            <Switch
              id="enabled"
              checked={config?.enabled === 1}
              onCheckedChange={handleToggle}
              disabled={updateMutation.isPending}
            />
          </div>

          {/* 스크래핑 주기 설정 */}
          <div className="space-y-2">
            <Label htmlFor="interval">스크래핑 주기</Label>
            <Select
              value={config?.interval || "6hours"}
              onValueChange={handleIntervalChange}
              disabled={updateMutation.isPending || config?.enabled === 0}
            >
              <SelectTrigger id="interval">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6hours">매 6시간</SelectItem>
                <SelectItem value="daily">매일</SelectItem>
                <SelectItem value="weekly">매주</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 스크래핑 모드 설정 */}
          <div className="space-y-2">
            <Label htmlFor="mode">스크래핑 모드</Label>
            <Select
              value={config?.mode || "realtime"}
              onValueChange={handleModeChange}
              disabled={updateMutation.isPending || config?.enabled === 0}
            >
              <SelectTrigger id="mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="realtime">실시간 가격 조회</SelectItem>
                <SelectItem value="popular">인기 페이지 스크래핑</SelectItem>
                <SelectItem value="mock">Mock 데이터 (테스트)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 스케줄 정보 */}
      <Card>
        <CardHeader>
          <CardTitle>스케줄 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">마지막 실행</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(config?.lastRun || null)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">다음 실행 예정</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(config?.nextRun || null)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 스크래핑 히스토리 */}
      <Card>
        <CardHeader>
          <CardTitle>최근 스크래핑 히스토리</CardTitle>
          <CardDescription>
            최근 10개의 스크래핑 작업 결과를 표시합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!history || history.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              아직 스크래핑 히스토리가 없습니다.
            </p>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(item.status)}
                    <div>
                      <p className="text-sm font-medium">
                        {item.mode === "realtime" && "실시간 가격 조회"}
                        {item.mode === "popular" && "인기 페이지 스크래핑"}
                        {item.mode === "mock" && "Mock 데이터"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.createdAt)} • {item.triggeredBy === "manual" ? "수동" : "자동"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {item.itemsScraped}개 수집
                    </p>
                    {item.duration && (
                      <p className="text-xs text-muted-foreground">
                        {item.duration}초 소요
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
