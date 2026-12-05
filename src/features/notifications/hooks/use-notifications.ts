'use client';

import { useEffect, useCallback, useTransition, useMemo } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CLIENT_API_URL } from '@/config';
import { notificationService } from '../services/notification.service';
import type {
  NotificationItemType,
  NotificationListResponse,
  NotificationQuery,
  SseNotificationMessage,
  UnreadCountResponse,
} from '@/types/notification';

const UNREAD_COUNT_KEY = '/notifications/unread-count';
const NOTIFICATIONS_LIST_KEY = (query?: NotificationQuery) =>
  `/notifications?${new URLSearchParams(
    query ? Object.entries(query).map(([k, v]) => [k, String(v)]) : [],
  ).toString()}`;

// Global singleton SSE connection manager to prevent multiple connections and duplicate toasts
type SseSubscriber = (payload: SseNotificationMessage) => void;
const sseSubscribers = new Set<SseSubscriber>();
let globalEventSource: EventSource | null = null;
let sseReconnectTimeout: NodeJS.Timeout | null = null;

function connectGlobalSse() {
  if (typeof window === 'undefined' || globalEventSource) return;

  const streamUrl = `${CLIENT_API_URL}/notifications/stream`;
  try {
    globalEventSource = new EventSource(streamUrl, { withCredentials: true });

    globalEventSource.addEventListener('notification', (event: MessageEvent) => {
      try {
        const payload: SseNotificationMessage = JSON.parse(event.data);

        // Display unified toast alert exactly once across all mounted components
        toast.info(payload.title, {
          description: payload.content,
          duration: 5000,
        });

        // Broadcast to all active subscribers
        sseSubscribers.forEach((subscriber) => {
          try {
            subscriber(payload);
          } catch {
            // Safe fallback for subscriber errors
          }
        });
      } catch {
        // Ignore JSON parsing errors for malformed stream chunks
      }
    });

    globalEventSource.onerror = () => {
      if (globalEventSource) {
        globalEventSource.close();
        globalEventSource = null;
      }
      if (!sseReconnectTimeout && sseSubscribers.size > 0) {
        sseReconnectTimeout = setTimeout(() => {
          sseReconnectTimeout = null;
          connectGlobalSse();
        }, 5000);
      }
    };
  } catch {
    globalEventSource = null;
  }
}

function disconnectGlobalSseIfIdle() {
  if (sseSubscribers.size === 0 && globalEventSource) {
    globalEventSource.close();
    globalEventSource = null;
    if (sseReconnectTimeout) {
      clearTimeout(sseReconnectTimeout);
      sseReconnectTimeout = null;
    }
  }
}

