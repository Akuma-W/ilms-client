'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ChatRoomFilterParams, ChatRoomItem } from '@/types/chat';
import { extractInitials, formatChatClock } from '../../utils/chat-format.util';

const FILTER_TABS: Array<{ key: NonNullable<ChatRoomFilterParams['filter']>; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'unread', label: 'Chưa đọc' },
  { key: 'class', label: 'Lớp học' },
  { key: 'group', label: 'Nhóm' },
  { key: 'direct', label: 'Cá nhân' },
];

interface ChatDrawerRoomListProps {
  rooms: ChatRoomItem[];
  filter: NonNullable<ChatRoomFilterParams['filter']>;
  search: string;
  isLoading: boolean;
  onFilterChange: (filter: NonNullable<ChatRoomFilterParams['filter']>) => void;
  onSearchChange: (search: string) => void;
  onSelectRoom: (room: ChatRoomItem) => void;
  onOpenNewDirect: () => void;
}

// Renders searchable and filterable chat rooms inside the Header Chat Drawer
export function ChatDrawerRoomList({
  rooms,
  filter,
  search,
  isLoading,
  onFilterChange,
  onSearchChange,
  onSelectRoom,
  onOpenNewDirect,
}: ChatDrawerRoomListProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="p-3 border-b border-border space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm hội thoại, lớp học..."
            className="pl-9 h-9 text-xs rounded-xl bg-muted/50"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onFilterChange(tab.key)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer',
                filter === tab.key
                  ? 'bg-slate-900 text-white dark:bg-cyan-600'
                  : 'bg-muted/70 text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            Đang tải danh sách hội thoại...
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-8 space-y-2">
            <p>Chưa có cuộc trò chuyện nào phù hợp.</p>
            <Button type="button" variant="outline" size="sm" onClick={onOpenNewDirect}>
              Bắt đầu trò chuyện mới
            </Button>
          </div>
        ) : (
          rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room)}
              className="w-full text-left p-2.5 rounded-xl hover:bg-muted/70 flex items-center gap-3 transition-colors cursor-pointer"
            >
              <div className="relative shrink-0">
                {room.peerUser?.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={room.peerUser.avatarUrl}
                    alt={room.name}
                    className="size-10 rounded-xl object-cover border border-border"
                  />
                ) : (
                  <span className="size-10 rounded-xl bg-linear-to-br from-blue-900 to-cyan-600 text-white text-xs font-bold flex items-center justify-center">
                    {extractInitials(room.name)}
                  </span>
                )}
                {room.isOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 border-2 border-card" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground truncate">
                    {room.name}
                  </span>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {formatChatClock(room.lastMessageAt ?? room.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span
                    className={cn(
                      'text-[11px] truncate',
                      room.unreadCount > 0
                        ? 'font-semibold text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {room.lastMessage
                      ? room.lastMessage.isDeleted
                        ? '[Tin nhắn đã bị thu hồi]'
                        : room.lastMessage.content
                      : 'Chưa có tin nhắn'}
                  </span>
                  {room.unreadCount > 0 && (
                    <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {room.unreadCount > 99 ? '99+' : room.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
