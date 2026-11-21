import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@/tests/test-utils';
import { UrgentAlertsSection } from '../components/urgent-alerts-section';
import { notificationService } from '../services/notification.service';

vi.mock('../services/notification.service', () => ({
  notificationService: {
    getUrgentAlerts: vi.fn(),
  },
}));

describe('UrgentAlertsSection Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render empty state message when there are no urgent alerts', async () => {
    vi.mocked(notificationService.getUrgentAlerts).mockResolvedValue({
      items: [],
      total: 0,
    });

    render(<UrgentAlertsSection />);

    expect(await screen.findByText('Không có nhiệm vụ khẩn cấp nào')).toBeInTheDocument();
  });

  it('should render urgent assignment and quiz items with actions', async () => {
    vi.mocked(notificationService.getUrgentAlerts).mockResolvedValue({
      items: [
        {
          id: 'asg-urgent-1',
          type: 'assignment',
          title: 'Bài tập Lập trình Mạng',
          classId: 'class-1',
          className: 'Lập trình mạng CS301',
          deadline: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
          dueHours: 5,
          actionUrl: '/classes/class-1/assignments/asg-urgent-1',
          urgencyLevel: 'high',
        },
        {
          id: 'quiz-urgent-1',
          type: 'quiz',
          title: 'Quiz Ôn tập Chương 3',
          classId: 'class-1',
          className: 'Lập trình mạng CS301',
          deadline: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
          dueHours: 12,
          actionUrl: '/classes/class-1/quizzes/quiz-urgent-1',
          urgencyLevel: 'medium',
        },
      ],
      total: 2,
    });

    render(<UrgentAlertsSection />);

    expect(await screen.findByText('Cảnh báo nhiệm vụ khẩn cấp (< 24h)')).toBeInTheDocument();
    expect(screen.getByText('Bài tập Lập trình Mạng')).toBeInTheDocument();
    expect(screen.getByText('Quiz Ôn tập Chương 3')).toBeInTheDocument();
    expect(screen.getByText('Còn 5 giờ')).toBeInTheDocument();
    expect(screen.getByText('Còn 12 giờ')).toBeInTheDocument();
    expect(screen.getByText('Làm bài ngay')).toBeInTheDocument();
    expect(screen.getByText('Làm Quiz ngay')).toBeInTheDocument();
  });

  it('should render teacher grading and forum discussion alerts', async () => {
    vi.mocked(notificationService.getUrgentAlerts).mockResolvedValue({
      items: [
        {
          id: 'grading-urgent-1',
          type: 'grading',
          title: 'Bài tập lớn giữa kỳ',
          classId: 'class-2',
          className: 'Công nghệ phần mềm',
          pendingCount: 8,
          actionUrl: '/classes/class-2/assignments/grading-urgent-1',
          urgencyLevel: 'high',
        },
        {
          id: 'forum-urgent-1',
          type: 'forum',
          title: 'Thắc mắc về cấu trúc DTO',
          classId: 'class-2',
          className: 'Công nghệ phần mềm',
          actionUrl: '/classes/class-2/forums/forum-urgent-1',
          urgencyLevel: 'high',
        },
      ],
      total: 2,
    });

    render(<UrgentAlertsSection classId="class-2" />);

    expect(await screen.findByText('Bài tập lớn giữa kỳ')).toBeInTheDocument();
    expect(screen.getByText('8 bài nộp chờ chấm (> 24h)')).toBeInTheDocument();
    expect(screen.getByText('Chấm bài ngay')).toBeInTheDocument();
    expect(screen.getByText('Thắc mắc về cấu trúc DTO')).toBeInTheDocument();
    expect(screen.getByText('Giải đáp ngay')).toBeInTheDocument();
  });

  it('should toggle collapse and expand state when button clicked', async () => {
    vi.mocked(notificationService.getUrgentAlerts).mockResolvedValue({
      items: [
        {
          id: 'asg-urgent-1',
          type: 'assignment',
          title: 'Bài tập Thuật toán nâng cao',
          classId: 'class-1',
          className: 'Thuật toán CS201',
          actionUrl: '/classes/class-1/assignments/asg-urgent-1',
          urgencyLevel: 'high',
        },
      ],
      total: 1,
    });

    render(<UrgentAlertsSection />);

    expect(await screen.findByText('Bài tập Thuật toán nâng cao')).toBeInTheDocument();
    const toggleBtn = screen.getByText('Thu gọn');
    fireEvent.click(toggleBtn);

    // Collapsed -> items are hidden
    expect(screen.queryByText('Bài tập Thuật toán nâng cao')).not.toBeInTheDocument();
    expect(screen.getByText('Mở rộng')).toBeInTheDocument();

    // Expand again
    fireEvent.click(screen.getByText('Mở rộng'));
    expect(screen.getByText('Bài tập Thuật toán nâng cao')).toBeInTheDocument();
  });
});
