import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, fireEvent } from '@/tests/test-utils';
import { NotificationPopover } from '../components/notification-popover';
import * as useNotificationsModule from '../hooks/use-notifications';
import type { NotificationItemType } from '@/types/notification';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('NotificationPopover Component Integration Tests', () => {
  const mockMarkAsRead = vi.fn();
  const mockMarkAllAsRead = vi.fn();
  const mockDeleteNotification = vi.fn();
  const mockClearAllNotifications = vi.fn();

  const mockItems: NotificationItemType[] = [
    {
      id: '1',
      title: 'Thông báo 1',
      content: 'Nội dung 1',
      type: 'class_join_approved',
      relatedType: 'class',
      relatedId: 'c1',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Thông báo 2',
      content: 'Nội dung 2',
      type: 'assignment_due_soon',
      relatedType: 'assignment',
      relatedId: 'a1',
      isRead: true,
      createdAt: new Date().toISOString(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 1,
      notifications: mockItems,
      total: 2,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: mockMarkAsRead,
      markAllAsRead: mockMarkAllAsRead,
      deleteNotification: mockDeleteNotification,
      clearAllNotifications: mockClearAllNotifications,
      refresh: vi.fn(),
    });
  });

  it('should render popover header, unread count badge, and items in "All" tab', () => {
    render(<NotificationPopover />);

    expect(screen.getByText('Thông báo')).toBeInTheDocument();
    expect(screen.getByText('1 mới')).toBeInTheDocument();
    expect(screen.getByText('Thông báo 1')).toBeInTheDocument();
    expect(screen.getByText('Thông báo 2')).toBeInTheDocument();
  });

  it('should filter only unread items when clicking "Chưa đọc" tab', async () => {
    const user = userEvent.setup();
    render(<NotificationPopover />);

    const unreadTab = screen.getByRole('tab', { name: /Chưa đọc/i });
    await user.click(unreadTab);

    expect(screen.getByText('Thông báo 1')).toBeInTheDocument();
    expect(screen.queryByText('Thông báo 2')).not.toBeInTheDocument();
  });

  it('should trigger markAllAsRead when clicking "Đã đọc"', () => {
    render(<NotificationPopover />);

    const markAllBtn = screen.getByRole('button', { name: /Đã đọc/i });
    fireEvent.click(markAllBtn);

    expect(mockMarkAllAsRead).toHaveBeenCalled();
  });

  it('should trigger clearAllNotifications when clicking "Xóa hết"', () => {
    render(<NotificationPopover />);

    const clearAllBtn = screen.getByRole('button', { name: /Xóa hết/i });
    fireEvent.click(clearAllBtn);

    expect(mockClearAllNotifications).toHaveBeenCalled();
  });

  it('should render empty state when there are no notifications', () => {
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 0,
      notifications: [],
      total: 0,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: mockMarkAsRead,
      markAllAsRead: mockMarkAllAsRead,
      deleteNotification: mockDeleteNotification,
      clearAllNotifications: mockClearAllNotifications,
      refresh: vi.fn(),
    });

    render(<NotificationPopover />);

    expect(screen.getByText('Không có thông báo nào')).toBeInTheDocument();
  });
});
