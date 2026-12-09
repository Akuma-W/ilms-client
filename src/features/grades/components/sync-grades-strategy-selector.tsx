'use client';

import { Label } from '@/components/ui/label';
import type { CompositeGradeStrategy } from '@/types/grade';

interface SyncGradesStrategySelectorProps {
  strategy: CompositeGradeStrategy;
  setStrategy: (s: CompositeGradeStrategy) => void;
  itemCount: number;
}

const STRATEGY_OPTIONS: {
  value: CompositeGradeStrategy;
  title: string;
  subtitle: string;
  activeClass: string;
}[] = [
  {
    value: 'average',
    title: 'Trung bình cộng',
    subtitle: 'Chia đều các bài chọn',
    activeClass: 'border-blue-500 bg-blue-500/10 font-bold text-blue-600 dark:text-blue-400',
  },
  {
    value: 'highest',
    title: 'Lấy điểm cao nhất',
    subtitle: 'Lấy điểm bài cao nhất',
    activeClass:
      'border-purple-500 bg-purple-500/10 font-bold text-purple-600 dark:text-purple-400',
  },
  {
    value: 'composite_weighted',
    title: 'Theo trọng số từng bài',
    subtitle: 'Nhân hệ số riêng từng bài',
    activeClass:
      'border-indigo-500 bg-indigo-500/10 font-bold text-indigo-600 dark:text-indigo-400',
  },
];

// Renders assignment/quiz grade aggregation strategy selector matching backend composite calculations
export function SyncGradesStrategySelector({
  strategy,
  setStrategy,
  itemCount,
}: SyncGradesStrategySelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-foreground">Chiến lược tổng hợp điểm</Label>
      <div className="grid grid-cols-3 gap-2 text-xs">
        {STRATEGY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStrategy(opt.value)}
            className={`p-2 rounded-xl border text-center transition-all ${
              strategy === opt.value
                ? opt.activeClass
                : 'border-border bg-background text-muted-foreground hover:bg-muted/40'
            }`}
          >
            <div>{opt.title}</div>
            <div className="text-[10px] font-normal opacity-75 mt-0.5">{opt.subtitle}</div>
          </button>
        ))}
      </div>

      {strategy === 'composite_weighted' && (
        <div className="p-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/5 text-xs text-muted-foreground">
          {itemCount > 0 ? (
            <span>
              Nhập hệ số (<strong className="text-foreground">HS</strong>) cho từng bài đã chọn ở
              danh sách phía trên. Điểm tổng = Tổng (Điểm × HS) / Tổng HS.
            </span>
          ) : (
            <span>Hãy chọn ít nhất 1 bài phía trên để thiết lập trọng số riêng cho từng bài.</span>
          )}
        </div>
      )}
    </div>
  );
}