// Custom hook managing notifications stream, SWR cache, and optimistic mutations
export function useNotifications(query?: NotificationQuery) {
  const router = useRouter();
  const { mutate: mutateGlobal } = useSWRConfig();
  const [, startTransition] = useTransition();

  // SWR for unread notifications counter
  const {
    data: unreadData,
    error: unreadError,
    mutate: mutateUnread,
  } = useSWR<UnreadCountResponse>(UNREAD_COUNT_KEY, () => notificationService.getUnreadCount(), {
    revalidateOnFocus: true,
    refreshInterval: 60000,
  });

  // SWR for paginated notification list
  const listKey = NOTIFICATIONS_LIST_KEY(query);
  const {
    data: listData,
    error: listError,
    isLoading: isListLoading,
    mutate: mutateList,
  } = useSWR<NotificationListResponse>(listKey, () => notificationService.getNotifications(query), {
    revalidateOnFocus: true,
  });

  // Real-time Server-Sent Events (SSE) listener subscribed to the shared singleton
  useEffect(() => {
    const handleSseMessage: SseSubscriber = (payload) => {
      // Optimistically increment unread counter
      void mutateUnread((prev) => ({ unreadCount: (prev?.unreadCount ?? 0) + 1 }), false);

      // Optimistically prepend to active list with strict deduplication
      const newItem: NotificationItemType = {
        id: payload.id,
        title: payload.title,
        content: payload.content,
        type: payload.type,
        relatedType: payload.relatedType,
        relatedId: payload.relatedId,
        targetUrl: payload.targetUrl ?? null,
        isRead: false,
        createdAt: payload.createdAt,
        actor: payload.actor,
      };

      void mutateList((prev) => {
        if (!prev) return prev;
        if (prev.items.some((item) => item.id === newItem.id)) {
          return prev;
        }
        return {
          ...prev,
          items: [newItem, ...prev.items],
          total: prev.total + 1,
        };
      }, false);

      // Invalidate class & enrollment caches if membership changed
      if (payload.type.startsWith('class_join_') || payload.relatedType === 'class') {
        void mutateGlobal(
          (key) =>
            typeof key === 'string' && (key.includes('/enrollments') || key.includes('/classes')),
        );
        router.refresh();
      }

      // Invalidate assignment & quiz deadlines so widgets update immediately
      if (
        payload.type === 'assignment_due_soon' ||
        payload.relatedType === 'assignment' ||
        payload.relatedType === 'quiz'
      ) {
        void mutateGlobal(
          (key) =>
            typeof key === 'string' && (key.includes('/assignments') || key.includes('/quizzes')),
        );
      }
    };

    sseSubscribers.add(handleSseMessage);
    connectGlobalSse();

    return () => {
      sseSubscribers.delete(handleSseMessage);
      disconnectGlobalSseIfIdle();
    };
  }, [mutateUnread, mutateList, mutateGlobal, router]);

  // Marks a specific notification as read with optimistic UI update
  const markAsRead = useCallback(
    async (id: string) => {
      startTransition(() => {
        void mutateUnread(
          (prev) => ({
            unreadCount: Math.max(0, (prev?.unreadCount ?? 1) - 1),
          }),
          false,
        );

        void mutateList((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
          };
        }, false);
      });

      try {
        await notificationService.markAsRead(id);
      } finally {
        void mutateUnread();
        void mutateList();
      }
    },
    [mutateUnread, mutateList],
  );

  // Marks all notifications as read with optimistic UI update
  const markAllAsRead = useCallback(async () => {
    startTransition(() => {
      void mutateUnread({ unreadCount: 0 }, false);

      void mutateList((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((item) => ({ ...item, isRead: true })),
        };
      }, false);
    });

    try {
      await notificationService.markAllAsRead();
    } finally {
      void mutateUnread();
      void mutateList();
    }
  }, [mutateUnread, mutateList]);

  // Deletes an individual notification with optimistic UI update
  const deleteNotification = useCallback(
    async (id: string) => {
      let wasUnread = false;

      startTransition(() => {
        void mutateList((prev) => {
          if (!prev) return prev;
          const target = prev.items.find((item) => item.id === id);
          if (target && !target.isRead) {
            wasUnread = true;
          }
          return {
            ...prev,
            items: prev.items.filter((item) => item.id !== id),
            total: Math.max(0, prev.total - 1),
          };
        }, false);

        if (wasUnread) {
          void mutateUnread(
            (prev) => ({
              unreadCount: Math.max(0, (prev?.unreadCount ?? 1) - 1),
            }),
            false,
          );
        }
      });

      try {
        await notificationService.deleteNotification(id);
        toast.success('Đã xóa thông báo');
      } catch {
        toast.error('Không thể xóa thông báo');
      } finally {
        void mutateUnread();
        void mutateList();
      }
    },
    [mutateUnread, mutateList],
  );

  // Clears all notifications with optimistic UI update
  const clearAllNotifications = useCallback(async () => {
    startTransition(() => {
      void mutateUnread({ unreadCount: 0 }, false);
      void mutateList((prev) => (prev ? { ...prev, items: [], total: 0 } : prev), false);
    });

    try {
      await notificationService.clearAllNotifications();
      toast.success('Đã xóa tất cả thông báo');
    } catch {
      toast.error('Không thể xóa tất cả thông báo');
    } finally {
      void mutateUnread();
      void mutateList();
    }
  }, [mutateUnread, mutateList]);

  // Deduplicate notifications array by item.id to guarantee zero visual duplicate renders
  const notifications = useMemo(() => {
    const rawItems = listData?.items ?? [];
    const seen = new Set<string>();
    return rawItems.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [listData?.items]);

  return {
    unreadCount: unreadData?.unreadCount ?? 0,
    notifications,
    total: listData?.total ?? 0,
    page: listData?.page ?? 1,
    totalPages: listData?.totalPages ?? 1,
    isLoading: isListLoading,
    isError: Boolean(unreadError || listError),
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    refresh: () => {
      void mutateUnread();
      void mutateList();
    },
  };
}
