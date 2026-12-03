'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  ChatMemberRole,
  ChatMessageItem,
  ChatReadReceiptItem,
  ChatTypingUser,
} from '@/types/chat';
import { extractInitials, formatChatDayDivider } from '../../utils/chat-format.util';
import { MessageBubble } from './message-bubble';

interface MessageListProps {
  messages: ChatMessageItem[];
  readReceipts: ChatReadReceiptItem[];
  typingUsers: ChatTypingUser[];
  currentUserId: string;
  myRoomRole: ChatMemberRole;
  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
  isLoadingInitial: boolean;
  isLoadingOlder: boolean;
  highlightedMessageId: string | null;
  onLoadOlder: () => Promise<void>;
  onResetToLatest: () => Promise<void>;
  onJumpToMessage: (messageId: string) => void;
  onReply: (message: ChatMessageItem) => void;
  onEdit: (messageId: string, content: string) => Promise<void>;
  onDelete: (messageId: string) => Promise<void>;
  onReact: (messageId: string, emoji: string) => void;
  onRetryFailed: (message: ChatMessageItem) => void;
}

export function MessageList({
  messages,
  readReceipts,
  typingUsers,
  currentUserId,
  myRoomRole,
  hasMoreBefore,
  hasMoreAfter,
  isLoadingInitial,
  isLoadingOlder,
  highlightedMessageId,
  onLoadOlder,
  onResetToLatest,
  onJumpToMessage,
  onReply,
  onEdit,
  onDelete,
  onReact,
  onRetryFailed,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const prevFirstIdRef = useRef<string | null>(null);
  const prevLastIdRef = useRef<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || messages.length === 0) return;

    const firstId = messages[0].id;
    const lastId = messages[messages.length - 1].id;

    if (
      prevFirstIdRef.current &&
      firstId !== prevFirstIdRef.current &&
      lastId === prevLastIdRef.current &&
      prevScrollHeightRef.current > 0
    ) {
      const diff = el.scrollHeight - prevScrollHeightRef.current;
      el.scrollTop += diff;
    } else if (!highlightedMessageId && lastId !== prevLastIdRef.current) {
      el.scrollTop = el.scrollHeight;
    }

    prevFirstIdRef.current = firstId;
    prevLastIdRef.current = lastId;
    prevScrollHeightRef.current = el.scrollHeight;
  }, [messages, highlightedMessageId]);

  useEffect(() => {
    if (!highlightedMessageId) return;
    const node = document.getElementById(`chat-msg-${highlightedMessageId}`);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedMessageId, messages]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    if (el.scrollTop < 80 && hasMoreBefore && !isLoadingOlder) {
      prevScrollHeightRef.current = el.scrollHeight;
      void onLoadOlder();
    }
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distFromBottom > 240 || hasMoreAfter);
  };

  const latestMessage = messages[messages.length - 1];
  const seenUsers = latestMessage
    ? readReceipts.filter(
        (r) =>
          r.lastReadMessageId === latestMessage.id ||
          (r.lastReadAt &&
            new Date(r.lastReadAt).getTime() >= new Date(latestMessage.sendAt).getTime()),
      )
    : [];

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col gap-2"
      >
        {isLoadingInitial ? (
          <div className="my-auto text-center text-sm text-muted-foreground">
            Đang tải lịch sử tin nhắn...
          </div>
        ) : (
          <>
            {hasMoreBefore && (
              <div className="flex justify-center mb-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoadingOlder}
                  onClick={() => {
                    if (containerRef.current) {
                      prevScrollHeightRef.current = containerRef.current.scrollHeight;
                    }
                    void onLoadOlder();
                  }}
                  className="text-xs rounded-full h-7.5"
                >
                  {isLoadingOlder ? 'Đang tải...' : 'Tải thêm tin nhắn cũ'}
                </Button>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="my-auto text-center text-sm text-muted-foreground">
                Hãy gửi lời chào đầu tiên để bắt đầu cuộc trò chuyện!
              </div>
            ) : (
              messages.map((msg, index) => {
                const currentDay = formatChatDayDivider(msg.sendAt);
                const prevDay = index > 0 ? formatChatDayDivider(messages[index - 1].sendAt) : '';
                const showDayDivider = index === 0 || currentDay !== prevDay;

                return (
                  <div key={msg.clientMessageId || msg.id} className="flex flex-col gap-1">
                    {showDayDivider && currentDay && (
                      <div className="flex justify-center my-2">
                        <span className="px-3 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-medium">
                          {currentDay}
                        </span>
                      </div>
                    )}
                    <MessageBubble
                      message={msg}
                      currentUserId={currentUserId}
                      myRoomRole={myRoomRole}
                      isHighlighted={highlightedMessageId === msg.id}
                      onReply={onReply}
                      onJumpToMessage={onJumpToMessage}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onReact={onReact}
                      onRetryFailed={onRetryFailed}
                    />
                  </div>
                );
              })
            )}

            {seenUsers.length > 0 && (
              <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-muted-foreground">
                <span>Đã xem</span>
                {seenUsers.slice(0, 5).map((u) =>
                  u.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={u.userId}
                      src={u.avatarUrl}
                      alt={u.fullName}
                      title={u.fullName}
                      className="size-4 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <span
                      key={u.userId}
                      title={u.fullName}
                      className="size-4 rounded-full bg-blue-800 text-white text-[8px] font-bold flex items-center justify-center"
                    >
                      {extractInitials(u.fullName)}
                    </span>
                  ),
                )}
                {seenUsers.length > 5 && <span>+{seenUsers.length - 5}</span>}
              </div>
            )}

            {typingUsers.length > 0 && (
              <div className="text-xs text-muted-foreground italic px-2 py-1">
                {typingUsers.map((u) => u.fullName).join(', ')} đang nhập tin nhắn...
              </div>
            )}
          </>
        )}
      </div>

      {showScrollBottom && (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            if (hasMoreAfter) {
              void onResetToLatest();
            } else if (containerRef.current) {
              containerRef.current.scrollTo({
                top: containerRef.current.scrollHeight,
                behavior: 'smooth',
              });
            }
          }}
          className="absolute bottom-4 right-5 rounded-full shadow-md h-8.5 px-3 gap-1.5 bg-blue-900 hover:bg-blue-800 text-white text-xs"
        >
          <ArrowDown className="size-3.5" />
          <span>Xuống tin mới nhất</span>
        </Button>
      )}
    </div>
  );
}
