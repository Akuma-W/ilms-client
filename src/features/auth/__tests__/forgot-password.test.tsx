import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ForgotPasswordClient } from '@/app/(auth)/forgot-password/forgot-password-client';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/services/auth.service';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ForgotPassword Component Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render step 1 email input by default', () => {
    render(<ForgotPasswordClient />);

    expect(screen.getByPlaceholderText(/name@example.com/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tiếp tục nhận mã otp/i })).toBeInTheDocument();
  });

  it('should transition to OTP step when email submission succeeds', async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, 'forgotPassword').mockResolvedValueOnce({
      success: true,
      message: 'Mã OTP đã được gửi',
      data: null,
    });

    render(<ForgotPasswordClient />);

    const emailInput = screen.getByPlaceholderText(/name@example.com/i);
    const submitBtn = screen.getByRole('button', { name: /tiếp tục nhận mã otp/i });

    await user.type(emailInput, 'user@lms.edu.vn');
    await user.click(submitBtn);

    expect(authService.forgotPassword).toHaveBeenCalledWith('user@lms.edu.vn');
    expect(toast.success).toHaveBeenCalledWith(
      'Mã OTP khôi phục mật khẩu đã được gửi đến email của bạn',
    );
  });
});
