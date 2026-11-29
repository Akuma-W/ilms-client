import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { CreateMeetingModal } from '../components/create-meeting-modal';
import { MeetingAttendanceModal } from '../components/meeting-attendance-modal';
import { meetingsService } from '../services/meetings.service';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Meeting Modals Component Integration Tests', () => {
  const classId = 'cls-meet-1';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render trigger button and open CreateMeetingModal', async () => {
    const user = userEvent.setup();
    render(<CreateMeetingModal classId={classId} />);

    const triggerBtn = screen.getByRole('button', { name: /tạo phòng học online/i });
    expect(triggerBtn).toBeInTheDocument();

    await user.click(triggerBtn);

    expect(screen.getByText(/lên lịch buổi họp trực tuyến/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/giải đáp thắc mắc/i)).toBeInTheDocument();
  });

  it('should validate title before submitting and show toast error when empty', async () => {
    const user = userEvent.setup();
    render(<CreateMeetingModal classId={classId} />);

    const triggerBtn = screen.getByRole('button', { name: /tạo phòng học online/i });
    await user.click(triggerBtn);

    const titleInput = screen.getByPlaceholderText(/giải đáp thắc mắc/i);
    await user.type(titleInput, '   ');

    const submitBtn = screen.getByRole('button', { name: /khởi tạo phòng học/i });
    await user.click(submitBtn);

    expect(toast.error).toHaveBeenCalledWith('Vui lòng nhập tiêu đề buổi họp');
  });

  it('displays second-level duration, rate %, leave count, and expandable segments in MeetingAttendanceModal', async () => {
    const user = userEvent.setup();
    vi.spyOn(meetingsService, 'getAttendances').mockResolvedValue([
      {
        id: 'att-1',
        sessionId: 'meet-1',
        classId,
        studentId: 'stu-1',
        studentName: 'Nguyễn Văn An',
        studentEmail: 'an@edu.vn',
        identityCode: 'SV001',
        joinedAt: '2026-11-28T08:00:00.000Z',
        durationSeconds: 1800,
        durationMinutes: 30,
        leaveCount: 2,
        attendanceRatePercent: 50,
        attendanceLogs: [
          {
            joinedAt: '2026-11-28T08:00:00.000Z',
            leftAt: '2026-11-28T08:15:00.000Z',
            lastPingAt: '2026-11-28T08:15:00.000Z',
            durationSeconds: 900,
          },
          {
            joinedAt: '2026-11-28T08:20:00.000Z',
            leftAt: '2026-11-28T08:35:00.000Z',
            lastPingAt: '2026-11-28T08:35:00.000Z',
            durationSeconds: 900,
          },
        ],
      },
    ]);

    render(
      <MeetingAttendanceModal
        meetingId="meet-1"
        meetingTitle="Buổi học 1"
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(await screen.findByText('Nguyễn Văn An')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('30 phút 0s')).toBeInTheDocument();
    expect(screen.getByText('2 lần thoát')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Chi tiết/i }));
    expect(screen.getByText(/Lượt 1:/i)).toBeInTheDocument();
    expect(screen.getByText(/Lượt 2:/i)).toBeInTheDocument();
  });
});
