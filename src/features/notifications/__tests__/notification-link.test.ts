import { describe, it, expect } from 'vitest';
import {
  getNotificationLink,
  getNotificationVisualMeta,
  getRelativeTime,
} from '../utils/notification-link.util';
import type { NotificationItemType } from '@/types/notification';

describe('Notification Utils Unit Tests', () => {
  describe('getNotificationLink', () => {
    it('should return member page for class join requested type', () => {
      const item: NotificationItemType = {
        id: '1',
        title: 'Join request',
        content: 'Content',
        type: 'class_join_requested',
        relatedType: 'class',
        relatedId: 'cls-123',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/classes/cls-123/members');
    });

    it('should return class detail page for standard class related type', () => {
      const item: NotificationItemType = {
        id: '2',
        title: 'Class update',
        content: 'Content',
        type: 'class_join_approved',
        relatedType: 'class',
        relatedId: 'cls-456',
        isRead: true,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/classes/cls-456');
    });

    it('should return /quizzes for quiz related type', () => {
      const item: NotificationItemType = {
        id: '3',
        title: 'Quiz available',
        content: 'Content',
        type: 'system_announcement',
        relatedType: 'quiz',
        relatedId: 'quiz-789',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/quizzes');
    });

    it('should prioritize resolved targetUrl when provided by backend', () => {
      const item: NotificationItemType = {
        id: '5',
        title: 'Assignment graded',
        content: 'Content',
        type: 'assignment_graded',
        relatedType: 'assignment',
        relatedId: 'assign-1',
        targetUrl: '/classes/cls-1/assignments/assign-1',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/classes/cls-1/assignments/assign-1');
    });

    it('should return class grades page when relatedType is grade with relatedId', () => {
      const item: NotificationItemType = {
        id: '6',
        title: 'Grade released',
        content: 'Content',
        type: 'grade_released',
        relatedType: 'grade',
        relatedId: 'cls-999',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/classes/cls-999/grades');
    });

    it('should return /profile for system related type', () => {
      const item: NotificationItemType = {
        id: '4',
        title: 'Account status',
        content: 'Content',
        type: 'system_announcement',
        relatedType: 'system',
        relatedId: null,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/profile');
    });

    it('should return /chats?roomId=... for new_message type', () => {
      const item: NotificationItemType = {
        id: '7',
        title: 'New message',
        content: 'Hello',
        type: 'new_message',
        relatedType: 'chat',
        relatedId: 'room-42',
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      expect(getNotificationLink(item)).toBe('/chats?roomId=room-42');
    });
  });

  describe('getRelativeTime', () => {
    it('should return "Vừa xong" for timestamps less than 60 seconds ago', () => {
      const now = new Date().toISOString();
      expect(getRelativeTime(now)).toBe('Vừa xong');
    });

    it('should return minutes ago for timestamps within an hour', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      expect(getRelativeTime(fiveMinutesAgo)).toBe('5 phút trước');
    });

    it('should return hours ago for timestamps within 24 hours', () => {
      const threeHoursAgo = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
      expect(getRelativeTime(threeHoursAgo)).toBe('3 giờ trước');
    });

    it('should return days ago for timestamps within 30 days', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
      expect(getRelativeTime(twoDaysAgo)).toBe('2 ngày trước');
    });
  });

  describe('getNotificationVisualMeta', () => {
    it('should return deadline meta for assignment due type', () => {
      const meta = getNotificationVisualMeta('assignment_due_soon');
      expect(meta.badgeLabel).toBe('Hạn chót');
      expect(meta.colorClass).toContain('amber');
    });

    it('should return grade meta for grade released type', () => {
      const meta = getNotificationVisualMeta('grade_released');
      expect(meta.badgeLabel).toBe('Điểm số');
      expect(meta.colorClass).toContain('emerald');
    });

    it('should return warning meta for rejected or banned type', () => {
      const meta = getNotificationVisualMeta('class_join_rejected');
      expect(meta.badgeLabel).toBe('Cảnh báo');
      expect(meta.colorClass).toContain('rose');
    });

    it('should return message meta for new_message type', () => {
      const meta = getNotificationVisualMeta('new_message');
      expect(meta.badgeLabel).toBe('Tin nhắn');
      expect(meta.colorClass).toContain('cyan');
    });
  });
});
