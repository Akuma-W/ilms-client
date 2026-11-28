'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { RandomSpinRecord } from '@/types/random-wheel';

interface RandomHistoryTabProps {
  history: RandomSpinRecord[];
  onClearHistory: () => void;
}

// Displays recent spin history stored inside the 2-hour TTL browser store
export function RandomHistoryTab({ history, onClearHistory }: RandomHistoryTabProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Hiển thị 20 lượt quay gần nhất (lưu tạm tối đa 2 giờ)
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={history.length === 0}
          onClick={onClearHistory}
          className="text-xs text-destructive hover:text-destructive"
        >
          Xóa lịch sử
        </Button>
      </div>

      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8 border border-dashed border-border rounded-xl">
            Chưa có lượt quay nào được ghi nhận.
          </p>
        ) : (
          history.map((entry, idx) => (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/40 border border-border/60"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  #{history.length - idx}. {entry.winner}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(entry.spunAt).toLocaleTimeString('vi-VN')}
                </p>
              </div>
              {entry.removedAfterSpin && (
                <Badge variant="secondary" className="text-xs">
                  Đã loại
                </Badge>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
