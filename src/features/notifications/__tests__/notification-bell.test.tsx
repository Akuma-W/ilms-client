import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@/tests/test-utils';
import { NotificationBell } from '../../../components/header/notification-bell';
import * as useNotificationsModule from '../hooks/use-notifications';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('NotificationBell Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render bell trigger button and hide badge when unreadCount is 0', () => {
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 0,
      notifications: [],
      total: 0,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
      deleteNotification: vi.fn(),
      clearAllNotifications: vi.fn(),
      refresh: vi.fn(),
    });

    render(<NotificationBell />);

    const bellButton = screen.getByRole('button', {
      name: /Thông báo hệ thống/i,
    });
    expect(bellButton).toBeInTheDocument();
    expect(screen.queryByTestId('notification-badge')).not.toBeInTheDocument();
  });

  it('should display pulsing badge with unread count when unreadCount > 0', () => {
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 7,
      notifications: [],
      total: 7,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
      deleteNotification: vi.fn(),
      clearAllNotifications: vi.fn(),
      refresh: vi.fn(),
    });

    render(<NotificationBell />);

    const badge = screen.getByTestId('notification-badge');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('7');
  });

  it('should display "99+" when unread count exceeds 99', () => {
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 150,
      notifications: [],
      total: 150,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
      deleteNotification: vi.fn(),
      clearAllNotifications: vi.fn(),
      refresh: vi.fn(),
    });

    render(<NotificationBell />);

    const badge = screen.getByTestId('notification-badge');
    expect(badge).toHaveTextContent('99+');
  });

  it('should open notification popover when clicking bell button', () => {
    vi.spyOn(useNotificationsModule, 'useNotifications').mockReturnValue({
      unreadCount: 3,
      notifications: [
        {
          id: '1',
          title: 'Tin nhắn hệ thống',
          content: 'Nội dung thông báo',
          type: 'system_announcement',
          relatedType: 'system',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ],
      total: 1,
      page: 1,
      totalPages: 1,
      isLoading: false,
      isError: false,
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
      deleteNotification: vi.fn(),
      clearAllNotifications: vi.fn(),
      refresh: vi.fn(),
    });

    render(<NotificationBell />);

    const bellButton = screen.getByRole('button', {
      name: /Thông báo hệ thống/i,
    });
    fireEvent.click(bellButton);

    expect(screen.getByText('Tin nhắn hệ thống')).toBeInTheDocument();
  });
});
