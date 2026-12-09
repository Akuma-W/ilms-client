export interface NotificationActor {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface NotificationItemType {
  id: string;
  title: string;
  content: string;
  type: string;
  relatedType?: string | null;
  relatedId?: string | null;
  targetUrl?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  actor?: NotificationActor | null;
}

export interface NotificationListResponse {
  items: NotificationItemType[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface NotificationQuery {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export interface SseNotificationMessage {
  id: string;
  title: string;
  content: string;
  type: string;
  relatedType?: string | null;
  relatedId?: string | null;
  targetUrl?: string | null;
  createdAt: string;
  actor?: NotificationActor | null;
}

export type UrgentAlertType = 'assignment' | 'quiz' | 'grading' | 'forum' | 'meeting';

export interface UrgentAlertItem {
  id: string;
  type: UrgentAlertType;
  title: string;
  classId: string;
  className: string;
  deadline?: string | null;
  dueHours?: number | null;
  pendingCount?: number | null;
  actionUrl: string;
  urgencyLevel: 'high' | 'medium';
}

export interface UrgentAlertsResponse {
  items: UrgentAlertItem[];
  total: number;
}

export type EmailNotificationCategoryKey =
  | 'classMembership'
  | 'assignmentsAndGrades'
  | 'deadlinesAndReminders'
  | 'discussionsAndMessages'
  | 'systemAnnouncements';

export interface EmailNotificationCategories {
  classMembership: boolean;
  assignmentsAndGrades: boolean;
  deadlinesAndReminders: boolean;
  discussionsAndMessages: boolean;
  systemAnnouncements: boolean;
}

export interface EmailNotificationPreferences {
  emailEnabled: boolean;
  categories: EmailNotificationCategories;
  updatedAt?: string | null;
}

export interface UpdateEmailPreferencesPayload {
  emailEnabled?: boolean;
  categories?: Partial<EmailNotificationCategories>;
}
