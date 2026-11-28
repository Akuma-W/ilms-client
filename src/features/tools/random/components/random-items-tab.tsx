'use client';

import { useState } from 'react';
import { CheckSquare, Minus, Plus, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WeightedWheelSlice } from '../utils/wheel-geometry.util';
import { normalizeWeight } from '../utils/wheel-geometry.util';

interface RandomItemsTabProps {
  slices: WeightedWheelSlice[];
  backupCount: number;
  weightModeEnabled: boolean;
  isSpinning: boolean;
  onAddItem: (label: string, weight: number) => void;
  onRemoveItemById: (id: string) => void;
  onUpdateWeight: (id: string, weight: number) => void;
  onShuffle: () => void;
  onDeduplicate: () => void;
  onRestoreBackup: () => void;
  onResetDefault: () => void;
  onClearAll: () => void;
}

// Manages manual weighted item entry, quick actions, and scrollable option list
export function RandomItemsTab({
  slices,
  backupCount,
  weightModeEnabled,
  isSpinning,
  onAddItem,
  onRemoveItemById,
  onUpdateWeight,
  onShuffle,
  onDeduplicate,
  onRestoreBackup,
  onResetDefault,
  onClearAll,
}: RandomItemsTabProps) {
  const [singleInput, setSingleInput] = useState('');
  const [singleWeight, setSingleWeight] = useState(1);

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = singleInput.trim();
    if (!trimmed) return;
    onAddItem(trimmed, weightModeEnabled ? singleWeight : 1);
    setSingleInput('');
    setSingleWeight(1);
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAddSingle} className="flex gap-2">
        <Input
          value={singleInput}
          onChange={(e) => setSingleInput(e.target.value)}
          placeholder="Nhập lựa chọn hoặc ý kiến mới..."
          disabled={isSpinning}
        />
        {weightModeEnabled && (
          <Input
            type="number"
            min={1}
            max={100}
            value={singleWeight}
            onChange={(e) => setSingleWeight(normalizeWeight(Number(e.target.value)))}
            aria-label="Trọng số mục mới"
            className="w-20 text-center"
            disabled={isSpinning}
          />
        )}
        <Button type="submit" disabled={isSpinning || !singleInput.trim()}>
          <Plus className="size-4" />
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSpinning || slices.length < 2}
          onClick={onShuffle}
          className="gap-1.5 text-xs"
        >
          <Shuffle className="size-3.5" />
          <span>Trộn ngẫu nhiên</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSpinning || slices.length < 2}
          onClick={onDeduplicate}
          className="gap-1.5 text-xs"
        >
          <CheckSquare className="size-3.5" />
          <span>Lọc trùng</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSpinning}
          onClick={onResetDefault}
          className="gap-1.5 text-xs"
        >
          <RotateCcw className="size-3.5" />
          <span>Đặt lại danh sách</span>
        </Button>
        {backupCount > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSpinning}
            onClick={onRestoreBackup}
            className="gap-1.5 text-xs"
          >
            <span>Khôi phục trước đó ({backupCount})</span>
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isSpinning || slices.length === 0}
          onClick={onClearAll}
          className="gap-1.5 text-xs text-destructive hover:text-destructive ml-auto"
        >
          <Trash2 className="size-3.5" />
          <span>Xóa hết</span>
        </Button>
      </div>

      <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
        {slices.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8 border border-dashed border-border rounded-xl">
            Danh sách trống. Hãy thêm ít nhất 2 lựa chọn để bắt đầu quay.
          </p>
        ) : (
          slices.map(({ item, index, probabilityPercent }) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/50 border border-border/60"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="text-xs font-mono text-muted-foreground w-6 shrink-0">
                  {index + 1}.
                </span>
                <span className="text-sm font-medium text-foreground truncate">{item.label}</span>
              </div>

              {weightModeEnabled && (
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isSpinning || item.weight <= 1}
                    onClick={() => onUpdateWeight(item.id, item.weight - 1)}
                    className="size-7"
                    aria-label={`Giảm trọng số ${item.label}`}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-8 text-center text-xs font-bold">{item.weight}x</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isSpinning || item.weight >= 100}
                    onClick={() => onUpdateWeight(item.id, item.weight + 1)}
                    className="size-7"
                    aria-label={`Tăng trọng số ${item.label}`}
                  >
                    <Plus className="size-3" />
                  </Button>
                  <Badge variant="secondary" className="text-xs ml-1 font-mono">
                    {probabilityPercent.toFixed(0)}%
                  </Badge>
                </div>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isSpinning}
                onClick={() => onRemoveItemById(item.id)}
                className="size-7 text-muted-foreground hover:text-destructive shrink-0"
                aria-label={`Xóa ${item.label}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
