'use client';

import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatDateTimeVi } from '@/lib/formatters';
import type { ChatClassResourceOption, ChatResourceType } from '@/types/chat';
import { useChatClassResources } from '../../hooks/use-chat-class-resources';
import { getResourceTypeLabel } from '../../utils/chat-format.util';

interface ClassResourcePickerModalProps {
  open: boolean;
  roomId: string;
  onOpenChange: (open: boolean) => void;
  onSelectResource: (option: ChatClassResourceOption) => Promise<void>;
}

const RESOURCE_FILTERS: Array<{ key: 'all' | ChatResourceType; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'material', label: 'Bài giảng' },
  { key: 'reference', label: 'Tham khảo' },
  { key: 'assignment', label: 'Bài tập' },
  { key: 'quiz', label: 'Trắc nghiệm' },
  { key: 'forum', label: 'Diễn đàn' },
  { key: 'meeting', label: 'Họp lớp' },
];

export function ClassResourcePickerModal({
  open,
  roomId,
  onOpenChange,
  onSelectResource,
}: ClassResourcePickerModalProps) {
  const [filter, setFilter] = useState<'all' | ChatResourceType>('all');
  const [search, setSearch] = useState('');
  const [sendingId, setSendingId] = useState<string | null>(null);

  const { resources: items, isLoading } = useChatClassResources(roomId, open, {
    type: filter === 'all' ? undefined : filter,
    search: search.trim() || undefined,
  });

  const handlePick = async (item: ChatClassResourceOption) => {
    setSendingId(item.resourceId);
    try {
      await onSelectResource(item);
      onOpenChange(false);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="min-w-0 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="size-4.5 text-purple-700" />
            <span>Chia sẻ tài nguyên lớp học</span>
          </DialogTitle>
          <DialogDescription>
            Chọn bài giảng, bài tập, bài kiểm tra hoặc lịch họp thuộc lớp học này để gửi thẻ tương
            tác vào phòng chat.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 min-w-0 w-full flex-1 flex flex-col overflow-hidden">
          <div className="relative shrink-0">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bài giảng, bài tập, bài kiểm tra..."
              className="pl-9 h-9 text-sm"
            />
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {RESOURCE_FILTERS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={
                  filter === tab.key
                    ? 'px-2.5 py-1 rounded-full bg-purple-700 text-white text-xs font-semibold'
                    : 'px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs'
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 max-h-80 overflow-y-auto overflow-x-hidden space-y-2 pr-1 min-w-0">
            {isLoading ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                Đang tải tài nguyên lớp...
              </div>
            ) : items.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                Không có tài nguyên nào phù hợp.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={`${item.resourceType}-${item.resourceId}`}
                  className="p-3 rounded-xl border border-border bg-card flex items-center justify-between gap-3 min-w-0 w-full overflow-hidden"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 uppercase">
                      {getResourceTypeLabel(item.resourceType)}
                    </div>
                    <div className="text-sm font-semibold truncate">{item.title}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {item.subtitle}
                      {item.dueAt ? ` · Hạn: ${formatDateTimeVi(item.dueAt)}` : ''}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={sendingId === item.resourceId}
                    onClick={() => void handlePick(item)}
                    className="shrink-0 bg-blue-900 hover:bg-blue-800 text-white text-xs"
                  >
                    {sendingId === item.resourceId ? 'Đang gửi...' : 'Gửi vào chat'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
