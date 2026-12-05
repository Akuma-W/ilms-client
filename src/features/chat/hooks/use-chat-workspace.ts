'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type {
  ChatMessageItem,
  ChatRoomFilterParams,
  ChatRoomItem,
  ChatTypingUser,
  SendChatMessageInput,
} from '@/types/chat';
import { chatRoomsService } from '../services/chat-rooms.service';
import { translateChatErrorMessage } from '../utils/chat-format.util';
import { useChatMessages } from './use-chat-messages';
import { useChatRooms } from './use-chat-rooms';
import { useChatSocket } from './use-chat-socket';

interface UseChatWorkspaceParams {
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string | null;
  currentUserRole: string;
  initialRooms?: ChatRoomItem[];
  initialRoomId: string | null;
  initialClassId: string | null;
}

// Coordinates room selection, socket events, deep links, and optimistic messaging for /chats
export function useChatWorkspace({
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole,
  initialRooms,
  initialRoomId,
  initialClassId,
}: UseChatWorkspaceParams) {
  const [filter, setFilter] = useState<NonNullable<ChatRoomFilterParams['filter']>>('all');
  const [search, setSearch] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<ChatRoomItem | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [typingUsers, setTypingUsers] = useState<ChatTypingUser[]>([]);
  const initializedQueryRef = useRef(false);

  const {
    rooms,
    isLoading: isLoadingRooms,
    mutateRooms,
    mutateUnread,
    updatePresenceInRooms,
    bumpRoomWithMessage,
    clearRoomUnread,
  } = useChatRooms({ filter, search }, true, initialRooms);

  const messageState = useChatMessages(selectedRoom?.id ?? null);
  const {
    loadInitial,
    jumpToMessage,
    catchUpAfterReconnect,
    appendOrReplaceMessage,
    addOptimisticMessage,
    markOptimisticFailed,
    updateMessageInList,
    updateReadReceipt,
  } = messageState;

  const {
    isConnected,
    emitJoinRoom,
    emitLeaveRoom,
    sendMessageWithAck,
    emitEditMessage,
    emitDeleteMessage,
    emitReact,
    emitTyping,
    emitMarkRead,
  } = useChatSocket(true, {
    onInit: (total) => void mutateUnread(total, false),
    onReconnect: () => {
      if (selectedRoom) {
        emitJoinRoom(selectedRoom.id);
        void catchUpAfterReconnect();
      }
      void mutateRooms();
    },
    onError: (msg) => {
      toast.error(translateChatErrorMessage(msg));
    },
    onNewMessage: (msg) => {
      if (selectedRoom?.id === msg.roomId) {
        appendOrReplaceMessage(msg, msg.clientMessageId);
        if (msg.senderUserId !== currentUserId) emitMarkRead(msg.roomId, msg.id);
      }
    },
    onMessageUpdated: (msg) => {
      if (selectedRoom?.id === msg.roomId) updateMessageInList(msg);
    },
    onMessageDeleted: (msg) => {
      if (selectedRoom?.id === msg.roomId) updateMessageInList(msg);
    },
    onReactionUpdated: (msg) => {
      if (selectedRoom?.id === msg.roomId) updateMessageInList(msg);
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
        selectedRoom?.id !== payload.roomId && payload.lastMessage.senderUserId !== currentUserId,
      );
    },
    onPresenceUpdate: (p) => updatePresenceInRooms(p.userId, p.isOnline, p.lastSeenAt),
    onTypingStatus: (p) => {
      if (selectedRoom?.id !== p.roomId || p.userId === currentUserId) return;
      setTypingUsers((prev) => {
        if (p.isTyping) {
          return prev.some((u) => u.userId === p.userId)
            ? prev
            : [...prev, { userId: p.userId, fullName: p.fullName }];
        }
        return prev.filter((u) => u.userId !== p.userId);
      });
    },
    onReadReceipt: (p) => {
      if (selectedRoom?.id === p.roomId) {
        updateReadReceipt(p.userId, p.lastReadMessageId, p.lastReadAt);
      }
    },
    onUnreadSync: (p) => void mutateUnread(p.unreadTotal, false),
  });

  // Switches active room, joins Socket.IO channel, and loads initial messages
  const selectRoom = useCallback(
    async (room: ChatRoomItem) => {
      if (selectedRoom?.id && selectedRoom.id !== room.id) {
        emitLeaveRoom(selectedRoom.id);
      }
      setSelectedRoom(room);
      setMobileShowChat(true);
      setTypingUsers([]);
      emitJoinRoom(room.id);
      clearRoomUnread(room.id);
      const res = await loadInitial(room.id);
      const latestId = res.items[res.items.length - 1]?.id;
      emitMarkRead(room.id, latestId);
    },
    [clearRoomUnread, emitJoinRoom, emitLeaveRoom, emitMarkRead, loadInitial, selectedRoom],
  );

  useEffect(() => {
    if (initializedQueryRef.current) return;
    if (initialClassId) {
      initializedQueryRef.current = true;
      void chatRoomsService.getOrCreateClassRoom(initialClassId).then((res) => {
        if (res.success && res.data) {
          void mutateRooms();
          void selectRoom(res.data);
        } else {
          toast.error(res.message || 'Không thể mở phòng chat lớp học');
        }
      });
      return;
    }

    if (initialRoomId && rooms.length > 0) {
      const target = rooms.find((r) => r.id === initialRoomId);
      if (target) {
        initializedQueryRef.current = true;
        void Promise.resolve().then(() => selectRoom(target));
      }
    }
  }, [initialClassId, initialRoomId, mutateRooms, rooms, selectRoom]);

  // Sends an optimistic message (reusing clientMessageId on retries) and reconciles ACK
  const handleSendMessage = async (payload: SendChatMessageInput) => {
    if (!selectedRoom) return;
    const clientMessageId =
      payload.clientMessageId || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    addOptimisticMessage({
      id: clientMessageId,
      clientMessageId,
      roomId: selectedRoom.id,
      senderMemberId: 'me',
      senderUserId: currentUserId,
      senderName: currentUserName,
      senderAvatarUrl: currentUserAvatar,
      senderRole: currentUserRole,
      senderRoomRole: selectedRoom.myRole,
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

    const ack = await sendMessageWithAck(selectedRoom.id, { ...payload, clientMessageId });
    if (ack.ok && ack.data) {
      appendOrReplaceMessage(ack.data, clientMessageId);
    } else {
      markOptimisticFailed(clientMessageId);
      toast.error(translateChatErrorMessage(ack.message, 'Gửi tin nhắn thất bại'));
    }
  };

  // Retries sending a previously failed optimistic message preserving clientMessageId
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

  // Edits a message in the active room via WebSocket
  const handleEditMessage = async (messageId: string, content: string) => {
    if (!selectedRoom) return;
    const ack = await emitEditMessage(selectedRoom.id, messageId, content);
    if (!ack.ok) {
      toast.error(translateChatErrorMessage(ack.message, 'Không thể chỉnh sửa tin nhắn'));
    }
  };

  // Recalls a message in the active room via WebSocket
  const handleDeleteMessage = async (messageId: string) => {
    if (!selectedRoom) return;
    const ack = await emitDeleteMessage(selectedRoom.id, messageId);
    if (!ack.ok) {
      toast.error(translateChatErrorMessage(ack.message, 'Không thể thu hồi tin nhắn'));
    }
  };

  // Clears selected room when current user leaves a group
  const handleLeftRoom = (roomId: string) => {
    if (selectedRoom?.id === roomId) {
      setSelectedRoom(null);
      setMobileShowChat(false);
    }
    void mutateRooms();
  };

  return {
    ...messageState,
    filter,
    setFilter,
    search,
    setSearch,
    rooms,
    isLoadingRooms,
    mutateRooms,
    selectedRoom,
    isConnected,
    mobileShowChat,
    setMobileShowChat,
    typingUsers,
    selectRoom,
    handleSendMessage,
    handleRetryFailed,
    handleEditMessage,
    handleDeleteMessage,
    handleLeftRoom,
    jumpToMessage: (msgId: string) => void jumpToMessage(msgId),
    reactToMessage: (msgId: string, emoji: string) => {
      if (selectedRoom) emitReact(selectedRoom.id, msgId, emoji);
    },
    emitRoomTyping: (isTyping: boolean) => {
      if (selectedRoom) emitTyping(selectedRoom.id, isTyping);
    },
    resetToLatest: async () => {
      if (selectedRoom) await loadInitial(selectedRoom.id);
    },
  };
}
