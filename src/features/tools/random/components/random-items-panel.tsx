'use client';

import { GraduationCap, History, ListPlus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { RandomSpinRecord, RandomWheelItem } from '@/types/random-wheel';
import { computeWeightedSlices } from '../utils/wheel-geometry.util';
import { RandomBulkImportTab } from './random-bulk-import-tab';
import { RandomClassImportTab } from './random-class-import-tab';
import { RandomHistoryTab } from './random-history-tab';
import { RandomItemsTab } from './random-items-tab';

interface RandomItemsPanelProps {
  items: RandomWheelItem[];
  backupItems: RandomWheelItem[];
  history: RandomSpinRecord[];
  weightModeEnabled: boolean;
  isSpinning: boolean;
  onAddItem: (label: string, weight: number) => void;
  onReplaceItems: (next: RandomWheelItem[], saveBackup?: boolean) => void;
  onRemoveItemById: (id: string) => void;
  onUpdateWeight: (id: string, weight: number) => void;
  onShuffle: () => void;
  onDeduplicate: () => void;
  onRestoreBackup: () => void;
  onResetDefault: () => void;
  onClearHistory: () => void;
}

// Control panel coordinating manual items, bulk/CSV import, class roster sync, and spin history
export function RandomItemsPanel({
  items,
  backupItems,
  history,
  weightModeEnabled,
  isSpinning,
  onAddItem,
  onReplaceItems,
  onRemoveItemById,
  onUpdateWeight,
  onShuffle,
  onDeduplicate,
  onRestoreBackup,
  onResetDefault,
  onClearHistory,
}: RandomItemsPanelProps) {
  const slices = computeWeightedSlices(items, weightModeEnabled);

  return (
    <Tabs defaultValue="list" className="w-full space-y-4">
      <TabsList className="grid grid-cols-4 w-full">
        <TabsTrigger value="list" className="text-xs sm:text-sm gap-1">
          <span>Danh sách ({items.length})</span>
        </TabsTrigger>
        <TabsTrigger value="bulk" className="text-xs sm:text-sm gap-1">
          <ListPlus className="size-3.5 hidden sm:inline" />
          <span>Hàng loạt / CSV</span>
        </TabsTrigger>
        <TabsTrigger value="class" className="text-xs sm:text-sm gap-1">
          <GraduationCap className="size-3.5 hidden sm:inline" />
          <span>Lớp học</span>
        </TabsTrigger>
        <TabsTrigger value="history" className="text-xs sm:text-sm gap-1">
          <History className="size-3.5 hidden sm:inline" />
          <span>Lịch sử ({history.length})</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="list">
        <RandomItemsTab
          slices={slices}
          backupCount={backupItems.length}
          weightModeEnabled={weightModeEnabled}
          isSpinning={isSpinning}
          onAddItem={onAddItem}
          onRemoveItemById={onRemoveItemById}
          onUpdateWeight={onUpdateWeight}
          onShuffle={onShuffle}
          onDeduplicate={onDeduplicate}
          onRestoreBackup={onRestoreBackup}
          onResetDefault={onResetDefault}
          onClearAll={() => onReplaceItems([], true)}
        />
      </TabsContent>

      <TabsContent value="bulk">
        <RandomBulkImportTab
          items={items}
          isSpinning={isSpinning}
          onReplaceItems={onReplaceItems}
        />
      </TabsContent>

      <TabsContent value="class">
        <RandomClassImportTab isSpinning={isSpinning} onReplaceItems={onReplaceItems} />
      </TabsContent>

      <TabsContent value="history">
        <RandomHistoryTab history={history} onClearHistory={onClearHistory} />
      </TabsContent>
    </Tabs>
  );
}
