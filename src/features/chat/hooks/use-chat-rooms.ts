'use client';

import useSWR from 'swr';
import type { ChatRoomFilterParams, ChatRoomItem } from '@/types/chat';
import { chatRoomsService } from '../services/chat-rooms.service';

// Manages SWR-backed chat room list, unread counter, and optimistic list updates
export function useChatRooms(
  params: ChatRoomFilterParams = {},
  enabled: boolean = true,
  fallbackData?: ChatRoomItem[],
) {
  const isDefaultQuery = !params.filter || params.filter === 'all';
  const key = enabled ? ['chat-rooms', params.filter ?? 'all', params.search ?? ''] : null;

  const {
    data: rooms = [],
    isLoading,
    mutate,
  } = useSWR<ChatRoomItem[]>(key, () => chatRoomsService.getRooms(params), {
    fallbackData: isDefaultQuery && !params.search ? fallbackData : undefined,
    revalidateOnFocus: false,
  });

  const { data: unreadTotal = 0, mutate: mutateUnread } = useSWR<number>(
    enabled ? 'chat-unread-total' : null,
    () => chatRoomsService.getUnreadTotal(),
    { revalidateOnFocus: true },
  );

  // Updates peer online status across direct rooms in cache
  const updatePresenceInRooms = (userId: string, isOnline: boolean, lastSeenAt: string | null) => {
    void mutate(
      (prev) =>
        (prev ?? []).map((room) => {
          if (room.type === 'direct' && room.peerUser?.id === userId) {
            return { ...room, isOnline, lastSeenAt };
          }
          return room;
        }),
      false,
    );
  };

  // Moves room to top of sidebar and updates preview / unread counter
  const bumpRoomWithMessage = (
    roomId: string,
    msg: ChatRoomItem['lastMessage'],
    incrementUnread: boolean,
  ) => {
    void mutate((prev) => {
      if (!prev) return prev;
      const idx = prev.findIndex((r) => r.id === roomId);
      if (idx === -1) {
        void mutate();
        return prev;
      }
      const target = prev[idx];
      const updated: ChatRoomItem = {
        ...target,
        lastMessage: msg,
        lastMessageAt: msg?.sendAt ?? target.lastMessageAt,
        unreadCount: incrementUnread ? target.unreadCount + 1 : target.unreadCount,
      };
      const rest = prev.filter((r) => r.id !== roomId);
      return [updated, ...rest];
    }, false);
  };

  // Resets unread badge for a room immediately when opened
  const clearRoomUnread = (roomId: string) => {
    void mutate(
      (prev) => (prev ?? []).map((r) => (r.id === roomId ? { ...r, unreadCount: 0 } : r)),
      false,
    );
  };

  return {
    rooms,
    unreadTotal,
    isLoading,
    mutateRooms: mutate,
    mutateUnread,
    updatePresenceInRooms,
    bumpRoomWithMessage,
    clearRoomUnread,
  };
}
