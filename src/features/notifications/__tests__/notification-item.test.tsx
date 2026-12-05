import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@/tests/test-utils';
import { NotificationItem } from '../components/notification-item';
import type { NotificationItemType as NotificationItemType } from '@/types/notification';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('NotificationItem Component Integration Tests', () => {
  const baseItem: NotificationItemType = {
    id: 'notif-1',
    title: 'Bài tập mới được giao',
    content: 'Giảng viên vừa giao bài tập Lập trình Web.',
    type: 'assignment_created',
    relatedType: 'assignment',
    relatedId: 'assign-101',
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  it('should render title, content, badge label, and unread dot when isRead is false', () => {
    render(<NotificationItem item={baseItem} />);

    expect(screen.getByText('Bài tập mới được giao')).toBeInTheDocument();
    expect(screen.getByText('Giảng viên vừa giao bài tập Lập trình Web.')).toBeInTheDocument();
    expect(screen.getByTestId('unread-dot')).toBeInTheDocument();
  });

  it('should not display unread dot when isRead is true', () => {
    const readItem: NotificationItemType = {
      ...baseItem,
      isRead: true,
    };

    render(<NotificationItem item={readItem} />);

    expect(screen.queryByTestId('unread-dot')).not.toBeInTheDocument();
  });

  it('should trigger onRead and router.push when clicked', () => {
    const onRead = vi.fn();
    const onClose = vi.fn();

    render(<NotificationItem item={baseItem} onRead={onRead} onClosePopover={onClose} />);

    const card = screen.getByText('Bài tập mới được giao');
    fireEvent.click(card);

    expect(onRead).toHaveBeenCalledWith('notif-1');
    expect(onClose).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/classes');
  });

  it('should trigger onDelete when clicking delete button without triggering card click', () => {
    const onRead = vi.fn();
    const onDelete = vi.fn();

    render(<NotificationItem item={baseItem} onRead={onRead} onDelete={onDelete} />);

    const deleteBtn = screen.getByTestId('delete-notification-btn');
    fireEvent.click(deleteBtn);

    expect(onDelete).toHaveBeenCalledWith('notif-1');
    expect(onRead).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('toggles expand/collapse for long notification content without navigating away', () => {
    const onRead = vi.fn();
    mockPush.mockClear();
    const longItem: NotificationItemType = {
      ...baseItem,
      content: 'A'.repeat(220),
    };

    render(<NotificationItem item={longItem} onRead={onRead} />);

    const toggleBtn = screen.getByText('Xem thêm');
    fireEvent.click(toggleBtn);

    expect(screen.getByText('Thu gọn')).toBeInTheDocument();
    expect(onRead).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
