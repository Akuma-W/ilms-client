'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Maximize2, MessageCircle, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { cn } from '@/lib/utils';
import type { ChatRoomItem } from '@/types/chat';
import { useChatMessages } from '../../hooks/use-chat-messages';
import { useChatRooms } from '../../hooks/use-chat-rooms';
import { useChatSocket } from '../../hooks/use-chat-socket';
import { useChatUnreadTotal } from '../../hooks/use-chat-unread-total';
import { extractInitials, formatChatClock } from '../../utils/chat-format.util';

const HIDDEN_PREFIXES = [
  '/chats',
  '/meetings/',
  '/live/',
  '/login',
  '/register',
  '/forgot-password',
  '/google',
  '/admin',
];

export function FloatingChatDrawer() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<ChatRoomItem | null>(null);
  const [draft, setDraft] = useState('');

  const isHidden = !user || HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  const { unreadTotal } = useChatUnreadTotal(30000);
  const { rooms, mutateRooms, mutateUnread, bumpRoomWithMessage } = useChatRooms(
    {},
    !isHidden && isOpen,
  );

  const {
    messages,
    loadInitial,
    appendOrReplaceMessage,
    addOptimisticMessage,
    markOptimisticFailed,
  } = useChatMessages(activeRoom?.id ?? null);

  const { emitJoinRoom, emitLeaveRoom, sendMessageWithAck, emitMarkRead } = useChatSocket(
    !isHidden && isOpen,
    {
      onInit: (total) => {
        void mutateUnread(total, false);
      },
      onNewMessage: (msg) => {
        if (activeRoom && msg.roomId === activeRoom.id) {
          appendOrReplaceMessage(msg, msg.clientMessageId);
          emitMarkRead(activeRoom.id, msg.id);
        }
      },
      onRoomUpdated: (payload) => {
        bumpRoomWithMessage(
          payload.roomId,
          {
            id: payload.lastMessage.id,
            content: payload.lastMessage.content,
            messageType: payload.lastMessage.messageType,
            senderName: payload.lastMessage.senderName,
            senderUserId: payload.lastMessage.senderUserId,
            isDeleted: payload.lastMessage.isDeleted,
            sendAt: payload.lastMessage.sendAt,
          },
          activeRoom?.id !== payload.roomId,
        );
      },
      onUnreadSync: (payload) => {
        void mutateUnread(payload.unreadTotal, false);
      },
    },
  );

  const handleOpenRoom = useCallback(
    async (room: ChatRoomItem) => {
      if (activeRoom?.id) emitLeaveRoom(activeRoom.id);
      setActiveRoom(room);
      emitJoinRoom(room.id);
      const res = await loadInitial(room.id);
      const latestId = res.items[res.items.length - 1]?.id;
      emitMarkRead(room.id, latestId);
      void mutateRooms();
    },
    [activeRoom, emitJoinRoom, emitLeaveRoom, emitMarkRead, loadInitial, mutateRooms],
  );

  useEffect(() => {
    if (!isOpen && activeRoom?.id) {
      emitLeaveRoom(activeRoom.id);
    }
  }, [isOpen, activeRoom?.id, emitLeaveRoom]);

  if (isHidden) return null;

  const handleSendQuick = async () => {
    const trimmed = draft.trim();
    if (!trimmed || !activeRoom || !user) return;
    setDraft('');
    const clientMessageId = `quick-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    addOptimisticMessage({
      id: clientMessageId,
      clientMessageId,
      roomId: activeRoom.id,
      senderMemberId: 'me',
      senderUserId: user.id,
      senderName: user.fullName,
      senderAvatarUrl: user.avatarUrl ?? null,
      senderRole: user.role,
      senderRoomRole: activeRoom.myRole,
      content: trimmed,
      messageType: 'text',
      attachmentUrl: null,
      attachmentName: null,
      attachmentSize: null,
      metadata: null,
      isEdited: false,
      isDeleted: false,
      replyToId: null,
      replyTo: null,
      reactions: [],
      sendAt: new Date().toISOString(),
      deliveryStatus: 'sending',
    });

    const ack = await sendMessageWithAck(activeRoom.id, {
      content: trimmed,
      messageType: 'text',
      clientMessageId,
    });
    if (ack.ok && ack.data) {
      appendOrReplaceMessage(ack.data, clientMessageId);
    } else {
      markOptimisticFailed(clientMessageId);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!isOpen ? (
        <Button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Mở chat nhanh"
          className="relative size-13 rounded-full bg-linear-to-r from-blue-900 to-cyan-600 text-white shadow-lg hover:shadow-xl transition-all"
        >
          <MessageCircle className="size-6" />
          {unreadTotal > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center">
              {unreadTotal > 99 ? '99+' : unreadTotal}
            </span>
          )}
        </Button>
      ) : (
        <aside className="w-88 sm:w-96 h-120 rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden">
          <div className="px-3.5 py-2.5 bg-linear-to-r from-blue-900 to-cyan-600 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {activeRoom && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 text-white hover:bg-white/15"
                  onClick={() => {
                    emitLeaveRoom(activeRoom.id);
                    setActiveRoom(null);
                  }}
                >
                  <ArrowLeft className="size-4" />
                </Button>
              )}
              <span className="text-sm font-bold truncate">
                {activeRoom ? activeRoom.name : 'Tin nhắn nhanh'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Link href={activeRoom ? `/chats?roomId=${activeRoom.id}` : '/chats'}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 text-white hover:bg-white/15"
                  title="Mở toàn màn hình /chats"
                >
                  <Maximize2 className="size-3.5" />
                </Button>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 text-white hover:bg-white/15"
                aria-label="Đóng chat nhanh"
                onClick={() => setIsOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {!activeRoom ? (
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {rooms.length === 0 ? (
                <div className="text-center text-xs text-muted-foreground py-10">
                  Chưa có cuộc trò chuyện nào.
                </div>
              ) : (
                rooms.slice(0, 10).map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => void handleOpenRoom(room)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-muted/70 flex items-center gap-2.5"
                  >
                    <span className="size-9 rounded-xl bg-blue-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {extractInitials(room.name)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2 text-xs font-semibold">
                        <span className="truncate">{room.name}</span>
                        <span className="text-muted-foreground shrink-0">
                          {formatChatClock(room.lastMessageAt)}
                        </span>
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {room.lastMessage?.content || 'Chưa có tin nhắn'}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-muted/20">
                {messages.slice(-25).map((m) => {
                  const isMe = m.senderUserId === user?.id;
                  return (
                    <div
                      key={m.clientMessageId || m.id}
                      className={cn(
                        'max-w-[82%] rounded-xl px-3 py-2 text-xs',
                        isMe
                          ? 'ml-auto bg-cyan-600 text-white'
                          : 'mr-auto bg-card border border-border text-foreground',
                      )}
                    >
                      {!isMe && (
                        <div className="font-semibold text-[10px] opacity-80 mb-0.5">
                          {m.senderName}
                        </div>
                      )}
                      <div>{m.isDeleted ? '[Tin nhắn đã bị thu hồi]' : m.content}</div>
                    </div>
                  );
                })}
              </div>
              <div className="p-2.5 border-t border-border bg-card flex items-center gap-1.5">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleSendQuick();
                  }}
                  placeholder="Nhắn nhanh..."
                  className="h-8.5 text-xs"
                />
                <Button
                  type="button"
                  size="icon"
                  disabled={!draft.trim()}
                  onClick={() => void handleSendQuick()}
                  className="size-8.5 bg-blue-900 text-white"
                >
                  <Send className="size-3.5" />
                </Button>
              </div>
            </>
          )}
        </aside>
      )}
    </div>
  );
}
