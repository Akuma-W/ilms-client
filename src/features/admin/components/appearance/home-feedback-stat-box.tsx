'use client';

import useSWR from 'swr';
import { MessageSquareHeart, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { feedbackMetricsService } from '@/features/site-settings/services/feedback-metrics.service';
import { incrementFeedbackCountText } from '@/features/site-settings/utils/site-settings-defaults';
import type { HomeFeedbackHighlight } from '@/types/site-settings';

interface HomeFeedbackStatBoxProps {
  value: HomeFeedbackHighlight;
  onChange: (next: HomeFeedbackHighlight) => void;
}

// Manages Home page feedback count display with 1-click auto-sync and increment helpers
export function HomeFeedbackStatBox({ value, onChange }: HomeFeedbackStatBoxProps) {
  const { data: metrics, isLoading } = useSWR(
    'site-settings/feedback-metrics',
    () => feedbackMetricsService.getMetrics(),
    { revalidateOnFocus: false },
  );

  const recordedCount = metrics?.recordedCount ?? 0;

  return (
    <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <Label
            htmlFor="home-feedback-highlight-switch"
            className="text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquareHeart className="size-4 text-emerald-500" />
            <span>Hiển thị số lượng Feedback lên Trang chủ</span>
          </Label>
          <p className="text-xs text-muted-foreground">
            {isLoading
              ? 'Đang tải lượt phản hồi ghi nhận từ website...'
              : `Hệ thống ghi nhận ${recordedCount} lượt gửi feedback từ biểu mẫu trang web.`}
          </p>
        </div>

        <Switch
          id="home-feedback-highlight-switch"
          checked={value.enabled}
          onCheckedChange={(enabled) => onChange({ ...value, enabled })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
        <div className="md:col-span-3 space-y-1">
          <Label className="text-xs">Số lượng hiển thị</Label>
          <Input
            value={value.count}
            onChange={(e) => onChange({ ...value, count: e.target.value })}
            placeholder="50+"
          />
        </div>

        <div className="md:col-span-5 space-y-1">
          <Label className="text-xs">Nhãn mô tả</Label>
          <Input
            value={value.label}
            onChange={(e) => onChange({ ...value, label: e.target.value })}
            placeholder="Phản hồi từ người học"
          />
        </div>

        <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...value,
                enabled: true,
                count: `${recordedCount}`,
              })
            }
            className="gap-1 text-xs"
            title="Điền tự động đúng số lượt gửi đã ghi nhận và bật hiển thị"
          >
            <RefreshCw className="size-3.5" />
            <span>Cập nhật giùm ({recordedCount})</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...value,
                enabled: true,
                count: incrementFeedbackCountText(value.count),
              })
            }
            className="gap-1 text-xs"
            title="Tăng nhanh số hiển thị lên 1"
          >
            <Plus className="size-3.5" />
            <span>1</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
