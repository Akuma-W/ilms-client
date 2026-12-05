import { describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { fireEvent, render, screen } from '@/tests/test-utils';
import type { ChatRoomItem } from '@/types/chat';
import { MessageComposer } from '../components/conversation/message-composer';

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const classRoom: ChatRoomItem = {
  id: 'room-cls-1',
  name: 'CS112',
  type: 'class_group',
  classId: 'cls-1',
  classStatus: 'ACTIVE',
  myRole: 'owner',
  memberCount: 20,
  unreadCount: 0,
  isOnline: true,
  lastSeenAt: null,
  peerUser: null,
  lastMessage: null,
  lastMessageAt: null,
  createdAt: new Date().toISOString(),
};

describe('MessageComposer', () => {
  it('sends text message on Enter and displays class resource button for class_group', () => {
    const onSendMessage = vi.fn().mockResolvedValue(undefined);
    const onOpenResourcePicker = vi.fn();

    render(
      <MessageComposer
        room={classRoom}
        replyTo={null}
        onCancelReply={vi.fn()}
        onSendMessage={onSendMessage}
        onTyping={vi.fn()}
        onOpenResourcePicker={onOpenResourcePicker}
      />,
    );

    const resourceBtn = screen.getByText('Tài nguyên lớp');
    fireEvent.click(resourceBtn);
    expect(onOpenResourcePicker).toHaveBeenCalledTimes(1);

    const input = screen.getByPlaceholderText(
      'Nhập tin nhắn, kéo thả tệp hoặc dán ảnh (Ctrl+V)...',
    );
    fireEvent.change(input, { target: { value: 'Chào cả lớp' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });

    expect(onSendMessage).toHaveBeenCalledWith({
      content: 'Chào cả lớp',
      messageType: 'text',
      replyToId: undefined,
    });
  });

  it('allows messaging normally when classroom is archived', () => {
    const onSendMessage = vi.fn().mockResolvedValue(undefined);

    render(
      <MessageComposer
        room={{ ...classRoom, classStatus: 'ARCHIVED' }}
        replyTo={null}
        onCancelReply={vi.fn()}
        onSendMessage={onSendMessage}
        onTyping={vi.fn()}
        onOpenResourcePicker={vi.fn()}
      />,
    );

    const input = screen.getByPlaceholderText(
      'Nhập tin nhắn, kéo thả tệp hoặc dán ảnh (Ctrl+V)...',
    );
    fireEvent.change(input, { target: { value: 'Trao đổi sau lưu trữ' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });

    expect(onSendMessage).toHaveBeenCalledWith({
      content: 'Trao đổi sau lưu trữ',
      messageType: 'text',
      replyToId: undefined,
    });
  });

  it('rejects files larger than 20MB with an error toast', () => {
    const onSendMessage = vi.fn().mockResolvedValue(undefined);

    const { container } = render(
      <MessageComposer
        room={classRoom}
        replyTo={null}
        onCancelReply={vi.fn()}
        onSendMessage={onSendMessage}
        onTyping={vi.fn()}
        onOpenResourcePicker={vi.fn()}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const oversized = new File(['x'], 'large-video.mp4', { type: 'video/mp4' });
    Object.defineProperty(oversized, 'size', { value: 21 * 1024 * 1024 });

    fireEvent.change(fileInput, { target: { files: [oversized] } });

    expect(toast.error).toHaveBeenCalledWith('Tệp "large-video.mp4" vượt quá giới hạn 20MB.');
    expect(onSendMessage).not.toHaveBeenCalled();
  });
});
