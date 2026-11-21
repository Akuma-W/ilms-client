import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { RegisterForm } from '../components/register-form';
import userEvent from '@testing-library/user-event';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/features/school/hooks/use-schools', () => ({
  useSchools: () => ({
    schools: [{ id: 'sch-1', name: 'Đại học Bách Khoa Hà Nội' }],
    isLoading: false,
    error: null,
  }),
}));

describe('RegisterForm Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render role selection and registration inputs', () => {
    const { container } = render(<RegisterForm />);

    expect(screen.getByRole('button', { name: /^sinh viên$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^giảng viên$/i })).toBeInTheDocument();
    expect(container.querySelector('input[name="fullName"]')).toBeInTheDocument();
    expect(container.querySelector('input[name="email"]')).toBeInTheDocument();
  });

  it('should switch role and update identityCode placeholder when teacher is selected', async () => {
    const user = userEvent.setup();
    const { container } = render(<RegisterForm />);

    // By default (student), identityCode is rendered with student placeholder
    expect(screen.getByPlaceholderText(/vd: sv21120001/i)).toBeInTheDocument();

    // Click Teacher button
    const teacherBtn = screen.getByRole('button', { name: /^giảng viên$/i });
    await user.click(teacherBtn);

    // identityCode input placeholder updates for teacher
    expect(screen.getByPlaceholderText(/vd: gv123456/i)).toBeInTheDocument();
    expect(container.querySelector('input[name="identityCode"]')).toBeInTheDocument();
  });
});
