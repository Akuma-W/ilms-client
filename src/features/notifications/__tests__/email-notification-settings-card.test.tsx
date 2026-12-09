import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/tests/test-utils';
import { EmailNotificationSettingsCard } from '../components/email-notification-settings-card';
import { notificationService } from '../services/notification.service';

describe('EmailNotificationSettingsCard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders master switch, 5 categories, and persists toggles', async () => {
    const getSpy = vi.spyOn(notificationService, 'getEmailPreferences').mockResolvedValue({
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

    const updateSpy = vi.spyOn(notificationService, 'updateEmailPreferences').mockResolvedValue({
      emailEnabled: true,
      categories: {
        classMembership: true,
        assignmentsAndGrades: true,
        deadlinesAndReminders: true,
        discussionsAndMessages: true,
        systemAnnouncements: true,
      },
      updatedAt: '2026-12-09T03:30:00.000Z',
    });

    render(<EmailNotificationSettingsCard />);

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Cài đặt Thông báo Email')).toBeInTheDocument();
    });

    expect(screen.getByText('Lớp học & Tham gia lớp')).toBeInTheDocument();
    expect(screen.getByText('Bài tập, Trắc nghiệm & Điểm số')).toBeInTheDocument();
    expect(screen.getByText('Nhắc hạn & Lịch học trực tuyến')).toBeInTheDocument();
    expect(screen.getByText('Diễn đàn & Tin nhắn ngoại tuyến')).toBeInTheDocument();
    expect(screen.getByText('Thông báo hệ thống & Quản trị')).toBeInTheDocument();

    const optInSwitch = screen.getByRole('switch', { name: 'Diễn đàn & Tin nhắn ngoại tuyến' });
    fireEvent.click(optInSwitch);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        categories: { discussionsAndMessages: true },
      });
    });
  });

  it('dims category switches when master switch is disabled', async () => {
    vi.spyOn(notificationService, 'getEmailPreferences').mockResolvedValue({
      emailEnabled: false,
      categories: {
        classMembership: true,
        assignmentsAndGrades: true,
        deadlinesAndReminders: true,
        discussionsAndMessages: false,
        systemAnnouncements: true,
      },
      updatedAt: null,
    });

    render(<EmailNotificationSettingsCard />);

    await waitFor(() => {
      expect(screen.getByText(/Đang tạm tắt toàn bộ email thông báo/i)).toBeInTheDocument();
    });

    const classSwitch = screen.getByRole('switch', { name: 'Lớp học & Tham gia lớp' });
    expect(classSwitch).toBeDisabled();
  });
});
