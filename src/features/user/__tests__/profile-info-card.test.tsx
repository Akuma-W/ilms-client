import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ProfileInfoCard } from '../components/profile-info-card';
import userEvent from '@testing-library/user-event';
import { userService } from '../services/user.service';
import type { User } from '@/types/user';
import { Role } from '@/types/enum';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ProfileInfoCard Component Integration Tests', () => {
  const mockUser: User = {
    id: 'u-1',
    email: 'user@lms.edu.vn',
    fullName: 'Trần Văn Hoàng',
    role: Role.student,
    schoolId: 'sch-1',
    identityCode: 'SV2026123',
    createdAt: new Date(),
  };

  const mutateUser = vi.fn().mockResolvedValue({});

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render user profile details in read-only mode by default', () => {
    render(<ProfileInfoCard user={mockUser} mutateUser={mutateUser} />);

    expect(screen.getByText('Trần Văn Hoàng')).toBeInTheDocument();
    expect(screen.getByText('user@lms.edu.vn')).toBeInTheDocument();
    expect(screen.getByText('SV2026123')).toBeInTheDocument();
  });

  it('should switch to edit mode and save updated profile name', async () => {
    const user = userEvent.setup();
    vi.spyOn(userService, 'updateProfile').mockResolvedValueOnce({
      success: true,
      message: 'Cập nhật thành công',
      data: mockUser,
      statusCode: 200,
    });

    render(<ProfileInfoCard user={mockUser} mutateUser={mutateUser} />);

    // Click "Chỉnh sửa" button
    const editBtn = screen.getByRole('button', { name: /chỉnh sửa/i });
    await user.click(editBtn);

    // Form inputs should now be visible
    const nameInput = screen.getByDisplayValue('Trần Văn Hoàng');
    await user.clear(nameInput);
    await user.type(nameInput, 'Trần Văn Hoàng Mới');

    // Click "Lưu"
    const saveBtn = screen.getByRole('button', { name: /^lưu$/i });
    await user.click(saveBtn);

    expect(userService.updateProfile).toHaveBeenCalledWith({
      fullName: 'Trần Văn Hoàng Mới',
      identityCode: 'SV2026123',
    });
    expect(toast.success).toHaveBeenCalledWith('Cập nhật thông tin hồ sơ thành công!');
    expect(mutateUser).toHaveBeenCalledTimes(1);
  });
});
