'use client';

import { Search, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ChatRoomFilterParams, ChatRoomItem } from '@/types/chat';
import { extractInitials, formatChatClock } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface ChatSidebarProps {
  rooms: ChatRoomItem[];
  selectedRoomId: string | null;
  filter: NonNullable<ChatRoomFilterParams['filter']>;
  search: string;
  isLoading: boolean;
  onSelectRoom: (room: ChatRoomItem) => void;
  onFilterChange: (filter: NonNullable<ChatRoomFilterParams['filter']>) => void;
  onSearchChange: (value: string) => void;
  onOpenNewDirect: () => void;
  onOpenCreateGroup: () => void;
}

const FILTER_TABS: Array<{ key: NonNullable<ChatRoomFilterParams['filter']>; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'unread', label: 'Chưa đọc' },
  { key: 'class', label: 'Lớp học' },
  { key: 'group', label: 'Nhóm' },
  { key: 'direct', label: 'Cá nhân' },
];

export function ChatSidebar({
  rooms,
  selectedRoomId,
  filter,
  search,
  isLoading,
  onSelectRoom,
  onFilterChange,
  onSearchChange,
  onOpenNewDirect,
  onOpenCreateGroup,
}: ChatSidebarProps) {
  return (
    <aside className="w-full md:w-82 shrink-0 bg-card border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold tracking-tight text-foreground">Tin nhắn</h1>
          <div className="flex items-center gap-1.5">
            <ChatTooltip label="Tìm người nhắn tin 1-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8.5 rounded-lg"
                aria-label="Nhắn tin mới"
                onClick={onOpenNewDirect}
              >
                <UserPlus className="size-4" />
              </Button>
            </ChatTooltip>
            <Button
              type="button"
              size="sm"
              className="h-8.5 px-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold gap-1.5"
              onClick={onOpenCreateGroup}
            >
              <Users className="size-3.5" />
              <span>Tạo nhóm</span>
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm hội thoại, lớp học..."
            className="pl-9 h-9 text-sm rounded-xl bg-muted/50"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                  active
                    ? 'bg-slate-900 text-white dark:bg-cyan-600'
                    : 'bg-muted/70 text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="p-4 text-xs text-muted-foreground text-center">
            Đang tải danh sách hội thoại...
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground space-y-2">
            <p>Chưa có cuộc trò chuyện nào khớp bộ lọc.</p>
            <Button type="button" variant="outline" size="sm" onClick={onOpenNewDirect}>
              Bắt đầu trò chuyện mới
            </Button>
          </div>
        ) : (
          rooms.map((room) => {
            const isSelected = room.id === selectedRoomId;
            const previewText = room.lastMessage
              ? room.lastMessage.isDeleted
                ? '[Tin nhắn đã bị thu hồi]'
                : room.lastMessage.content
              : 'Chưa có tin nhắn';

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room)}
                className={cn(
                  'w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-colors border',
                  isSelected
                    ? 'bg-blue-50/90 dark:bg-cyan-950/40 border-blue-200 dark:border-cyan-800/60'
                    : 'bg-transparent border-transparent hover:bg-muted/60',
                )}
              >
                <div className="relative shrink-0">
                  {room.peerUser?.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={room.peerUser.avatarUrl}
                      alt={room.name}
                      className="size-11 rounded-xl object-cover border border-border"
                    />
                  ) : (
                    <span
                      className={cn(
                        'size-11 rounded-xl text-white text-xs font-bold flex items-center justify-center',
                        room.type === 'class_group'
                          ? 'bg-linear-to-br from-blue-900 to-cyan-600'
                          : room.type === 'group'
                            ? 'bg-purple-800'
                            : 'bg-teal-700',
                      )}
                    >
                      {extractInitials(room.name)}
                    </span>
                  )}
                  {room.isOnline && (
                    <span
                      aria-label="Đang hoạt động"
                      className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-500 border-2 border-card"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground truncate">
                      {room.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatChatClock(room.lastMessageAt ?? room.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span
                      className={cn(
                        'text-xs truncate',
                        room.unreadCount > 0
                          ? 'font-semibold text-foreground'
                          : 'text-muted-foreground',
                      )}
                    >
                      {previewText}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {room.type === 'class_group' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-blue-900/10 text-blue-900 dark:bg-cyan-900/40 dark:text-cyan-300 text-[10px] font-semibold">
                          Lớp
                        </span>
                      )}
                      {room.unreadCount > 0 && (
                        <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                          {room.unreadCount > 99 ? '99+' : room.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
