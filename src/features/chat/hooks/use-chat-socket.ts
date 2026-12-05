'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { getChatSocket } from '@/lib/socket';
import type { ChatMessageItem, SendChatMessageInput } from '@/types/chat';

const WS_ACK_TIMEOUT_MS = 10000;

export interface ChatWsAck<T = unknown> {
  ok: boolean;
  data?: T;
  message?: string;
  clientMessageId?: string;
}

export interface ChatSocketHandlers {
  onInit?: (unreadTotal: number) => void;
  onReconnect?: () => void;
  onError?: (message: string) => void;
  onNewMessage?: (msg: ChatMessageItem) => void;
  onMessageUpdated?: (msg: ChatMessageItem) => void;
  onMessageDeleted?: (msg: ChatMessageItem) => void;
  onReactionUpdated?: (msg: ChatMessageItem) => void;
  onRoomUpdated?: (payload: { roomId: string; lastMessage: ChatMessageItem }) => void;
  onPresenceUpdate?: (payload: {
    userId: string;
    isOnline: boolean;
    lastSeenAt: string | null;
  }) => void;
  onTypingStatus?: (payload: {
    roomId: string;
    userId: string;
    fullName: string;
    isTyping: boolean;
  }) => void;
  onReadReceipt?: (payload: {
    roomId: string;
    userId: string;
    lastReadMessageId: string | null;
    lastReadAt: string;
  }) => void;
  onUnreadSync?: (payload: { roomId: string; unreadTotal: number }) => void;
}

