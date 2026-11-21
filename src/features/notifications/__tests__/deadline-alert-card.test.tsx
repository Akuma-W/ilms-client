import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { DeadlineAlertCard } from '../components/deadline-alert-card';

describe('DeadlineAlertCard Component Integration Tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render assignment title, class name, and remaining time countdown', () => {
    const fixedNow = new Date('2026-11-21T10:00:00Z').getTime();
    vi.setSystemTime(fixedNow);

    // Due in 2 hours, 15 minutes, 30 seconds
    const dueDate = new Date('2026-11-21T12:15:30Z').toISOString();

    render(
      <DeadlineAlertCard
        id="assign-1"
        title="Tiểu luận giữa kỳ"
        classNameTitle="Kỹ thuật phần mềm"
        dueDate={dueDate}
        actionUrl="/classes/c1/assignments/a1"
        type="assignment"
      />,
    );

    expect(screen.getByText('Tiểu luận giữa kỳ')).toBeInTheDocument();
    expect(screen.getByText('Kỹ thuật phần mềm')).toBeInTheDocument();
    expect(screen.getByText('Bài tập khẩn cấp')).toBeInTheDocument();
    expect(screen.getByText('Nộp bài ngay')).toBeInTheDocument();
    expect(screen.getByTestId('countdown-text')).toHaveTextContent('02:15:30');
  });

  it('should render quiz specific labels when type is quiz', () => {
    const fixedNow = new Date('2026-11-21T10:00:00Z').getTime();
    vi.setSystemTime(fixedNow);

    const dueDate = new Date('2026-11-21T11:00:00Z').toISOString();

    render(
      <DeadlineAlertCard
        id="quiz-1"
        title="Kiểm tra 15 phút"
        classNameTitle="Toán rời rạc"
        dueDate={dueDate}
        actionUrl="/quizzes/q1"
        type="quiz"
      />,
    );

    expect(screen.getByText('Khảo thí khẩn cấp')).toBeInTheDocument();
    expect(screen.getByText('Làm bài thi')).toBeInTheDocument();
  });

  it('should show "Đã hết hạn" when due date has passed', () => {
    const fixedNow = new Date('2026-11-21T15:00:00Z').getTime();
    vi.setSystemTime(fixedNow);

    const passedDate = new Date('2026-11-21T14:00:00Z').toISOString();

    render(
      <DeadlineAlertCard
        id="assign-2"
        title="Bài tập tuần 5"
        classNameTitle="Cơ sở dữ liệu"
        dueDate={passedDate}
        actionUrl="/classes/c2"
      />,
    );

    expect(screen.getByTestId('countdown-text')).toHaveTextContent('Đã hết hạn');
  });
});
