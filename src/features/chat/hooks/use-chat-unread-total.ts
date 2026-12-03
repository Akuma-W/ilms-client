'use client';

import useSWR from 'swr';
import { chatRoomsService } from '../services/chat-rooms.service';

// Subscribes to global unread chat count with periodic polling
export function useChatUnreadTotal(refreshIntervalMs: number = 30000) {
  const { data: unreadTotal = 0, mutate } = useSWR<number>(
    'chat-unread-total',
    () => chatRoomsService.getUnreadTotal(),
    { refreshInterval: refreshIntervalMs, revalidateOnFocus: true },
  );

  return { unreadTotal, mutateUnreadTotal: mutate };
}
