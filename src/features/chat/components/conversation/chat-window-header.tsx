'use client';

import Link from 'next/link';
import { ArrowLeft, ExternalLink, PanelRight, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ChatRoomItem } from '@/types/chat';
import { useChatMessageSearch } from '../../hooks/use-chat-message-search';
import {
  extractInitials,
  formatChatClock,
  formatLastSeenStatus,
} from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface ChatWindowHeaderProps {
  room: ChatRoomItem;
  showInfoDrawer: boolean;
  onBackMobile: () => void;
  onToggleInfoDrawer: () => void;
  onJumpToMessage: (messageId: string) => void;
}

export function ChatWindowHeader({
  room,
  showInfoDrawer,
  onBackMobile,
  onToggleInfoDrawer,
  onJumpToMessage,
}: ChatWindowHeaderProps) {
  const {
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    runSearch,
    closeSearch,
  } = useChatMessageSearch(room.id);

  const statusText =
    room.type === 'direct'
      ? formatLastSeenStatus(room.isOnline, room.lastSeenAt)
      : `${room.memberCount} thành viên${room.isOnline ? ' · Đang hoạt động' : ''}`;

  return (
    <div className="bg-card border-b border-border shrink-0">
      <div className="h-16 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <ChatTooltip label="Quay lại danh sách phòng">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden size-8.5 rounded-lg"
              aria-label="Quay lại danh sách phòng"
              onClick={onBackMobile}
            >
              <ArrowLeft className="size-4" />
            </Button>
          </ChatTooltip>
          {room.peerUser?.avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={room.peerUser.avatarUrl}
              alt={room.name}
              className="size-10 rounded-xl object-cover border border-border shrink-0"
            />
          ) : (
            <span className="size-10 rounded-xl bg-linear-to-br from-blue-900 to-cyan-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {extractInitials(room.name)}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-foreground truncate">
                {room.name}
              </h2>
              {room.type === 'class_group' && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-[11px] font-semibold">
                  Nhóm lớp
                </span>
              )}
              {room.type === 'class_group' && room.classStatus?.toLowerCase() === 'archived' && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                  Đã lưu trữ
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">{statusText}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {room.type === 'class_group' && room.classId && (
            <Link href={`/classes/${room.classId}/overview`}>
              <Button variant="outline" size="sm" className="h-8.5 gap-1.5 text-xs rounded-lg">
                <ExternalLink className="size-3.5" />
                <span className="hidden sm:inline">Mở lớp học</span>
              </Button>
            </Link>
          )}
          <ChatTooltip label="Tìm kiếm tin nhắn trong phòng">
            <Button
              type="button"
              variant={searchOpen ? 'secondary' : 'outline'}
              size="icon"
              className="size-8.5 rounded-lg"
              aria-label="Tìm kiếm tin nhắn trong phòng"
              onClick={() => {
                if (searchOpen) {
                  closeSearch();
                } else {
                  setSearchOpen(true);
                }
              }}
            >
              <Search className="size-4" />
            </Button>
          </ChatTooltip>
          <ChatTooltip label="Thông tin hội thoại">
            <Button
              type="button"
              variant={showInfoDrawer ? 'secondary' : 'outline'}
              size="icon"
              className="size-8.5 rounded-lg"
              aria-label="Thông tin hội thoại"
              onClick={onToggleInfoDrawer}
            >
              <PanelRight className="size-4" />
            </Button>
          </ChatTooltip>
        </div>
      </div>

      {searchOpen && (
        <div className="px-4 pb-3 border-t border-border/60 pt-2.5 bg-muted/20">
          <div className="flex items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void runSearch();
              }}
              placeholder="Tìm tin nhắn theo từ khóa (nhấn Enter)..."
              className="h-8.5 text-xs"
              autoFocus
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-8.5 text-xs"
              onClick={() => void runSearch()}
            >
              Tìm
            </Button>
            <ChatTooltip label="Đóng tìm kiếm">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8.5"
                aria-label="Đóng tìm kiếm"
                onClick={closeSearch}
              >
                <X className="size-4" />
              </Button>
            </ChatTooltip>
          </div>
          {searchQuery.trim() && (
            <div className="mt-2 max-h-44 overflow-y-auto space-y-1">
              {isSearching ? (
                <div className="text-xs text-muted-foreground py-1">Đang tìm kiếm...</div>
              ) : searchResults.length === 0 ? (
                <div className="text-xs text-muted-foreground py-1">Chưa có kết quả phù hợp.</div>
              ) : (
                searchResults.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => {
                      onJumpToMessage(hit.id);
                      setSearchOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-muted text-xs flex justify-between gap-2"
                  >
                    <span className="truncate">
                      <strong>{hit.senderName}:</strong> {hit.content}
                    </span>
                    <span className="text-muted-foreground shrink-0">
                      {formatChatClock(hit.sendAt)}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
