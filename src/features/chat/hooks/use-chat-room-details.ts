'use client';

import useSWR from 'swr';
import type { ChatMemberItem, ChatMessageItem } from '@/types/chat';
import { chatMessagesService } from '../services/chat-messages.service';
import { chatRoomsService } from '../services/chat-rooms.service';

// Fetches room members list when info drawer is open
export function useChatRoomMembers(roomId: string | null, enabled: boolean) {
  const { data: members = [], mutate: mutateMembers } = useSWR<ChatMemberItem[]>(
    enabled && roomId ? ['chat-room-members', roomId] : null,
    () => chatRoomsService.getRoomMembers(roomId!),
    { revalidateOnFocus: false },
  );

  return { members, mutateMembers };
}

// Fetches shared media, files, resources, or links for a room
export function useChatRoomMedia(
  roomId: string | null,
  tab: 'image' | 'file' | 'resource' | 'link',
  enabled: boolean,
) {
  const { data: mediaItems = [] } = useSWR<ChatMessageItem[]>(
    enabled && roomId ? ['chat-room-media', roomId, tab] : null,
    () => chatMessagesService.getRoomMedia(roomId!, tab),
    { revalidateOnFocus: false },
  );

  return { mediaItems };
}
