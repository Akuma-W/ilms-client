import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  EmailNotificationPreferences,
  NotificationItemType,
  NotificationListResponse,
  NotificationQuery,
  UnreadCountResponse,
  UpdateEmailPreferencesPayload,
  UrgentAlertItem,
  UrgentAlertsResponse,
} from '@/types/notification';

export const notificationService = {
  // Fetches paginated notification list with optional read-status filter
  async getNotifications(query?: NotificationQuery): Promise<NotificationListResponse> {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', String(query.page));
    if (query?.limit) params.append('limit', String(query.limit));
    if (query?.isRead !== undefined) params.append('isRead', String(query.isRead));

    const queryString = params.toString();
    const endpoint = `/notifications${queryString ? `?${queryString}` : ''}`;

    const res = await clientApiClient<NotificationListResponse>(endpoint);

    const payload = res.data;
    const rawItems = payload?.items;
    const items: NotificationItemType[] = Array.isArray(rawItems)
      ? rawItems
      : typeof rawItems === 'object' && rawItems !== null
        ? Object.values(rawItems)
        : [];

    return {
      items,
      total: payload?.total ?? items.length,
      page: payload?.page ?? (query?.page || 1),
      limit: payload?.limit ?? (query?.limit || 20),
      totalPages: payload?.totalPages ?? 1,
    };
  },

  // Fetches total count of unread notifications for current user
  async getUnreadCount(): Promise<UnreadCountResponse> {
    const res = await clientApiClient<UnreadCountResponse>('/notifications/unread-count');
    return {
      unreadCount: res.data?.unreadCount ?? 0,
    };
  },

  // Marks a single notification as read by its delivery id
  async markAsRead(id: string): Promise<void> {
    await clientApiClient(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  // Marks all unread notifications as read for current user
  async markAllAsRead(): Promise<void> {
    await clientApiClient('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  // Deletes an individual notification by delivery id
  async deleteNotification(id: string): Promise<void> {
    await clientApiClient(`/notifications/${id}`, {
      method: 'DELETE',
    });
  },

  // Clears all notifications for current user
  async clearAllNotifications(): Promise<void> {
    await clientApiClient('/notifications/clear-all', {
      method: 'DELETE',
    });
  },

  // Fetches urgent action alerts (< 24h student deadlines or > 24h teacher operational tasks)
  async getUrgentAlerts(classId?: string): Promise<UrgentAlertsResponse> {
    const endpoint = `/notifications/urgent-alerts${classId ? `?classId=${classId}` : ''}`;
    const res = await clientApiClient<UrgentAlertsResponse>(endpoint);

    const payload = res.data;
    const rawItems = payload?.items;
    const items: UrgentAlertItem[] = Array.isArray(rawItems)
      ? rawItems
      : typeof rawItems === 'object' && rawItems !== null
        ? Object.values(rawItems)
        : [];

    return {
      items,
      total: payload?.total ?? items.length,
    };
  },

  // Fetches email notification preferences for the authenticated user
  async getEmailPreferences(): Promise<EmailNotificationPreferences> {
    const res = await clientApiClient<EmailNotificationPreferences>('/notifications/preferences');
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể tải cài đặt thông báo Email');
    }
    return res.data;
  },

  // Updates email notification preferences for the authenticated user
  async updateEmailPreferences(
    payload: UpdateEmailPreferencesPayload,
  ): Promise<EmailNotificationPreferences> {
    const res = await clientApiClient<EmailNotificationPreferences>('/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể cập nhật cài đặt thông báo Email');
    }
    return res.data;
  },
};
