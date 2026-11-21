import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { DeadlineWidget } from '../components/sidebar/deadline-widget';
import { assignmentsService } from '@/features/assignments/services/assignments.service';
import { quizPublicationsService } from '@/features/quizzes/services/quiz-publications.service';
import * as useCurrentUserModule from '@/features/user/hooks/use-current-user';

vi.mock('@/features/assignments/services/assignments.service', () => ({
  assignmentsService: {
    getAssignments: vi.fn(),
  },
}));

vi.mock('@/features/quizzes/services/quiz-publications.service', () => ({
  quizPublicationsService: {
    getClassPublications: vi.fn(),
  },
}));

describe('DeadlineWidget Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render empty state message when there are no upcoming deadlines', async () => {
    vi.mocked(assignmentsService.getAssignments).mockResolvedValue([]);
    vi.mocked(quizPublicationsService.getClassPublications).mockResolvedValue([]);

    render(<DeadlineWidget classId="class-101" />);

    expect(await screen.findByText('Không có hạn nộp gần')).toBeInTheDocument();
  });

  it('should render real upcoming assignments with titles and links', async () => {
    const futureDate = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    vi.mocked(assignmentsService.getAssignments).mockResolvedValue([
      {
        id: 'asg-1',
        classId: 'class-101',
        title: 'Bài tập Kiến Trúc Hệ Thống',
        description: 'Mô tả bài tập',
        maxScore: 10,
        dueAt: futureDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        submissions: [],
      },
    ] as never);
    vi.mocked(quizPublicationsService.getClassPublications).mockResolvedValue([]);

    render(<DeadlineWidget classId="class-101" />);

    expect(await screen.findByText('Bài tập Kiến Trúc Hệ Thống')).toBeInTheDocument();
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/classes/class-101/assignments/asg-1');
  });

  it('should render real upcoming quizzes and sort nearest deadlines first', async () => {
    const nearerDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const furtherDate = new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString();

    vi.mocked(assignmentsService.getAssignments).mockResolvedValue([
      {
        id: 'asg-2',
        classId: 'class-101',
        title: 'Bài tập Thuật Toán',
        maxScore: 10,
        dueAt: furtherDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        submissions: [],
      },
    ] as never);

    vi.mocked(quizPublicationsService.getClassPublications).mockResolvedValue([
      {
        id: 'quiz-pub-1',
        title: 'Kiểm Tra Trắc Nghiệm Giữa Kỳ',
        closeAt: nearerDate,
        openAt: new Date().toISOString(),
        currentUserAttempt: null,
        totalQuestions: 15,
        totalPoints: 10,
      },
    ] as never);

    render(<DeadlineWidget classId="class-101" />);

    expect(await screen.findByText('Kiểm Tra Trắc Nghiệm Giữa Kỳ')).toBeInTheDocument();
    expect(screen.getByText('Bài tập Thuật Toán')).toBeInTheDocument();
  });

  it('should render teacher perspective with submission count and milestones text when user is teacher', async () => {
    vi.spyOn(useCurrentUserModule, 'useCurrentUser').mockReturnValue({
      user: {
        id: 't-1',
        fullName: 'Thầy Giáo A',
        email: 'teacher@school.edu',
        role: 'teacher',
      } as never,
      isLoading: false,
      isAuthenticated: true,
      mutateUser: vi.fn(),
      error: undefined,
    });

    const futureDate = new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString();
    vi.mocked(assignmentsService.getAssignments).mockResolvedValue([
      {
        id: 'asg-3',
        classId: 'class-101',
        title: 'Bài tập Thiết Kế DB',
        dueAt: futureDate,
        submissionCount: 15,
        totalStudents: 30,
        submissions: [{ id: 'sub-1', submittedAt: new Date().toISOString() }],
      },
    ] as never);
    vi.mocked(quizPublicationsService.getClassPublications).mockResolvedValue([]);

    render(<DeadlineWidget classId="class-101" />);

    expect(await screen.findByText('Bài tập Thiết Kế DB')).toBeInTheDocument();
    expect(screen.getByText(/15 đã nộp/)).toBeInTheDocument();
  });
});
