import type { NotificationItem } from '@/types/notification';

// Determines destination route for a given notification item
export function getNotificationLink(item: NotificationItem): string {
  if (item.targetUrl) {
    return item.targetUrl;
  }

  const { relatedType, relatedId, type } = item;

  if (type === 'class_join_requested' && relatedId) {
    return `/classes/${relatedId}/members`;
  }

  if (relatedType === 'class' && relatedId) {
    return `/classes/${relatedId}`;
  }

  if (relatedType === 'grade' && relatedId) {
    return `/classes/${relatedId}/grades`;
  }

  if (relatedType === 'assignment') {
    return '/classes';
  }

  if (relatedType === 'quiz') {
    return '/quizzes';
  }

  if (relatedType === 'forum') {
    return '/classes';
  }

  if (relatedType === 'grade') {
    return '/classes';
  }

  if (relatedType === 'system') {
    return '/profile';
  }

  return '/classes';
}

// Formats ISO date string into friendly Vietnamese relative time
export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Vừa xong';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} phút trước`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} giờ trước`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} ngày trước`;
  }

  return date.toLocaleDateString('vi-VN');
}

export interface NotificationVisualMeta {
  colorClass: string;
  badgeLabel: string;
}

// Returns visual styling and badge label based on notification event type
export function getNotificationVisualMeta(type: string): NotificationVisualMeta {
  if (type.startsWith('assignment_due') || type.includes('deadline')) {
    return {
      colorClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      badgeLabel: 'Hạn chót',
    };
  }

  if (type.includes('grade')) {
    return {
      colorClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      badgeLabel: 'Điểm số',
    };
  }

  if (type.includes('quiz')) {
    return {
      colorClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      badgeLabel: 'Khảo thí',
    };
  }

  if (type.includes('rejected') || type.includes('banned') || type.includes('locked')) {
    return {
      colorClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      badgeLabel: 'Cảnh báo',
    };
  }

  if (type.includes('meeting')) {
    return {
      colorClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      badgeLabel: 'Lịch học',
    };
  }

  if (type.startsWith('class_')) {
    return {
      colorClass: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      badgeLabel: 'Lớp học',
    };
  }

  return {
    colorClass: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    badgeLabel: 'Hệ thống',
  };
}