// Manages /chat Socket.IO lifecycle, event subscriptions, and throttled emitters
export function useChatSocket(enabled: boolean, handlers: ChatSocketHandlers) {
  const [isConnected, setIsConnected] = useState(false);
  const handlersRef = useRef(handlers);
  const lastTypingEmitRef = useRef(0);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;

    const socket = getChatSocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit('chat:init', {}, (ack?: ChatWsAck<{ unreadTotal: number }>) => {
        if (ack?.ok && ack.data) {
          handlersRef.current.onInit?.(ack.data.unreadTotal);
        }
      });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleReconnect = () => {
      handlersRef.current.onReconnect?.();
    };

    const onNewMessage = (msg: ChatMessageItem) => handlersRef.current.onNewMessage?.(msg);
    const onMessageUpdated = (msg: ChatMessageItem) => handlersRef.current.onMessageUpdated?.(msg);
    const onMessageDeleted = (msg: ChatMessageItem) => handlersRef.current.onMessageDeleted?.(msg);
    const onReactionUpdated = (msg: ChatMessageItem) =>
      handlersRef.current.onReactionUpdated?.(msg);
    const onRoomUpdated = (p: { roomId: string; lastMessage: ChatMessageItem }) =>
      handlersRef.current.onRoomUpdated?.(p);
    const onPresenceUpdate = (p: {
      userId: string;
      isOnline: boolean;
      lastSeenAt: string | null;
    }) => handlersRef.current.onPresenceUpdate?.(p);
    const onTypingStatus = (p: {
      roomId: string;
      userId: string;
      fullName: string;
      isTyping: boolean;
    }) => handlersRef.current.onTypingStatus?.(p);
    const onReadReceipt = (p: {
      roomId: string;
      userId: string;
      lastReadMessageId: string | null;
      lastReadAt: string;
    }) => handlersRef.current.onReadReceipt?.(p);
    const onUnreadSync = (p: { roomId: string; unreadTotal: number }) =>
      handlersRef.current.onUnreadSync?.(p);
    const onSocketError = (payload: { message?: string } | string) => {
      const msg = typeof payload === 'string' ? payload : payload?.message;
      if (msg) handlersRef.current.onError?.(msg);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.io.on('reconnect', handleReconnect);
    socket.on('error', onSocketError);
    socket.on('chat:new_message', onNewMessage);
    socket.on('chat:message_updated', onMessageUpdated);
    socket.on('chat:message_deleted', onMessageDeleted);
    socket.on('chat:reaction_updated', onReactionUpdated);
    socket.on('chat:room_updated', onRoomUpdated);
    socket.on('chat:presence_update', onPresenceUpdate);
    socket.on('chat:typing_status', onTypingStatus);
    socket.on('chat:read_receipt', onReadReceipt);
    socket.on('chat:unread_sync', onUnreadSync);

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.io.off('reconnect', handleReconnect);
      socket.off('error', onSocketError);
      socket.off('chat:new_message', onNewMessage);
      socket.off('chat:message_updated', onMessageUpdated);
      socket.off('chat:message_deleted', onMessageDeleted);
      socket.off('chat:reaction_updated', onReactionUpdated);
      socket.off('chat:room_updated', onRoomUpdated);
      socket.off('chat:presence_update', onPresenceUpdate);
      socket.off('chat:typing_status', onTypingStatus);
      socket.off('chat:read_receipt', onReadReceipt);
      socket.off('chat:unread_sync', onUnreadSync);
    };
  }, [enabled]);

  // Joins a Socket.IO chat room channel
  const emitJoinRoom = useCallback((roomId: string) => {
    socketRef.current?.emit('chat:join_room', { roomId });
  }, []);

  // Leaves a Socket.IO chat room channel
  const emitLeaveRoom = useCallback((roomId: string) => {
    socketRef.current?.emit('chat:leave_room', { roomId });
  }, []);

  // Sends a message over WebSocket and resolves with server ACK or timeout failure
  const sendMessageWithAck = useCallback(
    (roomId: string, payload: SendChatMessageInput): Promise<ChatWsAck<ChatMessageItem>> => {
      return new Promise((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, message: 'Chưa kết nối máy chủ chat' });
          return;
        }
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          resolve({ ok: false, message: 'Mất kết nối hoặc hết thời gian chờ phản hồi' });
        }, WS_ACK_TIMEOUT_MS);

        socket.emit(
          'chat:send_message',
          { roomId, ...payload },
          (ack?: ChatWsAck<ChatMessageItem>) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(ack ?? { ok: false, message: 'Không nhận được phản hồi từ máy chủ' });
          },
        );
      });
    },
    [],
  );

  // Emits a message edit request with server ACK and timeout guard
  const emitEditMessage = useCallback(
    (roomId: string, messageId: string, content: string): Promise<ChatWsAck<ChatMessageItem>> => {
      return new Promise((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, message: 'Mất kết nối máy chủ chat' });
          return;
        }
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          resolve({ ok: false, message: 'Hết thời gian chờ phản hồi từ máy chủ' });
        }, WS_ACK_TIMEOUT_MS);

        socket.emit(
          'chat:edit_message',
          { roomId, messageId, content },
          (ack?: ChatWsAck<ChatMessageItem>) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(ack ?? { ok: false });
          },
        );
      });
    },
    [],
  );

  // Emits a message recall request with server ACK and timeout guard
  const emitDeleteMessage = useCallback(
    (roomId: string, messageId: string): Promise<ChatWsAck<ChatMessageItem>> => {
      return new Promise((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, message: 'Mất kết nối máy chủ chat' });
          return;
        }
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          resolve({ ok: false, message: 'Hết thời gian chờ phản hồi từ máy chủ' });
        }, WS_ACK_TIMEOUT_MS);

        socket.emit(
          'chat:delete_message',
          { roomId, messageId },
          (ack?: ChatWsAck<ChatMessageItem>) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(ack ?? { ok: false });
          },
        );
      });
    },
    [],
  );

  // Emits an emoji reaction toggle event
  const emitReact = useCallback((roomId: string, messageId: string, reaction: string) => {
    socketRef.current?.emit('chat:react', { roomId, messageId, reaction });
  }, []);

  // Emits throttled typing indicator events (max once per 1.8s)
  const emitTyping = useCallback((roomId: string, isTyping: boolean) => {
    const now = Date.now();
    if (isTyping && now - lastTypingEmitRef.current < 1800) return;
    if (isTyping) lastTypingEmitRef.current = now;
    socketRef.current?.emit('chat:typing', { roomId, isTyping });
  }, []);

  // Emits read receipt synchronization event
  const emitMarkRead = useCallback((roomId: string, lastReadMessageId?: string) => {
    socketRef.current?.emit('chat:mark_read', { roomId, lastReadMessageId });
  }, []);

  return {
    isConnected,
    emitJoinRoom,
    emitLeaveRoom,
    sendMessageWithAck,
    emitEditMessage,
    emitDeleteMessage,
    emitReact,
    emitTyping,
    emitMarkRead,
  };
}
