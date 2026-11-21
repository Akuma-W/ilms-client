import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AdminQuizzesTable } from '../components/quizzes/admin-quizzes-table';
import type { AdminQuiz } from '@/types/admin';

describe('AdminQuizzesTable Component Integration', () => {
  const mockQuizzes: AdminQuiz[] = [
    {
      id: 'quiz-1',
      title: 'Đề thi trắc nghiệm Lịch sử Đảng',
      description: 'Tổng hợp câu hỏi ôn tập cuối kỳ',
      timeLimit: 45,
      visibility: 'public',
      status: 'published',
      reviewMode: 'immediate',
      totalQuestions: 40,
      totalAttempts: 125,
      creator: {
        id: 'u-1',
        fullName: 'ThS. Trần Thị Mai',
        email: 'mai@gmail.com',
        avatarUrl: null,
      },
      createdAt: '2026-11-20T10:00:00.000Z',
      updatedAt: '2026-11-20T10:00:00.000Z',
    },
  ];

  it('renders quiz items, time limits, question counts, and author information', () => {
    render(
      <AdminQuizzesTable
        quizzes={mockQuizzes}
        total={1}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        onSearchChange={vi.fn()}
        onVisibilityChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onPreview={vi.fn()}
        onTakedown={vi.fn()}
        onForceDelete={vi.fn()}
      />,
    );

    expect(screen.getByText('Đề thi trắc nghiệm Lịch sử Đảng')).toBeInTheDocument();
    expect(screen.getByText(/ThS\. Trần Thị Mai/i)).toBeInTheDocument();
    expect(screen.getByText('45p')).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('triggers preview callback when clicking view button', async () => {
    const user = userEvent.setup();
    const handlePreview = vi.fn();

    render(
      <AdminQuizzesTable
        quizzes={mockQuizzes}
        total={1}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        onSearchChange={vi.fn()}
        onVisibilityChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onPreview={handlePreview}
        onTakedown={vi.fn()}
        onForceDelete={vi.fn()}
      />,
    );

    const previewButton = screen.getByTitle('Xem toàn bộ câu hỏi và đáp án');
    await user.click(previewButton);

    expect(handlePreview).toHaveBeenCalledWith(mockQuizzes[0]);
  });

  it('renders empty fallback when no quizzes match search query', () => {
    render(
      <AdminQuizzesTable
        quizzes={[]}
        total={0}
        page={1}
        limit={10}
        totalPages={0}
        search="không tìm thấy"
        onSearchChange={vi.fn()}
        onVisibilityChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onPreview={vi.fn()}
        onTakedown={vi.fn()}
        onForceDelete={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Không tìm thấy đề thi nào phù hợp với bộ lọc'),
    ).toBeInTheDocument();
  });
});
