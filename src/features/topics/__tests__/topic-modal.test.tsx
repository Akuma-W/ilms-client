import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { TopicModal } from '../components/topic-modal';
import userEvent from '@testing-library/user-event';
import { topicsService } from '../services/topics.service';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('TopicModal Component Integration Tests', () => {
  const classId = 'cls-topic-1';
  const onOpenChange = vi.fn();
  const onSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create topic modal with title and description inputs', () => {
    render(
      <TopicModal
        classId={classId}
        isOpen={true}
        onOpenChange={onOpenChange}
        mode="create"
        onSuccess={onSuccess}
      />,
    );

    expect(screen.getByRole('heading', { name: /tạo chủ đề/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/chương 1/i)).toBeInTheDocument();
  });

  it('should submit topic creation and trigger onSuccess', async () => {
    const user = userEvent.setup();
    vi.spyOn(topicsService, 'createTopic').mockResolvedValueOnce({
      success: true,
      message: 'Thành công',
      data: {
        id: 'top-1',
        title: 'Chương 1: Kiến trúc Client-Server',
        description: 'Mô tả bài học',
        classId,
        orderIndex: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    } as unknown as { success: boolean; message: string; data: import('@/types/topic').Topic });

    render(
      <TopicModal
        classId={classId}
        isOpen={true}
        onOpenChange={onOpenChange}
        mode="create"
        onSuccess={onSuccess}
      />,
    );

    const titleInput = screen.getByPlaceholderText(/chương 1/i);
    await user.type(titleInput, 'Chương 1: Kiến trúc Client-Server');

    const submitBtn = screen.getByRole('button', { name: /tạo chủ đề/i });
    await user.click(submitBtn);

    expect(topicsService.createTopic).toHaveBeenCalledWith(classId, {
      title: 'Chương 1: Kiến trúc Client-Server',
      description: undefined,
    });
    expect(toast.success).toHaveBeenCalledWith(
      'Tạo chủ đề và đính kèm tài liệu thành công!',
    );
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
