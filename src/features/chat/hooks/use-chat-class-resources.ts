'use client';

import useSWR from 'swr';
import type { ChatClassResourceOption, ChatResourceType } from '@/types/chat';
import { chatMessagesService } from '../services/chat-messages.service';

// Queries shareable classroom resources for a class_group room
export function useChatClassResources(
  roomId: string | null,
  enabled: boolean,
  params: { type?: ChatResourceType; search?: string } = {},
) {
  const key =
    enabled && roomId
      ? ['chat-class-resources', roomId, params.type ?? 'all', params.search ?? '']
      : null;

  const { data: resources = [], isLoading } = useSWR<ChatClassResourceOption[]>(
    key,
    () => chatMessagesService.getClassResources(roomId!, params),
    { revalidateOnFocus: false },
  );

  return { resources, isLoading };
}
