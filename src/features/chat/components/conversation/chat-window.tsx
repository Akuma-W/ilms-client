'use client';

import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import type {
  ChatClassResourceOption,
  ChatMessageItem,
  ChatReadReceiptItem,
  ChatRoomItem,
  ChatTypingUser,
  SendChatMessageInput,
} from '@/types/chat';
import { ChatInfoDrawer } from '../info/chat-info-drawer';
import { ClassResourcePickerModal } from '../modals/class-resource-picker-modal';
import { ChatWindowHeader } from './chat-window-header';
import { MessageComposer } from './message-composer';
import { MessageList } from './message-list';

interface ChatWindowProps {
  room: ChatRoomItem | null;
  currentUserId: string;
  messages: ChatMessageItem[];
  readReceipts: ChatReadReceiptItem[];
  typingUsers: ChatTypingUser[];
  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
  isLoadingInitial: boolean;
  isLoadingOlder: boolean;
  highlightedMessageId: string | null;
  onBackMobile: () => void;
  onLoadOlder: () => Promise<void>;
  onResetToLatest: () => Promise<void>;
  onJumpToMessage: (messageId: string) => void;
  onSendMessage: (payload: SendChatMessageInput) => Promise<void>;
  onEditMessage: (messageId: string, content: string) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onReactMessage: (messageId: string, emoji: string) => void;
  onTyping: (isTyping: boolean) => void;
  onRetryFailed: (message: ChatMessageItem) => void;
  onRoomUpdated: () => void;
  onLeftRoom: (roomId: string) => void;
}

export function ChatWindow({
  room,
  currentUserId,
  messages,
  readReceipts,
  typingUsers,
  hasMoreBefore,
  hasMoreAfter,
  isLoadingInitial,
  isLoadingOlder,
  highlightedMessageId,
  onBackMobile,
  onLoadOlder,
  onResetToLatest,
  onJumpToMessage,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReactMessage,
  onTyping,
  onRetryFailed,
  onRoomUpdated,
  onLeftRoom,
}: ChatWindowProps) {
  const [showInfoDrawer, setShowInfoDrawer] = useState(true);
  const [replyTo, setReplyTo] = useState<ChatMessageItem | null>(null);
  const [resourcePickerOpen, setResourcePickerOpen] = useState(false);

  if (!room) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-muted/20">
        <div className="size-16 rounded-2xl bg-linear-to-br from-blue-900 to-cyan-600 text-white flex items-center justify-center mb-4 shadow-md">
          <MessageSquare className="size-8" />
        </div>
        <h2 className="text-base font-bold text-foreground">
          Chọn một cuộc trò chuyện để bắt đầu trao đổi
        </h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">
          Nhắn tin với giảng viên đồng nghiệp, sinh viên cùng lớp, tạo nhóm đồ án hoặc mở nhanh
          phòng chat lớp học.
        </p>
      </div>
    );
  }

  const handleSendWithReply = async (payload: SendChatMessageInput) => {
    setReplyTo(null);
    await onSendMessage(payload);
  };

  const handleSelectResource = async (option: ChatClassResourceOption) => {
    await handleSendWithReply({
      content: `Đã chia sẻ ${option.title}`,
      messageType: 'resource',
      resourceType: option.resourceType,
      resourceId: option.resourceId,
      replyToId: replyTo?.id,
    });
  };

  return (
    <div className="flex-1 min-w-0 flex h-full bg-background">
      <div className="flex-1 min-w-0 flex flex-col h-full">
        <ChatWindowHeader
          room={room}
          showInfoDrawer={showInfoDrawer}
          onBackMobile={onBackMobile}
          onToggleInfoDrawer={() => setShowInfoDrawer((p) => !p)}
          onJumpToMessage={onJumpToMessage}
        />

        <MessageList
          messages={messages}
          readReceipts={readReceipts}
          typingUsers={typingUsers}
          currentUserId={currentUserId}
          myRoomRole={room.myRole}
          hasMoreBefore={hasMoreBefore}
          hasMoreAfter={hasMoreAfter}
          isLoadingInitial={isLoadingInitial}
          isLoadingOlder={isLoadingOlder}
          highlightedMessageId={highlightedMessageId}
          onLoadOlder={onLoadOlder}
          onResetToLatest={onResetToLatest}
          onJumpToMessage={onJumpToMessage}
          onReply={setReplyTo}
          onEdit={onEditMessage}
          onDelete={onDeleteMessage}
          onReact={onReactMessage}
          onRetryFailed={onRetryFailed}
        />

        <MessageComposer
          room={room}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          onSendMessage={handleSendWithReply}
          onTyping={onTyping}
          onOpenResourcePicker={() => setResourcePickerOpen(true)}
        />
      </div>

      {showInfoDrawer && (
        <ChatInfoDrawer
          room={room}
          currentUserId={currentUserId}
          onRoomUpdated={onRoomUpdated}
          onLeftRoom={onLeftRoom}
        />
      )}

      {room.type === 'class_group' && (
        <ClassResourcePickerModal
          open={resourcePickerOpen}
          roomId={room.id}
          onOpenChange={setResourcePickerOpen}
          onSelectResource={handleSelectResource}
        />
      )}
    </div>
  );
}
