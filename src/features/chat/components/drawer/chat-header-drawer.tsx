'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Maximize2, UserPlus, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import type {
  ChatMessageItem,
  ChatRoomFilterParams,
  ChatRoomItem,
  SendChatMessageInput,
} from '@/types/chat';
import { useChatMessages } from '../../hooks/use-chat-messages';
import { useChatRooms } from '../../hooks/use-chat-rooms';
import { useChatSocket } from '../../hooks/use-chat-socket';
import { createClientMessageId, translateChatErrorMessage } from '../../utils/chat-format.util';
import { CreateGroupModal } from '../modals/create-group-modal';
import { NewDirectChatModal } from '../modals/new-direct-chat-modal';
import { ChatTooltip } from '../shared/chat-tooltip';
import { ChatDrawerConversation } from './chat-drawer-conversation';
import { ChatDrawerRoomList } from './chat-drawer-room-list';

interface ChatHeaderDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Renders the right-side quick messaging drawer triggered from the Header Messages button
export function ChatHeaderDrawer({ open, onOpenChange }: ChatHeaderDrawerProps) {
  const { user } = useCurrentUser();
  const [filter, setFilter] = useState<NonNullable<ChatRoomFilterParams['filter']>>('all');
  const [search, setSearch] = useState('');
  const [activeRoom, setActiveRoom] = useState<ChatRoomItem | null>(null);
  const [newDirectOpen, setNewDirectOpen] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);

  const {
    rooms,
    isLoading: isLoadingRooms,
    mutateRooms,
    mutateUnread,
    updatePresenceInRooms,
    bumpRoomWithMessage,
    clearRoomUnread,
  } = useChatRooms({ filter, search }, open);

  const {
    messages,
    isLoadingInitial,
    loadInitial,
    catchUpAfterReconnect,
    appendOrReplaceMessage,
    addOptimisticMessage,
    markOptimisticFailed,
    updateMessageInList,
  } = useChatMessages(activeRoom?.id ?? null);

  const { isConnected, emitJoinRoom, emitLeaveRoom, sendMessageWithAck, emitMarkRead } =
    useChatSocket(Boolean(user) && open, {
      onInit: (total) => void mutateUnread(total, false),
      onReconnect: () => {
        if (activeRoom) {
          emitJoinRoom(activeRoom.id);
          void catchUpAfterReconnect();
        }
        void mutateRooms();
      },
      onError: (msg) => toast.error(translateChatErrorMessage(msg)),
      onNewMessage: (msg) => {
        if (activeRoom?.id === msg.roomId) {
          appendOrReplaceMessage(msg, msg.clientMessageId);
          if (msg.senderUserId !== user?.id) emitMarkRead(activeRoom.id, msg.id);
        }
      },
      onMessageUpdated: (msg) => {
        if (activeRoom?.id === msg.roomId) updateMessageInList(msg);
      },
      onMessageDeleted: (msg) => {
        if (activeRoom?.id === msg.roomId) updateMessageInList(msg);
      },
      onReactionUpdated: (msg) => {
        if (activeRoom?.id === msg.roomId) updateMessageInList(msg);
      },
      onPresenceUpdate: (p) => updatePresenceInRooms(p.userId, p.isOnline, p.lastSeenAt),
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
          activeRoom?.id !== payload.roomId && payload.lastMessage.senderUserId !== user?.id,
        );
      },
      onUnreadSync: (p) => void mutateUnread(p.unreadTotal, false),
    });

  const handleOpenRoom = async (room: ChatRoomItem) => {
    if (activeRoom?.id && activeRoom.id !== room.id) emitLeaveRoom(activeRoom.id);
    setActiveRoom(room);
    emitJoinRoom(room.id);
    clearRoomUnread(room.id);
    const res = await loadInitial(room.id);
    const latestId = res.items[res.items.length - 1]?.id;
    emitMarkRead(room.id, latestId);
  };

  useEffect(() => {
    if (!open && activeRoom?.id) {
      emitLeaveRoom(activeRoom.id);
    }
  }, [open, activeRoom?.id, emitLeaveRoom]);

  const handleSendMessage = async (payload: SendChatMessageInput) => {
    if (!activeRoom || !user) return;
    const clientMessageId = payload.clientMessageId || createClientMessageId('drawer');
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
      content: payload.content || payload.attachmentName || '',
      messageType: payload.messageType ?? 'text',
      attachmentUrl: payload.attachmentUrl ?? null,
      attachmentName: payload.attachmentName ?? null,
      attachmentSize: payload.attachmentSize ?? null,
      metadata: null,
      isEdited: false,
      isDeleted: false,
      replyToId: payload.replyToId ?? null,
      replyTo: null,
      reactions: [],
      sendAt: new Date().toISOString(),
      deliveryStatus: 'sending',
    });

    const ack = await sendMessageWithAck(activeRoom.id, { ...payload, clientMessageId });
    if (ack.ok && ack.data) {
      appendOrReplaceMessage(ack.data, clientMessageId);
    } else {
      markOptimisticFailed(clientMessageId);
      toast.error(translateChatErrorMessage(ack.message, 'Gửi tin nhắn thất bại'));
    }
  };

  const handleRetryFailed = (failed: ChatMessageItem) => {
    void handleSendMessage({
      content: failed.content,
      messageType: failed.messageType,
      attachmentUrl: failed.attachmentUrl ?? undefined,
      attachmentName: failed.attachmentName ?? undefined,
      attachmentSize: failed.attachmentSize ?? undefined,
      replyToId: failed.replyToId ?? undefined,
      resourceType: failed.metadata?.resourceType,
      resourceId: failed.metadata?.resourceId,
      clientMessageId: failed.clientMessageId || failed.id,
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full sm:max-w-md p-0 flex flex-col gap-0"
        >
          <SheetHeader className="px-4 py-3 border-b border-border bg-linear-to-r from-blue-900 to-cyan-600 text-white flex-row items-center justify-between space-y-0 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {activeRoom && (
                <ChatTooltip label="Quay lại danh sách" side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Quay lại danh sách hội thoại"
                    onClick={() => {
                      emitLeaveRoom(activeRoom.id);
                      setActiveRoom(null);
                    }}
                    className="size-8 text-white hover:bg-white/15 hover:text-white rounded-lg"
                  >
                    <ArrowLeft className="size-4" />
                  </Button>
                </ChatTooltip>
              )}
              <SheetTitle className="text-sm font-bold text-white truncate">
                {activeRoom ? activeRoom.name : 'Tin nhắn'}
              </SheetTitle>
              <SheetDescription className="sr-only">
                Cửa sổ xem nhanh danh sách hội thoại và nhắn tin thời gian thực
              </SheetDescription>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!activeRoom && (
                <>
                  <ChatTooltip label="Tìm người nhắn tin 1-1" side="bottom">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Tìm người nhắn tin 1-1"
                      onClick={() => setNewDirectOpen(true)}
                      className="size-8 text-white hover:bg-white/15 hover:text-white rounded-lg"
                    >
                      <UserPlus className="size-4" />
                    </Button>
                  </ChatTooltip>
                  <ChatTooltip label="Tạo nhóm trò chuyện" side="bottom">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Tạo nhóm trò chuyện"
                      onClick={() => setCreateGroupOpen(true)}
                      className="size-8 text-white hover:bg-white/15 hover:text-white rounded-lg"
                    >
                      <Users className="size-4" />
                    </Button>
                  </ChatTooltip>
                </>
              )}
              <ChatTooltip label="Mở trang Tin nhắn đầy đủ" side="bottom">
                <Link href={activeRoom ? `/chats?roomId=${activeRoom.id}` : '/chats'}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Mở trang Tin nhắn đầy đủ"
                    onClick={() => onOpenChange(false)}
                    className="size-8 text-white hover:bg-white/15 hover:text-white rounded-lg"
                  >
                    <Maximize2 className="size-3.5" />
                  </Button>
                </Link>
              </ChatTooltip>
              <ChatTooltip label="Đóng cửa sổ tin nhắn" side="bottom">
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Đóng cửa sổ tin nhắn"
                    className="size-8 text-white hover:bg-white/15 hover:text-white rounded-lg"
                  >
                    <X className="size-4" />
                  </Button>
                </SheetClose>
              </ChatTooltip>
            </div>
          </SheetHeader>

          {!activeRoom ? (
            <ChatDrawerRoomList
              rooms={rooms}
              filter={filter}
              search={search}
              isLoading={isLoadingRooms}
              onFilterChange={setFilter}
              onSearchChange={setSearch}
              onSelectRoom={(room) => void handleOpenRoom(room)}
              onOpenNewDirect={() => setNewDirectOpen(true)}
            />
          ) : (
            <ChatDrawerConversation
              room={activeRoom}
              currentUserId={user?.id ?? ''}
              messages={messages}
              isLoading={isLoadingInitial}
              isConnected={isConnected}
              onSendMessage={handleSendMessage}
              onRetryFailed={handleRetryFailed}
            />
          )}
        </SheetContent>
      </Sheet>

      <NewDirectChatModal
        open={newDirectOpen}
        onOpenChange={setNewDirectOpen}
        onRoomOpened={(room) => {
          void mutateRooms();
          void handleOpenRoom(room);
        }}
      />

      <CreateGroupModal
        open={createGroupOpen}
        onOpenChange={setCreateGroupOpen}
        onGroupCreated={(room) => {
          void mutateRooms();
          void handleOpenRoom(room);
        }}
      />
    </>
  );
}
