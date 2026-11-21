import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@/tests/test-utils';
import { MeetingRoomClient } from '@/app/meetings/[meetingId]/meeting-room-client';
import { meetingsService } from '../services/meetings.service';

vi.mock('@/features/user/hooks/use-current-user', () => ({
  useCurrentUser: () => ({
    user: { id: 'u-1', fullName: 'Thầy Hướng Dẫn', role: 'teacher' },
    isLoading: false,
  }),
}));

describe('MeetingRoomClient LiveKit Integration Tests', () => {
  const meetingId = 'meet-session-001';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state initially and then prejoin screen when token is fetched', async () => {
    vi.spyOn(meetingsService, 'joinMeeting').mockResolvedValueOnce({
      token: 'mock-livekit-jwt-token',
      serverUrl: 'wss://livekit.lms.edu.vn',
      session: {
        id: meetingId,
        title: 'Buổi 01: Giới thiệu môn học',
        status: 'active',
        isHost: true,
        classId: 'cls-1',
      },
      user: {
        id: 'u-1',
        name: 'Thầy Hướng Dẫn',
        role: 'teacher',
        isHost: true,
      },
    } as unknown as import('@/types/meeting').MeetingTokenResponse);

    render(<MeetingRoomClient meetingId={meetingId} />);

    await waitFor(() => {
      expect(screen.getByText('Buổi 01: Giới thiệu môn học')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /tham gia phòng học/i })).toBeInTheDocument();
    });
  });

  it('should render waiting room state when meeting is not started yet', async () => {
    vi.spyOn(meetingsService, 'joinMeeting').mockRejectedValueOnce(
      new Error('Buổi học chưa bắt đầu. Vui lòng chờ giảng viên mở phòng.'),
    );

    render(<MeetingRoomClient meetingId={meetingId} />);

    await waitFor(() => {
      expect(screen.getByText(/phòng học chưa mở/i)).toBeInTheDocument();
    });
  });
});
