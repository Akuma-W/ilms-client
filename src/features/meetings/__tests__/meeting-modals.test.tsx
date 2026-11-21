import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { CreateMeetingModal } from '../components/create-meeting-modal';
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
});
