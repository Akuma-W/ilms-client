import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { GradeSubmissionDialog } from '../components/grade-submission-dialog';
import userEvent from '@testing-library/user-event';
import { submissionService } from '../services/submission.service';
import type { Assignment, Submission } from '@/types/assignment';
import type { Role } from '@/types/enum';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('GradeSubmissionDialog Component Integration Tests', () => {
  const mockAssignment: Assignment = {
    id: 'asg-1',
    classId: 'cls-1',
    title: 'Bài tập 01: Kiến trúc phần mềm',
    maxScore: 10,
    dueAt: '2026-12-01T23:59:59.000Z',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'user-teacher-1',
  };

  const mockSubmission: Submission = {
    id: 'sub-1',
    assignmentId: 'asg-1',
    studentId: 'u-1',
    score: null,
    feedback: null,
    isLate: false,
    submittedAt: new Date().toISOString(),
    student: {
      id: 'u-1',
      fullName: 'Nguyễn Văn An',
      email: 'an@lms.edu.vn',
      role: 'student' as Role,
      schoolId: 'sch-1',
      createdAt: new Date(),
    },
  };

  const onOpenChange = vi.fn();
  const onGradeSaved = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render student info, score input and feedback textarea when open', () => {
    render(
      <GradeSubmissionDialog
        isOpen={true}
        onOpenChange={onOpenChange}
        submission={mockSubmission}
        assignment={mockAssignment}
        onGradeSaved={onGradeSaved}
      />,
    );

    expect(screen.getByText('Chấm điểm bài tập')).toBeInTheDocument();
    expect(screen.getByText('Nguyễn Văn An')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/0 - /i)).toBeInTheDocument();
  });

  it('should submit valid score and feedback successfully', async () => {
    const user = userEvent.setup();
    vi.spyOn(submissionService, 'gradeSubmission').mockResolvedValueOnce({
      success: true,
      message: 'Thành công',
      data: {
        ...mockSubmission,
        score: 9.5,
        feedback: 'Bài làm rất tốt',
      },
    } as unknown as {
      success: boolean;
      message: string;
      data: import('@/types/assignment').Submission;
    });

    render(
      <GradeSubmissionDialog
        isOpen={true}
        onOpenChange={onOpenChange}
        submission={mockSubmission}
        assignment={mockAssignment}
        onGradeSaved={onGradeSaved}
      />,
    );

    const scoreInput = screen.getByPlaceholderText(/0 - /i);
    const feedbackInput = screen.getByPlaceholderText(/nhập nhận xét/i);
    const saveBtn = screen.getByRole('button', { name: /lưu kết quả chấm/i });

    await user.type(scoreInput, '9.5');
    await user.type(feedbackInput, 'Bài làm rất tốt');
    await user.click(saveBtn);

    expect(submissionService.gradeSubmission).toHaveBeenCalledWith('sub-1', {
      score: 9.5,
      feedback: 'Bài làm rất tốt',
    });
    expect(toast.success).toHaveBeenCalledWith('Đã lưu điểm cho sinh viên Nguyễn Văn An');
    expect(onGradeSaved).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
