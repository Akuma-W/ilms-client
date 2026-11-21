import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { CreateClassModal } from '../components/modals/create-class-modal';
import userEvent from '@testing-library/user-event';

vi.mock('@/features/subjects/components/subject-select-combobox', () => ({
  SubjectSelectCombobox: () => <div data-testid="subject-select-combobox">Mock Subject Select</div>,
}));

vi.mock('../components/modals/assistant-teacher-select', () => ({
  AssistantTeacherSelect: () => <div>Mock Assistant Teacher Select</div>,
}));

describe('CreateClassModal Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create class trigger button and open dialog on click', async () => {
    const user = userEvent.setup();
    render(<CreateClassModal />);

    const triggerBtn = screen.getByRole('button', { name: /tạo lớp/i });
    expect(triggerBtn).toBeInTheDocument();

    await user.click(triggerBtn);

    expect(screen.getByRole('heading', { name: /tạo lớp học mới/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/lập trình web/i)).toBeInTheDocument();
  });
});
