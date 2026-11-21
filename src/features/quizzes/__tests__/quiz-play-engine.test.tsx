import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { QuizPlayCard } from '../components/play/quiz-play-card';
import { QuizPlayOptions } from '../components/play/quiz-play-options';
import userEvent from '@testing-library/user-event';
import { QuestionType } from '@/types/enum';
import type { QuizTakeQuestion } from '@/types/quiz';

describe('QuizPlay Cosmic Arena Component Integration Tests', () => {
  const mockQuestion: QuizTakeQuestion = {
    id: 'q-take-1',
    content: 'Đâu là đặc trưng của React 19 Server Components?',
    questionType: QuestionType.multiple_choice,
    points: 2.0,
    orderIndex: 0,
    options: [
      { id: 'opt-1', content: 'Chạy trực tiếp trên server' },
      { id: 'opt-2', content: 'Chạy chỉ trên trình duyệt client' },
    ],
  };

  it('should render question card with question number, badge and points', () => {
    render(<QuizPlayCard question={mockQuestion} questionNumber={1} />);

    expect(screen.getByText('Câu 1')).toBeInTheDocument();
    expect(screen.getByText('1 đáp án đúng')).toBeInTheDocument();
    expect(screen.getByText('2 điểm')).toBeInTheDocument();
    expect(
      screen.getByText('Đâu là đặc trưng của React 19 Server Components?'),
    ).toBeInTheDocument();
  });

  it('should render play options and toggle selection when option is clicked', async () => {
    const user = userEvent.setup();
    const onToggleOption = vi.fn();

    render(
      <QuizPlayOptions
        options={mockQuestion.options}
        questionType={QuestionType.multiple_choice}
        selectedOptionIds={['opt-1']}
        onToggleOption={onToggleOption}
      />,
    );

    expect(screen.getByText('Chạy trực tiếp trên server')).toBeInTheDocument();
    expect(screen.getByText('Chạy chỉ trên trình duyệt client')).toBeInTheDocument();

    const optionB = screen.getByText('Chạy chỉ trên trình duyệt client');
    await user.click(optionB);

    expect(onToggleOption).toHaveBeenCalledWith('opt-2');
  });
});
