import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatRoomItem } from '@/types/chat';
import { MessageComposer } from '../components/conversation/message-composer';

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

  it('locks composer when classroom is archived', () => {
    render(
      <MessageComposer
        room={{ ...classRoom, classStatus: 'ARCHIVED' }}
        replyTo={null}
        onCancelReply={vi.fn()}
        onSendMessage={vi.fn()}
        onTyping={vi.fn()}
        onOpenResourcePicker={vi.fn()}
      />,
    );

    expect(
      screen.getByText(
        'Lớp học này đã được lưu trữ. Phòng chat chỉ hỗ trợ xem lại lịch sử tin nhắn.',
      ),
    ).toBeInTheDocument();
  });
});
