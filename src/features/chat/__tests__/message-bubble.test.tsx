import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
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
        myRoomRole="member"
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
        myRoomRole="member"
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
});
