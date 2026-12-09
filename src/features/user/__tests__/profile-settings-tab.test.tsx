import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/tests/test-utils';
import { ProfileSettingsTab } from '../components/profile-settings-tab';
import { notificationService } from '@/features/notifications/services/notification.service';

describe('ProfileSettingsTab Sidebar Navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(notificationService, 'getEmailPreferences').mockResolvedValue({
      emailEnabled: true,
      categories: {
        classMembership: true,
        assignmentsAndGrades: true,
        deadlinesAndReminders: true,
        discussionsAndMessages: false,
        systemAnnouncements: true,
      },
      updatedAt: null,
    });
  });

  it('defaults to Notifications and switches cleanly to Password view', () => {
    const onSectionChange = vi.fn();
    render(<ProfileSettingsTab onSectionChange={onSectionChange} />);

    expect(screen.getByRole('button', { name: /Thông báo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mật khẩu/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mật khẩu/i }));
    expect(onSectionChange).toHaveBeenCalledWith('password');
    expect(screen.getByText(/Mật khẩu đăng nhập/i)).toBeInTheDocument();
  });
});
