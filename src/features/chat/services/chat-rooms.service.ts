import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  ChatActionResult,
  ChatContactItem,
  ChatContactSearchParams,
  ChatMemberItem,
  ChatMemberRole,
  ChatRoomFilterParams,
  ChatRoomItem,
} from '@/types/chat';

// Safely normalizes array or indexed-object payloads into a typed array
function extractArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') return Object.values(data) as T[];
  return [];
}

export const chatRoomsService = {
  // Fetches all chat rooms joined by the current user with optional filters
  async getRooms(params: ChatRoomFilterParams = {}): Promise<ChatRoomItem[]> {
    const query = new URLSearchParams();
    if (params.filter) query.set('filter', params.filter);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();

    const res = await clientApiClient<ChatRoomItem[]>(`/chat/rooms${qs ? `?${qs}` : ''}`, {
      ignoreAuthError: true,
    });
    if (!res.success || !res.data) return [];
    return extractArray<ChatRoomItem>(res.data);
  },

  // Fetches total unread message count across all joined chat rooms
  async getUnreadTotal(): Promise<number> {
    const res = await clientApiClient<{ unreadTotal: number }>('/chat/rooms/unread-total', {
      ignoreAuthError: true,
    });
    if (!res.success || !res.data) return 0;
    return res.data.unreadTotal ?? 0;
  },

  // Searches active users across the system with relationship metadata
  async searchContacts(params: ChatContactSearchParams = {}): Promise<ChatContactItem[]> {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.filter) query.set('filter', params.filter);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();

    const res = await clientApiClient<ChatContactItem[]>(
      `/chat/contacts/search${qs ? `?${qs}` : ''}`,
    );
    if (!res.success || !res.data) return [];
    return extractArray<ChatContactItem>(res.data);
  },

  // Opens or creates a 1-1 direct chat room with targetUserId
  async openDirectRoom(targetUserId: string): Promise<ChatActionResult<ChatRoomItem>> {
    const res = await clientApiClient<ChatRoomItem>('/chat/rooms/direct', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    });
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Lazily opens or syncs the group chat room for a classroom
  async getOrCreateClassRoom(classId: string): Promise<ChatActionResult<ChatRoomItem>> {
    const res = await clientApiClient<ChatRoomItem>(`/chat/rooms/class/${classId}`);
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Creates a custom multi-user group chat room
  async createGroupRoom(
    name: string,
    memberIds: string[],
  ): Promise<ChatActionResult<ChatRoomItem>> {
    const res = await clientApiClient<ChatRoomItem>('/chat/rooms/groups', {
      method: 'POST',
      body: JSON.stringify({ name, memberIds }),
    });
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Lists members of a chat room with online status
  async getRoomMembers(roomId: string): Promise<ChatMemberItem[]> {
    const res = await clientApiClient<ChatMemberItem[]>(`/chat/rooms/${roomId}/members`);
    if (!res.success || !res.data) return [];
    return extractArray<ChatMemberItem>(res.data);
  },

  // Renames a custom group chat room
  async updateGroupRoom(roomId: string, name: string): Promise<ChatActionResult<ChatRoomItem>> {
    const res = await clientApiClient<ChatRoomItem>(`/chat/rooms/${roomId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Adds members to a custom group chat room
  async addGroupMembers(
    roomId: string,
    memberIds: string[],
  ): Promise<ChatActionResult<ChatMemberItem[]>> {
    const res = await clientApiClient<ChatMemberItem[]>(`/chat/rooms/${roomId}/members`, {
      method: 'POST',
      body: JSON.stringify({ memberIds }),
    });
    return {
      success: Boolean(res.success && res.data),
      data: res.data ? extractArray<ChatMemberItem>(res.data) : [],
      message: res.message,
    };
  },

  // Updates a member's role inside a custom group room
  async updateMemberRole(
    roomId: string,
    targetUserId: string,
    role: ChatMemberRole,
  ): Promise<ChatActionResult<ChatMemberItem>> {
    const res = await clientApiClient<ChatMemberItem>(
      `/chat/rooms/${roomId}/members/${targetUserId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
    );
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Removes a member from a custom group chat room
  async removeGroupMember(
    roomId: string,
    targetUserId: string,
  ): Promise<ChatActionResult<boolean>> {
    const res = await clientApiClient<{ removed: boolean }>(
      `/chat/rooms/${roomId}/members/${targetUserId}`,
      { method: 'DELETE' },
    );
    return {
      success: Boolean(res.success),
      data: Boolean(res.success),
      message: res.message,
    };
  },

  // Leaves a custom group chat room
  async leaveGroupRoom(roomId: string): Promise<ChatActionResult<boolean>> {
    const res = await clientApiClient<{ left: boolean }>(`/chat/rooms/${roomId}/leave`, {
      method: 'POST',
    });
    return {
      success: Boolean(res.success),
      data: Boolean(res.success),
      message: res.message,
    };
  },
};
