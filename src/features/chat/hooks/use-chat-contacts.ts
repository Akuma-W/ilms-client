'use client';

import useSWR from 'swr';
import type { ChatContactItem, ChatContactSearchParams } from '@/types/chat';
import { chatRoomsService } from '../services/chat-rooms.service';

// Queries active users across the system with relationship metadata
export function useChatContacts(
  enabled: boolean,
  params: ChatContactSearchParams = {},
  keyPrefix: string = 'chat-contacts',
) {
  const key = enabled
    ? [keyPrefix, params.q ?? '', params.filter ?? 'all', params.limit ?? 30]
    : null;

  const { data: contacts = [], isLoading } = useSWR<ChatContactItem[]>(
    key,
    () => chatRoomsService.searchContacts(params),
    { revalidateOnFocus: false },
  );

  return { contacts, isLoading };
}
