import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { QuizStudioHeader } from '../components/studio/quiz-studio-header';
import userEvent from '@testing-library/user-event';

describe('QuizStudioHeader Component Integration Tests', () => {
  it('should render quiz title input, time limit, and action buttons', () => {
    const onTitleChange = vi.fn();
    const onSave = vi.fn();
    const onOpenWordModal = vi.fn();

    render(
      <QuizStudioHeader
        title="Đề thi thử Lập trình Web"
        onTitleChange={onTitleChange}
        description=""
        onDescriptionChange={vi.fn()}
        timeLimit={45}
        onTimeLimitChange={vi.fn()}
        onSave={onSave}
        isSaving={false}
        onOpenWordModal={onOpenWordModal}
        totalQuestions={20}
        totalPoints={10}
      />,
    );

    expect(screen.getByDisplayValue('Đề thi thử Lập trình Web')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /import word/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /lưu đề thi/i })).toBeInTheDocument();
  });

  it('should invoke onSave callback when clicking save button', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <QuizStudioHeader
        title="Đề thi thử"
        onTitleChange={vi.fn()}
        description=""
        onDescriptionChange={vi.fn()}
        timeLimit={30}
        onTimeLimitChange={vi.fn()}
        onSave={onSave}
        isSaving={false}
        onOpenWordModal={vi.fn()}
      />,
    );

    const saveBtn = screen.getByRole('button', { name: /lưu đề thi/i });
    await user.click(saveBtn);

    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
