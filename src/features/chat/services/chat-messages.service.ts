import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  ChatActionResult,
  ChatClassResourceOption,
  ChatMessageItem,
  ChatMessageListResponse,
  ChatResourceType,
  SendChatMessageInput,
} from '@/types/chat';

// Safely normalizes array or indexed-object payloads into a typed array
function extractArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') return Object.values(data) as T[];
  return [];
}

export const chatMessagesService = {
  // Fetches paginated messages and read receipts for a chat room
  async getMessages(
    roomId: string,
    params: { before?: string; after?: string; around?: string; limit?: number } = {},
  ): Promise<ChatMessageListResponse> {
    const query = new URLSearchParams();
    if (params.before) query.set('before', params.before);
    if (params.after) query.set('after', params.after);
    if (params.around) query.set('around', params.around);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();

    const res = await clientApiClient<ChatMessageListResponse>(
      `/chat/rooms/${roomId}/messages${qs ? `?${qs}` : ''}`,
    );

    if (!res.success || !res.data) {
      return { items: [], hasMoreBefore: false, hasMoreAfter: false, readReceipts: [] };
    }

    return {
      items: extractArray<ChatMessageItem>(res.data.items),
      hasMoreBefore: Boolean(res.data.hasMoreBefore),
      hasMoreAfter: Boolean(res.data.hasMoreAfter),
      readReceipts: extractArray(res.data.readReceipts),
    };
  },

  // Searches messages matching keyword q inside a chat room
  async searchMessages(roomId: string, q: string): Promise<ChatMessageItem[]> {
    const res = await clientApiClient<ChatMessageItem[]>(
      `/chat/rooms/${roomId}/messages/search?q=${encodeURIComponent(q)}`,
    );
    if (!res.success || !res.data) return [];
    return extractArray<ChatMessageItem>(res.data);
  },

  // Lists shared media, files, resources, or links inside a chat room
  async getRoomMedia(
    roomId: string,
    type?: 'image' | 'file' | 'resource' | 'link',
  ): Promise<ChatMessageItem[]> {
    const qs = type ? `?type=${type}` : '';
    const res = await clientApiClient<ChatMessageItem[]>(
      `/chat/rooms/${roomId}/messages/media${qs}`,
    );
    if (!res.success || !res.data) return [];
    return extractArray<ChatMessageItem>(res.data);
  },

  // Lists shareable classroom resources for a class_group chat room
  async getClassResources(
    roomId: string,
    params: { type?: ChatResourceType; search?: string } = {},
  ): Promise<ChatClassResourceOption[]> {
    const query = new URLSearchParams();
    if (params.type) query.set('type', params.type);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();

    const res = await clientApiClient<ChatClassResourceOption[]>(
      `/chat/rooms/${roomId}/messages/class-resources${qs ? `?${qs}` : ''}`,
    );
    if (!res.success || !res.data) return [];
    return extractArray<ChatClassResourceOption>(res.data);
  },

  // Sends a message via REST fallback when WebSocket delivery fails
  async sendMessageRest(
    roomId: string,
    payload: SendChatMessageInput,
  ): Promise<ChatActionResult<ChatMessageItem>> {
    const res = await clientApiClient<ChatMessageItem>(`/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      success: Boolean(res.success && res.data),
      data: res.data ?? null,
      message: res.message,
    };
  },

  // Marks messages in a room as read up to lastReadMessageId
  async markAsRead(roomId: string, lastReadMessageId?: string): Promise<void> {
    await clientApiClient(`/chat/rooms/${roomId}/messages/read`, {
      method: 'PATCH',
      body: JSON.stringify({ lastReadMessageId }),
    });
  },

  // Fetches an authorized presigned download URL for a message attachment
  async getAttachmentUrl(roomId: string, messageId: string): Promise<string | null> {
    const res = await clientApiClient<{ url: string }>(
      `/chat/rooms/${roomId}/messages/${messageId}/attachment-url`,
    );
    return res.success && res.data?.url ? res.data.url : null;
  },
};
