import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@/tests/test-utils';
import { ClassQrModal } from '../components/modals/class-qr-modal';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('ClassQrModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('should render QR code, class title, and course code when open', () => {
    render(
      <ClassQrModal
        isOpen={true}
        onOpenChange={vi.fn()}
        classTitle="Nhập môn Trí tuệ Nhân tạo"
        courseCode="AI2026"
      />,
    );

    expect(screen.getByText('Mã QR Tham gia Lớp học')).toBeInTheDocument();
    expect(screen.getByText('AI2026')).toBeInTheDocument();
    expect(screen.getByText(/Nhập môn Trí tuệ Nhân tạo/)).toBeInTheDocument();
    expect(document.querySelector('svg')).toBeInTheDocument();
  });

  it('should copy course code and invite link to clipboard', async () => {
    render(
      <ClassQrModal
        isOpen={true}
        onOpenChange={vi.fn()}
        classTitle="Lập trình Web"
        courseCode="WEB101"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sao chép mã lớp' }));
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('WEB101');
      expect(toast.success).toHaveBeenCalledWith('Đã sao chép mã lớp học!');
    });

    fireEvent.click(screen.getByRole('button', { name: /Sao chép link/i }));
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining('/classes?joinCode=WEB101'),
      );
      expect(toast.success).toHaveBeenCalledWith('Đã sao chép liên kết mời tham gia lớp!');
    });
  });
});
