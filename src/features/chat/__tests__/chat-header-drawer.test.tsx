import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/tests/test-utils';
import { ChatHeaderButton } from '@/components/header/chat-header-button';

vi.mock('@/features/user/hooks/use-current-user', () => ({
  useCurrentUser: () => ({
    user: { id: 'u-1', fullName: 'Nguyen Van A', role: 'student', avatarUrl: null },
  }),
}));

vi.mock('@/features/chat/hooks/use-chat-unread-total', () => ({
  useChatUnreadTotal: () => ({ unreadTotal: 4 }),
}));

vi.mock('@/features/chat/hooks/use-chat-rooms', () => ({
  useChatRooms: () => ({
    rooms: [
      {
        id: 'room-1',
        name: 'CS112 - Thuật toán',
        type: 'class_group',
        classId: 'cls-1',
        classStatus: 'ACTIVE',
        myRole: 'member',
        memberCount: 30,
        unreadCount: 2,
        isOnline: true,
        lastSeenAt: null,
        peerUser: null,
        lastMessage: {
          id: 'm-1',
          content: 'Đã đăng đề cương mới',
          messageType: 'text',
          senderName: 'Thầy An',
          senderUserId: 'u-2',
          isDeleted: false,
          sendAt: new Date().toISOString(),
        },
        lastMessageAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
    ],
    isLoading: false,
    mutateRooms: vi.fn(),
    mutateUnread: vi.fn(),
    updatePresenceInRooms: vi.fn(),
    bumpRoomWithMessage: vi.fn(),
    clearRoomUnread: vi.fn(),
  }),
}));

vi.mock('@/features/chat/hooks/use-chat-messages', () => ({
  useChatMessages: () => ({
    messages: [],
    isLoadingInitial: false,
    loadInitial: vi.fn().mockResolvedValue({ items: [] }),
    catchUpAfterReconnect: vi.fn(),
    appendOrReplaceMessage: vi.fn(),
    addOptimisticMessage: vi.fn(),
    markOptimisticFailed: vi.fn(),
    updateMessageInList: vi.fn(),
  }),
}));

vi.mock('@/features/chat/hooks/use-chat-socket', () => ({
  useChatSocket: () => ({
    isConnected: true,
    emitJoinRoom: vi.fn(),
    emitLeaveRoom: vi.fn(),
    sendMessageWithAck: vi.fn().mockResolvedValue({ ok: true }),
    emitMarkRead: vi.fn(),
  }),
}));

describe('ChatHeaderButton & ChatHeaderDrawer', () => {
  it('opens messaging drawer with room list and navigates into conversation view', () => {
    render(<ChatHeaderButton />);

    expect(screen.getByText('4')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Tin nhắn'));

    expect(screen.getByText('CS112 - Thuật toán')).toBeInTheDocument();
    expect(screen.getByText('Đã đăng đề cương mới')).toBeInTheDocument();

    fireEvent.click(screen.getByText('CS112 - Thuật toán'));
    expect(screen.getByLabelText('Quay lại danh sách hội thoại')).toBeInTheDocument();
  });
});
