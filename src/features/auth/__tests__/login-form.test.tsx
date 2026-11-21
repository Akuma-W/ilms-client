import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { LoginForm } from '../components/login-form';
import userEvent from '@testing-library/user-event';
import * as loginActionModule from '@/features/auth/actions/login.action';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('LoginForm Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render email and password inputs and submit button', () => {
    const { container } = render(<LoginForm />);

    expect(container.querySelector('input[name="email"]')).toBeInTheDocument();
    expect(container.querySelector('input[name="password"]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /đăng nhập/i })).toBeInTheDocument();
  });

  it('should submit credentials and trigger toast success on valid login', async () => {
    const user = userEvent.setup();
    const loginActionSpy = vi.spyOn(loginActionModule, 'loginAction').mockResolvedValueOnce({
      success: true,
      message: 'Đăng nhập thành công',
      data: {},
      errors: {},
    });

    const { container } = render(<LoginForm />);

    const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
    const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
    const submitBtn = screen.getByRole('button', { name: /đăng nhập/i });

    await user.type(emailInput, 'teacher@lms.edu.vn');
    await user.type(passwordInput, 'Password@123');
    await user.click(submitBtn);

    expect(loginActionSpy).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith('Đăng nhập thành công');
  });

  it('should display error toast when login action returns failure', async () => {
    const user = userEvent.setup();
    vi.spyOn(loginActionModule, 'loginAction').mockResolvedValueOnce({
      success: false,
      message: 'Email hoặc mật khẩu không chính xác',
      data: {},
      errors: {},
    });

    const { container } = render(<LoginForm />);

    const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
    const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
    const submitBtn = screen.getByRole('button', { name: /đăng nhập/i });

    await user.type(emailInput, 'wrong@lms.edu.vn');
    await user.type(passwordInput, 'WrongPass@123');
    await user.click(submitBtn);

    expect(toast.error).toHaveBeenCalledWith('Email hoặc mật khẩu không chính xác');
  });
});
