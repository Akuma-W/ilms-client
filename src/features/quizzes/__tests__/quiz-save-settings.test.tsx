import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { QuizSaveSettingsModal } from '../components/studio/quiz-save-settings-modal';
import { QuestionType, ReviewMode } from '@/types/enum';
import type { ParsedQuestion } from '@/types/quiz';

describe('QuizSaveSettingsModal Component Integration Tests', () => {
  const mockQuestions: ParsedQuestion[] = [
    {
      content: 'Câu hỏi mẫu 1',
      questionType: QuestionType.multiple_choice,
      points: 1,
      orderIndex: 1,
      options: [
        { content: 'Đáp án A', isCorrect: true },
        { content: 'Đáp án B', isCorrect: false },
      ],
    },
  ];

  it('should render save settings dialog with quiz metadata fields', () => {
    render(
      <QuizSaveSettingsModal
        open={true}
        onOpenChange={vi.fn()}
        initialValues={{
          title: 'Đề thi trắc nghiệm học kỳ 1',
          description: 'Bài kiểm tra 45 phút',
          timeLimit: 45,
          reviewMode: ReviewMode.after_submission,
        }}
        questions={mockQuestions}
        isSaving={false}
        onConfirmSave={vi.fn()}
      />,
    );

    expect(screen.getByText(/cấu hình & lưu trữ bộ đề thi/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('Đề thi trắc nghiệm học kỳ 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue(45)).toBeInTheDocument();
  });
});
