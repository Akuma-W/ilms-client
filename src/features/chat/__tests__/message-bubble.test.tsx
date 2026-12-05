import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/tests/test-utils';
import type { ChatMessageItem } from '@/types/chat';
import { MessageBubble } from '../components/conversation/message-bubble';

const resourceMessage: ChatMessageItem = {
  id: 'msg-res-1',
  roomId: 'room-1',
  senderMemberId: 'cm-1',
  senderUserId: 'u-teacher',
  senderName: 'TS. Trần Văn An',
  senderAvatarUrl: null,
  senderRole: 'teacher',
  senderRoomRole: 'owner',
  content: 'Các em làm bài này nhé',
  messageType: 'resource',
  attachmentUrl: null,
  attachmentName: null,
  attachmentSize: null,
  metadata: {
    resourceType: 'assignment',
    resourceId: 'assign-1',
    classId: 'cls-1',
    title: 'Lab 06: Quy hoạch động',
    subtitle: 'Tuần 6',
    targetUrl: '/classes/cls-1/assignments/assign-1',
    dueAt: '2026-12-08T16:59:00.000Z',
  },
  isEdited: false,
  isDeleted: false,
  replyToId: null,
  replyTo: null,
  reactions: [{ emoji: '👍', count: 2, userIds: ['u-1', 'u-2'], userNames: ['A', 'B'] }],
  sendAt: new Date().toISOString(),
};

describe('MessageBubble', () => {
  it('renders rich class resource card and handles reaction click', () => {
    const onReact = vi.fn();

    render(
      <MessageBubble
        message={resourceMessage}
        currentUserId="u-1"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={onReact}
      />,
    );

    expect(screen.getByText('Lab 06: Quy hoạch động')).toBeInTheDocument();
    expect(screen.getByText('Mở')).toBeInTheDocument();

    fireEvent.click(screen.getByText('👍'));
    expect(onReact).toHaveBeenCalledWith('msg-res-1', '👍');
  });

  it('shows recalled placeholder when message isDeleted is true', () => {
    render(
      <MessageBubble
        message={{ ...resourceMessage, isDeleted: true, metadata: null }}
        currentUserId="u-1"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={vi.fn()}
      />,
    );

    expect(screen.getByText('[Tin nhắn đã bị thu hồi]')).toBeInTheDocument();
  });

  it('hides recall button for owner/admin on others messages and shows it only for sender', () => {
    const { rerender } = render(
      <MessageBubble
        message={resourceMessage}
        currentUserId="u-owner"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText('Thu hồi tin nhắn')).not.toBeInTheDocument();

    rerender(
      <MessageBubble
        message={resourceMessage}
        currentUserId="u-teacher"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Thu hồi tin nhắn')).toBeInTheDocument();
  });

  it('renders retry button on failed optimistic message', () => {
    const onRetryFailed = vi.fn();
    const failedMsg: ChatMessageItem = {
      ...resourceMessage,
      id: 'cid-fail',
      clientMessageId: 'cid-fail',
      deliveryStatus: 'failed',
    };

    render(
      <MessageBubble
        message={failedMsg}
        currentUserId="u-teacher"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={vi.fn()}
        onRetryFailed={onRetryFailed}
      />,
    );

    fireEvent.click(screen.getByText('Gửi thất bại · Thử lại'));
    expect(onRetryFailed).toHaveBeenCalledWith(failedMsg);
  });

  it('opens FilePreviewModal when clicking posted document attachment', () => {
    const fileMessage: ChatMessageItem = {
      ...resourceMessage,
      id: 'msg-file-1',
      messageType: 'file',
      content: 'Tài liệu ôn thi',
      attachmentUrl: 'chat/room-1/de-cuong.pdf',
      attachmentName: 'de-cuong.pdf',
      attachmentSize: 204800,
      metadata: null,
      reactions: [],
    };

    render(
      <MessageBubble
        message={fileMessage}
        currentUserId="u-1"
        isHighlighted={false}
        onReply={vi.fn()}
        onJumpToMessage={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onReact={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Xem trước tài liệu')).toBeInTheDocument();
    expect(screen.getByLabelText('Tải tài liệu về máy')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Xem trước tài liệu'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByTitle('de-cuong.pdf')).toBeInTheDocument();
  });
});
