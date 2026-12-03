import { serverApiClient } from '@/lib/api/server-api-client';
import type { ChatRoomItem } from '@/types/chat';

export const chatRoomsServerService = {
  // Prefetches initial chat rooms on the server for SSR hydration
  async getInitialRooms(): Promise<ChatRoomItem[]> {
    const res = await serverApiClient<ChatRoomItem[]>('/chat/rooms');
    if (!res.success || !res.data) return [];
    if (Array.isArray(res.data)) return res.data;
    if (typeof res.data === 'object') return Object.values(res.data) as ChatRoomItem[];
    return [];
  },
};
